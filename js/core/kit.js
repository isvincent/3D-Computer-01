// 建模工具箱：材質、幾何、貼圖、合併、流動粒子、儀表繪圖
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/BufferGeometryUtils.js';

export { THREE };
const std = (color, rough = .6, metal = 0, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...o });
export const m = {
  black: std(0x1b1e20, .55), dark: std(0x2b3034, .6), grey: std(0x6d757a, .6), light: std(0xc9cec9, .6), white: std(0xf1f1ea, .55),
  chip: std(0x17191b, .42), rubber: std(0x141516, .92), alu: std(0xa3abb0, .4, .8), steel: std(0x8d959b, .38, .9), darkmetal: std(0x3b4247, .45, .75),
  gold: std(0xe2ae48, .3, .9), copper: std(0xc8713f, .32, .9), tin: std(0xb9bfbe, .34, .85), mirror: std(0x9fa9b0, .14, 1),
  green: std(0x12694c, .5), greenD: std(0x0b3f2f, .55), blue: std(0x2a5fa8, .5), red: std(0xc23b2e, .5), yellow: std(0xe7b93a, .5), orange: std(0xdd7a2c, .5), purple: std(0x6d4fa3, .5),
  tan: std(0xc8ae86, .55), ceramic: std(0xe6e0d0, .7), wood: std(0xb98a5a, .7), beige: std(0xe2d8c3, .7), cream: std(0xf6f1e4, .75), cardboard: std(0xb78d5e, .9),
  glass: std(0xbfe0e6, .06, .1, { transparent: true, opacity: .2, depthWrite: false }),
  smoke: std(0x33474a, .1, .1, { transparent: true, opacity: .32, depthWrite: false }),
  ice: std(0xd8f0f4, .15, 0, { transparent: true, opacity: .45, depthWrite: false }),
};
const glowCache = {};
export const glow = (c, op = 1) => glowCache[c + '_' + op] ||= new THREE.MeshBasicMaterial({ color: c, transparent: op < 1, opacity: op, depthWrite: op >= 1, toneMapped: false });
export const mat = std;

const add = (P, g, mt, x, y, z) => {
  const o = new THREE.Mesh(g, mt); o.position.set(x, y, z);
  const solid = !mt.transparent && !mt.isMeshBasicMaterial; o.castShadow = solid; o.receiveShadow = solid;
  P.add(o); return o;
};
export const grp = (P, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.set(rx, ry, rz); P && P.add(g); return g; };
export const dyn = o => { o.userData.dyn = true; return o; };
export const box = (P, w, h, d, mt, x = 0, y = 0, z = 0, r = 0) =>
  add(P, r ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new THREE.BoxGeometry(w, h, d), mt, x, y, z);
export const cyl = (P, r, h, mt, x = 0, y = 0, z = 0, o = {}) => {
  const c = add(P, new THREE.CylinderGeometry(o.rt ?? r, r, h, o.seg || 24, 1, !!o.open), mt, x, y, z);
  c.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0); return c;
};
export const sph = (P, r, mt, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => { const s = add(P, new THREE.SphereGeometry(r, 20, 14), mt, x, y, z); s.scale.set(sx, sy, sz); return s; };
export const tor = (P, R, r, mt, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, arc = Math.PI * 2) => { const t = add(P, new THREE.TorusGeometry(R, r, 10, 40, arc), mt, x, y, z); t.rotation.set(rx, ry, rz); return t; };
export const curve = pts => new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'catmullrom', .35);
export const tube = (P, pts, r, mt, seg = 36) => add(P, new THREE.TubeGeometry(curve(pts), seg, r, 8), mt, 0, 0, 0);
export const lathe = (P, pts, mt, x = 0, y = 0, z = 0, seg = 32) => add(P, new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), seg), mt, x, y, z);
export const ext = (P, pts, d, mt, x = 0, y = 0, z = 0, holes = []) => {
  const s = !Array.isArray(pts) ? pts : new THREE.Shape(pts.map(p => new THREE.Vector2(...p)));
  holes.forEach(([cx, cy, r]) => { const h = new THREE.Path(); h.absarc(cx, cy, r, 0, Math.PI * 2); s.holes.push(h); });
  return add(P, new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 24 }), mt, x, y, z);
};
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();
export const setI = (I, i, x, y, z, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) => I.setMatrixAt(i, _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz)));
export const colI = (I, i, c) => I.setColorAt(i, _c.set(c));
export const inst = (P, geo, mt, list) => {
  const I = new THREE.InstancedMesh(geo, mt, list.length); list.forEach((l, i) => setI(I, i, ...l));
  I.castShadow = !mt.transparent && !mt.isMeshBasicMaterial; I.receiveShadow = true; I.computeBoundingSphere(); P.add(I); return I;
};
export const G = { box: (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl: (r, h, s = 14) => new THREE.CylinderGeometry(r, r, h, s), sph: (r, s = 10) => new THREE.SphereGeometry(r, s, Math.ceil(s * .7)) };

/* ---------- 貼圖 ---------- */
export const FONT = '"UniHead","Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
export const BODY = '"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
export const MONO = 'ui-monospace,Consolas,"SF Mono",Menlo,monospace';
export function canvasTex(w, h, draw, aniso = 4) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; t.userData = { c }; return t;
}
export function text(P, str, w, h, o = {}, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const W = o.px || 256, H = Math.max(16, Math.round(W * h / w)), lines = String(str).split('\n');
  const t = canvasTex(W, H, g => {
    if (o.bg) { g.fillStyle = o.bg; g.fillRect(0, 0, W, H); }
    g.fillStyle = o.color || '#f4f6ee'; g.textAlign = 'center'; g.textBaseline = 'middle';
    let fs = H / lines.length * .74; const f = s => g.font = `${o.weight || 800} ${s}px ${o.mono ? MONO : FONT}`; f(fs);
    const mw = Math.max(...lines.map(l => g.measureText(l).width)); if (mw > W * .94) f(fs *= W * .94 / mw);
    lines.forEach((l, i) => g.fillText(l, W / 2, H * (i + .53) / lines.length));
  });
  const mt = o.lit ? new THREE.MeshBasicMaterial({ map: t, transparent: !o.bg, toneMapped: false }) : new THREE.MeshStandardMaterial({ map: t, transparent: !o.bg, roughness: .7 });
  if (!o.bg) { mt.depthWrite = false; mt.polygonOffset = true; mt.polygonOffsetFactor = -2; }
  const p = add(P, new THREE.PlaneGeometry(w, h), mt, x, y, z); p.rotation.set(rx, ry, rz); p.castShadow = false; return p;
}
export const rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export function drawPCB(g, w, h, base, trace, seed = 7, dens = 60) {
  const r = rng(seed); g.fillStyle = base; g.fillRect(0, 0, w, h); g.lineCap = 'round'; g.strokeStyle = trace;
  for (let i = 0; i < dens; i++) {
    let x = r() * w, y = r() * h; const n = 1 + (r() * 5 | 0), dx = r() < .5 ? 1 : -1, hor = r() < .5, l1 = 30 + r() * w * .22, l2 = 15 + r() * 40;
    g.lineWidth = r() < .15 ? 5 : 1.6;
    for (let k = 0; k < n; k++) {
      const o = k * 6; g.beginPath(); g.moveTo(x + (hor ? 0 : o), y + (hor ? o : 0));
      if (hor) { g.lineTo(x + l1 * dx, y + o); g.lineTo(x + (l1 + l2) * dx, y + o + l2); g.lineTo(x + (l1 * 1.8 + l2) * dx, y + o + l2); }
      else { g.lineTo(x + o, y + l1 * dx); g.lineTo(x + o + l2, y + (l1 + l2) * dx); g.lineTo(x + o + l2, y + (l1 * 1.8 + l2) * dx); }
      g.stroke();
    }
  }
  for (let i = 0; i < dens * 2; i++) { const x = r() * w, y = r() * h; g.fillStyle = '#d6a84f'; g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.fill(); g.fillStyle = base; g.beginPath(); g.arc(x, y, 1.1, 0, 7); g.fill(); }
}
const pcbM = {};
const pcbMat = c => pcbM[c] ||= new THREE.MeshStandardMaterial({ roughness: .45, map: canvasTex(768, 768, (g, w, h) => c === 'black' ? drawPCB(g, w, h, '#15191b', '#262d30', 11, 90) : c === 'blue' ? drawPCB(g, w, h, '#143c6b', '#1f5288', 5, 90) : drawPCB(g, w, h, '#0f5a41', '#1a7657', 7, 90)) });
export function pcb(P, w, d, c = 'green', x = 0, y = 0, z = 0, th = .05) {
  box(P, w, th, d, c === 'black' ? m.black : c === 'blue' ? m.blue : m.greenD, x, y - th / 2, z);
  const g = new THREE.PlaneGeometry(w, d), uv = g.attributes.uv, s = Math.max(w, d);
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / s, uv.getY(i) * d / s);
  const p = add(P, g, pcbMat(c), x, y + .002, z); p.rotation.x = -Math.PI / 2; p.castShadow = false; return p;
}
export function chip(P, w, d, label, x = 0, y = 0, z = 0, h = .07, o = {}) {
  box(P, w, h, d, o.m || m.chip, x, y + h / 2 + .01, z, .012);
  if (label) text(P, label, w * .86, d * .6, { color: o.color || '#aeb5b1', mono: true, weight: 600, px: 192 }, x, y + h + .014, z, -Math.PI / 2);
  if (o.pins) { const n = o.pins, l = []; for (let i = 0; i < n; i++) { const t = (i + .5) / n - .5; l.push([x + t * w * .92, y + .012, z + d / 2 + .02], [x + t * w * .92, y + .012, z - d / 2 - .02]); } inst(P, G.box(w / n * .45, .02, .05), m.tin, l); }
}
export function cap(P, r, h, x, y, z, c = m.darkmetal) { cyl(P, r, h, c, x, y + h / 2, z, { seg: 18 }); cyl(P, r * .9, .008, m.tin, x, y + h + .003, z, { seg: 18 }); box(P, r * 1.5, .002, r * .12, m.black, x, y + h + .008, z); box(P, r * .12, .002, r * 1.5, m.black, x, y + h + .008, z); }
export function smd(P, n, w, d, x, y, z, seed = 3, s = .03) { const r = rng(seed), a = [], b = []; for (let i = 0; i < n; i++) (r() < .6 ? a : b).push([x + (r() - .5) * w, y + s * .3, z + (r() - .5) * d, 1, 1, 1, 0, r() < .5 ? 0 : Math.PI / 2]); inst(P, G.box(s * 1.6, s * .6, s * .8), m.tan, a); inst(P, G.box(s * 1.6, s * .4, s * .8), m.black, b); }
export const screw = (P, x, y, z, r = .05, rx = 0) => { const g = grp(P, x, y, z, rx); cyl(g, r, r * .7, m.steel, 0, r * .35, 0, { seg: 12 }); box(g, r * 1.4, .004, r * .25, m.black, 0, r * .71, 0); box(g, r * .25, .004, r * 1.4, m.black, 0, r * .71, 0); return g; };

/* 風扇：繞自身 z 軸旋轉 */
function bladeGeo(R, n, r0, sweep = .7, pitch = .3) {
  const pos = [], idx = [], A = 6, B = 5; 
  for (let b = 0; b < n; b++) { const base = pos.length / 3, a0 = b / n * Math.PI * 2, wd = Math.PI * 2 / n * .82;
    for (let i = 0; i <= A; i++) for (let j = 0; j <= B; j++) { const r = r0 + (R - r0) * i / A, u = j / B, a = a0 + sweep * (i / A) ** 1.4 + wd * u; pos.push(Math.cos(a) * r, Math.sin(a) * r, (u - .5) * -pitch * R * (1 - .25 * i / A) + Math.sin(u * Math.PI) * .03 * R); }
    for (let i = 0; i < A; i++) for (let j = 0; j < B; j++) { const q = base + i * (B + 1) + j; idx.push(q, q + 1, q + B + 1, q + 1, q + B + 2, q + B + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
export function fan(P, R, n, mt, x, y, z, o = {}) {
  const f = dyn(grp(P, x, y, z, o.rx || 0, o.ry || 0)), s = dyn(grp(f)); const k = mt.clone(); k.side = THREE.DoubleSide;
  add(s, bladeGeo(R, n, R * .3, o.sweep ?? .7, o.pitch ?? .3), k, 0, 0, 0); cyl(s, R * .34, R * .3, mt, 0, 0, 0, { rx: Math.PI / 2 }); cyl(s, R * .24, .006, m.light, 0, 0, R * .155, { rx: Math.PI / 2 });
  box(s, R * .2, R * .04, .004, m.red, 0, R * .1, R * .16);
  f.userData.spin = s; f.userData.turn = a => s.rotation.z -= a; return f;
}
export function fanFrame(P, s, d, mt, x, y, z, o = {}) {
  const f = grp(P, x, y, z, o.rx || 0, o.ry || 0), h = s / 2, sh = new THREE.Shape(); sh.moveTo(-h, -h); sh.lineTo(h, -h); sh.lineTo(h, h); sh.lineTo(-h, h); sh.closePath();
  ext(f, sh, d, mt, 0, 0, -d / 2, [[0, 0, h * .94]]);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .4; const b = box(f, h * .9, .02, .02, mt, Math.cos(a) * h * .5, Math.sin(a) * h * .5, -d / 2 + .01); b.rotation.z = a; }
  cyl(f, h * .3, .03, mt, 0, 0, -d / 2 + .015, { rx: Math.PI / 2 }); return f;
}
/* 沿路徑流動的粒子：電、熱、風、資料共用 */
export function flow(P, pts, n, color, size = .05, o = {}) {
  const c = o.straight ? new THREE.CurvePath() : curve(pts);
  if (o.straight) for (let i = 1; i < pts.length; i++) c.add(new THREE.LineCurve3(new THREE.Vector3(...pts[i - 1]), new THREE.Vector3(...pts[i])));
  const lut = c.getSpacedPoints(80), I = new THREE.InstancedMesh(o.geo || G.sph(size, 8), glow(color, o.op ?? 1), n); I.frustumCulled = false; I.userData.dyn = true; I.layers.set(o.far ? 0 : 1); P.add(I);
  let ph = 0; const v = new THREE.Vector3();
  return { mesh: I, set visible(b) { I.visible = b; }, update(dt, speed = .3) {
    if (!I.visible) return; ph = (ph + dt * speed + 10) % 1;
    for (let i = 0; i < n; i++) { const u = (ph + i / n) % 1, f = u * 80, a = Math.min(79, f | 0); v.lerpVectors(lut[a], lut[a + 1], f - a); const e = o.fade === false ? 1 : Math.min(1, u * 8, (1 - u) * 8), w = o.wob ? Math.sin(i * 7.3 + ph * 6) * o.wob : 0; setI(I, i, v.x + w, v.y + (o.wob ? Math.cos(i * 4.1) * o.wob : 0), v.z + w, Math.max(.001, e)); }
    I.instanceMatrix.needsUpdate = true; } };
}

// 純色材質依「金屬、鏡面、亮面、霧面」歸為四類，顏色寫進頂點，大幅減少繪製次數
const VC = { mirror: std(0xffffff, .14, 1, { vertexColors: true }), metal: std(0xffffff, .38, .84, { vertexColors: true }), gloss: std(0xffffff, .44, 0, { vertexColors: true }), matte: std(0xffffff, .68, 0, { vertexColors: true }) };
const vcOf = t => !t.isMeshStandardMaterial || t.transparent || t.map || t.flatShading || t.side !== THREE.FrontSide || t.emissive.getHex() ? null : t.metalness > .5 ? t.roughness < .25 ? VC.mirror : VC.metal : t.roughness < .5 ? VC.gloss : VC.matte;
/* 合併靜態網格：同材質併成一個 draw call；dyn 群組各自合併 */
export function bake(root) {
  root.updateMatrixWorld(true); const inv = root.matrixWorld.clone().invert(), B = new Map(), rm = [], subs = [];
  (function walk(o) { for (const c of o.children) {
    if (c.userData.dyn) { subs.push(c); continue; }
    if (c.isMesh && !c.isInstancedMesh && !c.userData.keep) { const g = c.geometry.clone(); if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]);
      for (const k in g.attributes) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
      g.applyMatrix4(_m.multiplyMatrices(inv, c.matrixWorld)); const vc = vcOf(c.material); if (vc) { const n = g.attributes.position.count, a = new Float32Array(n * 3), q = c.material.color; for (let i = 0; i < n; i++) { a[i * 3] = q.r; a[i * 3 + 1] = q.g; a[i * 3 + 2] = q.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); } const key = (vc || c.material).uuid + c.castShadow; if (!B.has(key)) B.set(key, { mt: vc || c.material, cs: c.castShadow, rs: c.receiveShadow, gs: [] }); B.get(key).gs.push(g); rm.push(c); }
    walk(c);
  } })(root);
  const kids = []; rm.forEach(o => { [...o.children].forEach(ch => { if (!rm.includes(ch)) kids.push(ch); }); });
  kids.forEach(ch => root.attach(ch)); rm.forEach(o => o.removeFromParent());
  for (const b of B.values()) { const g = b.gs.length > 1 ? mergeGeometries(b.gs) : b.gs[0]; const o = new THREE.Mesh(g, b.mt); o.castShadow = b.cs; o.receiveShadow = b.rs; root.add(o); }
  subs.forEach(s => { if (!s.isMesh) bake(s); }); return root;
}

/* ---------- 儀表繪圖（同一張畫布同時顯示在 3D 大螢幕與面板） ---------- */
export const C = { bg: '#06231a', line: '#1f5c47', ink: '#f4f6ee', dim: '#9dbfae', gold: '#f0b94a', red: '#ff6a55', blue: '#6cc4f5', green: '#6fe09a', vio: '#c7a2ff' };
export const D = {
  W: 640, H: 400,
  t(g, s, x, y, size = 18, c = C.ink, a = 'left', mono) { g.font = `700 ${size}px ${mono ? MONO : BODY}`; g.fillStyle = c; g.textAlign = a; g.textBaseline = 'middle'; g.fillText(s, x, y); },
  clear(g, title, right) { g.fillStyle = C.bg; g.fillRect(0, 0, 640, 400); g.fillStyle = '#0a3024'; g.fillRect(0, 0, 640, 44); D.t(g, title, 18, 23, 20); if (right) D.t(g, right, 622, 23, 17, C.gold, 'right', 1); },
  dial(g, x, y, r, v, lo, hi, label, unit, o = {}) {
    const a0 = Math.PI * .8, a1 = Math.PI * 2.2, f = Math.max(0, Math.min(1, (v - lo) / (hi - lo)));
    g.lineWidth = r * .16; g.lineCap = 'butt'; g.strokeStyle = C.line; g.beginPath(); g.arc(x, y, r, a0, a1); g.stroke();
    if (o.warn) { g.strokeStyle = 'rgba(255,106,85,.4)'; g.beginPath(); g.arc(x, y, r, a0 + (a1 - a0) * (o.warn - lo) / (hi - lo), a1); g.stroke(); }
    g.strokeStyle = o.warn && v >= o.warn ? C.red : o.c || C.gold; g.beginPath(); g.arc(x, y, r, a0, a0 + (a1 - a0) * f + .001); g.stroke();
    const a = a0 + (a1 - a0) * f; g.strokeStyle = C.ink; g.lineWidth = 3; g.beginPath(); g.moveTo(x + Math.cos(a) * r * .5, y + Math.sin(a) * r * .5); g.lineTo(x + Math.cos(a) * r * .85, y + Math.sin(a) * r * .85); g.stroke();
    D.t(g, o.txt ?? D.n(v), x, y + 2, r * .42, C.ink, 'center', 1); D.t(g, unit, x, y + r * .42, Math.max(13, r * .2), C.dim, 'center'); D.t(g, label, x, y + r * .98, Math.max(15, r * .24), C.ink, 'center');
  },
  bar(g, x, y, w, f, label, val, c = C.gold, h = 16) { D.t(g, label, x, y - 13, 15, C.dim); D.t(g, val, x + w, y - 13, 15, C.ink, 'right', 1); g.fillStyle = C.line; g.fillRect(x, y, w, h); g.fillStyle = c; g.fillRect(x, y, w * Math.max(0, Math.min(1, f)), h); },
  scope(g, x, y, w, h, fn, c, label) { g.strokeStyle = C.line; g.lineWidth = 1; g.strokeRect(x, y, w, h); g.beginPath(); for (let i = 1; i < 8; i++) { g.moveTo(x + w * i / 8, y); g.lineTo(x + w * i / 8, y + h); } g.moveTo(x, y + h / 2); g.lineTo(x + w, y + h / 2); g.stroke();
    g.strokeStyle = c; g.lineWidth = 2.5; g.beginPath(); for (let i = 0; i <= w; i += 2) { const v = fn(i / w); g[i ? 'lineTo' : 'moveTo'](x + i, y + h / 2 - v * h * .44); } g.stroke(); if (label) D.t(g, label, x + 8, y + 13, 14, c); },
  n(v) { const a = Math.abs(v); return a >= 1e4 ? Math.round(v).toLocaleString() : a >= 100 || Number.isInteger(v) ? String(Math.round(v)) : a >= 10 ? v.toFixed(1) : v.toFixed(2); },
};
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
