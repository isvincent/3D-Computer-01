const CH = ['A', '5', 'Z', '@'];
const load = (S, v) => { S.bits = [...v.toString(2).padStart(8, '0')].map(Number); S.q = S.bits.slice(); };
export default {
  code: 'DIMM_A2', name: '記憶體 RAM', en: 'Random access memory', tag: '數百億個漏電的小水桶，每秒被補水十幾次以上。', group: '主機內部',
  steps: [
    { t: '電腦的工作桌面', say: '打開程式、開啟檔案，資料都會先從硬碟複製到記憶體，CPU 才能快速使用。桌面越大，能同時攤開的東西越多。關機後，桌面會清空。', cam: [20, 14, 5.4], x: 0 },
    { t: '一條記憶體的構造', say: '綠色電路板上排著幾顆黑色的 DRAM 晶片，底部金色接點叫金手指。中間的缺口不在正中央，就是為了防止你插反。DDR4 和 DDR5 的缺口位置不同，也不能混用。', p: 'finger', x: .3 },
    { t: '放大一個位元', say: '把晶片放大，每一個位元由一個電晶體加一個電容組成。電容有電代表 1，沒電代表 0。看到這八根透明柱子了嗎？八個位元合起來，就是一個位元組。', p: 'cells', x: .9, set: { ch: 'A' } },
    { t: '會漏電的水桶', say: '電容非常小，電會慢慢漏掉。所以記憶體必須不停重新整理，在電漏光之前補回去，標準大約是每 32 到 64 毫秒全部補一輪。這就是動態記憶體的「動態」兩個字的由來。', p: 'cells', x: .9, set: { refresh: false } },
    { t: '字元怎麼變成 0 和 1', say: '英文字母大寫 A，在 ASCII 編碼裡是 65 號，寫成二進位是 0100 0001。請到實驗分頁切換字元，或直接點每個位元，看看水位和字元怎麼變。', p: 'cells', x: .9, set: { refresh: true, ch: 'A' } },
    { t: '雙通道', say: '兩條記憶體插在正確的插槽，就像多開一條車道。DDR5-5600 單通道的理論頻寬是每秒 44.8 GB，雙通道就是 89.6 GB。', p: 'chips', x: .2 },
  ],
  parts: { pcb: ['電路板', '桌上型叫 DIMM，長 133 毫米；筆電用較短的 SO-DIMM。'], chips: ['DRAM 晶片', '一顆就有數十億到上百億個位元，多顆同時工作湊成 64 位元寬的資料。'], pmic: ['電源管理晶片', 'DDR5 把穩壓電路移到記憶體條上，供電更乾淨。'], spd: ['SPD 小晶片', '記錄容量、速度與時序，開機時主機板會讀取它來自動設定。'], finger: ['金手指', 'DDR4 與 DDR5 桌上型都是 288 個接點，但缺口位置不同。'], cells: ['記憶單元（放大）', '一個電晶體加一個電容，叫 1T1C。水位代表電容裡的電荷。'], sink: ['散熱片', '幫助均勻散熱，也保護晶片。一般使用並非必要。'] },
  specs: [['常見容量', '單條 8、16、32、48 GB'], ['DDR5-5600 單通道', '5600 MT/s × 8 Byte = 44.8 GB/s'], ['存取延遲', '約 70 至 100 奈秒，比 CPU 的 L1 快取慢約百倍'], ['重新整理週期', '一般溫度下 DDR4 為 64 ms、DDR5 為 32 ms'], ['1 GB', '記憶體常以 1024³ 位元組計算']],
  like: '像書桌：抽屜（硬碟）裡的東西要拿到桌上才能用。桌子太小，就得一直收收放放，工作就變慢。', myth: ['記憶體越大，電腦就越快。', '夠用之後再加大，幫助就很有限。真正變慢的時候，是記憶體不夠、系統開始借用硬碟空間。'],
  quiz: [{ q: 'DRAM 為什麼要一直重新整理？', o: ['電容會漏電', '避免過熱', '為了省電'], a: 0, w: '電荷會慢慢流失，必須定期讀出再寫回。' }, { q: '二進位 0100 0001 是十進位的多少？', o: ['41', '65', '129'], a: 1, w: '64 + 1 = 65，在 ASCII 中代表大寫 A。' }],
  lab: { title: '八個小水桶裝一個字元', hint: '點位元切換 0 和 1；關掉重新整理或電源，看電荷怎麼流失。漏電速度已放慢約一百倍。', ctrl: [{ id: 'ch', k: 'pick', l: '寫入字元', o: CH.map(c => [c, c]), v: 'A', f: S => load(S, S.ch.charCodeAt(0)) }, { id: 'bit', k: 'bits', l: '位元（128 → 1）' }, { id: 'refresh', k: 'tog', l: '重新整理', v: true }, { id: 'power', k: 'tog', l: '電源', v: true }],
    draw(g, S, D, C) { if (!S.q) load(S, 65); D.clear(g, '記憶單元電荷', S.power ? S.refresh ? '重新整理中' : '停止重新整理' : '斷電'); let v = 0; S.q.forEach((q, i) => { const x = 40 + i * 72, b = q > .5 ? 1 : 0; v += b << (7 - i); g.fillStyle = '#0f4232'; g.fillRect(x, 74, 54, 150); g.fillStyle = q > .5 ? C.gold : '#8a5a3a'; g.fillRect(x, 224 - 150 * q, 54, 150 * q); g.strokeStyle = C.red; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(x - 4, 149); g.lineTo(x + 58, 149); g.stroke(); g.setLineDash([]); D.t(g, String(b), x + 27, 246, 26, C.ink, 'center', 1); D.t(g, String(128 >> i), x + 27, 60, 14, C.dim, 'center', 1); }); D.t(g, '判讀門檻', 622, 149, 12, C.red, 'right'); const c = v > 32 && v < 127 ? String.fromCharCode(v) : '（不可見字元）'; D.t(g, `十進位 ${v}`, 150, 310, 30, C.ink, 'center', 1); D.t(g, `十六進位 ${v.toString(16).toUpperCase().padStart(2, '0')}`, 330, 310, 20, C.dim, 'center', 1); D.t(g, c, 520, 312, c.length > 1 ? 20 : 54, C.gold, 'center', c.length === 1); D.t(g, '電荷高於門檻讀成 1，低於門檻讀成 0', 320, 372, 16, C.dim, 'center'); S.val = v; },
    status: S => { const v = S.val ?? 65, c = v > 32 && v < 127 ? `，對應字元 ${String.fromCharCode(v)}` : ''; return `目前讀出 ${v}${c}。${S.power ? S.refresh ? '電荷定期補滿，資料穩定。' : '沒有重新整理，電荷漏到門檻以下就會變成 0。' : '斷電後資料消失。'}`; } },
  build(k, S) {
    const { box, cyl, text, chip, smd, m, grp, part, inst, G, glow, dyn, THREE } = k, A = grp(k.root, 0, .1, 0), U = {}, H = Math.PI / 2; if (!S.q) load(S, 65);
    const B = grp(A, 0, .85, -.35, H - .12); const p = part('pcb', [0, 0, 0], B); k.pcb(p, 3.7, 1.15, 'green', 0, 0, 0, .06); smd(p, 60, 3.4, .16, 0, .01, .3, 6, .03); { const st = grp(k.root, 0, 0, -.35); box(st, 3.9, .16, .34, m.black, 0, .1, .07, .03); for (const x of [-1.95, 1.95]) box(st, .1, .5, .2, m.light, x, .3, .05, .03); }
    const c = part('chips', [0, .35, 0], B); for (let i = 0; i < 8; i++) chip(c, .36, .5, 'DDR5\n16Gb', -1.6 + i * .42 + (i > 3 ? .26 : 0), 0, -.16, .07);
    const pm = part('pmic', [0, .6, 0], B); chip(pm, .2, .2, 'PMIC', 0, 0, -.28, .05); const sp = part('spd', [0, .5, 0], B); chip(sp, .12, .1, '', 0, 0, .04, .04);
    const f = part('finger', [0, 0, .5], B); const l = []; for (let i = 0; i < 72; i++) if (i !== 38 && i !== 39) l.push([-1.78 + i * .05, .006, .5]); inst(f, G.box(.032, .008, .14), m.gold, l); box(f, .06, .08, .12, m.dark, .14, -.02, .54);
    const h = part('sink', [0, -.45, 0], B); box(h, 3.72, .06, .95, m.red, 0, -.1, -.1, .02); for (let i = 0; i < 5; i++) box(h, 3.5, .02, .05, m.dark, 0, -.14, -.4 + i * .14);
    const ce = part('cells', [0, .35, .35], A, 0, 1.75, .35); box(ce, 3, .06, .5, m.dark, 0, -.02, 0, .02); box(ce, 3.1, .04, .04, m.copper, 0, .06, .3); U.w = []; U.bt = [];
    for (let i = 0; i < 8; i++) { const x = -1.3 + i * .37; cyl(ce, .125, .75, k.m.glass, x, .5, 0, { open: true }); k.tor(ce, .125, .012, m.gold, x, .88, 0, H); k.tor(ce, .125, .012, m.gold, x, .13, 0, H); box(ce, .2, .1, .14, m.blue, x, .05, .16, .02); cyl(ce, .012, .14, m.copper, x, .08, .28, { rx: H }); const w = cyl(ce, .11, 1, glow(0xffc64a).clone(), x, 0, 0); w.userData.dyn = true; U.w.push(w); text(ce, String(128 >> i), .24, .12, { mono: true, color: '#f0b94a' }, x, .03, .262); }
    U.beam = k.flow(A, [[-1.2, 1.1, -.1], [-.9, 1.5, .2], [-.4, 1.9, .5]], 8, 0xffd45e, .03);
    return { tick(dt, t) { S.pulse = Math.max(0, (S.pulse || 0) - dt * 3); S.ra = (S.ra || 0) + dt; for (let i = 0; i < 8; i++) { if (!S.power) S.q[i] *= Math.exp(-dt * 2.5); else S.q[i] *= Math.exp(-dt * .16); const q = Math.max(.012, S.q[i]), w = U.w[i]; w.scale.y = q * .72; w.position.y = .14 + q * .36; w.material.color.set(S.q[i] > .5 ? 0xffc64a : 0x9a5a34); if (S.pulse > 0) w.material.color.lerp(new THREE.Color(0xffffff), S.pulse * .6); } if (S.ra > .7) { S.ra = 0; if (S.power && S.refresh) { S.q = S.q.map(q => q > .5 ? 1 : 0); S.pulse = 1; } } U.beam.visible = (k.unit.X || 0) > .4; U.beam.update(dt, .3); } };
  },
};
