// 舞臺：渲染器、燈光、鏡頭飛行、點選、自動解析度
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/RoomEnvironment.js';
const gsap = window.gsap;
export class Stage {
  constructor(cv, q = {}) {
    this.cv = cv; this.fixed = q.fix; this.inset = { r: 0, b: 0, t: 0 }; this.listeners = {};
    const R = this.r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
    R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.shadowMap.autoUpdate = false; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = .92;
    this.maxDpr = Math.min(devicePixelRatio || 1, 2); this.dpr = Math.min(this.maxDpr, 1.5);
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(42, 1, .1, 160); this.cam.position.set(0, 22, 40);
    const pm = new THREE.PMREMGenerator(R); this.scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; pm.dispose();
    const c = this.ctl = new OrbitControls(this.cam, cv); c.enableDamping = true; c.dampingFactor = .09; c.minDistance = .7; c.maxDistance = 46; c.maxPolarAngle = 1.56; c.zoomSpeed = .9; c.rotateSpeed = .75;
    c.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN }; c.target.set(0, 2, 0);
    this.sun = new THREE.DirectionalLight(0xfff1dc, 2.5); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.bias = -.0004; this.sun.shadow.normalBias = .03; this.sun.shadow.radius = 4;
    this.hemi = new THREE.HemisphereLight(0xf2f7ff, 0x4f7d67, .75); this.scene.add(this.sun, this.sun.target, this.hemi);
    this.spot = new THREE.SpotLight(0xfff2dd, 0, 16, .5, .7, 1.2); this.scene.add(this.spot, this.spot.target);
    this.focusShadow(new THREE.Vector3(), 24); this.night(false);
    let d = null; cv.addEventListener('pointerdown', e => { d = this.multi || d ? null : { x: e.clientX, y: e.clientY, t: performance.now() }; this.kill(); this.emit('grab'); });
    cv.addEventListener('pointerup', e => { if (d && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 7 && performance.now() - d.t < 450) this.emit('tap', e); d = null; });
    cv.addEventListener('pointercancel', () => d = null); cv.addEventListener('wheel', () => { this.kill(); this.emit('grab'); }, { passive: true });
    this.ray = new THREE.Raycaster(); this.ft = []; new ResizeObserver(() => this.resize()).observe(cv.parentElement); this.resize();
  }
  on(k, f) { (this.listeners[k] ||= []).push(f); } emit(k, v) { (this.listeners[k] || []).forEach(f => f(v)); }
  resize() {
    const w = this.w = this.cv.parentElement.clientWidth, h = this.h = this.cv.parentElement.clientHeight; if (!w || !h) return;
    this.r.setPixelRatio(this.dpr); this.r.setSize(w, h, false); this.cv.style.width = w + 'px'; this.cv.style.height = h + 'px'; this.lens();
  }
  setInset(i) { Object.assign(this.inset, i); this.lens(true); }
  lens(smooth) {
    const { w, h, inset: n } = this, vw = Math.max(80, w - Math.abs(n.r)), vh = Math.max(80, h - n.b - n.t), asp = vw / vh;
    const half = Math.tan(21 * Math.PI / 180) * Math.max(1, Math.min(1.75, 1.35 / asp)) * h / vh * .94, T = { fov: Math.min(88, 2 * Math.atan(half) * 180 / Math.PI), ox: n.r / 2, oy: (n.b - n.t) / 2 };
    const ap = () => { this.cam.aspect = w / h; this.cam.fov = this.L.fov; this.cam.setViewOffset(w, h, this.L.ox, this.L.oy, w, h); this.cam.updateProjectionMatrix(); };
    if (!this.L || !smooth || this.reduced) { this.L = T; ap(); } else gsap.to(this.L, { ...T, duration: .5, ease: 'power2.out', onUpdate: ap, overwrite: true });
  }
  kill() { if (this.tw) { this.tw.kill(); this.tw = null; this.ctl.enabled = true; } }
  // 以大廳中心的極座標插值，鏡頭繞過中央主機而不穿牆
  fly(p, t, dur = 1.9) {
    this.kill(); const c = this.cam.position, k = this.ctl.target;
    if (this.reduced || dur <= 0) { c.copy(p); k.copy(t); this.ctl.update(); this.emit('landed'); return; }
    const a = { r: Math.hypot(c.x, c.z), h: Math.atan2(c.x, c.z), y: c.y }, b = { r: Math.hypot(p.x, p.z), h: Math.atan2(p.x, p.z), y: p.y }; let dh = b.h - a.h; dh = Math.atan2(Math.sin(dh), Math.cos(dh));
    const k0 = k.clone(), o = { u: 0 }, lift = Math.abs(dh) * 1.1; this.ctl.enabled = false; dur *= 1 + Math.min(.5, Math.abs(dh) * .25);
    this.tw = gsap.to(o, { u: 1, duration: dur, ease: 'power2.inOut', onUpdate: () => { const u = o.u, r = a.r + (b.r - a.r) * u, h = a.h + dh * u; c.set(Math.sin(h) * r, a.y + (b.y - a.y) * u + Math.sin(u * Math.PI) * lift, Math.cos(h) * r); k.lerpVectors(k0, t, u); this.cam.lookAt(k); }, onComplete: () => { this.tw = null; this.ctl.enabled = true; this.ctl.update(); this.emit('landed'); } });
  }
  focusShadow(c, half) { const s = this.sun, sc = s.shadow.camera; s.target.position.copy(c); s.position.copy(c).add(new THREE.Vector3(-.42, 1, .5).multiplyScalar(half * 1.6 + 10)); sc.left = sc.bottom = -half; sc.right = sc.top = half; sc.near = 1; sc.far = half * 4 + 30; sc.updateProjectionMatrix(); this.r.shadowMap.needsUpdate = true; }
  focusSpot(c, from, on) { this.spot.target.position.copy(c); this.spot.position.copy(from); this.spotOn = on; this.spot.intensity = on ? (this.isNight ? 150 : 50) : 0; }
  night(b) { this.isNight = b; this.sun.intensity = b ? .28 : 2.2; this.sun.color.set(b ? 0x9db8ff : 0xfff1dc); this.hemi.intensity = b ? .22 : .75; this.scene.environmentIntensity = b ? .16 : .42; this.scene.background = new THREE.Color(b ? 0x07130f : 0xcfe0dc); this.spot.intensity = this.spotOn ? (b ? 150 : 50) : 0; }
  hit(e, objs) { const r = this.cv.getBoundingClientRect(); this.ray.setFromCamera({ x: (e.clientX - r.left) / r.width * 2 - 1, y: -((e.clientY - r.top) / r.height * 2 - 1) }, this.cam); return this.ray.intersectObjects(objs, true); }
  frame(dt) {
    if (!this.tw) { this.ctl.update(); if (this.cam.position.y < .35) this.cam.position.y = .35; }
    this.r.render(this.scene, this.cam);
    if (this.fixed || document.hidden || dt > .5) return; const f = this.ft; f.push(dt); if (f.length < 45) return; f.sort(); const md = f[22]; f.length = 0;
    const old = this.dpr; if (this.try) { const q = this.try; this.try = null; if (md > q.md * .93) { this.dpr = q.dpr; this.cpu = true; this.resize(); return; } } if (md > 1 / 36 && !this.cpu && this.dpr > .75) { this.try = { md, dpr: this.dpr }; this.dpr = Math.max(.75, this.dpr * .85); } else if (md < 1 / 55 && !this.down) this.dpr = Math.min(this.maxDpr, this.dpr * 1.08); if (this.dpr < old) this.down = true; if (this.dpr !== old) this.resize();
  }
}
