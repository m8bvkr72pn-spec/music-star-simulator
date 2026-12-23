/* MUSIC STAR SIMULATOR — генеративный плеер (Web Audio): «прослушивание» своих треков */
'use strict';

const Player = {
  ctx: null, timer: null, track: null, step: 0, start: 0, playing: false, dur: 150,
  play(t) {
    try {
      if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (this.ctx.state === 'suspended') this.ctx.resume();
    } catch (e) { toast('Звук недоступен в этом браузере', 'bad'); return; }
    this.stop(true);
    this.track = t; this.step = 0; this.playing = true; this.start = Date.now();
    this.dur = trackDur(t);
    const g = GENRE_INFO[t.genre] || GENRE_INFO.Pop;
    const bpm = g.bpm; const stepMs = 60000 / bpm / 4;
    const r = srng(t.snd || (t.id + t.title));
    this.pattern = {
      kick: Array.from({length: 16}, (_, i) => i % 4 === 0 || (r() > .8 && i % 2 === 0)),
      snare: Array.from({length: 16}, (_, i) => i === 4 || i === 12 || (t.genre === 'Drill' && i === 11)),
      hat: Array.from({length: 16}, (_, i) => ['Trap', 'Drill', 'Phonk', 'Hyperpop'].includes(t.genre) ? (r() > .25) : i % 2 === 0),
      bass: Array.from({length: 16}, () => r() > .55 ? g.scale[Math.floor(r() * g.scale.length)] : null),
      lead: Array.from({length: 16}, () => r() > .6 ? g.scale[Math.floor(r() * g.scale.length)] + 12 * (r() > .5 ? 1 : 0) : null)
    };
    this.root = 45 + Math.floor(r() * 8);
    this.prog = [0, 5, 3, 7].map(x => (x + Math.floor(r() * 2)) % 12);
    this.vol = this.ctx.createGain(); this.vol.gain.value = 0.32; this.vol.connect(this.ctx.destination);
    this.timer = setInterval(() => this.tick(), stepMs);
    if (typeof onPlayerChange === 'function') onPlayerChange();
  },
  stop(silent) {
    clearInterval(this.timer); this.timer = null; this.playing = false;
    if (this.vol) { try { this.vol.disconnect(); } catch (e) {} this.vol = null; }
    if (!silent && typeof onPlayerChange === 'function') onPlayerChange();
  },
  toggle() { if (this.playing) this.stop(); else if (this.track) this.play(this.track); },
  freq(n) { return 440 * Math.pow(2, (n - 69) / 12); },
  tone(type, f, len, vol, attack = 0.005) {
    const c = this.ctx, t = c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g); g.connect(this.vol); o.start(t); o.stop(t + len + 0.02);
    return o;
  },
  noise(len, vol, hp) {
    const c = this.ctx, t = c.currentTime; const b = c.createBuffer(1, c.sampleRate * len, c.sampleRate); const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = c.createBufferSource(); s.buffer = b; const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp;
    const g = c.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    s.connect(f); f.connect(g); g.connect(this.vol); s.start(t);
  },
  tick() {
    if (!this.playing || !this.vol) return;
    const i = this.step % 16, bar = Math.floor(this.step / 16) % 4, p = this.pattern, c = this.ctx;
    const root = this.root + this.prog[bar];
    if (p.kick[i]) { const o = this.tone('sine', 120, 0.28, 0.9); o.frequency.exponentialRampToValueAtTime(42, c.currentTime + 0.12); }
    if (p.snare[i]) { this.noise(0.16, 0.35, 1500); this.tone('triangle', 190, 0.08, 0.2); }
    if (p.hat[i]) this.noise(0.04, i % 4 === 2 ? 0.16 : 0.08, 7000);
    if (p.bass[i] != null) this.tone(['Phonk', 'Trap', 'Drill'].includes(this.track.genre) ? 'sine' : 'sawtooth', this.freq(root - 12 + p.bass[i]), 0.3, 0.22);
    if (p.lead[i] != null && bar % 2 === 0 || (p.lead[i] != null && this.step > 64)) this.tone(this.track.genre === 'Phonk' ? 'square' : 'triangle', this.freq(root + 12 + p.lead[i]), 0.22, 0.07);
    if (i === 0) [0, 3, 7].forEach(k => this.tone('sine', this.freq(root + k), 1.6, 0.05, 0.08));
    this.step++;
    if (typeof onPlayerTick === 'function' && i % 4 === 0) onPlayerTick();
    if ((Date.now() - this.start) / 1000 > this.dur) this.stop();
  },
  progress() { return this.track ? clamp((Date.now() - this.start) / 1000 / this.dur, 0, 1) : 0; }
};
