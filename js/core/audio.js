// Tone.js 音效：第一次點擊後才載入
export class Sound {
  constructor() { this.on = true; this.music = true; this.T = null; this.last = {}; this.duck = false; }
  async start() {
    if (this.loading) return this.loading;
    return this.loading = new Promise(res => { const s = document.createElement('script'); s.src = 'vendor/tone.js'; s.onload = async () => { try { await this.init(window.Tone); } catch (e) { console.warn('音效未啟動', e); } res(); }; s.onerror = () => res(); document.head.append(s); });
  }
  async init(T) {
    await Promise.race([T.start(), new Promise(r => setTimeout(r, 1500))]); this.M = new T.Volume(this.on ? 0 : -80).toDestination();
    this.fx = new T.Volume(-10).connect(this.M); const rv = new T.Reverb({ decay: 1.6, wet: .16 }).connect(this.fx);
    this.pl = new T.Synth({ oscillator: { type: 'triangle' }, envelope: { attack: .002, decay: .12, sustain: 0, release: .1 } }).connect(rv);
    this.sq = new T.Synth({ oscillator: { type: 'square' }, envelope: { attack: .005, decay: .05, sustain: .6, release: .05 }, volume: -12 }).connect(this.fx);
    this.nz = new T.NoiseSynth({ noise: { type: 'white' }, envelope: { attack: .001, decay: .025, sustain: 0 }, volume: -8 }).connect(new T.Filter(2600, 'bandpass').connect(this.fx));
    this.fg = new T.Gain(0).connect(this.M); this.ff = new T.Filter(420, 'lowpass').connect(this.fg); this.fn = new T.Noise('brown').connect(this.ff); this.fn.start(); this.hum = new T.Oscillator(118, 'triangle'); this.hg = new T.Gain(0).connect(this.fg); this.hum.connect(this.hg).start();
    this.mv = new T.Volume(-31).connect(this.M); const mr = new T.Reverb({ decay: 5, wet: .5 }).connect(this.mv); this.pad = new T.PolySynth(T.Synth, { oscillator: { type: 'sine' }, envelope: { attack: 2, decay: 1, sustain: .7, release: 4 } }).connect(mr); this.bel = new T.Synth({ oscillator: { type: 'sine' }, envelope: { attack: .01, decay: 1.2, sustain: 0, release: 1 } }).connect(mr);
    const ch = [['C3', 'G3', 'E4', 'B4'], ['A2', 'E3', 'C4', 'G4'], ['F2', 'C3', 'A3', 'E4'], ['G2', 'D3', 'B3', 'A4']], sc = ['C5', 'D5', 'E5', 'G5', 'A5']; let i = 0;
    this.lp = new T.Loop(t => { if (!this.music) return; this.pad.triggerAttackRelease(ch[i++ % 4], 6.5, t, .5); for (let k = 0; k < 3; k++) this.bel.triggerAttackRelease(sc[Math.random() * 5 | 0], .3, t + 1 + k * 2 + Math.random(), .35); }, 8); this.lp.start(0); T.getTransport().start(); this.T = T;
  }
  mute(b) { this.on = !b; if (this.T) this.M.volume.rampTo(b ? -80 : 0, .1); }
  speaking(b) { if (!this.T || this.duck === b) return; this.duck = b; this.mv.volume.rampTo(b ? -40 : -31, .6); this.fx.volume.rampTo(b ? -17 : -10, .3); }
  fan(v) { if (!this.T) return; const n = performance.now(); if (n - (this.ft || 0) < 180) return; this.ft = n; this.fg.gain.rampTo(Math.min(.16, v * .13) * (this.duck ? .45 : 1), .4); this.ff.frequency.rampTo(260 + v * 900, .4); this.hum.frequency.rampTo(70 + v * 150, .4); this.hg.gain.rampTo(.05 * Math.min(1, v), .4); }
  play(n, o = {}) {
    if (!this.T || !this.on || document.hidden) return; const now = performance.now(), gap = { print: 90, seek: 60, tick: 60, key: 40 }[n] || 20; if (now - (this.last[n] || 0) < gap) return; this.last[n] = now; const t = this.T.now() + .01;
    try { switch (n) {
      case 'ui': this.pl.triggerAttackRelease('E5', .05, t, .35); break; case 'key': this.nz.triggerAttackRelease(.02, t, .9); break; case 'tick': this.pl.triggerAttackRelease('A5', .03, t, .25); break; case 'seek': this.nz.triggerAttackRelease(.012, t, .35); break; case 'print': this.nz.triggerAttackRelease(.06, t, .3); break;
      case 'plug': this.nz.triggerAttackRelease(.03, t, 1); this.pl.triggerAttackRelease('G3', .06, t + .03, .6); break; case 'ok': ['C5', 'E5', 'G5'].forEach((x, i) => this.pl.triggerAttackRelease(x, .12, t + i * .09, .6)); break; case 'bad': ['E4', 'C4'].forEach((x, i) => this.pl.triggerAttackRelease(x, .16, t + i * .14, .6)); break; case 'beep': this.sq.triggerAttackRelease(988, .16, t, .7); break;
      case 'tone': { const c = this.T.getContext().rawContext, N = c.sampleRate * 1.3 | 0, b = c.createBuffer(1, N, c.sampleRate), d = b.getChannelData(0), L = Math.pow(2, o.bits) / 2; for (let i = 0; i < N; i++) { const e = Math.min(1, i / 900, (N - i) / 4000); d[i] = Math.round(Math.sin(i / c.sampleRate * 6.28318 * o.f) * L) / L * e * o.v * .5; } const p = new this.T.Player(new this.T.ToneAudioBuffer(b)).connect(this.fx); p.start(t); p.onstop = () => p.dispose(); }
    } } catch { }
  }
}
