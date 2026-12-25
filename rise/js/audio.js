/* Звук: генератор бита на WebAudio. Рисунок ударных и баса зависит от жанра, темпа и трека. */
{
const P = { // k — бочка, s — снейр, h — хэт (16 шагов); w — тембр мелодии
  rap: ['x..x..x...x.....', '....x.......x...', 'x.x.x.x.x.x.x.x.', 'triangle'], trap: ['x......x..x.....', '........x.......', 'x.xxx.x.x.x.xxxx', 'sine'], drill: ['x..x......x..x..', '......x.....x...', 'x..x..x.x..x..x.', 'triangle'], plug: ['x.....x...x..x..', '........x.......', 'x.x.x.x.x.xxx.x.', 'sine'], rage: ['x..x..x.x..x....', '........x.......', 'xxx.x.x.xxx.x.xx', 'sawtooth'], hyperpop: ['x...x...x...x.x.', '....x.......x..x', '..x...x...x...x.', 'square'], cloud: ['x.........x.....', '........x.......', 'x...x...x...x.x.', 'sine'], emo: ['x.....x.x.......', '....x.......x...', 'x.x.x.x.x.x.x.x.', 'triangle'], pop: ['x...x...x...x...', '....x.......x...', '..x...x...x...x.', 'square'], rnb: ['x......x..x.....', '....x.......x...', 'x.xx..x.x.xx..x.', 'sine'], rock: ['x.....x.x.x.....', '....x.......x...', 'x.x.x.x.x.x.x.x.', 'sawtooth'], electronic: ['x...x...x...x...', '....x.......x...', '..x...x...x...xx', 'sawtooth'], alt: ['x.....x...x.....', '....x.......x...', 'x...x...x...x...', 'triangle'], exp: ['x..x.....x....x.', '.....x.....x....', 'x.xx.x..xx.x.xx.', 'square'] };
let ac, tm, on = null, buf;
UI.stop = () => { clearInterval(tm); on = null; if (ac) ac.suspend(); document.querySelectorAll('.playing').forEach(e => e.classList.remove('playing')) };
UI.playing = () => on;
UI.play = (key, g, bpm, seed) => {
  if (on == key) return UI.stop(); if (on) UI.stop();
  try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume() } catch { return UI.toast('Браузер не поддерживает звук.', 1) }
  if (!buf) { buf = ac.createBuffer(1, ac.sampleRate * .3, ac.sampleRate); const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1 }
  on = key; const [k, s, h, w] = P[g] || P.pop, H = G.u.hash('b' + seed), root = 45 + H % 9, sc = [0, 3, 5, 7, 10, 12, 15], st = 60 / bpm / (bpm > 125 ? 2 : 4) * (bpm > 125 ? .5 * 2 : 1), mel = Array.from({ length: 16 }, (_, i) => (H >>> (i % 13)) % 3 == 0 || i % 8 == 0 ? sc[(H >>> (i % 11)) % 7] : null), bass = [0, 0, [3, 5, -2, -4][H % 4], [5, 7, -2][H % 3]];
  const out = ac.createGain(); out.gain.value = .5; out.connect(ac.destination); let n = 0, t = ac.currentTime + .06; const hz = m => 440 * 2 ** ((m - 69) / 12);
  const env = (g, t, v, d) => { g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d) };
  const tone = (type, f, t, d, v, to) => { const o = ac.createOscillator(), g = ac.createGain(), l = ac.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = 1800; o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + .1); env(g, t, v, d); o.connect(l).connect(g).connect(out); o.start(t); o.stop(t + d) };
  const nz = (t, d, v, f) => { const b = ac.createBufferSource(), g = ac.createGain(), l = ac.createBiquadFilter(); b.buffer = buf; l.type = 'highpass'; l.frequency.value = f; env(g, t, v, d); b.connect(l).connect(g).connect(out); b.start(t); b.stop(t + d) };
  tm = setInterval(() => { while (t < ac.currentTime + .15) { const i = n % 16, bar = Math.floor(n / 16) % 4, r = root + bass[bar]; if (k[i] == 'x') { tone('sine', 140, t, .28, .8, 42); tone('sine', hz(r - 12), t, .42, .42) } if (s[i] == 'x') { nz(t, .17, .42, 1400); tone('triangle', 190, t, .1, .25) } if (h[i] == 'x') nz(t, .04, .13, 7500); if (mel[i] !== null) tone(w, hz(r + 24 + mel[i]), t, .34, w == 'sawtooth' || w == 'square' ? .07 : .16); t += st; if (++n > 16 * 16) { UI.stop(); return G.s && UI.render() } } }, 40);
};
UI.do.play = (x, el) => { const s = G.s.songs.find(q => q.id == x); UI.play('s' + x, s.g, s.bpm, s.cs); document.querySelectorAll('.playing').forEach(e => e.classList.remove('playing')); if (UI.playing()) el.classList.add('playing') };
}
