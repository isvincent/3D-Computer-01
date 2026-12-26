export default {
  code: 'CPU_FAN', name: 'CPU 散熱器', en: 'CPU cooler', tag: '把指甲大小的熱源，攤開到整疊鋁片上。', group: '主機內部',
  steps: [
    { t: '為什麼一定要散熱', say: 'CPU 用掉的電，幾乎全部變成熱。120 瓦的熱集中在比硬幣還小的晶片上，單位面積的發熱量比電熱爐還高。沒有散熱器，幾秒內就會自動降速或關機。', cam: [28, 14, 5.4], x: 0 },
    { t: '導熱膏填滿縫隙', say: '兩塊看起來很平的金屬，放大看其實坑坑洞洞，中間卡著空氣，而空氣很不會導熱。導熱膏的任務就是把空氣趕走，薄薄一層就好，不是越多越好。', p: 'base', x: .6, set: { paste: true } },
    { t: '熱導管的祕密', say: '銅管裡不是實心，而是有一點點水和毛細結構，並且抽成低壓。水在熱端蒸發，帶著熱跑到冷端凝結，再沿毛細結構流回來。這樣傳熱，比同樣粗的實心銅快很多倍。', p: 'pipes', x: .5 },
    { t: '鰭片增加面積', say: '幾十片薄鋁片，把接觸空氣的面積增加到桌面那麼大。面積越大，熱越容易交給空氣。', p: 'fins', x: .4 },
    { t: '風扇與轉速控制', say: '風扇把熱空氣推走，換冷空氣進來。主機板會依溫度調整轉速，這叫 PWM 控制。請到實驗把功率拉高、轉速降低，看看溫度碰到上限時會發生什麼事。', p: 'fan', x: .5, set: { w: 200, rpm: 600 } },
  ],
  parts: { base: ['銅底座', '直接壓在 CPU 上蓋。出廠時有保護貼膜，安裝前記得撕掉。'], pipes: ['熱導管', '利用水的蒸發與凝結搬運熱量，不需要用電。'], fins: ['鋁鰭片', '厚度約 0.4 毫米，間距太密會讓風吹不過去。'], fan: ['風扇', '四條線：接地、12 伏特、轉速回報、PWM 調速。'], clip: ['扣具', '提供平均的壓力。鎖螺絲要對角慢慢輪流鎖，避免壓力不均。'], cpu: ['CPU', '熱源本體。紅色越深代表溫度越高。'] },
  specs: [['熱傳路徑', '晶片→上蓋→導熱膏→銅底→熱導管→鰭片→空氣'], ['導熱係數（W/m·K）', '空氣約 0.026、導熱膏約 4 至 12、鋁約 200 出頭、銅約 400'], ['保護溫度', '多數桌上型 CPU 約 90 至 105 °C 開始降速'], ['其他方式', '一體式水冷用水把熱帶到遠處的排，最後仍靠空氣散熱'], ['計算式', '晶片溫度 ≈ 室溫 ＋ 功率 × 熱阻']],
  like: '像跑完步的人：流汗蒸發帶走熱（熱導管），張開手臂增加面積（鰭片），再吹電風扇。', myth: ['水冷一定比空冷涼。', '高階空冷和入門水冷表現常常差不多，關鍵是散熱面積、風量和安裝是否正確。'],
  quiz: [{ q: '導熱膏最主要的作用是？', o: ['製造低溫', '填補縫隙、趕走空氣', '黏住散熱器'], a: 1, w: '它不會製冷，只是讓熱更順利地通過接合面。' }, { q: '室溫 26 度，熱阻 0.3，功率 100 瓦，晶片約幾度？', o: ['56 度', '30 度', '126 度'], a: 0, w: '26 ＋ 100 × 0.3 = 56 度。' }],
  lab: { title: '別讓 CPU 過熱', hint: '調整功率與轉速，也試試忘了塗導熱膏。碰到 95 °C，CPU 會自動降速。', ctrl: [{ id: 'w', k: 'range', l: 'CPU 功率', min: 15, max: 250, step: 5, v: 95, u: 'W' }, { id: 'rpm', k: 'range', l: '風扇轉速', min: 0, max: 2000, step: 50, v: 1100, u: 'rpm' }, { id: 'paste', k: 'tog', l: '有塗導熱膏', v: true }],
    calc(S) { const R = .11 + (S.paste ? .04 : .32) + .2 * Math.pow(600 / Math.max(110, S.rpm), .7), T = 26 + S.w * R; return { R, T: Math.min(T, 95), thr: T > 95, w: T > 95 ? 69 / R : S.w }; },
    draw(g, S, D, C) { const r = this.calc(S), T = S.T || 40, H = S.hist || []; D.clear(g, '散熱監控', r.thr && T > 92 ? '已降速！' : '全速'); D.dial(g, 120, 150, 76, T, 20, 105, '晶片溫度', '°C', { warn: 90, c: C.gold }); D.dial(g, 310, 150, 76, S.rpm, 0, 2000, '風扇', 'rpm', { c: C.blue }); D.dial(g, 505, 150, 76, r.thr && T > 92 ? r.w / S.w * 100 : 100, 0, 100, '維持效能', '%', { c: C.green });
      g.strokeStyle = C.line; g.strokeRect(24, 268, 592, 92); g.strokeStyle = 'rgba(255,106,85,.6)'; const y = v => 360 - (v - 20) / 85 * 92; g.beginPath(); g.moveTo(24, y(95)); g.lineTo(616, y(95)); g.stroke(); g.strokeStyle = C.gold; g.lineWidth = 2.5; g.beginPath(); H.forEach((v, i) => g[i ? 'lineTo' : 'moveTo'](24 + i * 592 / 120, y(v))); g.stroke(); D.t(g, `熱阻 ${r.R.toFixed(2)} °C/W　溫度 ≈ 26 + ${Math.round(r.w)} × ${r.R.toFixed(2)}`, 320, 382, 16, C.dim, 'center'); },
    status(S) { const r = this.calc(S); return r.thr ? `碰到 95 °C 上限，CPU 會自動降到約 ${Math.round(r.w)} W 保護自己。` : `穩定後約 ${r.T.toFixed(0)} °C，可以維持全速。`; } },
  build(k, S) {
    const { box, cyl, tube, fan, fanFrame, m, grp, part, dyn, THREE } = k, A = grp(k.root, 0, .1, 0, 0, -.45), U = {}, H = Math.PI / 2;
    const c = part('cpu', [0, 0, 0], A); k.pcb(c, 2.5, 1.9, 'green', 0, .04, 0); box(c, 1.05, .05, 1.05, m.black, 0, .07, 0); box(c, .85, .06, .85, m.alu, 0, .11, 0, .02); U.hot = new THREE.MeshStandardMaterial({ color: 0xc3c8cc, metalness: .6, roughness: .4, emissive: 0xff3a10, emissiveIntensity: 0 }); const hb = box(c, .7, .05, .7, U.hot, 0, .15, 0, .02); hb.userData.keep = true;
    const b = part('base', [0, .35, 0], A); box(b, .85, .14, .85, m.copper, 0, .25, 0, .02); const ps = box(b, .6, .012, .6, m.light, 0, .172, 0, .005); ps.userData.dyn = true; U.paste = ps;
    const cl = part('clip', [0, .5, .3], A); for (const z of [-.5, .5]) { box(cl, 1.4, .05, .1, m.steel, 0, .34, z, .01); for (const x of [-.65, .65]) { cyl(cl, .05, .34, m.steel, x, .2, z, { seg: 12 }); cyl(cl, .04, .1, m.black, x, .4, z, { seg: 10 }); } }
    const p = part('pipes', [0, .55, 0], A); U.fl = []; for (let i = 0; i < 4; i++) { const z = -.3 + i * .2, w = .52 + (i % 2) * .16; tube(p, [[-w, 2.75, z * 1.35], [-w, 1, z * 1.35], [-w * .9, .45, z], [-w * .4, .27, z], [0, .26, z], [w * .4, .27, z], [w * .9, .45, z], [w, 1, z * 1.35], [w, 2.75, z * 1.35]], .055, m.copper, 60); for (const s of [-1, 1]) U.fl.push(k.flow(A, [[0, .3, z], [s * w * .9, .5, z], [s * w, 1, z * 1.35 + .07], [s * w, 2.7, z * 1.35 + .07]], 9, 0xff9a5c, .04)); }
    const f = part('fins', [0, 1.05, 0], A); for (let i = 0; i < 26; i++) box(f, 1.7, .014, 1, m.alu, 0, .92 + i * .072, 0); box(f, 1.72, .05, 1.02, m.black, 0, 2.8, 0, .02);
    const fp = part('fan', [0, .4, 1.1], A); fanFrame(fp, 1.8, .3, m.black, 0, 1.82, .68); U.fan = fan(fp, .82, 9, m.beige, 0, 1.82, .7); 
    U.air = [k.flow(A, [[-.5, 1.4, 2], [-.5, 1.4, .8], [-.5, 1.4, -.6], [-.6, 1.6, -1.6]], 14, 0x7ccbff, .04, { wob: .22 }), k.flow(A, [[.5, 2.2, .4], [.5, 2.2, -.7], [.5, 2.5, -1.8]], 14, 0xff8a5c, .04, { wob: .22 })];
    return { tick(dt) { const r = k.unit.lab.calc(S); S.T ??= 40; S.T += (r.T - S.T) * Math.min(1, dt * (.35 + S.rpm / 4000)); (S.ha = (S.ha || 0) + dt) > .25 && (S.ha = 0, (S.hist ||= []).push(S.T), S.hist.length > 120 && S.hist.shift()); U.fan.userData.turn(dt * S.rpm / 60 * 2.4); U.hot.emissiveIntensity = k.clamp((S.T - 35) / 60) * 1.6; U.paste.visible = S.paste; U.fl.forEach(f => f.update(dt, .08 + S.w / 500)); U.air.forEach(f => { f.visible = S.rpm > 60; f.update(dt, S.rpm / 2600); }); }, sound: () => ({ fan: S.rpm / 2200 }) };
  },
};
