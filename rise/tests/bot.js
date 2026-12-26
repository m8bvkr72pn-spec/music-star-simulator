// Автоигрок: прогоняет карьеру и печатает баланс. node tests/bot.js [годы] [seed-имя]
global.window = global; const p = '../js/';
for (const f of ['data/geo', 'data/artists', 'data/misc', 'core', 'sim', 'actions', 'live', 'grow']) (0, eval)(require('fs').readFileSync(__dirname + '/' + p + f + '.js', 'utf8'));
const { u: U, d: D, act: A, sim: X } = G, T = f => { try { return f() } catch (e) { if (!/[а-я]/i.test(e.message)) throw e; T.e[e.message.slice(0, 40)] = (T.e[e.message.slice(0, 40)] || 0) + 1 } }; T.e = {};
const lang = process.argv[4] || 'uk', cc = process.argv[5] || 'UA:Киев';
G.create({ year: +process.argv[3] || 2021, slot: 1, first: 'А', last: 'Б', stage: 'Bot', birth: '2002-05-05', country: cc.slice(0, 2), city: cc, genre: 'trap', lang, langs: ['en'], money: 5000 });
const s = G.s, days = (+process.argv[2] || 2) * 365;
T(() => A.job('courier'));
for (let i = 0; i < days; i++) {
  if (s.job && s.pop > 32) A.quit(); const spend = s.money * .25;
  for (const m of [...s.inbox]) { if (m.k == 'event') T(() => A.choose(m, 0)); else if (m.k == 'int') T(() => A.interview(m, [0, 0, 0])); else if (m.k == 'brand' && m.d.rep < 0 || m.k == 'label' && i % 2) A.decline(m); else T(() => A.accept(m)) }
  const pop = s.pop; for (const t of DB.team) if (!s.team.includes(t.id) && s.money > X.teamCost(t) * 8) T(() => A.hire(t.id));
  const h = s.home + 1; if (h < 6 && s.money > DB.housing[h].cost * 20) T(() => A.house(h));
  const demos = s.songs.filter(x => x.st == 'demo'), st = [3, 2, 1, 0].find(k => A.P(DB.studios[k].cost) < spend) || 0, bt = ['top', 'producer', 'exclusive', 'lease'].find(k => A.P(DB.beats.find(b => b.id == k).cost) < spend * .5) || 'free';
  if (demos.length < 3 && s.energy > 45) T(() => A.record({ t: X.title(1), g: 'trap', sub: 'x', bpm: 140, len: 170, beat: bt, studio: st, l: i % 400 > 250 ? 'en' : lang, vocal: 'x', f: s.feats.filter(f => f.st == 'ok').map(f => f.a).slice(0, 1) }));
  const last = Math.max(0, ...s.releases.map(r => r.day)); if (demos.length && s.day - last > 28) { const x = demos.sort((a, b) => b.q - a.q)[0]; T(() => A.release({ type: 'single', title: '', tracks: [x.id], day: D.iso(s.day) })); T(() => A.pitch(x.id, 'sp')); T(() => A.pitch(x.id, 'am')); T(() => A.promote(x.id, Math.min(s.money * .2, 3e6))); if (spend > 9e3) T(() => A.clip(x.id, spend > 4e6 ? 'block' : spend > 4e5 ? 'pro' : spend > 7e4 ? 'mid' : 'diy')) }
  if (s.energy > 30) T(() => A.post({ pl: U.pick(['tt', 'ys']), type: 'trend', prod: spend > 1e5 ? 2 : spend > 5000 ? 1 : 0, song: s.songs.find(X.live)?.id, brand: s.brands.find(b => !b.ok)?.b }));
  for (const b of s.brands) if (!b.ok) T(() => A.post({ pl: b.pl, type: DB.postTypes[b.pl][0][0], prod: 0, brand: b.b }));
  if (i % 3 == 0 && s.energy > 25) T(() => A.stream({ cat: U.pick(A.twCats())[0], hrs: 2 })); if (!s.tw.aff) T(() => A.twAff()); if (i % 40 == 0) T(() => A.give(500));
  { const x = s.songs.find(x => x.clip && !x.cad && X.live(x)); if (x && i % 20 == 0 && spend > 3000) T(() => A.clipAd(x.id, { b: Math.min(spend * .2, 2e6), n: 7, fmt: U.pick(['feed', 'skip', 'shorts']), cc: '' })) } if (i % 15 == 0) for (const t of DB.talents) if (X.talPoints().free > X.tal(t.id)) T(() => A.talent(t.id)); if (!s.course && s.money > A.courseCost('vocal') * 5) T(() => A.course(U.pick(Object.keys(s.sk))));
  if (i % 9 == 0) for (const k in s.sk) if (s.money > A.trainCost(k) * 12) T(() => A.train(k));
  if (!s.yt.mon) T(() => A.monet()); if (i % 30 == 5) { const a = DB.artists.filter(a => X.featCost(a) < spend && X.npcPop(a) > s.pop).sort((a, b) => X.npcPop(b) - X.npcPop(a))[0]; if (a) T(() => A.feat(a.id, 1.2)) }
  if (i % 12 == 0 && s.shows.filter(x => !x.done && !x.off).length < 3 && s.pop > 14) { const cs = Object.entries(s.fc).sort((a, b) => b[1] - a[1]).slice(0, 5).map(x => x[0]).filter(c => c != 'RU'), c = DB.cities.filter(c => cs.includes(c.c)).sort(() => Math.random() - .5)[0], d = s.day + 25; if (c) T(() => A.book({ city: c.id, v: A.pickVenue(c.id, d), day: D.iso(d), price: X.fair(c.c), ad: Math.min(spend * .05, 2e5), len: 60, fill: 100 })) }
  if (i % 60 == 0 && s.fans > 2000) T(() => A.merch({ k: 'tee', n: Math.max(20, Math.round(s.fans * .004)), price: 900, des: 1 }));
  X.day(); for (const k of ['money', 'fans', 'hype', 'rep', 'energy', 'total']) if (!Number.isFinite(s[k])) throw new Error('NaN ' + k + ' ' + D.iso(s.day));
  if ((i + 1) % 91 == 0) { const sh = s.shows.filter(x => x.done && s.day - x.day < 91); console.log(D.iso(s.day), 'fans', U.num(s.fans), 'pop', s.pop.toFixed(0), X.status().name, '₴', U.num(s.money), 'rep', s.rep.toFixed(0), 'str/d', U.num(s.hist.at(-1).st), 'q', s.songs.filter(X.live).slice(-1)[0]?.q, 'shows', sh.map(x => x.sold + '/' + x.cap + (x.profit < 0 ? '-' : '+')).join(' '), 'aw', s.awards.length, 'ch', s.cnt.bestL, s.cnt.bestG) }
}
console.log(Object.entries(s.all).sort((a, b) => b[1] - a[1]).slice(0, 26).map(x => x[0] + ' ' + U.num(x[1])).join('; ')); console.log('save KB', JSON.stringify(s).length / 1024 | 0, 'twitch', U.num(s.tw.f), Math.round(s.tw.subs), 'given', U.num(s.sky.given), 'late', s.posts.filter(p => p.late).length, 'posts viral', s.posts.filter(p => p.vir).length); console.log(X.chart(s.a.c, 'sp', 8).map(r => r.n + ' - ' + r.t + ' ' + U.num(r.v)).join(' | ')); console.log(X.chart('W', 'sp', 50).filter((_, i) => i % 7 == 0).map(r => r.n + ' - ' + r.t + ' ' + U.num(r.v)).join(' | ')); console.log(Object.entries(s.fc).sort((a, b) => b[1] - a[1]).slice(0, 8).map(x => x[0] + U.num(x[1])).join(' '));
