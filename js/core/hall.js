// 電腦解剖館：地板是一塊放大的主機板，展臺是銲墊，走道是銅箔走線
import * as K from './kit.js';
const { THREE, m, grp, box, cyl, text, inst, glow, canvasTex, dyn, bake } = K;
export const R = 15, SLOTS = 17;
export const slotAngle = i => -(20 + i * 20) * Math.PI / 180;
export function slotPos(i) { const a = slotAngle(i); return { x: Math.sin(a) * R, z: Math.cos(a) * R, ry: a + Math.PI }; }

const at = (a, r) => [Math.sin(a) * r, Math.cos(a) * r];
// 走線：像 PCB 一樣只走直線與 45 度轉折
export function tracePath(i) {
  const a = slotAngle(i), b = Math.round(a / (Math.PI / 4)) * Math.PI / 4, p = [at(b, 4.4), at(b + (a - b) * .25, 6.2), at(a, 9.4), at(a, 12.4)];
  return p.map(([x, z]) => [x, .03, z]);
}
export function buildHall(scene, units, night) {
  const root = grp(scene), out = { root, screens: [], pulses: [], signs: [] };
  /* 地板 */
  const S = 2048, sc = S / 48, P = (x, z) => [(x + 24) * sc, (z + 24) * sc];
  const tex = canvasTex(S, S, g => {
    K.drawPCB(g, S, S, '#175c45', '#1f6c52', 21, 150); g.lineJoin = 'round'; g.lineCap = 'round';
    for (let i = 0; i < SLOTS; i++) {
      const pts = tracePath(i).map(p => P(p[0], p[2]));
      for (const [w, c] of [[34, '#165a43'], [20, '#d9a441'], [12, '#175c45'], [5, '#d9a441']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach((p, k) => g[k ? 'lineTo' : 'moveTo'](...p)); g.stroke(); }
      const a = slotAngle(i), [x, y] = P(...at(a, R)); g.strokeStyle = '#f4f6ee'; g.lineWidth = 4; g.beginPath(); g.arc(x, y, 2.78 * sc, 0, 7); g.stroke();
      const [tx, ty] = P(...at(a, 11.2)); g.save(); g.translate(tx, ty); g.rotate(-a); if (Math.cos(a) < 0) g.rotate(Math.PI); g.fillStyle = '#175c45'; g.fillRect(-62, -20, 124, 40); g.fillStyle = '#f4f6ee'; g.font = `800 25px ${K.MONO}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(units[i + 1]?.code || '', 0, 1); g.restore();
    }
    const [cx, cy] = P(0, 0); g.strokeStyle = '#f4f6ee'; g.lineWidth = 6; g.strokeRect(cx - 4.3 * sc, cy - 4.3 * sc, 8.6 * sc, 8.6 * sc); g.fillStyle = '#d9a441'; for (let k = -9; k <= 9; k++) for (const s of [-1, 1]) { g.fillRect(cx + k * .42 * sc - 5, cy + s * 4.75 * sc - 9, 10, 18); g.fillRect(cx + s * 4.75 * sc - 9, cy + k * .42 * sc - 5, 18, 10); }
    g.fillStyle = '#f4f6ee'; g.font = `800 44px ${K.FONT}`; g.textAlign = 'center'; g.fillText('一臺電腦如何運作', ...P(0, 20.4)); g.font = `600 24px ${K.MONO}`; g.fillText('REV 2.0  /  ENTRANCE', ...P(0, 21.6));
  }, 8);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(23.4, 96), new THREE.MeshStandardMaterial({ map: tex, roughness: .42 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  // CircleGeometry 的 uv 直徑對應整張貼圖，換算成 48 公尺
  { const u = floor.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, .5 + (u.getX(i) - .5) * 46.8 / 48, .5 + (u.getY(i) - .5) * 46.8 / 48); }
  const apron = cyl(root, 25.5, .5, m.beige, 0, -.29, 0, { seg: 96 }); apron.castShadow = false;
  const ground = new THREE.Mesh(new THREE.CircleGeometry(90, 48), new THREE.MeshStandardMaterial({ color: 0xa9c0b2, roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.position.y = -.55; scene.add(ground); out.ground = ground;
  scene.fog = new THREE.Fog(0xcfe0dc, 55, 95);
  /* 外牆（只有朝內的面，從外側看會透明） */
  const wallT = canvasTex(1024, 512, (g, w, h) => { g.fillStyle = '#e9e6da'; g.fillRect(0, 0, w, h); g.fillStyle = '#ddd8c8'; g.fillRect(0, h * .86, w, h * .14); g.fillStyle = '#c9c2ae'; g.fillRect(0, h * .855, w, 4); g.strokeStyle = 'rgba(90,80,60,.14)'; g.lineWidth = 3; for (let i = 0; i < 2; i++) g.strokeRect(i * w / 2, 0, w / 2, h); });
  wallT.wrapS = THREE.RepeatWrapping; wallT.repeat.x = 9;
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(23.4, 23.4, 8.6, 90, 1, true), new THREE.MeshStandardMaterial({ map: wallT, roughness: .9, side: THREE.BackSide })); wall.position.y = 4.3; scene.add(wall);
  const sky = canvasTex(256, 384, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#8fc3e6'); q.addColorStop(.75, '#e8f3f2'); g.fillStyle = q; g.fillRect(0, 0, w, h); const r = K.rng(9); for (let i = 0; i < 11; i++) { const bw = 18 + r() * 30, bh = 50 + r() * 120, x = i * 25 - 8; g.fillStyle = `rgba(${110 + r() * 30},${140 + r() * 25},${155 + r() * 20},.8)`; g.fillRect(x, h - bh, bw, bh); g.fillStyle = 'rgba(255,240,190,.55)'; for (let y = h - bh + 8; y < h; y += 12) for (let k = 4; k < bw - 5; k += 9) if (r() < .5) g.fillRect(x + k, y, 4, 5); } });
  const skyM = out.skyM = new THREE.MeshBasicMaterial({ map: sky });
  for (let i = 0; i < 18; i++) {
    const a = slotAngle(i) + Math.PI / 18, [x, z] = at(a, 23.2), g = grp(root, x, 0, z, 0, a + Math.PI);
    const w = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 5.6), skyM); w.position.set(0, 4.3, .06); g.add(w);
    const bar = (w, h2, x2, y2) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h2), m.white); q.position.set(x2, y2, .12); g.add(q); }; for (const s of [-1.3, 0, 1.3]) bar(s ? .14 : .06, 5.8, s, 4.3); for (const y of [1.45, 3.4, 5.3, 7.15]) bar(2.7, .1, 0, y);
    // 矮櫃與盆栽
    if (i % 3 === 1 && i !== 17) { box(g, 2.2, .55, .5, m.wood, 0, .28, .5, .03); for (const s of [-.6, .1, .7]) plant(g, s, .55, .5, .55 + (i * s % .3)); }
    if (i % 3 === 0) { box(g, 2, .08, .5, m.wood, 0, .5, 1.1, .02); for (const s of [-.8, .8]) box(g, .08, .5, .45, m.darkmetal, s, .25, 1.1); }
  }
  /* 環形燈架 */
  
  out.lampM = new THREE.MeshBasicMaterial({ color: 0xfff6df, toneMapped: false });
  const L = []; for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2; if (Math.cos(a) > .35) continue; L.push([Math.sin(a) * 21.6, 8.2, Math.cos(a) * 21.6, 1, 1, 1, 0, a]); }
  inst(scene, G(1.5, .06, .16), out.lampM, L);
  /* 展臺 */
  units.slice(1).forEach((u, i) => {
    if (i >= SLOTS) return; const p = slotPos(i), g = grp(root, p.x, 0, p.z, 0, p.ry);
    cyl(g, 2.5, .3, m.beige, 0, .15, 0, { seg: 64 }); cyl(g, 2.56, .07, m.gold, 0, .05, 0, { seg: 64 }); cyl(g, 2.42, .02, plat, 0, .31, 0, { seg: 64 });
    // 說明立牌
    const k0 = dyn(grp(g)); out.signs.push(k0); const k = grp(k0, -2.02, 0, 1.75, 0, .3); box(k, .06, .9, .06, m.darkmetal, 0, .45, 0); const b = grp(k, 0, .95, .03, -.6); box(b, .78, .5, .04, m.greenD, 0, 0, 0, .02); text(b, u.name, .7, .19, { px: 256 }, 0, .08, .025); text(b, u.code, .7, .13, { mono: true, color: '#f0b94a', px: 256 }, 0, -.12, .025);
    // 背牆與大螢幕（單面，全景不擋視線）
    const w = grp(g, 0, 0, -4.1); const pl = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 5.6), wallPanel()); pl.position.set(0, 2.8, 0); pl.receiveShadow = true; w.add(pl);
    text(w, u.name, 3.9, .62, { color: '#12382b', px: 768, weight: 900 }, 0, 4.98, .02);
    const st = canvasTex(640, 400, q => poster(q, u)), sm = new THREE.MeshBasicMaterial({ map: st, toneMapped: false }), s = new THREE.Mesh(new THREE.PlaneGeometry(3.9, 2.44), sm); s.position.set(0, 3.32, .05); s.userData.keep = true; w.add(s); out.screens.push({ mesh: s, mt: sm, still: st });
    const fr = new THREE.Mesh(new THREE.PlaneGeometry(4.02, 2.56), m.black); fr.position.set(0, 3.32, .03); w.add(fr);
  });
  /* 導覽服務臺與維修推車 */
  { const g = grp(root, 6.4, 0, 19, 0, Math.PI + .3); box(g, 3, 1, .8, m.wood, 0, .5, 0, .05); box(g, 3.2, .07, 1, m.white, 0, 1.03, 0, .02); text(g, '服務臺', 1.6, .4, { color: '#fff' }, 0, .6, .41); box(g, .7, .45, .04, m.black, -.8, 1.4, 0, .02); cyl(g, .04, .2, m.darkmetal, -.8, 1.15, -.03); plant(g, .9, 1.07, 0, .5); }
  { const g = grp(root, -6.2, 0, 18.4, 0, 2.7); for (const y of [.35, .95]) box(g, 1.5, .05, .8, m.steel, 0, y, 0, .02); for (const x of [-.7, .7]) for (const z of [-.35, .35]) { cyl(g, .02, .9, m.steel, x, .5, z); K.sph(g, .06, m.rubber, x, .06, z); } box(g, .5, .22, .3, m.red, -.4, 1.09, 0, .03); for (let i = 0; i < 4; i++) { cyl(g, .02, .24, [m.yellow, m.red, m.blue, m.orange][i], .1 + i * .13, 1.0, 0, { rx: 1.57 }); cyl(g, .008, .2, m.steel, .1 + i * .13, 1.0, .2, { rx: 1.57 }); } box(g, .5, .3, .4, m.cardboard, -.3, .53, 0); box(g, .4, .2, .4, m.cardboard, .3, .48, 0); }
  bake(root);
  /* 走線上的訊號 */
  for (let i = 0; i < SLOTS; i++) { const f = K.flow(scene, tracePath(i).map(p => [p[0], .06, p[2]]), 5, [0xffe08a, 0x8fe3ff, 0xff9d7a][i % 3], .085, { straight: true, far: true }); f.sp = (i % 2 ? 1 : -1) * (.09 + (i % 5) * .015); out.pulses.push(f); }
  out.tick = dt => out.pulses.forEach(f => f.update(dt, f.sp));
  out.night = b => { out.lampM.color.set(b ? 0xffd9a0 : 0xfff6df); skyM.color.set(b ? 0x1c2b44 : 0xffffff); scene.fog.color.set(b ? 0x07130f : 0xcfe0dc); };
  return out;
}
const G = (a, b, c) => new THREE.BoxGeometry(a, b, c);
let _wp; const wallPanel = () => _wp ||= new THREE.MeshStandardMaterial({ roughness: .85, map: canvasTex(512, 640, (g, w, h) => { g.fillStyle = '#f3f0e6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d9a441'; g.lineWidth = 5; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = '#12694c'; g.fillRect(0, h - 70, w, 70); }) });
function plant(g, x, y, z, s) { cyl(g, .13, .2, m.ceramic, x, y + .1, z, { rt: .17 }); const r = K.rng(Math.abs(x * 100 | 0) + 7), l = []; for (let i = 0; i < 16; i++) { const a = r() * 6.3, d = .05 + r() * .18; l.push([x + Math.cos(a) * d, y + .3 + r() * s * .7, z + Math.sin(a) * d, .8, 2.4 * s, .3, Math.sin(a) * .5, a, -Math.cos(a) * .5]); } inst(g, new THREE.SphereGeometry(.09, 8, 6), leaf, l); }
const plat = K.mat(0xd9d6c8, .8);
const leaf = K.mat(0x3f8a56, .7);
function poster(g, u) {
  g.fillStyle = K.C.bg; g.fillRect(0, 0, 640, 400); g.globalAlpha = .5; K.drawPCB(g, 640, 400, K.C.bg, '#0f4232', u.code.length * 37 + 5, 26); g.globalAlpha = 1;
  K.D.t(g, u.code, 36, 62, 26, K.C.gold, 'left', 1); K.D.t(g, u.name, 34, 140, 60); K.D.t(g, u.en, 36, 200, 24, K.C.dim);
  const s = u.tag; let y = 270; for (let i = 0; i < s.length && y < 360; i += 21, y += 38) K.D.t(g, s.slice(i, i + 21), 36, y, 26);
}
