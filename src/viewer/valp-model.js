// Loads a vehicle and shows, hides, highlights and takes apart its parts by id. Format: docs/FORMAT.md
// Drawing is batched per material, so thousands of separate parts cost a few dozen draw calls.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const under = (id, sel) => id === sel || (id.startsWith(sel) && id[sel.length] === '.');
const MARK = new T.Color('#f0e23c'), GHOST = .18;

// Cloudflare does not compress .glb files, so the build ships gzipped copies (vite.config.js) and we unpack them here.
async function fetchModel(base, onProgress) {
  const zipped = import.meta.env?.PROD, res = await fetch(`${base}/model.${zipped ? 'glbz' : 'glb'}`);
  if (!res.ok || res.headers.get('content-type')?.includes('html')) throw new Error('model not found');
  const total = +res.headers.get('content-length'); let loaded = 0;
  const count = new TransformStream({ transform(chunk, c) { loaded += chunk.length; onProgress?.(loaded, total); c.enqueue(chunk); } });
  const body = res.body.pipeThrough(count);
  return new Response(zipped ? body.pipeThrough(new DecompressionStream('gzip')) : body).arrayBuffer();
}

export async function load(base, { onProgress } = {}) {
  const res = await fetch(`${base}/parts.json`);
  if (!res.ok || !res.headers.get('content-type')?.includes('json')) throw new Error('parts.json not found');
  const raw = await res.json(), list = Array.isArray(raw) ? raw : raw.parts;
  const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(await fetchModel(base, onProgress), '');
  return new ValpModel(gltf.scene, list, raw);
}

export class ValpModel {
  constructor(scene, list, manifest = {}) {
    this.root = new T.Group();
    this.manifest = manifest;
    this.parts = new Map(list.map(p => [p.id, p]));
    this.items = []; this.batches = []; this.moving = false;
    scene.updateMatrixWorld(true);
    const groups = new Map();
    scene.traverse(o => { if (o.isMesh) (groups.get(o.material.name) ?? groups.set(o.material.name, []).get(o.material.name)).push(o); });
    for (const [name, meshes] of groups) {
      const slot = new Map(); let nv = 0, ni = 0;
      for (const { geometry: g } of meshes) if (!slot.has(g)) { slot.set(g, 0); nv += g.attributes.position.count; ni += g.index.count; }
      const b = new T.BatchedMesh(meshes.length, nv, ni, this.#material(meshes[0].material));
      b.name = name; b.sortObjects = b.material.transparent; b.castShadow = !b.material.transparent; b.receiveShadow = true; b.userData.ids = [];
      for (const g of slot.keys()) slot.set(g, b.addGeometry(g));
      for (const m of meshes) {
        const i = b.addInstance(slot.get(m.geometry)), id = m.userData.id;
        b.setMatrixAt(i, m.matrixWorld); b.setColorAt(i, new T.Vector4(1, 1, 1, 1)); b.userData.ids[i] = id;
        this.items.push({ id, b, i, home: m.matrixWorld.clone(), pull: this.#explode(id), offset: new T.Vector3(), goal: new T.Vector3(), shown: true, ghost: false });
      }
      for (const g of slot.keys()) g.dispose();
      this.batches.push(b); this.root.add(b);
    }
    this.setState({});
  }

  // The instance colour's alpha says how to draw a part: 1 normal, 2 marked, below 1 see-through (a dot pattern, so no sorting is needed).
  #material(src) {
    const m = src.clone(); if (m.transparent) m.depthWrite = false;
    m.onBeforeCompile = s => {
      s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `
        if (vColor.a > 1.5) { diffuseColor.rgb = vColor.rgb; diffuseColor.a = max(diffuseColor.a, .85); }
        else if (vColor.a < .99) { vec2 q = floor(mod(gl_FragCoord.xy, 4.)); if (mod(q.x * 5. + q.y * 7. + q.x * q.y * 3., 16.) / 16. >= vColor.a) discard; }`)
        .replace('#include <opaque_fragment>', `if (vColor.a < .99) { outgoingLight = vec3(.20, .23, .19); diffuseColor.a = 1.; }
#include <opaque_fragment>`)
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif (vColor.a > 1.5) totalEmissiveRadiance += vColor.rgb * .22;');
    };
    m.customProgramCacheKey = () => 'valp';
    return m;
  }

  // Where a part goes when everything is taken apart: its own offset plus those of the assemblies it belongs to.
  #explode(id) { const v = new T.Vector3(); for (let p = this.parts.get(id); p; p = this.parts.get(p.parent)) if (p.explode) v.add(new T.Vector3(...p.explode)); return v; }

  // Where a selection goes when a step takes it off, moving as one piece.
  #off(sel) {
    for (let p = this.parts.get(sel); p; p = this.parts.get(p.parent)) if (p.explode) { const v = new T.Vector3(...p.explode); return v.setLength(Math.max(.25, v.length())); }
    return new T.Vector3(0, .25, 0);
  }

  /** Every list takes part ids or prefixes. explode is 0 to 1, for the ids in `apart` (or everything). */
  setState({ highlight = [], hide = [], isolate = [], remove = [], explode = 0, apart = null }) {
    const any = (id, l) => l.some(s => under(id, s)), off = new Map(remove.map(s => [s, this.#off(s)])), c = new T.Vector4();
    for (const m of this.items) {
      const lit = any(m.id, highlight), taken = remove.find(s => under(m.id, s));
      m.shown = !(any(m.id, hide) || (taken && !lit));
      m.ghost = !lit && isolate.length > 0 && !any(m.id, isolate);
      m.b.setVisibleAt(m.i, m.shown);
      if (lit) c.set(MARK.r, MARK.g, MARK.b, 2); else c.set(1, 1, 1, m.ghost ? GHOST : 1);
      m.b.setColorAt(m.i, c);
      m.goal.set(0, 0, 0);
      if (lit && taken) m.goal.copy(off.get(taken));
      else if (explode && (!apart || any(m.id, apart))) m.goal.addScaledVector(m.pull, explode);
    }
    for (const b of this.batches) b.castShadow = !b.material.transparent && !isolate.length; // see-through parts must not cast solid shadows
    this.moving = true;
  }

  /** Moves parts toward their place. Returns true while something still moves. */
  update(k = 1) {
    if (!this.moving) return false;
    let moving = false; const M = new T.Matrix4();
    for (const m of this.items) {
      const d = m.offset.distanceToSquared(m.goal); if (!d) continue;
      if (d < 1e-8 || k >= 1) m.offset.copy(m.goal); else { m.offset.lerp(m.goal, k); moving = true; }
      M.copy(m.home); M.elements[12] += m.offset.x; M.elements[13] += m.offset.y; M.elements[14] += m.offset.z;
      m.b.setMatrixAt(m.i, M);
    }
    for (const b of this.batches) b.boundingBox = b.boundingSphere = null; // three caches these
    this.moving = moving; return true;
  }

  /** Id of the nearest part that is neither hidden nor see-through. */
  pick(raycaster) {
    const ghosts = new Set(this.items.filter(m => m.ghost).map(m => m.id));
    for (const h of raycaster.intersectObjects(this.batches, false)) { const id = h.object.userData.ids[h.batchId]; if (!ghosts.has(id)) return id; }
    return null;
  }

  /** Bounds of the given ids at the place they are moving to. */
  box(sel = null) {
    const out = new T.Box3(), b = new T.Box3();
    for (const m of this.items) if (m.shown && (!sel || sel.some(s => under(m.id, s)))) out.union(m.b.getBoundingBoxAt(m.b.getGeometryIdAt(m.i), b).applyMatrix4(m.home).translate(m.goal));
    return out;
  }

  /** Repaints one material, for example setColor('paint', '#971d13'). */
  setColor(material, color) { this.batches.find(b => b.name === material)?.material.color.set(color); }
}
