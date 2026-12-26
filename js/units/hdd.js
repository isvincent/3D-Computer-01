export default {
  code: 'SATA_1', name: '傳統硬碟 HDD', en: 'Hard disk drive', tag: '讀寫頭懸浮在高速旋轉的磁碟上，間隙只有幾奈米。', group: '主機內部',
  steps: [
    { t: '電腦裡的唱盤', say: '傳統硬碟用磁性來記錄資料。磁碟片高速旋轉，讀寫頭在上方移動，很像唱盤，但讀寫頭完全不接觸碟面。', cam: [20, 32, 5.2], x: 0 },
    { t: '像鏡子一樣的碟片', say: '碟片是鋁或玻璃做的，表面鍍上極薄的磁性材料。常見轉速是每分鐘 7200 轉，一秒轉 120 圈。它比鏡子還平，任何灰塵都可能造成災難。', p: 'platter', x: .5 },
    { t: '飛在天上的讀寫頭', say: '碟片轉動帶起的氣流，讓讀寫頭浮在離碟面只有幾奈米的地方。這個距離，比一根頭髮的直徑小了上萬倍。運轉中受到撞擊，讀寫頭可能刮傷碟面。', p: 'arm', x: .4, set: { mode: 'rnd' } },
    { t: '音圈馬達', say: '手臂後方的線圈夾在強力磁鐵之間，通電就會轉動，原理和喇叭相同。它能在幾毫秒內，把讀寫頭移到指定的磁軌。', p: 'vcm', x: .7 },
    { t: '為什麼會慢', say: '找一筆資料要等兩件事：手臂移過去，平均大約 8 到 9 毫秒；再等資料轉到讀寫頭下面，7200 轉平均要等 4.17 毫秒。對 CPU 來說，這段時間足夠執行上千萬個指令。', p: 'arm', x: 0, set: { mode: 'rnd', rpm: 7200 } },
    { t: '還沒被淘汰', say: '傳統硬碟的優點是便宜又大容量，很適合備份、監視錄影和資料中心。重要的資料，記得至少留兩份以上，而且放在不同的地方。', cam: [-25, 26, 5.4], x: 0 },
  ],
  parts: { base: ['鑄鋁底座', '厚重底座可吸收震動。內部是潔淨空氣，部分大容量機種充填氦氣以減少阻力。'], platter: ['磁碟片', '每片兩面都能存資料，資料寫在同心圓的磁軌上。'], spindle: ['主軸馬達', '液態軸承的無刷馬達，轉速極穩定。'], arm: ['讀寫臂與讀寫頭', '最前端的滑塊比米粒還小，內含讀取與寫入元件。'], vcm: ['音圈馬達', '線圈與釹磁鐵，靠電磁力精準定位。'], pcb: ['控制電路板', '包含控制晶片、快取記憶體與 SATA 接頭。'], cover: ['上蓋', '在一般房間打開上蓋，灰塵掉進去硬碟就報銷了。'] },
  specs: [['常見轉速', '5400、7200 rpm'], ['平均旋轉延遲', '半圈的時間：7200 rpm 為 4.17 ms'], ['循序讀寫', '約 150 至 280 MB/s'], ['隨機讀取', '約 75 至 150 次／秒；SSD 可達數十萬次'], ['尺寸', '桌機 3.5 吋、筆電 2.5 吋']],
  like: '像在旋轉餐桌夾菜：手要先伸過去（尋軌），還要等想吃的菜轉到面前（旋轉延遲）。', myth: ['刪除檔案並清空資源回收桶，資料就完全消失。', '通常只是把空間標記成可使用，原本的內容還在，直到被新資料覆蓋。丟棄舊硬碟前要用專門方式抹除。'],
  quiz: [{ q: '7200 rpm 硬碟，平均旋轉延遲約？', o: ['8.33 毫秒', '4.17 毫秒', '0.1 毫秒'], a: 1, w: '一圈 60000 ÷ 7200 = 8.33 毫秒，平均等半圈。' }, { q: '為什麼 SSD 隨機讀取快那麼多？', o: ['沒有機械移動與等待旋轉', '容量比較大', '使用磁性材料'], a: 0, w: 'SSD 直接用電路選取位置，不必移動零件。' }],
  lab: { title: '硬碟等多久？', hint: '調整轉速和讀取方式，算出每秒能讀幾次。', ctrl: [{ id: 'rpm', k: 'pick', l: '轉速', o: [[5400, '5400'], [7200, '7200'], [15000, '15000']], v: 7200 }, { id: 'seek', k: 'range', l: '平均尋軌', min: 3, max: 15, step: .5, v: 8.5, u: 'ms' }, { id: 'mode', k: 'pick', l: '讀取方式', o: [['seq', '循序（一個大檔）'], ['rnd', '隨機（許多小檔）']], v: 'seq' }],
    calc(S) { const rot = 30000 / S.rpm, t = +S.seek + rot, io = 1000 / t; return { rot, t, io, mb: S.mode === 'seq' ? 210 * S.rpm / 7200 * (S.rpm > 9e3 ? .6 : 1) : io * 4 / 1000 }; },
    draw(g, S, D, C) { const r = this.calc(S); D.clear(g, '硬碟存取分析', S.rpm + ' rpm'); D.dial(g, 120, 145, 74, r.t, 0, 25, '平均等待', 'ms', { c: C.red }); D.dial(g, 320, 145, 74, r.io, 0, 250, '隨機次數', '次/秒', { c: C.gold }); D.dial(g, 520, 145, 74, r.mb, 0, 300, '傳輸速度', 'MB/s', { c: C.green }); const W = 560 / 25; D.t(g, '一次隨機讀取的時間組成', 40, 262, 16, C.dim); g.fillStyle = C.blue; g.fillRect(40, 278, S.seek * W, 30); g.fillStyle = C.vio; g.fillRect(40 + S.seek * W, 278, r.rot * W, 30); D.t(g, '尋軌 ' + (+S.seek).toFixed(1), 48, 294, 15, '#06231a'); D.t(g, '旋轉 ' + r.rot.toFixed(2), 44 + S.seek * W, 294, 13, '#06231a'); D.t(g, `讀 1000 個小檔：硬碟約 ${(r.t).toFixed(1)} 秒　SSD 約 0.1 秒`, 320, 346, 19, C.ink, 'center'); D.t(g, '30000 ÷ 轉速 ＝ 平均旋轉延遲（毫秒）', 320, 378, 15, C.dim, 'center'); },
    status(S) { const r = this.calc(S); return `平均等待 ${r.t.toFixed(2)} 毫秒，每秒約 ${Math.round(r.io)} 次隨機讀取，${S.mode === 'seq' ? '循序' : '隨機 4 KB'}速度約 ${r.mb.toFixed(r.mb < 10 ? 2 : 0)} MB/s。`; } },
  build(k, S) {
    const { box, cyl, tube, text, chip, m, grp, part, dyn, tor, ext, screw, THREE } = k, A = grp(k.root, 0, .85, 0, .62), U = {}, H = Math.PI / 2;
    { const s = grp(k.root); box(s, 1.6, .1, 1.6, m.darkmetal, 0, .06, 0, .03); box(s, .3, .7, .3, m.darkmetal, 0, .4, -.1); }
    const b = part('base', [0, 0, 0], A); const am = k.mat(0x5d666b, .5, .6); box(b, 3.4, .14, 2.5, am, 0, 0, 0, .04); for (const z of [-1.2, 1.2]) box(b, 3.4, .42, .1, am, 0, .2, z, .02); for (const x of [-1.65, 1.65]) box(b, .1, .42, 2.5, am, x, .2, 0, .02); [[-1.6, -1.15], [1.6, -1.15], [-1.6, 1.15], [1.6, 1.15]].forEach(p => screw(b, p[0], .41, p[1], .05)); box(b, .3, .2, .3, m.white, 1.35, .15, .95, .03);
    const pl = part('platter', [0, 1, 0], A, -.5, 0, 0); U.p = dyn(grp(pl)); for (const y of [.18, .3]) { cyl(U.p, 1.1, .022, m.mirror, 0, y, 0, { seg: 72 }); } const tk = text(U.p, '', 2.1, 2.1, {}, 0, .313, 0, -H); tk.material.map = k.canvasTex(512, 512, g => { g.strokeStyle = 'rgba(20,40,60,.16)'; for (let r = 70; r < 250; r += 9) { g.beginPath(); g.arc(256, 256, r, 0, 7); g.stroke(); } g.fillStyle = 'rgba(217,164,65,.5)'; g.beginPath(); g.moveTo(256, 256); g.arc(256, 256, 250, 0, .18); g.fill(); g.fillStyle = 'rgba(60,140,200,.35)'; g.beginPath(); g.moveTo(256, 256); g.arc(256, 256, 250, 2.2, 2.6); g.fill(); });
    const sp = part('spindle', [0, 1.5, 0], A, -.5, 0, 0); cyl(sp, .3, .1, m.steel, 0, .34, 0); for (let i = 0; i < 6; i++) cyl(sp, .035, .02, m.black, Math.cos(i * 1.047) * .2, .4, Math.sin(i * 1.047) * .2, { seg: 8 });
    const ar = part('arm', [.3, 1.3, .2], A, 1, 0, .72); U.a = dyn(grp(ar)); cyl(U.a, .2, .3, m.steel, 0, .24, 0); for (const y of [.24, .36]) { ext(U.a, [[-1.42, -.03], [-.2, -.13], [.1, -.1], [.1, .1], [-.2, .13], [-1.42, .03]], .02, m.alu, 0, y, 0).rotation.x = -H; box(U.a, .1, .03, .08, m.black, -1.44, y - .02, 0, .005); } tube(U.a, [[0, .42, 0], [-.6, .4, .05], [-1.38, .37, .01]], .01, m.copper, 20); ext(U.a, [[.1, -.1], [.62, -.32], [.7, 0], [.62, .32], [.1, .1]], .05, m.copper, 0, .26, 0).rotation.x = -H;
    const v = part('vcm', [.8, 1, .3], A, 1.38, 0, .5); for (const y of [.13, .4]) ext(v, [[-.22, -.5], [.18, -.45], [.24, .2], [-.1, .45], [-.3, .3]], .06, m.steel, 0, y, 0).rotation.x = -H;
    const pc = part('pcb', [0, -.8, 0], A); k.pcb(pc, 2.6, 1.6, 'green', 0, -.12, 0, .04); chip(pc, .5, .5, 'HDD CTRL', -.3, -.24, 0, .05); box(pc, .1, .16, .7, m.black, -1.72, -.02, -.3, .01);
    const c = part('cover', [0, 1.9, -.9], A); const ct = box(c, 3.35, .04, 2.45, k.mat(0xc3c8cc, .3, .8, { transparent: true, opacity: .28, depthWrite: false }), 0, .44, 0, .015); 
    U.d = k.flow(A, [[-.3, .4, .5], [.3, .5, .6], [1, .5, .6], [1.5, .2, .3], [1.7, -.1, -.1]], 10, 0x7dffb8, .035);
    let tgt = .1, wait = 0;
    return { tick(dt) { U.p.rotation.y += dt * (S.rpm / 60) * .16; wait -= dt; if (S.mode === 'rnd') { if (wait < 0) { tgt = -.02 + Math.random() * .52; wait = .12 + S.seek / 30 + Math.random() * .1; k.snd('seek'); } } else { tgt = .02 + ((performance.now() / 9000) % 1) * .46; } U.a.rotation.y = k.lerp(U.a.rotation.y, -tgt + .22, Math.min(1, dt * (S.mode === 'rnd' ? 24 : 6))); U.d.update(dt, S.mode === 'seq' ? .6 : .12); }, sound: () => ({ fan: S.rpm / 24000 }) };
  },
};
