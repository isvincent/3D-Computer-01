// 語音：逐句朗讀；沒有中文語音或靜音時，用字數計時讓字幕照樣前進
export class Speech {
  constructor() { this.rate = 1; this.on = true; this.voice = ''; this.id = 0; this.S = window.speechSynthesis; this.S?.getVoices(); if (this.S) this.S.onvoiceschanged = () => this.onvoices?.(); }
  voices() { const v = this.S?.getVoices() || [], tw = v.filter(x => /zh[-_]?(TW|Hant)/i.test(x.lang)); return tw.length ? tw : v.filter(x => /^zh|cmn/i.test(x.lang)); }
  split(t) { return t.match(/[^。？！]+[。？！]?/g) || [t]; }
  say(text, { from = 0, line, done } = {}) {
    this.stop(); const id = ++this.id, L = this.split(text); let i = from;
    const next = () => { if (id !== this.id) return; if (i >= L.length) { this.active = false; this.onstate?.(false); done?.(); return; } this.pos = i; const s = L[i++]; line?.(s.trim(), i - 1, L.length); const wait = Math.max(1200, s.length * 225 / this.rate); const vs = this.voices(); let end = false; const fin = () => { if (end || id !== this.id) return; end = true; clearTimeout(this.tm); setTimeout(next, 160); };
      if (this.on && this.S && vs.length) { const u = new SpeechSynthesisUtterance(s.replace(/I\/O/g, 'I O')); u.lang = 'zh-TW'; u.voice = vs.find(v => v.name === this.voice) || vs.find(v => /natural|online|hsiao|雅婷|google/i.test(v.name)) || vs[0]; u.rate = this.rate; u.onend = fin; u.onerror = e => { if (!['interrupted', 'canceled'].includes(e.error)) this.tm = setTimeout(fin, wait); }; this.u = u; this.S.speak(u); this.S.resume(); this.tm = setTimeout(fin, wait * 2.4 + 4000); } else this.tm = setTimeout(fin, wait); };
    this.active = true; this.onstate?.(true); next();
  }
  stop() { this.id++; clearTimeout(this.tm); this.S?.cancel(); if (this.active) { this.active = false; this.onstate?.(false); } }
}
