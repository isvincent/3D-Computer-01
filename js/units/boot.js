const ST = [['按下電源鍵', 'case', 0, '小開關接通，主機板請電源供應器開始供電'], ['電源穩定', 'psu', 120, '電壓穩定後送出「電源良好」訊號'], ['CPU 醒來', 'cpu', 180, 'CPU 從固定位址讀取 UEFI 韌體的第一條指令'], ['檢查記憶體', 'ram', 2400, '讀取規格、調整時序並測試，叫做記憶體訓練'], ['點亮畫面', 'gpu', 900, '初始化顯示功能，螢幕出現標誌'], ['尋找開機碟', 'ssd', 700, '依開機順序找到開機管理程式'], ['載入作業系統', 'ram', 5200, '核心、驅動程式與服務從 SSD 複製到記憶體'], ['登入畫面', 'gpu', 1500, '可以輸入密碼了']];
const F = { none: ['一切正常', 99], ram: ['記憶體沒插好', 3, '發出嗶聲或亮起 DRAM 除錯燈，請關機重插'], gpu: ['顯示卡沒供電', 4, '主機有轉但沒有畫面，檢查顯示卡電源線'], ssd: ['找不到開機碟', 5, '畫面顯示找不到開機裝置，檢查 SSD 與開機順序'], psu: ['電源沒接好', 1, '完全沒反應或轉一下就停，檢查 24 針與 8 針接頭'] };
const go = S => { S.i = 0; S.ms = 0; S.run = true; S.err = 0; S.beep = 0; };
export default {
  code: 'BOOT', name: '開機十秒鐘', en: 'Boot sequence', tag: '從按下電源鍵到登入畫面，每一步都是接力賽。', group: '整合應用', use: 0,
  steps: [
    { t: '第一棒：電源', say: '按下電源鍵，只是接通一個小開關。主機板收到訊號，通知電源供應器開始供電。等電壓都穩定了，電源供應器會送出一個「電源良好」的訊號。', p: 'psu', x: 0, set: { go: 1, i: 1, hold: 1 } },
    { t: '第二棒：韌體', say: 'CPU 一醒來，記憶體還是空的。它會到固定的位置，讀取主機板晶片裡的 UEFI 韌體，這是整臺電腦執行的第一個程式。', p: 'mb', x: 0, set: { i: 2, hold: 1 } },
    { t: '第三棒：自我檢查', say: 'UEFI 會檢查記憶體、顯示卡、鍵盤等硬體，叫做開機自我測試。第一次裝新記憶體時，光是調整時序就可能要幾分鐘，螢幕全黑請先耐心等一下。', p: 'ram', x: 0, set: { i: 3, hold: 1 } },
    { t: '第四棒：找到作業系統', say: '接著依照開機順序，在 SSD 上找到開機管理程式，把作業系統的核心搬進記憶體。這一步的快慢，主要看硬碟速度，所以換成 SSD 後開機會快很多。', p: 'ssd', x: 0, set: { i: 5, hold: 1 } },
    { t: '第五棒：桌面登場', say: '核心啟動驅動程式和各種服務，最後畫出登入畫面。整個過程大約十幾秒，CPU 已經執行了上百億個指令。', p: 'gpu', x: 0, set: { i: 7, hold: 1 } },
  ],
  parts: null,
  specs: [['UEFI', '取代舊式 BIOS 的開機韌體，支援大容量硬碟與安全開機'], ['POST', '開機自我測試'], ['進入設定', '開機時按 Del 或 F2（依廠牌而定）'], ['睡眠', '記憶體保持通電，幾秒就能恢復'], ['休眠', '把記憶體內容存到硬碟，完全不耗電，恢復較慢']],
  like: '像學校早上開門：警衛開電源，值日生檢查教室，再請老師進來，最後同學才開始上課。', myth: ['關機前按住電源鍵五秒最快。', '那是強制斷電，正在寫入的檔案可能損壞。只有完全當機時才這樣做。'],
  quiz: [{ q: 'CPU 通電後，最先執行的程式放在哪裡？', o: ['SSD 裡的作業系統', '主機板的 UEFI 晶片', '顯示卡'], a: 1, w: '記憶體一開始是空的，必須先從韌體晶片讀取。' }, { q: '主機有轉、但螢幕沒畫面，比較合理的第一步是？', o: ['立刻買新電腦', '檢查螢幕線、記憶體與顯示卡是否插好', '重灌作業系統'], a: 1, w: '還沒到作業系統，先檢查接線與插拔。' }],
  lab: { title: '開機診斷', hint: '選一個故障再按電源，看接力賽在哪一棒停下來。時間為示意值。', ctrl: [{ id: 'fault', k: 'pick', l: '製造故障', o: Object.entries(F).map(([a, b]) => [a, b[0]]), v: 'none' }, { id: 'pw', k: 'btn', l: '按下電源鍵', f: S => { S.hold = 0; go(S); } }],
    draw(g, S, D, C) { const i = S.i ?? -1, f = F[S.fault]; D.clear(g, '開機時間軸', ((S.ms || 0) / 1000).toFixed(1) + ' 秒'); ST.forEach((s, n) => { const y = 72 + n * 33, bad = S.err && n === i; g.fillStyle = bad ? '#7a2c22' : n < i ? '#14563f' : n === i ? '#7a5a1c' : '#0a3024'; g.fillRect(20, y - 14, 600, 29); D.t(g, `${n + 1}  ${s[0]}`, 34, y + 1, 18, n <= i ? C.ink : C.dim); D.t(g, bad ? '停在這裡' : n < i ? '完成' : n === i ? '進行中' : '', 606, y + 1, 16, bad ? C.red : n < i ? C.green : C.gold, 'right'); }); D.t(g, S.err ? f[2] : i < 0 ? '按下電源鍵開始' : S.done ? '開機完成' : ST[Math.min(7, i)][3], 320, 358, 19, S.err ? C.red : C.ink, 'center'); },
    status: S => S.err ? `停在第 ${S.i + 1} 棒「${ST[S.i][0]}」：${F[S.fault][2]}。` : S.done ? '開機完成。' : S.i >= 0 ? `${ST[Math.min(7, S.i)][0]}：${ST[Math.min(7, S.i)][3]}。` : '電腦目前關機。' },
  build(k, S) {
    S.i ??= -1; let hl = null;
    return { tick(dt, t, on) { const P = k.shared.pc; if (!P) return; if (S.go) { S.go = 0; S.err = 0; S.done = 0; } if (S.run) { S.done = 0; const f = F[S.fault][1]; S.sub = (S.sub || 0) + dt * 1000 * 1.6; if (S.i === f) { S.err = 1; S.run = false; S.sub = 0; k.changed(); if (S.fault === 'ram') { k.snd('beep'); setTimeout(() => k.snd('beep'), 350); setTimeout(() => k.snd('beep'), 700); } else k.snd('bad'); } else { const need = ST[S.i][2]; const st = Math.min(S.sub, need); S.ms = ST.slice(0, S.i).reduce((a, b) => a + b[2], 0) + st; if (S.sub > Math.max(700, need)) { S.sub = 0; if (S.i === 4) k.snd('beep'); if (S.i < 7) S.i++; else { S.run = false; S.done = 1; k.snd('ok'); } k.changed(); } } }
      const live = S.i >= 1 && !(S.err && S.fault === 'psu'); P.spin(dt, live ? 1.2 : 0); P.led.color.set(live ? (S.err ? 0xffb84a : 0x7dffb8) : 0x35463f); P.flow[0].visible = live; P.flow[1].visible = P.flow[2].visible = live && S.i >= 2; P.flow.forEach(f => f.update(dt, .35)); const want = S.i >= 0 ? ST[Math.min(7, S.i)][1] : null; if (on && want !== hl) { hl = want; k.highlight(want); } if (!on) hl = null; }, leave() { k.shared.pc.flow.forEach(f => f.visible = true); }, sound: () => ({ fan: S.i >= 1 ? .5 : 0 }) };
  },
};
