import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { load } from './valp-model.js';

const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
export async function createViewer(stage, base, { onProgress, onPick }) {
  const model = await load(base, { onProgress });
  const R = new T.WebGLRenderer({ antialias: true });
  R.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  R.shadowMap.enabled = true; R.toneMapping = T.ACESFilmicToneMapping;
  const el = R.domElement; el.tabIndex = 0; el.setAttribute('role', 'img');
  el.setAttribute('aria-label', '3D model. Drag to turn, pinch or scroll to zoom, tap a part to see what it is. Arrow keys turn it.');
  const scene = new T.Scene(); scene.background = new T.Color('#c3c8b8');
  const pm = new T.PMREMGenerator(R); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .7;
  const sun = new T.DirectionalLight('#fff3dd', 2.6); sun.position.set(4, 8, -5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 22 }); sun.shadow.normalBias = .02; scene.add(sun);
  const floor = new T.Mesh(new T.CircleGeometry(30, 48), new T.ShadowMaterial({ opacity: .28 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -.002; floor.receiveShadow = true; scene.add(floor);
  scene.add(model.root);
  const cam = new T.PerspectiveCamera(32, 1, .02, 80), ctl = new OrbitControls(cam, el);
  ctl.enableDamping = !still; ctl.maxDistance = 22; ctl.minDistance = .08; ctl.screenSpacePanning = true;

  let dirty = true, fly = null, raf = 0, dead = false;
  const wake = () => { dirty = true; };
  ctl.addEventListener('change', wake); ctl.addEventListener('start', () => { fly = null; });
  const frameBox = (box, dir, now) => {
    if (box.isEmpty()) return;
    const s = box.getBoundingSphere(new T.Sphere()), t = Math.tan(cam.fov * Math.PI / 360);
    const dist = Math.max(s.radius, .14) * 1.25 / Math.sin(Math.atan(t * Math.min(1, cam.aspect)));
    dir = (dir ?? cam.position.clone().sub(ctl.target)).normalize(); if (dir.y < -.5) dir.setY(-.5).normalize();
    const to = { p: s.center.clone().addScaledVector(dir, dist), t: s.center.clone() };
    if (now || still) { cam.position.copy(to.p); ctl.target.copy(to.t); } else fly = { p0: cam.position.clone(), t0: ctl.target.clone(), ...to, k: 0 };
    wake();
  };
  const ANGLE = () => new T.Vector3(1, .42, -1);
  const size = () => { const w = stage.clientWidth, H = stage.clientHeight; if (!w || !H) return; R.setSize(w, H, false); cam.aspect = w / H; cam.updateProjectionMatrix(); wake(); };
  const ro = new ResizeObserver(size); ro.observe(stage); stage.prepend(el); size(); frameBox(model.box(), ANGLE(), true);

  let last = 0;
  const loop = t => {
    if (dead) return; raf = requestAnimationFrame(loop);
    const dt = Math.min(.05, (t - last) / 1000); last = t;
    if (model.update(still ? 1 : 1 - Math.exp(-dt * 6))) dirty = true;
    if (fly) { fly.k = Math.min(1, fly.k + dt / .9); const e = fly.k * fly.k * (3 - 2 * fly.k); cam.position.lerpVectors(fly.p0, fly.p, e); ctl.target.lerpVectors(fly.t0, fly.t, e); if (fly.k === 1) fly = null; dirty = true; }
    ctl.update(); if (dirty) { dirty = false; R.render(scene, cam); }
  };
  raf = requestAnimationFrame(loop);

  let down = null; const ray = new T.Raycaster();
  el.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  el.addEventListener('pointerup', e => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
    const r = el.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam);
    onPick?.(model.pick(ray));
  });
  el.addEventListener('keydown', e => {
    const d = { ArrowLeft: [-.12, 0], ArrowRight: [.12, 0], ArrowUp: [0, -.08], ArrowDown: [0, .08] }[e.key]; if (!d) return; e.preventDefault();
    const s = new T.Spherical().setFromVector3(cam.position.clone().sub(ctl.target)); s.theta += d[0]; s.phi = T.MathUtils.clamp(s.phi + d[1], .1, 1.7); cam.position.setFromSpherical(s).add(ctl.target); wake();
  });
  return {
    model,
    setState(s) { model.setState(s); wake(); },
    focus(sel) {
      if (!sel?.length) return frameBox(model.box(), ANGLE());
      // Look at a part from the side it comes off, which is where you would work on it.
      const off = sel.length === 1 && model.parts.get(sel[0])?.explode, dir = cam.position.clone().sub(ctl.target).normalize();
      if (Array.isArray(off) && Math.hypot(...off)) dir.multiplyScalar(.7).add(new T.Vector3(...off).normalize()); else dir.y = Math.max(dir.y, .12);
      if (dir.lengthSq() < .01) dir.copy(ANGLE());
      frameBox(model.box(sel), dir);
    },
    destroy() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); ctl.dispose(); pm.dispose(); R.dispose(); el.remove(); },
  };
}
