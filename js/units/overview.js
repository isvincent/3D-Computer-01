// 中央巨型主機：總覽與開機流程共用同一臺模型
export function buildPC(k) {
  const { box, cyl, tube, text, chip, pcb, cap, fan, fanFrame, inst, G, m, grp, part, glow, dyn } = k, P = {};
  const A = grp(k.root, 0, .35, 0), H = Math.PI / 2;
  const cs = part('case', [0, 0, 0], A); box(cs, 5, .14, 2.5, m.dark, 0, .12, 0, .04); box(cs, 5, .14, 2.5, m.dark, 0, 5, 0, .04); box(cs, 4.9, 4.8, .06, m.dark, 0, 2.55, -1.2); 
  for (const x of [-2.44, 2.44]) for (const z of [-1.18, 1.18]) box(cs, .12, 4.9, .12, m.dark, x, 2.55, z, .03); for (const x of [-2, 2]) for (const z of [-1, 1]) box(cs, .5, .12, .3, m.rubber, x, 0, z, .03);
  box(cs, 4.7, 1.05, .04, m.dark, 0, .72, 1.1); text(cs, 'ANATOMY  PC', 1.8, .22, { mono: true, color: '#8fa39a' }, 1.2, .72, 1.125);
  for (let i = 0; i < 7; i++) box(cs, .05, .035, .6, m.darkmetal, -2.46, .95 + i * .27, -.55); box(cs, 1.6, .02, .9, m.darkmetal, 0, 5.08, 0);
  const gl = part('glass', [0, 0, 2.2], A); box(gl, 4.75, 3.75, .04, k.m.glass, 0, 3.1, 1.22).castShadow = false; for (const x of [-2.2, 2.2]) for (const y of [1.4, 4.8]) cyl(gl, .06, .05, m.alu, x, y, 1.26, { rx: H });
  const T = grp(A, -.45, 2.95, -1.12, H), mb = part('mb', [0, 0, 0], T); pcb(mb, 3.6, 3.7, 'green', 0, .06, 0, .05);
  box(mb, .5, .4, 1.5, m.alu, -1.5, .26, -.9, .03); box(mb, 1.3, .22, .3, m.alu, -.55, .18, -1.6, .03); chip(mb, .55, .55, 'CHIPSET', 1.1, .07, 1.15, .1, { m: m.alu, color: '#1b1e20' }); for (let i = 0; i < 6; i++) cap(mb, .06, .16, -1.1 + i * .19, .07, -1.25);
  for (const z of [.35, 1.15]) box(mb, 2.5, .13, .12, m.black, -.25, .13, z, .01); for (let i = 0; i < 4; i++) box(mb, .07, .13, 1.7, m.black, .75 + i * .17, .13, -.75, .01); box(mb, .22, .25, .7, m.black, 1.65, .18, -.35, .02);
  const cu = part('cpu', [0, 1.3, 0], T, -.35, .08, -.72); box(cu, .75, .08, .75, m.alu, 0, .04, 0, .02); box(cu, 1.05, .03, .1, m.steel, 0, .06, .45); box(cu, 1.05, .03, .1, m.steel, 0, .06, -.45);
  const co = part('cooler', [0, 2.6, 0], T, -.35, .16, -.72); box(co, .6, .1, .6, m.copper, 0, .05, 0, .02); for (let i = 0; i < 14; i++) box(co, 1.15, .02, .95, m.alu, 0, .35 + i * .075, 0); for (const x of [-.35, -.12, .12, .35]) for (const z of [-.22, .22]) cyl(co, .035, 1.25, m.copper, x, .7, z, { seg: 10 });
  const cf = grp(co, .66, .85, 0, 0, H); fanFrame(cf, 1.05, .16, m.black, 0, 0, 0); P.f1 = fan(cf, .46, 9, m.dark, 0, 0, .02);
  const rm = part('ram', [0, 1.4, 0], T, 0, .1, -.75); [.75, 1.09].forEach(x => { box(rm, .05, .62, 1.6, m.greenD, x, .38, 0, .01); box(rm, .1, .5, 1.62, m.red, x, .46, 0, .02); box(rm, .1, .05, 1.6, glow(0xffd58a), x, .74, 0); });
  const sd = part('ssd', [0, 1, 0], T, -.35, .1, .02); box(sd, 1.5, .03, .32, m.black, 0, .06, 0); chip(sd, .28, .25, 'CTRL', -.45, .07, 0, .04); chip(sd, .4, .27, 'NAND', .05, .07, 0, .04); chip(sd, .4, .27, 'NAND', .5, .07, 0, .04);
  const gp = part('gpu', [0, 1.9, 0], T, -.05, .15, .38); box(gp, 3, 1.35, .05, m.black, .1, .72, 0); box(gp, 3, 1.3, .38, m.dark, .1, .75, .28, .06); box(gp, 3.02, .07, .3, m.gold, .1, 1.41, .28, .02); text(gp, 'GRAPHICS', 1.4, .2, { mono: true, color: '#f0b94a' }, .2, 1.405, .02, -H).position.set(.2, 1.452, .28);
  P.gf = [-.85, .15, 1.1].map(x => fan(gp, .43, 11, m.grey, x, .76, .5)); box(gp, .05, 1.5, .5, m.steel, -1.45, .7, .22);
  const ps = part('psu', [-1.6, 0, 1], A, -1.45, .72, -.05); box(ps, 1.7, .95, 1.8, m.black, 0, 0, 0, .04); text(ps, '650W  80 PLUS GOLD', 1.4, .2, { mono: true, color: '#f0b94a', px: 384 }, 0, .1, .905); 
  const hd = part('hdd', [1.5, 0, 1], A, 1.35, .68, 0); box(hd, 1.2, .3, 1.6, m.alu, 0, 0, 0, .03); text(hd, 'HDD 4 TB', .8, .16, { color: '#222', mono: true }, 0, 0, .805);
  const fn = part('fans', [1.4, 0, 0], A, 2.25, 3, 0); P.cf = [-1.1, .15].map(y => { const g = grp(fn, 0, y + .3, 0, 0, H); fanFrame(g, 1.2, .18, m.black, 0, 0, 0); return fan(g, .53, 9, m.dark, 0, 0, .02); }); { const g = grp(fn, -4.55, 1.05, .15, 0, -H); fanFrame(g, 1.2, .18, m.black, 0, 0, 0); P.cf.push(fan(g, .53, 9, m.dark, 0, 0, .02)); }
  const cb = part('cable', [0, 0, 0], A); for (let i = 0; i < 6; i++) tube(cb, [[-.7, .9, -.6 + i * .05], [1.0, 1.0, -.7 + i * .05], [1.55, 2, -.95 + i * .03], [1.4, 3.2, -.95 + i * .03]], .025, [m.yellow, m.red, m.black, m.orange, m.black, m.yellow][i]); tube(cb, [[2.3, 4.7, -.2], [2, 1.5, -.95], [1.4, 1.4, -1.05]], .018, m.blue);
  P.led = k.glow(0x35463f).clone(); const ld = box(cs, .25, .25, .05, P.led, 2.1, 4.72, 1.24, .05); ld.userData.keep = true;
  P.flow = [k.flow(A, [[-.7, .9, -.4], [1.55, 1.2, -.75], [1.5, 3, -.85], [.3, 3.6, -.8]], 14, 0xffd45e, .045), k.flow(A, [[-.8, 2.9, -.8], [.1, 3.3, -.75], [.4, 3.75, -.75]], 8, 0x8fe3ff, .05), k.flow(A, [[-.8, 3.6, -.75], [-.3, 3, -.7], [0, 2.5, -.4]], 8, 0xb9a2ff, .05)];
  P.spin = (d, s) => { P.f1.userData.turn(d * 9 * s); P.gf.forEach(f => f.userData.turn(d * 7 * s)); P.cf.forEach(f => f.userData.turn(d * 6 * s)); }; return P;
}
export const PCPARTS = {
  case: ['機殼', '固定所有零件、隔絕灰塵與碰撞，也規劃空氣進出的路線。', 1], glass: ['側透玻璃', '強化玻璃側板，可以看見內部。拆卸時要平放在軟墊上，邊角最怕敲擊。', 1], mb: ['主機板', '所有零件的交通網。每個零件都插在它上面，靠銅箔走線交換資料與電力。', 3], cpu: ['CPU 中央處理器', '被散熱器壓在下面的方形晶片，負責執行程式指令。', 4],
  cooler: ['CPU 散熱器', '用銅導管把熱帶到鋁鰭片，再由風扇吹走。', 5], ram: ['RAM 記憶體', '工作中的資料放在這裡，速度快，但斷電就清空。', 6], gpu: ['顯示卡', '內有成千上萬個小運算單元，專門同時計算大量像素。', 7], ssd: ['M.2 固態硬碟', '像口香糖一樣的小板子，長期保存作業系統與檔案。', 8], psu: ['電源供應器', '把牆上的交流電變成零件要用的低壓直流電。', 2], hdd: ['傳統硬碟', '用旋轉的磁碟片存資料，單位容量便宜，適合備份。', 9], fans: ['機殼風扇', '前方吸入冷空氣，後方排出熱空氣。', 1], cable: ['電源線與排線', '黃線是 12 伏特、紅線是 5 伏特、橘線是 3.3 伏特、黑線是接地。', 2],
};
const LOAD = { idle: [4, 38, 2, 1, 1, '待機'], type: [9, 44, 6, 2, 3, '打報告'], video: [16, 52, 34, 5, 45, '看高畫質影片'], game: [58, 70, 97, 25, 12, '玩 3D 遊戲'], copy: [18, 48, 3, 96, 4, '複製大量檔案'], render: [100, 78, 24, 12, 2, '影片轉檔'] };
export default {
  code: 'SYSTEM', name: '一臺電腦的全貌', en: 'System overview', tag: '輸入、處理、暫存、儲存、輸出，五件事分工合作。', group: '起點',
  steps: [
    { t: '走進一臺電腦', say: '歡迎來到電腦解剖館。你現在站在一塊放大的主機板上，腳下的金色線條是銅箔走線，光點就是正在移動的電與資料。中央這臺巨型主機，是用真實桌上型電腦的配置放大做成的。', cam: [24, 14, 11.5], x: 0 },
    { t: '五種工作', say: '不論手機、筆電還是超級電腦，都在做五件事：輸入、處理、暫存、儲存和輸出。鍵盤滑鼠負責輸入，CPU 和顯示卡負責處理，記憶體負責暫存，硬碟負責長期儲存，螢幕和喇叭負責輸出。', cam: [-22, 12, 9.5], x: 0 },
    { t: '打開側板', say: '把側板移開，所有零件都插在一塊綠色的主機板上。CPU 在散熱器底下，旁邊直立的是記憶體，下方橫著的大傢伙是顯示卡。電源供應器藏在最底層。', p: 'glass', cam: [8, 8, 9], x: .35 },
    { t: '全部拆開', say: '拆開來看，零件其實不多。一臺桌上型電腦，核心零件大約就是八種。接下來每一座展臺，會把其中一種放大，讓你看見裡面。', cam: [28, 12, 12.5], x: 1 },
    { t: '誰比較忙', say: '不同的工作，忙的零件不一樣。看影片時，顯示卡裡的解碼電路和網路比較忙；轉檔時 CPU 全力運轉；複製檔案時忙的是硬碟。請到實驗分頁切換工作，看看指針怎麼變。', cam: [10, 10, 9.5], x: 0, set: { job: 'game' } },
  ],
  parts: PCPARTS,
  specs: [['核心零件', '機殼、電源、主機板、CPU、散熱器、記憶體、儲存裝置、顯示功能'], ['基本架構', '儲存程式式架構（馮紐曼架構）：程式與資料都放在記憶體'], ['資料的最小單位', '位元 bit，只有 0 和 1；8 個位元是 1 個位元組 Byte'], ['一般桌機待機耗電', '約 40 至 80 瓦，依配備而異'], ['內建顯示', '許多 CPU 內含顯示功能，不一定需要獨立顯示卡']],
  like: '像一間餐廳：鍵盤滑鼠是點餐，CPU 是主廚，記憶體是料理檯，硬碟是冷藏庫，顯示卡是擺盤團隊，螢幕是端上桌的菜，電源就是瓦斯和水電。',
  myth: ['「主機」就是 CPU。', '主機是整個機殼與裡面所有零件；CPU 只是其中一顆約 4 公分見方的晶片。'],
  quiz: [{ q: '關機後，哪一個零件裡的資料會消失？', o: ['固態硬碟', '記憶體 RAM', '傳統硬碟'], a: 1, w: 'RAM 靠持續供電保存資料，斷電就清空；硬碟則不需要電力也能保存。' }, { q: '「螢幕顯示文字」屬於哪一種工作？', o: ['輸入', '儲存', '輸出'], a: 2, w: '把電腦處理的結果交給人，就是輸出。' }],
  lab: { title: '工作管理員：現在誰最忙？', hint: '切換工作，觀察五個零件的負載。數值為示意，實際依配備與軟體而定。', ctrl: [{ id: 'job', k: 'pick', l: '正在做的事', o: Object.entries(LOAD).map(([a, b]) => [a, b[5]]), v: 'type' }],
    draw(g, S, D, C) { D.clear(g, '系統負載（示意）', LOAD[S.job][5]); const L = S.L || LOAD[S.job]; D.dial(g, 120, 150, 74, L[0], 0, 100, 'CPU', '%', { warn: 90 }); D.dial(g, 320, 150, 74, L[2], 0, 100, '顯示卡', '%', { warn: 95, c: C.vio }); D.dial(g, 520, 150, 74, L[1], 20, 100, 'CPU 溫度', '°C', { warn: 85, c: C.red }); D.bar(g, 40, 310, 250, L[3] / 100, '磁碟', Math.round(L[3]) + '%', C.green); D.bar(g, 350, 310, 250, L[4] / 100, '網路', Math.round(L[4]) + '%', C.blue); },
    status: S => `${LOAD[S.job][5]}：CPU ${LOAD[S.job][0]}%、顯示卡 ${LOAD[S.job][2]}%、磁碟 ${LOAD[S.job][3]}%、網路 ${LOAD[S.job][4]}%` },
  build(k, S) { const P = k.shared.pc = buildPC(k); return { tick(dt, t, on) { const T = LOAD[S.job], L = S.L ||= T.slice(); for (let i = 0; i < 5; i++) L[i] += (T[i] + (on ? Math.sin(t * 2.3 + i * 2) * 1.5 : 0) - L[i]) * Math.min(1, dt * 2); if (!k.shared.boot) { P.spin(dt, .4 + L[1] / 70); P.led.color.set(0x7dffb8); P.flow[0].update(dt, .1 + L[0] / 250); P.flow[1].update(dt, .1 + L[0] / 160); P.flow[2].update(dt, .05 + L[2] / 160); } } }; },
};
