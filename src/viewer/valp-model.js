// Loads a vehicle and shows, hides, highlights and takes apart its parts by id. Format: docs/FORMAT.md
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const under = (id, sel) => id === sel || id.startsWith(sel + '.');

export async function load(base, { onProgress } = {}) {
  const res = await fetch(`${base}/parts.json`);
  if (!res.ok || !res.headers.get('content-type')?.includes('json')) throw new Error('parts.json not found');
  const raw = await res.json();
  const list = Array.isArray(raw) ? raw : raw.parts ?? Object.entries(raw).map(([id, p]) => ({ id, ...p }));
  const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(`${base}/model.glb`, e => onProgress?.(e.loaded, e.total));
  return new ValpModel(gltf.scene, list);
}

const MARK = new T.MeshStandardMaterial({ color: '#f0e23c', roughness: .45, emissive: '#8a7c00', emissiveIntensity: .55, side: T.DoubleSide });
const GHOST = new T.MeshBasicMaterial({ color: '#6f7a68', transparent: true, opacity: .13, depthWrite: false });

export class ValpModel {
  constructor(root, list) {
    this.root = root;
    this.parts = new Map(list.map(p => [p.id, p]));
    this.meshes = [];
    const walk = (o, id) => {
      const own = o.userData.id ?? (this.parts.has(o.userData.name) ? o.userData.name : null) ?? (this.parts.has(o.name) ? o.name : null);
      id = own ?? id;
      if (o.isMesh) { o.castShadow = o.receiveShadow = true; this.meshes.push({ o, id: id ?? '', mat: o.material, home: o.position.clone(), offset: new T.Vector3(), goal: new T.Vector3() }); }
      for (const c of o.children) walk(c, id);
    };
    walk(root, null);
    root.updateMatrixWorld(true);
    this.setState({});
  }
  /** Every list takes part ids or prefixes. explode is 0 to 1, for the ids in `apart` (or everything). */
  setState({ highlight = [], hide = [], isolate = [], remove = [], explode = 0, apart = null }) {
    const any = (id, l) => l.some(s => under(id, s));
    for (const m of this.meshes) {
      const lit = any(m.id, highlight), gone = any(m.id, hide) || (any(m.id, remove) && !lit), only = isolate.length;
      const shown = !only || any(m.id, isolate) || lit;
      m.o.visible = !gone;
      m.o.material = lit ? MARK : shown ? m.mat : GHOST;
      m.o.castShadow = shown || lit;
      m.goal.set(0, 0, 0);
      const e = this.parts.get(m.id)?.explode;
      const pulled = lit && any(m.id, remove);
      if (e && (pulled || (explode && (!apart || any(m.id, apart))))) {
        const d = e.direction ?? e.dir ?? e.slice?.(0, 3) ?? [0, 0, 0], len = e.distance ?? e.dist ?? 1;
        m.goal.set(...d).multiplyScalar(len * (pulled ? 1 : explode));
        const q = m.o.parent.getWorldQuaternion(new T.Quaternion()).invert(); m.goal.applyQuaternion(q);
      }
    }
  }
  /** Moves parts toward their place. Returns true while something still moves. */
  update(k = 1) {
    let moving = false;
    for (const m of this.meshes) {
      if (m.offset.distanceToSquared(m.goal) < 1e-8) { if (!m.offset.equals(m.goal)) { m.offset.copy(m.goal); m.o.position.copy(m.home).add(m.offset); } continue; }
      m.offset.lerp(m.goal, k); m.o.position.copy(m.home).add(m.offset); moving = true;
    }
    return moving;
  }
  pick(raycaster) {
    const hit = raycaster.intersectObjects(this.meshes.filter(m => m.o.visible && m.o.material !== GHOST).map(m => m.o), false)[0];
    return hit ? this.meshes.find(m => m.o === hit.object).id : null;
  }
  box(sel = null) {
    const b = new T.Box3();
    for (const m of this.meshes) if (!sel || sel.some(s => under(m.id, s))) b.expandByObject(m.o);
    return b;
  }
}
