// 館員、訪客、橘貓阿橘與搬運機器人「小板」
import * as K from './kit.js';
import { slotAngle } from './hall.js';
const { THREE, m, grp, dyn, box, cyl, sph, bake, mat } = K;
const SG = {}; const cap = (r, h) => SG[r + '_' + h] ||= new THREE.CapsuleGeometry(r, h, 5, 12);
const skins = [0xf0c7a2, 0xe2ab80, 0xc98d63, 0xf4d3b4].map(c => mat(c, .7)), hairC = [0x1d1a19, 0x3a2820, 0x5a3b28, 0x24232b].map(c => mat(c, .85));
const M = (P, g, mt, x, y, z) => { const o = new THREE.Mesh(g, mt); o.position.set(x, y, z); o.castShadow = true; P.add(o); return o; };
export function person(o) {
  const g = new THREE.Group(), sk = skins[o.skin % 4], top = mat(o.top, .8), pant = mat(o.pant, .85), hair = hairC[o.hair % 4], J = {};
  const body = J.body = dyn(grp(g, 0, .88, 0));
  K.lathe(body, [[.001, 0], [.15, .01], [.165, .1], [.15, .22], [.185, .42], [.16, .53], [.06, .585], [.055, .6]], top).scale.z = .68;
  cyl(body, .052, .1, sk, 0, .62, 0); K.tor(body, .062, .016, o.apron ? m.white : top, 0, .59, 0, 1.57);
  if (o.apron) { box(body, .27, .42, .02, m.greenD, 0, .22, .125, .01); box(body, .16, .1, .012, m.gold, 0, .34, .137, .005); K.text(body, '館員', .14, .07, { color: '#12382b', px: 96 }, 0, .34, .145); }
  if (o.bag) { box(body, .27, .36, .14, mat(o.bag, .8), 0, .32, -.18, .05); for (const s of [-.1, .1]) K.tube(body, [[s, .5, -.1], [s, .56, .02], [s, .4, .125], [s, .2, .02]], .014, mat(o.bag, .8), 14); }
  if (o.skirt) cyl(body, .23, .34, pant, 0, -.1, 0, { rt: .15 }); else M(body, cap(.13, .04), pant, 0, 0, 0).scale.set(1.15, 1, .8);
  const head = J.head = dyn(grp(body, 0, .76, 0)); sph(head, .118, sk, 0, 0, 0, .92, 1.08, .97);
  const h = new THREE.SphereGeometry(.128, 22, 14, 0, 6.3, 0, 1.75); const hm = M(head, h, hair, 0, .018, -.012); hm.rotation.x = -.42; hm.scale.set(.98, 1.06, 1.02);
  if (o.long) { M(head, cap(.085, .14), hair, 0, -.07, -.075).scale.set(1.2, 1, .6); } if (o.bun) sph(head, .06, hair, 0, .12, -.09); if (o.cap) { const c = M(head, new THREE.SphereGeometry(.134, 20, 10, 0, 6.3, 0, 1.45), mat(o.cap, .7), 0, .03, 0); box(head, .16, .012, .12, mat(o.cap, .7), 0, .055, .15, .005); }
  for (const s of [-1, 1]) { sph(head, .0125, m.black, s * .04, .008, .108, 1, 1.35, .6); box(head, .034, .007, .006, hair, s * .041, .042, .108); sph(head, .022, sk, s * .108, -.005, 0, .5, 1, .8); sph(head, .016, mat(0xe89a86, .8), s * .062, -.03, .094, 1, .6, .3); if (o.glasses) K.tor(head, .026, .0035, m.black, s * .04, .006, .117); }
  sph(head, .014, sk, 0, -.018, .118, .8, 1, .9); K.tor(head, .022, .0045, mat(0xa8523f, .7), 0, -.043, .1, 0, 0, Math.PI + .35, 2.4);
  for (const s of [-1, 1]) {
    const a = J[s < 0 ? 'aL' : 'aR'] = dyn(grp(body, s * .2, .49, 0)); M(a, cap(.047, .17), top, 0, -.12, 0); const f = J[s < 0 ? 'fL' : 'fR'] = dyn(grp(a, 0, -.26, 0)); M(f, cap(.036, .16), o.sleeve ? top : sk, 0, -.1, 0); sph(f, .043, sk, 0, -.23, 0, .8, 1.1, .6);
    const l = J[s < 0 ? 'lL' : 'lR'] = dyn(grp(g, s * .082, .86, 0)); M(l, cap(.066, .27), o.skirt ? sk : pant, 0, -.2, 0); const c = J[s < 0 ? 'cL' : 'cR'] = dyn(grp(l, 0, -.42, 0)); M(c, cap(.05, .28), o.skirt ? sk : pant, 0, -.17, 0); box(c, .095, .07, .23, o.shoe ? mat(o.shoe) : m.white, 0, -.4, .045, .03); box(c, .1, .02, .24, m.rubber, 0, -.43, .045);
  }
  g.scale.setScalar(o.h || 1); bake(g); g.userData.J = J; g.userData.ph = Math.random() * 6; return g;
}
export function pose(g, dt, sp, o = {}) {
  const J = g.userData.J; g.userData.ph += dt * (sp ? 5.6 * sp / (g.scale.x) : 1.6); const p = g.userData.ph, w = g.userData.w = K.lerp(g.userData.w || 0, sp ? 1 : 0, Math.min(1, dt * 7)), s = Math.sin(p);
  J.lL.rotation.x = s * .52 * w; J.lR.rotation.x = -s * .52 * w; J.cL.rotation.x = Math.max(0, -Math.cos(p)) * .8 * w; J.cR.rotation.x = Math.max(0, Math.cos(p)) * .8 * w;
  const pt = g.userData.pt = K.lerp(g.userData.pt || 0, o.point || 0, Math.min(1, dt * 4)), tk = o.talk ? Math.sin(p * 2.1) * .5 + .5 : 0;
  J.aL.rotation.x = -s * .45 * w - tk * .35; J.aL.rotation.z = -.07; J.aR.rotation.x = s * .45 * w * (1 - pt) - pt * (1.45 + Math.sin(p) * .06); J.aR.rotation.z = .07 + pt * .35; J.fL.rotation.x = -.18 - w * .3 - tk * .9; J.fR.rotation.x = -.18 - w * .3 * (1 - pt);
  if (o.wave) { J.aR.rotation.x = -2.7; J.fR.rotation.x = 0; J.fR.rotation.z = Math.sin(p * 5) * .5; } else J.fR.rotation.z = 0;
  J.body.position.y = .88 + Math.abs(Math.cos(p)) * .022 * w + (w < .5 ? Math.sin(p) * .003 : 0); J.head.rotation.y = K.lerp(J.head.rotation.y, o.look || 0, Math.min(1, dt * 4)); J.head.rotation.x = tk * .07;
}
function cat() {
  const g = new THREE.Group(), o = mat(0xe08a3a, .85), w = mat(0xf7ead6, .9), J = {}; const b = J.b = dyn(grp(g, 0, .2, 0)); const t = M(b, cap(.085, .22), o, 0, 0, 0); t.rotation.x = 1.57; sph(b, .07, w, 0, -.04, .06, .8, .7, 1.4); for (let i = 0; i < 4; i++) K.tor(b, .084, .008, mat(0xb8621f, .9), 0, .003, -.1 + i * .06, 0, 0, .4, 2.4);
  const h = J.h = dyn(grp(b, 0, .1, .2)); sph(h, .083, o, 0, 0, 0, 1, .92, .95); sph(h, .036, w, 0, -.028, .06); for (const s of [-1, 1]) { const e = cyl(h, .03, .06, o, s * .05, .085, 0, { rt: .002, seg: 4 }); e.rotation.z = -s * .25; sph(h, .013, m.black, s * .032, .012, .073); } sph(h, .009, mat(0xd8716a), 0, -.013, .096);
  J.l = [[-.05, .1], [.05, .1], [-.05, -.12], [.05, -.12]].map(([x, z]) => { const l = dyn(grp(g, x, .17, z)); M(l, cap(.022, .1), o, 0, -.07, 0); sph(l, .026, w, 0, -.145, .01); return l; });
  J.t = dyn(grp(b, 0, .04, -.18)); K.tube(J.t, [[0, 0, 0], [0, .06, -.12], [0, .2, -.17], [0, .3, -.12]], .02, o, 16); bake(g); g.userData = { J, ph: 0 }; g.scale.setScalar(1.35); return g;
}
function robot() {
  const g = new THREE.Group(), J = {}; box(g, .62, .34, .8, m.white, 0, .32, 0, .1); box(g, .64, .1, .82, m.green, 0, .3, 0, .05); for (const x of [-.27, .27]) for (const z of [-.25, .25]) cyl(g, .11, .09, m.rubber, x, .11, z, { rz: 1.57 }); cyl(g, .05, .5, m.alu, 0, .7, -.28);
  const h = J.h = dyn(grp(g, 0, 1.02, -.24)); box(h, .42, .28, .16, m.white, 0, 0, 0, .07); box(h, .35, .2, .02, m.black, 0, 0, .08, .02); for (const s of [-1, 1]) sph(h, .032, K.glow(0x7dffb8), s * .08, .015, .09, 1, 1.4, .3); cyl(h, .008, .14, m.steel, .14, .2, 0); sph(h, .02, K.glow(0xff6a4d), .14, .28, 0); box(g, .42, .24, .34, m.cardboard, 0, .61, .14); box(g, .43, .02, .05, m.tan, 0, .73, .14); bake(g); g.userData = { J, ph: 0 }; return g;
}
/* 對話內容 */
export const TALK = {
  guide: { name: '林技師', role: '館員', hi: '我修電腦二十年了。想知道哪個零件，跟著我走就對了。', qa: [
    ['電腦突然變慢，先看哪裡？', '先開工作管理員，看 CPU、記憶體、磁碟哪一條接近滿載。記憶體滿了，系統會拿硬碟當備援，速度會掉很多，這時加記憶體最有感。'],
    ['拆機前要注意什麼？', '先關機、拔電源線，再按一下電源鍵放掉殘餘的電。手摸一下機殼的金屬部分，把身上的靜電導掉。還有，電源供應器的外殼絕對不要自己打開。'],
    ['清灰塵要多久一次？', '大約半年到一年檢查一次濾網和風扇。用壓縮空氣吹時，用手指擋住扇葉，別讓風扇被吹到超速空轉。'] ] },
  an: { name: '小安', role: '美術社學生', hi: '我是小安。上次我改好海報沒存檔就關掉，星星又變回舊顏色了。', qa: [
    ['後來怎麼解決？', '我一路追查資料，發現修改只留在記憶體，沒有寫進 SSD。整個過程做成了「偵探篇」，右上角選單可以進去玩。'],
    ['畫圖需要很好的顯示卡嗎？', '一般平面繪圖，內建顯示就夠了，記憶體大一點反而比較重要。做 3D 建模或剪輯影片，獨立顯示卡才會明顯幫上忙。'],
    ['螢幕顏色為什麼跟印出來不一樣？', '螢幕是紅綠藍三種光疊加，印表機是青、洋紅、黃、黑四種墨水吸收光線，兩邊能表現的顏色範圍不同。去攝影與列印展臺看就會懂。'] ] },
  ming: { name: '阿明', role: '高中生，想組電腦', hi: '我存了一筆錢想自己組電腦，正在研究零件怎麼搭。', qa: [
    ['先挑哪個零件？', '先想清楚用途，再決定 CPU 和顯示卡，接著選腳位相符的主機板，最後依總功耗挑電源。我每一步都會先確認規格相容。'],
    ['記憶體買一條還是兩條？', '同樣容量的話，多數主機板建議兩條，插在說明書指定的插槽，就能啟用雙通道，理論頻寬是單條的兩倍。'],
    ['組裝會很難嗎？', '接頭大多有防呆，插不進去就是方向錯了，不要硬壓。最裡面的組裝工作臺可以先練習一次。'] ] },
  yu: { name: '小語', role: '國中生', hi: '我以前以為主機就是 CPU，原來 CPU 只有餅乾那麼大！', qa: [
    ['記憶體和儲存空間差在哪？', '記憶體像書桌，斷電就清空；儲存空間像書櫃，關機後還在。手機寫的 256 GB 通常是書櫃的大小。'],
    ['藍色的光跟速度有關嗎？', '燈光只是裝飾，跟速度沒有關係。不過插槽旁的小燈有時是除錯燈，會告訴你開機卡在哪一關。'] ] },
  chen: { name: '陳老師', role: '資訊科老師', hi: '帶學生來戶外教學。每個展臺都有實驗，數字都可以自己驗算。', qa: [
    ['可以怎麼用在課堂？', '先讓學生預測，再操作展臺的「實驗」分頁對答案。最後用「一鍵之旅」把所有零件串起來。偵探篇裡還有題庫和學習單可以列印。'],
    ['馮紐曼架構是什麼？', '程式和資料放在同一個記憶體裡，CPU 一條一條取出來執行。今天大部分的電腦，基本想法都還是這樣。'] ] },
  cat: { name: '阿橘', role: '館貓', hi: '喵。（牠最喜歡趴在電源供應器的出風口，因為那裡是暖的。）', qa: [['摸摸牠', '呼嚕呼嚕……提醒：貓毛是風扇和濾網的頭號敵人，有養貓的家裡要更常清灰塵。']] },
  bot: { name: '小板', role: '搬運機器人', hi: '嗶。我負責把零件送到組裝工作臺。我的腦袋也是一臺電腦，只是把 CPU、記憶體、儲存全放在一小片板子上。', qa: [
    ['你也有作業系統嗎？', '有的。很多機器人使用精簡的 Linux 或即時作業系統，重點是每個動作都要準時完成。'],
    ['你的零件跟桌機一樣嗎？', '種類一樣，尺寸不同。我用的是系統單晶片，把 CPU、顯示、網路等功能做在同一顆晶片裡，手機也是這樣。'] ] },
};
export function crowd(scene) {
  const L = [], add = (id, g, o) => { scene.add(g); const a = { id, g, ...o }; g.userData.actor = a; L.push(a); return a; };
  const guide = add('guide', person({ top: 0xf1efe6, pant: 0x2c3a44, skin: 0, hair: 0, apron: 1, sleeve: 1, glasses: 1, h: 1.04 }), { kind: 'guide', to: null }); guide.g.position.set(2.2, 0, 8.4);
  add('an', person({ top: 0x2f9c8f, pant: 0x34415c, skin: 3, hair: 0, bag: 0xc23b2e, h: .97 }), { kind: 'walk', r: 7.6, a: .6, v: .55 });
  add('ming', person({ top: 0xdd7a2c, pant: 0x3b4247, skin: 1, hair: 1, cap: 0x2a5fa8, h: 1.03 }), { kind: 'walk', r: 9.9, a: 2.4, v: -.6 });
  add('yu', person({ top: 0xe7c65a, pant: 0x2a4a7a, skin: 0, hair: 2, long: 1, skirt: 1, h: .88 }), { kind: 'walk', r: 7.1, a: 3.9, v: .5 });
  add('chen', person({ top: 0x6b4a7d, pant: 0x26282c, skin: 2, hair: 3, bun: 1, sleeve: 1, glasses: 1 }), { kind: 'walk', r: 10.3, a: 5.2, v: .42 });
  add('cat', cat(), { kind: 'walk', r: 6.3, a: 1.6, v: .7 }); add('bot', robot(), { kind: 'walk', r: 8.8, a: 4.6, v: -.75 });
  L.forEach(a => { a.stop = 2 + Math.random() * 6; a.st = 0; });
  const v = new THREE.Vector3();
  function step(dt, cam, focus) {
    for (const a of L) {
      const g = a.g; let sp = 0, o = {}; const talking = a.talk > 0; if (talking) a.talk -= dt;
      if (a.kind === 'guide') {
        if (a.to) { const p = g.position, c = Math.hypot(p.x, p.z), h = Math.atan2(p.x, p.z), th = Math.atan2(a.to.x, a.to.z), tr = Math.hypot(a.to.x, a.to.z); let d = Math.atan2(Math.sin(th - h), Math.cos(th - h));
          const lane = Math.abs(d) > .25 ? 8.4 : tr; let nh = h, nr = c; const s = Math.min(6, 2 + Math.abs(d) * 4) * dt; if (Math.abs(c - lane) > .06) nr += Math.sign(lane - c) * Math.min(s, Math.abs(lane - c)); if (Math.abs(d) > .01 && (c < 11 || Math.abs(d) < .25)) nh += Math.sign(d) * Math.min(s / c, Math.abs(d));
          const nx = Math.sin(nh) * nr, nz = Math.cos(nh) * nr; if (Math.hypot(nx - p.x, nz - p.z) > .0005) { face(g, Math.atan2(nx - p.x, nz - p.z), dt * 9); sp = 1.5; } p.x = nx; p.z = nz; if (Math.hypot(a.to.x - nx, a.to.z - nz) < .1) a.to.done || (a.to.done = 1); if (a.to.done) { sp = 0; face(g, a.to.ry, dt * 5); o.point = a.pointing ? 1 : 0; o.talk = a.speaking; } }
        else { v.copy(cam.position); face(g, Math.atan2(v.x - g.position.x, v.z - g.position.z), dt * 3); o.wave = a.waving; o.talk = a.speaking; }
      } else {
        a.stop -= dt; if (a.stop < 0) { a.st ^= 1; a.stop = a.st ? 3 + Math.random() * 4 : 6 + Math.random() * 9; }
        if (talking) { face(g, Math.atan2(cam.position.x - g.position.x, cam.position.z - g.position.z), dt * 6); o.talk = 1; }
        else if (!a.st) { sp = Math.abs(a.v); a.a += a.v / a.r * dt; g.position.set(Math.sin(a.a) * a.r, 0, Math.cos(a.a) * a.r); face(g, a.a + (a.v > 0 ? Math.PI / 2 : -Math.PI / 2), dt * 5); } else { face(g, a.a, dt * 3); o.point = a.id === 'chen' ? 1 : 0; o.look = Math.sin(performance.now() / 1300 + a.r) * .4; }
        // 不擋住正在看的展品
        const cd = Math.hypot(cam.position.x - g.position.x, cam.position.z - g.position.z); let vis = cd > 2; if (focus && vis && !talking) { let d = Math.atan2(g.position.x, g.position.z) - focus.a; d = Math.abs(Math.atan2(Math.sin(d), Math.cos(d))); if (d < .3) vis = false; } g.visible = vis;
      }
      if (a.id === 'cat') { const J = g.userData.J; g.userData.ph += dt * (sp ? 9 : 2); const p = g.userData.ph; J.l.forEach((l, i) => l.rotation.x = sp ? Math.sin(p + [0, 3.1, 3.1, 0][i]) * .5 : 0); J.t.rotation.z = Math.sin(p * .5) * .4; J.h.rotation.y = sp ? 0 : Math.sin(p * .4) * .5; }
      else if (a.id === 'bot') { const J = g.userData.J; g.userData.ph += dt; J.h.rotation.y = Math.sin(g.userData.ph) * .35; J.h.position.y = 1.02 + Math.sin(g.userData.ph * 3) * .008; }
      else pose(g, dt, sp, o);
    }
  }
  return { list: L, guide, step, send(i, pointing = true) { if (i == null) { guide.to = { x: 2.2, z: 8.4, ry: 0 }; } else { const a = slotAngle(i), s = 2.05, r = 13.6; guide.to = { x: Math.sin(a) * r + Math.cos(a) * s, z: Math.cos(a) * r - Math.sin(a) * s, ry: a + Math.PI + .5 }; } guide.pointing = pointing && i != null; } };
}
function face(g, t, k) { let d = t - g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); g.rotation.y += d * Math.min(1, k); }
