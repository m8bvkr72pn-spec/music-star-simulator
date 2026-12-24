/* MUSIC STAR SIMULATOR — игровой движок: состояние, экономика, симуляция дней */
var D = DATA;
var S = null;
const SAVE_KEY = 'mss_save_v1';
const R = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const RI = (a, b) => Math.floor(R(a, b + 1));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => Math.round(n).toLocaleString('ru-RU');
const money = n => (n < 0 ? '−' : '') + fmt(Math.abs(n)) + ' ₴';
const short = n => { n = Math.round(n); const a = Math.abs(n); if (a >= 1e9) return (n / 1e9).toFixed(a >= 1e10 ? 0 : 1).replace('.', ',') + ' млрд'; if (a >= 1e6) return (n / 1e6).toFixed(a >= 1e7 ? 0 : 1).replace('.', ',') + ' млн'; if (a >= 1e4) return Math.round(n / 1e3) + ' тыс'; return fmt(n); };
const smoney = n => (n < 0 ? '−' : '') + short(Math.abs(n)) + ' ₴';
const MON = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
const MONF = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
const WD = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
const startYear = () => (S && S.startY) || 2027;
const dateOf = d => new Date(startYear(), 0, 1 + d);
const dstr = d => { const x = dateOf(d); return x.getDate() + ' ' + MON[x.getMonth()] + ' ' + x.getFullYear(); };
const dshort = d => { const x = dateOf(d); return x.getDate() + ' ' + MON[x.getMonth()]; };
const uid = () => Math.random().toString(36).slice(2, 9);
const city = id => D.CITIES.find(c => c.id === id);
const venue = id => D.VENUES.find(v => v.id === id);
const artist = id => D.ARTISTS.find(a => a.id === id);
const song = id => S.songs.find(s => s.id === id);
const album = id => S.albums.find(a => a.id === id);
const labelOf = id => D.LABELS.find(l => l.id === id);
const hasTeam = r => S.team.some(t => t.role === r);
const released = () => S.songs.filter(s => s.st === 'rel');
const totalStreams = () => S.songs.reduce((a, s) => a + s.tot, 0);
const totalFoll = () => S.foll.ig + S.foll.tt + S.foll.tg + S.foll.yt + (S.foll.tw || 0);
const beatOf = id => D.BEATS.find(b => b.id === id) || (S.tw && S.tw.beats.find(b => 'own_' + b.id === id) ? (b => ({ id, n: 'Свой бит «' + b.n + '»', cost: 0, q: b.q }))(S.tw.beats.find(b => 'own_' + b.id === id)) : D.BEATS[1]);
const homeCity = () => city(S.p.city);
const isUA = () => S.p.country === 'Украина';

const LANG_GEO = {
  ua: { UA: .85, RU: .02, EU: .10, US: .02, AS: .01 },
  ru: { UA: .15, RU: .70, EU: .10, US: .03, AS: .02 },
  en: { UA: .08, RU: .05, EU: .42, US: .35, AS: .10 },
  mix: { UA: .45, RU: .10, EU: .30, US: .10, AS: .05 }
};
const REG_LANG = { UA: 'ua', RU: 'ru', EU: 'en', US: 'en', AS: 'en', INT: 'en' };
const FL = { UA: { UA: 1200, RU: 20000, EU: 9000, US: 42000, AS: 30000 }, RU: { RU: 6000, EU: 15000, US: 45000, AS: 25000 }, EU: { EU: 6000, US: 32000, AS: 28000 }, US: { US: 9000, AS: 42000 }, AS: { AS: 12000 } };
const flight = (a, b) => (FL[a] && FL[a][b]) ?? FL[b][a];
const TOPS = { UA: 120000, RU: 400000, GL: 6000000, VI: 100, AL: 150000 };
const CHART_N = { UA: 'Украина Top 100', RU: 'Россия Top 100', GL: 'Global Top 100', VI: 'Viral Charts', AL: 'Альбомный чарт' };

/* ---------- новая игра ---------- */
function newGame(p) {
  const c = city(p.city);
  const geo = { UA: .04, RU: .04, EU: .04, US: .04, AS: .04 };
  geo[c.r] = .84;
  const sk = { vocal: 14 + RI(0, 6), lyrics: 14 + RI(0, 6), stage: 14 + RI(0, 6) };
  sk[p.strong] += 15;
  const trends = {}; D.GENRES.forEach(g => trends[g] = R(0.85, 1.15));
  trends['Phonk'] *= 1.1; trends['Drill'] *= 1.05;
  S = {
    v: 1, day: 0, startY: p.year || 2027, p, money: p.capital, energy: 100, fans: 0, fanGeo: geo, pop: 0, rep: 12, auth: 0, hype: 0, ml: 0,
    skills: sk, foll: { ig: RI(20, 80), tt: 0, tg: 0, yt: 0, tw: 0 },
    songs: [], albums: [], concerts: [], tours: [], gigs: [], offers: [], pending: [], news: [], tx: [], posts: [],
    ach: {}, hist: [], d28: [], shop: {}, team: [], contract: null, label: null, feats: {}, featCd: {},
    trends, charts: {}, sponsors: [], awards: [], hits: 0, flags: {}, vouchers: {}, vacation: 0, rev: { str: 0, con: 0, other: 0 },
    stats: { concerts: 0, soldouts: 0, tickets: 0, posts: 0 }, lastPost: 0, nominated: {}, battle: null, cancelled: 0
  };
  migrate(S);
  initCharts();
  news(`${p.alias} начинает музыкальную карьеру в городе ${c.n}. Впереди — путь от нуля до мировой сцены.`, 'me');
  addTx(p.capital, 'Стартовый капитал');
  S.pending.push({ type: 'welcome', d: {} });
  pushHist();
}

function npcEntry(k) {
  const pool = k === 'UA' ? D.NPC.UA : k === 'RU' ? D.NPC.RU : k === 'AL' ? [...D.NPC.GL, ...D.NPC.UA] : D.NPC.GL.concat(k === 'VI' ? D.NPC.UA : []);
  const t = Math.random() < .5 ? pick(D.WORDS) : pick(D.WORDS) + ' ' + pick(D.WORDS);
  return { a: pick(pool), t, v: 0, age: 0 };
}
function initCharts() {
  ['UA', 'RU', 'GL', 'VI', 'AL'].forEach(k => {
    S.charts[k] = Array.from({ length: 100 }, (_, i) => { const e = npcEntry(k); e.v = TOPS[k] * Math.pow(i + 1, -0.5) * R(.9, 1.1); e.age = RI(1, 120); return e; }).sort((a, b) => b.v - a.v);
  });
}

/* ---------- модификаторы ---------- */
function mods() {
  const m = { social: 1, demand: 1, travel: 1, quality: 0, nego: 0, scandal: 1, show: 0, offers: 1 };
  if (S.shop.ring) m.social += .05;
  if (S.shop.camera) m.social += .2;
  if (S.shop.chain) m.social += .05;
  if (S.shop.car) m.social += .1;
  if (S.shop.laptop) m.quality += 3;
  if (S.shop.jet) m.travel *= .4;
  S.team.forEach(t => {
    if (t.role === 'manager') { m.demand += .1; m.offers += .35; }
    if (t.role === 'booker') m.demand += .15;
    if (t.role === 'pr') { m.scandal *= .5; m.social += .15; }
    if (t.role === 'smm') m.social += .25;
    if (t.role === 'lawyer') m.nego += .15;
    if (t.role === 'tourm') m.travel *= .75;
    if (t.role === 'engineer') m.quality += 4;
    if (t.role === 'stylist') { m.social += .1; m.show += 3; }
  });
  return m;
}
const maxEnergy = () => 100 + (S.shop.trainer ? 15 : 0) + (S.shop.house ? 10 : 0);
function useEnergy(n) {
  if (S.vacation > 0) { toast('Ты в отпуске — отдыхай!', 'y'); return false; }
  if (S.energy < n) { toast(`Не хватает энергии (нужно ${n}). Пропусти день или купи энергетик.`, 'r'); return false; }
  S.energy -= n; return true;
}
function spend(n, label) {
  if (S.money < n) { toast(`Недостаточно денег: нужно ${money(n)}`, 'r'); return false; }
  S.money -= n; if (n > 0) addTx(-n, label); return true;
}
function earn(n, label, cat = 'other') { S.money += n; if (Math.abs(n) >= 1) addTx(n, label); if (S.rev[cat] != null) S.rev[cat] += n; }
function addTx(amt, label) { S.tx.unshift({ day: S.day, amt: Math.round(amt), label }); if (S.tx.length > 300) S.tx.length = 300; }
function news(text, type = 'ind') { S.news.unshift({ day: S.day, text, type }); if (S.news.length > 250) S.news.length = 250; }
function addSkill(k, n) { S.skills[k] = clamp(S.skills[k] + n * (100 - S.skills[k]) / 100, 0, 100); }

/* ---------- качество трека ---------- */
function homeQ() { return S.shop.home ? 58 : S.shop.mic ? 35 : 0; }
function calcQuality(o) {
  const beat = beatOf(o.beat), prod = D.PRODUCERS.find(p => p.id === o.prod), rec = D.RECS.find(r => r.id === o.rec), mix = D.MIXES.find(m => m.id === o.mix);
  const recQ = rec.id === 'home' ? homeQ() : rec.q;
  const sk = S.skills, gs = ['R&B', 'Pop', 'Hyperpop', 'Rock'].includes(o.g) ? sk.vocal * .55 + sk.lyrics * .25 + sk.stage * .2 : sk.lyrics * .5 + sk.vocal * .3 + sk.stage * .2;
  let q = beat.q * .22 + prod.q * .17 + recQ * .15 + mix.q * .13 + gs * .28 + 5 + mods().quality;
  if (o.feat) { const A = artist(o.feat); q += 3 + (A.g === o.g ? 3 : 0) + (A.friend ? 3 : 0); }
  return clamp(q, 1, 99);
}
function studioCost(o) {
  const v = S.vouchers.prod ? 0.5 : 1;
  const f = (arr, id) => arr.find(x => x.id === id).cost;
  return beatOf(o.beat).cost + f(D.PRODUCERS, o.prod) * v + f(D.RECS, o.rec) + f(D.MIXES, o.mix) + f(D.COVERS, o.cover);
}
function songGeo(lang, featId) {
  const base = { ...LANG_GEO[lang] };
  const g = {};
  const fw = S.fans > 200 ? .45 : .15;
  for (const k in base) g[k] = base[k] * (1 - fw) + S.fanGeo[k] * fw;
  if (featId) { const A = artist(featId), fg = LANG_GEO[A.friend ? lang : REG_LANG[A.sc]]; for (const k in g) g[k] = g[k] * .7 + fg[k] * .3; }
  const sum = Object.values(g).reduce((a, b) => a + b, 0);
  for (const k in g) g[k] /= sum;
  return g;
}
function platShares(g, video) {
  const adj = D.GENRE_PLAT[g] || {}, ps = {};
  let sum = 0;
  for (const k in D.PLATFORMS) { ps[k] = D.PLATFORMS[k].share * (adj[k] || 1) * R(.85, 1.15) * (k === 'yt' && video ? 1 + video * .2 : 1); sum += ps[k]; }
  for (const k in ps) ps[k] /= sum;
  return ps;
}
const durF = s => { const t = s.dur || 180; return t < 120 ? 1.14 : t < 150 ? 1.08 : t <= 210 ? 1.03 : t <= 240 ? 1 : t <= 300 ? .92 : t <= 360 ? .84 : .76; };
const durQ = t => t < 105 ? -4 : t < 130 ? -2 : t <= 300 ? 0 : t <= 360 ? 1 : 2;
function createSong(o, ov = {}) {
  const cost = ov.cost ?? studioCost(o), need = ov.en ?? 30;
  if (!o.title.trim()) { toast('Придумай название трека', 'r'); return null; }
  if (o.rec === 'home' && !homeQ()) { toast('Для домашней записи купи микрофон в Магазине', 'r'); return null; }
  if (o.rec === 'own' && !S.shop.ownstudio) { toast('У тебя пока нет своей студии', 'r'); return null; }
  if (o.feat && !(S.feats[o.feat] > 0)) { toast('Сначала договорись с артистом о фите', 'r'); return null; }
  if (S.energy < need) { toast(`Запись отнимает ${need} энергии — отдохни`, 'r'); return null; }
  const ownB = o.beat.startsWith('own_') ? S.tw.beats.find(b => 'own_' + b.id === o.beat) : null;
  if (o.beat.startsWith('own_') && (!ownB || ownB.excl)) { toast('Этот бит уже продан эксклюзивно', 'r'); return null; }
  if (!spend(cost, `Студия: «${o.title}»`)) return null;
  useEnergy(need);
  if (S.vouchers.prod && o.prod !== 'none') S.vouchers.prod = 0;
  const dur = clamp(Math.round(+o.dur || 180), 60, 420);
  const q = clamp((ov.q ?? calcQuality(o) + R(-7, 7)) + durQ(dur), 1, 99);
  if (o.feat) S.feats[o.feat]--;
  const s = {
    id: uid(), title: o.title.trim().slice(0, 40), g: o.g, lang: o.lang, beat: o.beat, prod: o.prod, rec: o.rec, mix: o.mix, cover: o.cover, cs: +o.cs, hue: +o.hue,
    feat: o.feat || null, q: Math.round(q), st: 'draft', made: S.day, rel: null, promo: 0, mom: 0, boost: 1, viral: 1, video: 0, presave: 0,
    str: { sp: 0, am: 0, sc: 0, ytm: 0, yt: 0, tt: 0 }, tot: 0, daily: 0, prev: 0, best: 0, hist: [], rev: 0, geo: null, ps: null, rank: {}, peak: {}, hit: false, cert: 0, alb: null, diss: o.diss || null, dur, snips: ov.snips || null
  };
  if (ov.presave) s.presave = Math.min(2, ov.presave);
  if (ownB) ownB.used = (ownB.used || 0) + 1;
  S.songs.unshift(s);
  addSkill('lyrics', .8); addSkill('vocal', .6);
  if (o.beat === 'free' && Math.random() < .12) { s.q = Math.max(1, s.q - 8); news(`Бит из «${s.title}» уже использовали сотни артистов — слушатели заметили.`, 'me'); }
  return s;
}
function releaseSong(s, promoId = 0, opts = {}) {
  if (s.st === 'rel') return;
  const pr = D.PROMOS[promoId] || D.PROMOS[0];
  const cov = D.COVERS.find(c => c.id === s.cover).f;
  const lab = S.contract ? labelOf(S.contract.label).promo * (S.contract.promoMul || 1) : 1;
  s.st = 'rel'; s.rel = S.day; s.geo = songGeo(s.lang, s.feat); s.ps = platShares(s.g, s.video);
  s.mom = (6 + s.q * .45) * cov * Math.max(pr.f, s.promo || 1) * lab * (1 + Math.min(s.presave, 2)) * (1 + S.hype / 40) * (opts.leak ? 1.4 : 1) * (S.lift || 1);
  if (s.feat) { const A = artist(s.feat); s.mom *= 1 + A.pop / 120; S.auth = clamp(S.auth + A.pop / 30, 0, 100); }
  if (S.contract) S.contract.delivered++;
  s.boost = 1.3;
  news(`Вышел новый ${s.alb ? 'трек с проекта' : 'сингл'} ${S.p.alias}${s.feat ? ' feat. ' + artist(s.feat).n : ''} — «${s.title}».`, 'me');
  if (isUA() && (s.lang === 'ru' || (s.feat && artist(s.feat).sc === 'RU'))) {
    S.rep = clamp(S.rep - 4, 0, 100);
    S.fans *= 0.97;
    news(`Часть украинской аудитории негативно отреагировала на «${s.title}» (русский язык или фит с артистом российской сцены).`, 'bad');
  }
  if (s.q < 30) news(`Критики разнесли «${s.title}»: «сырое сведение, слабые куплеты».`, 'bad');
  if (s.q >= 80) { S.rep = clamp(S.rep + 2, 0, 100); news(`Музыкальные блогеры хвалят «${s.title}» — «один из сильнейших релизов месяца».`, 'good'); }
}

/* ---------- симуляция трека за день ---------- */
function simSong(s, m) {
  const a = S.day - s.rel, q = s.q, trend = S.trends[s.g] || 1;
  const ceil = Math.pow(10, q / 17) * (1 + S.hype / 60) * trend * (s.ceilM || 1) * (S.lift || 1);
  const g = a < 45 ? .93 + q / 700 : .975 + q / 9000;
  s.mom *= g * R(.95, 1.05);
  if (s.mom > ceil) s.mom = s.mom * .9 + ceil * .1;
  if (a < 90 && Math.random() < Math.pow(q / 100, 4) * .05) {
    s.boost = Math.max(s.boost, R(1.8, 4));
    news(`Редакторы стриминга добавили «${s.title}» в крупный плейлист.`, 'good');
  }
  s.boost = 1 + (s.boost - 1) * .93;
  s.viral = 1 + (s.viral - 1) * (s.bo && S.day - s.bo < 30 ? .95 : .9);
  const fanPart = S.fans * .03 * (q / 60) * (Math.exp(-a / 12) + .08 * Math.exp(-a / 200));
  let featPart = 0;
  if (s.feat) { const A = artist(s.feat); featPart = Math.pow(10, A.pop / 13) * .01 * Math.exp(-a / 25) * (.5 + q / 100); }
  const vid = s.video ? D.VIDEOS[s.video - 1].f : 1;
  let d = (fanPart + s.mom + featPart) * s.boost * s.viral * vid * trend * durF(s) * R(.9, 1.1);
  d = Math.max(0, Math.round(d));
  let rev = 0;
  for (const k in s.ps) { const x = d * s.ps[k]; s.str[k] += x; rev += x * D.PLATFORMS[k].rate; }
  s.prev = s.daily; s.daily = d; s.tot += d; s.best = Math.max(s.best, d);
  s.hist.push(d); if (s.hist.length > 60) s.hist.shift();
  const cert = s.tot >= 1.5e9 ? 3 : s.tot >= 1.5e8 ? 2 : s.tot >= 7.5e7 ? 1 : 0;
  if (cert > s.cert) { s.cert = cert; news(`«${s.title}» получает ${['', 'золотой', 'платиновый', 'бриллиантовый'][cert]} статус!`, 'good'); S.rep = clamp(S.rep + 3, 0, 100); S.auth = clamp(S.auth + 4, 0, 100); }
  return { d, rev, nf: d * .0022 * (.5 + q / 100) / (1 + S.fans / 1.5e7) };
}

function cuts() {
  if (S.contract) return 1 - S.contract.share;
  return 0.9; // дистрибьютор 10%
}

/* ---------- концерты ---------- */
function refPrice(v) { const c = city(v.city); return c.m * (100 + S.pop * 18) * (v.tier === 'stadium' ? 1.25 : v.tier === 'arena' ? 1.1 : 1); }
function demand(vid, price, ad, tour, day, skip) {
  const v = venue(vid), c = city(v.city), m = mods();
  const regSize = D.CITIES.filter(x => x.r === c.r).reduce((a, x) => a + x.s, 0);
  const local = (S.fans * .15 + S.ml * .01) * S.fanGeo[c.r] * Math.sqrt(c.s / regSize);
  const casual = Math.pow(S.pop / 10, 3) * c.s * (.3 + S.fanGeo[c.r]) * .5;
  const walk = v.tier === 'bar' ? c.s * 15 : v.tier === 'club' ? c.s * 8 : 0;
  let P = (local + casual + walk) * (1 + .35 * Math.log10(1 + ad / 1000)) * (1 + S.hype / 100) * m.demand * (tour ? 1.1 : 1) * (1 + ((S.lift || 1) - 1) * .5);
  if (isUA() && c.r === 'RU') P *= .5;
  const near = S.concerts.filter(x => x.city === c.id && x.st !== 'cancel' && x.id !== skip && Math.abs(x.day - (day ?? S.day)) < 60).length;
  P /= 1 + near * .7;
  const pf = clamp(Math.pow(refPrice(v) / Math.max(price, 1), 1.5), .03, 3);
  return Math.max(0, P * pf);
}
function travelCost(cid) {
  const c = city(cid), h = homeCity(), ppl = 3 + S.team.length;
  if (c.id === h.id) return 0;
  const per = c.r === h.r ? (h.r === 'UA' ? 1200 : FL[h.r] ? flight(h.r, h.r) : 6000) : flight(h.r, c.r);
  const hotel = Math.ceil(ppl / 2) * 2 * 2500 * c.m;
  return Math.round((per * ppl + hotel) * mods().travel);
}
function prodCost(v) { const c = city(v.city); return Math.round(v.cap * D.TIER[v.tier].prod * c.m); }
function busyDay(day) { return S.concerts.some(c => c.st === 'sched' && c.day === day) || S.gigs.some(g => g.st === 'sched' && g.day === day); }
function bookConcert(o) {
  const v = venue(o.v);
  if (!v) return toast('Выбери площадку', 'r');
  if (v.req > S.pop) return toast(`Нужна популярность ${v.req}+`, 'r');
  if (o.price < 50 || o.price > v.maxPrice) return toast(`Цена билета: от 50 до ${money(v.maxPrice)}`, 'r');
  if (o.day < S.day + 3) return toast('Концерт можно назначить минимум через 3 дня', 'r');
  if (busyDay(o.day)) { if (!o.silent) toast(`${dstr(o.day)} уже занят`, 'r'); return false; }
  const dep = Math.round(v.rent * .3);
  if (!spend(dep + o.ad, `Бронь: ${v.n}, ${city(v.city).n}`)) return false;
  const c = { id: uid(), v: v.id, city: v.city, day: o.day, booked: S.day, price: o.price, ad: o.ad, sold: 0, st: 'sched', luck: R(.82, 1.18), tour: o.tour || null, dep, res: null };
  S.concerts.push(c);
  S.concerts.sort((a, b) => a.day - b.day);
  if (!o.silent) { toast(`Концерт назначен: ${v.n}, ${dstr(o.day)}`, 'g'); news(`${S.p.alias} объявляет концерт: ${v.n} (${city(v.city).n}), ${dstr(o.day)}.`, 'me'); }
  return c;
}
function cancelConcert(id) {
  const c = S.concerts.find(x => x.id === id); if (!c || c.st !== 'sched') return;
  const v = venue(c.v);
  c.st = 'cancel';
  const hit = 2 + (c.sold / v.cap) * 4;
  S.rep = clamp(S.rep - hit * mods().scandal, 0, 100); S.hype = Math.max(0, S.hype - 5); S.cancelled++;
  news(`${S.p.alias} отменил концерт в ${v.n} (${city(v.city).n}). Билеты возвращены: ${fmt(c.sold)} шт. Фанаты недовольны.`, 'bad');
  toast('Концерт отменён. Депозит и реклама не возвращаются.', 'y');
}
function performConcert(c) {
  const v = venue(c.v), ct = city(v.city), m = mods();
  const fill = c.sold / v.cap;
  const rating = Math.round(clamp(35 + S.skills.stage * .45 + (S.energy - 50) * .15 + m.show + R(-10, 14) + (fill > .9 ? 5 : 0) + (released().length ? 3 : -10), 5, 100));
  S.energy = Math.max(0, S.energy - 30);
  const ticket = c.sold * c.price * .85;
  const merch = S.shop.merch ? c.sold * R(.12, .22) * ct.m * 550 * .5 : 0;
  const rest = v.rent - c.dep, prod = prodCost(v), sec = Math.round(c.sold * 20 * ct.m), trav = travelCost(v.city);
  const costs = rest + prod + sec + trav;
  const profit = ticket + merch - costs;
  earn(ticket, `Билеты: ${v.n} (${fmt(c.sold)} шт.)`, 'con');
  if (merch) earn(merch, `Мерч: ${v.n}`, 'con');
  S.money -= costs; addTx(-costs, `Расходы на шоу: аренда, продакшн, охрана${trav ? ', перелёт и отель' : ''}`);
  const nf = c.sold * (.25 + rating / 250);
  addFans(nf, ct.r);
  S.hype = clamp(S.hype + fill * 4 + rating / 40, 0, 100);
  S.rep = clamp(S.rep + (rating - 50) / 15, 0, 100);
  addSkill('stage', 1.2);
  S.stats.concerts++; S.stats.tickets += c.sold;
  const so = c.sold >= v.cap * .99;
  if (so) { S.stats.soldout = 1; S.stats.soldouts++; }
  if (v.tier === 'stadium' && fill > .5) S.flags.stadium = true;
  c.st = 'done'; c.res = { fill, rating, ticket, merch, costs, profit, nf };
  const react = rating >= 85 ? 'Публика в экстазе — видео с шоу разлетаются по сети' : rating >= 70 ? 'Отличное шоу, зал пел каждое слово' : rating >= 50 ? 'Нормальный концерт без сюрпризов' : 'Слабое выступление: звук и подача разочаровали';
  news(`${so ? 'СОЛД-АУТ! ' : ''}${S.p.alias} выступил в ${v.n} (${ct.n}): ${fmt(c.sold)} зрителей, ${Math.round(fill * 100)}% зала. ${react}.`, so || rating >= 70 ? 'good' : rating < 50 ? 'bad' : 'me');
  S.pending.push({ type: 'concertRes', d: { id: c.id } });
  if (c.tour) checkTour(c.tour);
}
function checkTour(tid) {
  const t = S.tours.find(x => x.id === tid); if (!t) return;
  const cs = S.concerts.filter(c => c.tour === tid);
  if (cs.every(c => c.st !== 'sched') && !t.done) {
    t.done = true;
    const regs = new Set(cs.filter(c => c.st === 'done').map(c => city(c.city).r));
    if (regs.size >= 3) S.flags.world = true;
    const prof = cs.reduce((a, c) => a + (c.res ? c.res.profit - c.dep - c.ad : 0), 0);
    news(`Тур ${t.name} завершён: ${cs.filter(c => c.st === 'done').length} шоу, ${fmt(cs.reduce((a, c) => a + (c.st === 'done' ? c.sold : 0), 0))} зрителей, итог ${money(prof)}.`, 'good');
    S.auth = clamp(S.auth + regs.size * 2, 0, 100);
  }
}
function addFans(n, reg) {
  if (n <= 0) return;
  const old = S.fans, nw = old + n;
  for (const k in S.fanGeo) S.fanGeo[k] = (S.fanGeo[k] * old + (k === reg ? n : 0)) / nw;
  S.fans = nw;
}
function addFansGeo(n, geo) {
  if (n <= 0) return;
  const old = S.fans, nw = old + n;
  for (const k in S.fanGeo) S.fanGeo[k] = (S.fanGeo[k] * old + n * geo[k]) / nw;
  S.fans = nw;
}

/* ---------- альбомы ---------- */
function albumQ(a) { const tr = a.tracks.map(song).filter(Boolean); return tr.length ? tr.reduce((x, s) => x + s.q, 0) / tr.length : 0; }
function releaseAlbum(a) {
  a.st = 'rel'; a.rel = S.day;
  a.tracks.map(song).forEach(s => { if (s.st !== 'rel') releaseSong(s, a.promo || 0); else s.boost = Math.max(s.boost, 1.6); s.alb = a.id; });
  const q = albumQ(a);
  S.rep = clamp(S.rep + (q - 50) / 8, 0, 100); S.auth = clamp(S.auth + a.tracks.length / 2, 0, 100);
  S.hype = clamp(S.hype + 10, 0, 100);
  news(`${S.p.alias} выпускает ${typeName(a.type)} «${a.title}» (${a.tracks.length} треков). Средняя оценка критиков: ${Math.round(q)}/100.`, q >= 70 ? 'good' : 'me');
}
const typeName = t => ({ EP: 'EP', LP: 'альбом', DLX: 'делюкс-альбом', COL: 'совместный альбом' }[t] || t);

/* ---------- популярность ---------- */
function updPop(tot) {
  S.d28.push(tot); if (S.d28.length > 28) S.d28.shift();
  const avg = S.d28.reduce((a, b) => a + b, 0) / S.d28.length;
  S.ml = avg * 5;
  const sp = clamp((Math.log10(S.ml + 1) - 2) * 100 / 6.3, 0, 100);
  const tgt = Math.min(100, sp * .88 + Math.log10(totalFoll() + 1) * 1.6 + S.hype * .05);
  S.pop = clamp(S.pop + (tgt - S.pop) * .04, 0, 100);
}

/* ---------- день ---------- */
function tick() {
  S.day++;
  const m = mods();
  S.energy = Math.min(maxEnergy(), S.energy + 35 + (S.shop.house ? 5 : 0));
  if (S.vacation > 0) S.vacation--;
  syncFriend();
  if (typeof tickWork === 'function') tickWork();
  if (typeof tickSnips === 'function') tickSnips();
  if (typeof tickWar === 'function') tickWar();
  if (S.day % 365 === 0) { S.p.age++; news(`У ${S.p.alias} день рождения: ${S.p.age}!`, 'me'); }
  // тренды жанров
  D.GENRES.forEach(g => { S.trends[g] = clamp(S.trends[g] * R(.985, 1.016), .6, 1.6); });
  if (S.day % 30 === 0) { const hot = Object.entries(S.trends).sort((a, b) => b[1] - a[1])[0][0]; news(`Тренд месяца: ${hot} набирает слушателей на всех платформах.`, 'ind'); }
  // релизы
  S.songs.filter(s => s.st === 'sched' && s.rel <= S.day).forEach(s => { s.st = 'draft'; releaseSong(s, s.promoId || 0); });
  S.albums.filter(a => a.st === 'sched' && a.rel <= S.day).forEach(releaseAlbum);
  // шанс прорыва: один бросок в день на всю карьеру
  const cand = released().filter(x => !x.bo && x.q >= 35 && S.day - x.rel >= 1 && S.day - x.rel < 150);
  if (cand.length && (S.breakouts || 0) < 3 && Math.random() < (S.breakouts ? .004 : .011) * (1 + S.hype / 80) * Math.min(1.5, .7 + cand.length * .1)) {
    let w = cand.reduce((t, x) => t + x.q * x.q, 0) * Math.random();
    breakout(cand.find(x => (w -= x.q * x.q) <= 0) || cand[0]);
  }
  // стриминг
  let tot = 0, rev = 0, nf = 0;
  const geoGain = { UA: 0, RU: 0, EU: 0, US: 0, AS: 0 };
  released().forEach(s => { const r = simSong(s, m); tot += r.d; rev += r.rev; nf += r.nf; for (const k in geoGain) geoGain[k] += r.nf * s.geo[k]; });
  if (nf > 0) { const sum = nf; for (const k in geoGain) geoGain[k] /= sum; addFansGeo(nf, geoGain); }
  const net = rev * cuts();
  // доход по трекам (для статистики)
  released().forEach(s => { let r = 0; for (const k in s.ps) r += s.daily * s.ps[k] * D.PLATFORMS[k].rate; s.rev += r * cuts(); });
  if (net >= 1) earn(net, `Роялти со стриминга (${short(tot)} прослушиваний)`, 'str');
  else S.money += net;
  // продажи альбомов
  S.albums.filter(a => a.st === 'rel').forEach(a => {
    const age = S.day - a.rel, q = albumQ(a);
    const x = Math.round(S.fans * .0006 * (q / 60) * (Math.exp(-age / 20) + .05) * (a.type === 'DLX' ? 1.2 : 1) * R(.8, 1.2));
    a.sales += x; a.sh.push(x); if (a.sh.length > 30) a.sh.shift();
    const r = x * 200 * .6 * cuts();
    a.rev += r; if (r >= 1) earn(r, `Продажи «${a.title}» (${fmt(x)} шт.)`, 'str');
  });
  // онлайн-мерч
  if (S.shop.merch && S.fans > 100) { const x = S.fans * .00004 * R(.5, 1.5); const r = x * 600 * .45; if (r >= 1) earn(r, `Онлайн-мерч (${fmt(x)} шт.)`, 'other'); }
  if (S.shop.ownstudio) earn(2500, 'Аренда твоей студии другим артистам', 'other');
  // соцсети пассивно
  const fs = tot * .0008 * m.social / (1 + totalFoll() / 1e8), pp = Math.pow(S.pop / 20, 2) * m.social;
  S.foll.ig += fs * .35 + pp * R(.5, 1.5); S.foll.tt += fs * .35 + pp * R(.5, 2); S.foll.yt += fs * .15 + pp * R(.2, 1); S.foll.tg += fs * .15 + pp * R(.2, .8);
  if (S.day - S.lastPost > 14) for (const k in S.foll) S.foll[k] *= .998;
  S.hype *= .95;
  updPop(tot);
  // концерты
  S.concerts.filter(c => c.st === 'sched').forEach(c => {
    const v = venue(c.v);
    const E = demand(c.v, c.price, c.ad, c.tour, c.day, c.id) * c.luck;
    if (c.day > S.day) {
      const lead = Math.max(1, c.day - c.booked), f = 1 - Math.pow((c.day - S.day) / lead, 1.5);
      const tgt = Math.min(v.cap, E * f);
      if (tgt > c.sold) c.sold = Math.round(tgt);
    } else {
      c.sold = Math.round(Math.min(v.cap, Math.max(c.sold, E * R(.95, 1.02))));
      performConcert(c);
    }
  });
  // фестивали
  S.gigs.filter(g => g.st === 'sched' && g.day <= S.day).forEach(performGig);
  // контракт
  if (S.contract && S.day >= S.contract.end) endContract();
  // свой лейбл
  if (S.label) simLabel();
  // ежемесячно
  if (S.day % 30 === 0) monthly();
  // предложения
  S.offers = S.offers.filter(o => { if (o.exp < S.day) { if (o.type === 'label') news(`Лейбл ${labelOf(o.d.label).n} отозвал предложение — ты не ответил вовремя.`, 'ind'); return false; } return true; });
  genOffers(m);
  genEvents(m);
  // чарты
  if (typeof tickTwitch === 'function') tickTwitch();
  if (typeof tickPosts === 'function') tickPosts();
  if (typeof tickTix === 'function') tickTix();
  updCharts();
  checkAch();
  pushHist();
}
function pushHist() {
  const last = S.d28.length ? S.d28[S.d28.length - 1] : 0;
  S.hist.push({ d: S.day, m: Math.round(S.money), f: Math.round(S.fans), s: last, p: +S.pop.toFixed(1) });
  if (S.hist.length > 400) S.hist.shift();
}
function monthly() {
  const sal = S.team.reduce((a, t) => a + t.sal, 0);
  if (sal) { S.money -= sal; addTx(-sal, `Зарплаты команды (${S.team.length} чел.)`); }
  S.sponsors = S.sponsors.filter(sp => {
    if (S.day - S.lastPost > 10) { S.rep = clamp(S.rep - 2, 0, 100); news(`${sp.brand} разорвал контракт: ${S.p.alias} не публиковал контент.`, 'bad'); return false; }
    earn(sp.pay, `Спонсор: ${sp.brand}`, 'other'); sp.left--;
    if (sp.left <= 0) { news(`Спонсорский контракт с ${sp.brand} успешно завершён.`, 'ind'); return false; }
    return true;
  });
  if (S.label) { const lb = S.label; const c = lb.promo; if (c) { S.money -= c; addTx(-c, `Промо-бюджет лейбла ${lb.name}`); } }
  if (S.money < -50000) { S.rep = clamp(S.rep - 3, 0, 100); news(`Слухи: у ${S.p.alias} долги. Коллекторы звонят менеджерам.`, 'bad'); }
}

/* ---------- лейбл ---------- */
function signContract(o) {
  const L = labelOf(o.label);
  S.contract = { label: o.label, share: o.share, adv: o.adv, owe: o.owe, delivered: 0, start: S.day, end: S.day + o.months * 30, promoMul: 1 };
  earn(o.adv, `Аванс от ${L.n}`, 'other');
  S.flags.signed = true;
  S.auth = clamp(S.auth + 6, 0, 100);
  news(`${S.p.alias} подписывает контракт с ${L.n}! Аванс ${money(o.adv)}, срок ${o.months} мес.`, 'good');
}
function endContract() {
  const c = S.contract, L = labelOf(c.label);
  if (c.delivered < c.owe) {
    const pen = Math.round(c.adv * .5 * (1 - c.delivered / c.owe));
    S.money -= pen; addTx(-pen, `Штраф ${L.n}: не выполнен план релизов`);
    news(`Контракт с ${L.n} истёк. План релизов не выполнен (${c.delivered}/${c.owe}) — штраф ${money(pen)}.`, 'bad');
  } else news(`Контракт с ${L.n} успешно завершён. Ты снова независимый артист.`, 'good');
  S.contract = null;
}
function buyout() {
  const c = S.contract; const L = labelOf(c.label);
  const left = (c.end - S.day) / (c.end - c.start);
  const cost = Math.round(c.adv * (1 + left));
  if (!spend(cost, `Выкуп контракта у ${L.n}`)) return;
  news(`${S.p.alias} выкупил себя у ${L.n} за ${money(cost)}.`, 'ind');
  S.contract = null;
}
function simLabel() {
  const lb = S.label;
  let inc = 0;
  lb.artists.forEach(a => {
    a.pop = clamp(a.pop + R(-.3, .4) * (a.tal / 50) + (lb.promo / 1e6) * .2, 0, 100);
    const st = Math.pow(10, a.pop / 18) * R(.7, 1.3) * (1 + lb.promo / 3e5);
    a.str += st;
    const r = st * .09 * .5;
    a.rev += r; inc += r;
  });
  if (inc >= 1) earn(inc, `Доход лейбла ${lb.name} (${lb.artists.length} арт.)`, 'other');
  if (Math.random() < .004 * lb.artists.length) { const a = pick(lb.artists); a.pop = clamp(a.pop + 8, 0, 100); news(`Артист лейбла ${lb.name} ${a.n} выстрелил с новым синглом!`, 'good'); }
}
function prospects() {
  return Array.from({ length: 4 }, () => {
    const tal = RI(20, 90), pop = RI(2, 30);
    const n = pick(['Lil ', 'Yung ', 'MC ', '', '', 'DJ ']) + pick(['Сокіл', 'Bloom', 'Ржавый', 'Haze', 'Krіt', 'Wave', 'Ліна', 'Opal', 'Dima K', 'Zefir', 'Ночка', 'Fresh', 'Котя', 'Rook', 'Nyx']);
    return { id: uid(), n, g: pick(D.GENRES), tal, pop, adv: Math.round((tal * 900 + pop * 3000) / 100) * 100, str: 0, rev: 0 };
  });
}

/* ---------- фестивали ---------- */
function performGig(g) {
  const F = g.fest ? D.FESTIVALS.find(f => f.id === g.fest) : null, V = g.v ? venue(g.v) : null;
  const name = F ? F.n : V.n, place = F ? F.city : city(V.city).n, reg = F ? F.r : city(V.city).r;
  const rating = Math.round(clamp(40 + S.skills.stage * .45 + mods().show + R(-10, 15) + (S.energy - 50) * .1, 5, 100));
  S.energy = Math.max(0, S.energy - 25);
  earn(g.fee, `Гонорар: ${name}`, 'con');
  const crowd = g.crowd, nf = crowd * (F ? .01 + rating / 3000 : .2 + rating / 300);
  addFans(nf, reg);
  S.hype = clamp(S.hype + (F ? 8 : 2) + rating / 10, 0, 100); S.rep = clamp(S.rep + (rating - 55) / 10, 0, 100); S.auth = clamp(S.auth + (F ? 2 : .5), 0, 100);
  S.stats.concerts++;
  g.st = 'done'; g.res = { rating, nf };
  news(`${S.p.alias} выступил ${F ? 'на ' + name : 'в ' + name} (${place}) перед ${short(crowd)} зрителями. Оценка шоу: ${rating}/100.`, rating >= 65 ? 'good' : 'me');
}

/* ---------- чарты ---------- */
function updCharts() {
  ['UA', 'RU', 'GL', 'VI', 'AL'].forEach(k => {
    const arr = S.charts[k];
    arr.forEach(e => { e.v *= R(.965, 1.02) * (e.age < 10 ? 1.01 : 1); e.age++; });
    if (Math.random() < .3) { const e = npcEntry(k); e.v = arr[RI(0, 40)].v * R(.9, 1.5); arr[arr.length - 1] = e; }
    arr.sort((a, b) => b.v - a.v);
    const f = Math.pow(TOPS[k] / arr[0].v, .3); arr.forEach(e => e.v *= f);
  });
  released().forEach(s => {
    const vals = chartVals(s);
    for (const k of ['UA', 'RU', 'GL', 'VI']) {
      const v = vals[k];
      const arr = S.charts[k];
      let rank = arr.filter(e => e.v > v).length + 1;
      if (rank > 100 || v <= 0 || (k === 'VI' && v < 1)) { s.rank[k] = null; continue; }
      s.rank[k] = rank;
      const prev = s.peak[k];
      if (!prev || rank < prev) {
        s.peak[k] = rank;
        if (!prev) news(`«${s.title}» дебютирует в чарте ${CHART_N[k]} на ${rank} месте!`, 'good');
        if (k === 'GL') S.flags.global = true;
        if (rank === 1 && prev !== 1) { S.flags.no1 = true; news(`«${s.title}» — НОМЕР ОДИН в чарте ${CHART_N[k]}!`, 'good'); S.auth = clamp(S.auth + 5, 0, 100); S.hype = clamp(S.hype + 15, 0, 100); }
      }
      if (rank <= 10 && !s.hit) { s.hit = true; S.hits++; S.rep = clamp(S.rep + 2, 0, 100); S.auth = clamp(S.auth + 3, 0, 100); news(`«${s.title}» вошёл в топ-10 — это настоящий хит!`, 'good'); }
    }
  });
  S.albums.filter(a => a.st === 'rel').forEach(a => {
    const v = albumUnits(a), arr = S.charts.AL;
    const rank = arr.filter(e => e.v > v).length + 1;
    a.rank = rank <= 100 && v > 0 ? rank : null;
    if (a.rank && (!a.peak || a.rank < a.peak)) { if (!a.peak) news(`${typeName(a.type)} «${a.title}» дебютирует в альбомном чарте на ${a.rank} месте.`, 'good'); a.peak = a.rank; }
  });
}
function chartVals(s) {
  const growth = s.prev > 0 ? s.daily / s.prev - 1 : 0;
  return { UA: s.daily * s.geo.UA, RU: s.daily * s.geo.RU, GL: s.daily, VI: s.daily > 300 ? (s.viral - 1) * 12 + Math.max(0, growth) * 60 + Math.log10(s.daily) * 2 : 0 };
}
function albumUnits(a) {
  const sales7 = a.sh.slice(-7).reduce((x, y) => x + y, 0);
  const str7 = a.tracks.map(song).filter(s => s && s.st === 'rel').reduce((x, s) => x + s.hist.slice(-7).reduce((p, q) => p + q, 0), 0);
  return sales7 + str7 / 1500;
}

/* ---------- предложения ---------- */
function offer(type, d, days = RI(5, 10)) { S.offers.unshift({ id: uid(), type, d, exp: S.day + days, day: S.day }); }
function genOffers(m) {
  if (S.offers.length >= 10) return;
  const p = S.pop, k = m.offers;
  if (!S.contract && Math.random() < .03 * k) {
    const el = D.LABELS.filter(L => p >= L.req - 3 && !S.offers.some(o => o.type === 'label' && o.d.label === L.id));
    if (el.length) {
      const L = el[el.length - 1 - Math.min(el.length - 1, RI(0, 2))];
      offer('label', { label: L.id, adv: Math.round(L.adv * R(.7, 1.2) * (1 + Math.max(0, p - L.req) / 40) / 1000) * 1000, share: +clamp(L.share + R(-.05, .05), .4, .85).toFixed(2), owe: RI(3, 8), months: pick([12, 18, 24, 36]), tries: 0 }, RI(7, 14));
    }
  }
  if (p >= 15 && Math.random() < .02 * k) offer('sponsor', { brand: pick(D.BRANDS), pay: Math.round(Math.pow(10, p / 20) * 30 * R(.7, 1.3) / 100) * 100 + 1000, months: RI(3, 12) });
  if (p >= 6 && Math.random() < .04 * k) offer('ad', { brand: pick(D.BRANDS), pay: Math.max(500, Math.round(Math.pow(10, p / 22) * R(40, 90) / 100) * 100), plat: pick(['ig', 'tt', 'yt', 'tg']) });
  if (p >= 18 && Math.random() < .03 * k) offer('paidfeat', { who: pick([...D.NPC.UA, ...D.NPC.GL, ...D.NPC.RU]), pay: Math.round(Math.pow(10, p / 20) * R(60, 140) / 100) * 100 + 2000 });
  if (p >= 10 && Math.random() < .015 * k) {
    const el = D.ARTISTS.filter(a => a.reqPop <= p + 4 && a.reqPop >= p - 25 && !a.friend && !(S.feats[a.id] > 0));
    if (el.length) { const A = pick(el); offer('collab', { a: A.id, disc: pick([0, .5, .5]) }); }
  }
  D.FESTIVALS.forEach(F => {
    if (p >= F.req - 4 && Math.random() < .012 * k && !S.offers.some(o => o.type === 'fest' && o.d.fest === F.id) && !S.gigs.some(g => g.fest === F.id && g.st === 'sched')) {
      const t = clamp((p - F.req + 4) / (100 - F.req + 4), 0, 1);
      const fee = Math.round((F.fee[0] + (F.fee[1] - F.fee[0]) * t * t) * R(.8, 1.2) / 1000) * 1000;
      offer('fest', { fest: F.id, fee, day: S.day + RI(14, 45), crowd: Math.round(R(20000, 120000)) });
    }
  });
  if (hasTeam('booker') && p >= 12 && Math.random() < .03) {
    const cands = D.CITIES.filter(c => S.fanGeo[c.r] > .1);
    const c = pick(cands);
    const vs = D.VENUES.filter(v => v.city === c.id && v.req <= p).sort((a, b) => b.cap - a.cap);
    if (vs.length) { const v = vs[0]; offer('promoter', { v: v.id, fee: Math.round(v.cap * refPrice(v) * R(.15, .3) / 1000) * 1000 + 3000, day: S.day + RI(10, 30) }); }
  }
  if (Math.random() < .008) offer('voucher', { who: pick(D.PRODUCERS.slice(1, 4)).n });
}

/* ---------- события ---------- */
function genEvents(m) {
  if (S.pending.length > 2) return;
  const p = S.pop;
  if (S.day % 30 === 15) {
    D.AWARDS.forEach(A => {
      const y = Math.floor(S.day / 365);
      if (p >= A.req && !S.nominated[A.id + y] && Math.random() < .5 && released().length) {
        S.nominated[A.id + y] = 1;
        const best = released().slice().sort((a, b) => b.tot - a.tot)[0];
        S.pending.push({ type: 'award', d: { a: A.id, song: best.title, day: S.day + 20 } });
        S.awards = S.awards || []; S.awards.push({ a: A.id, song: best.title, day: S.day + 20, st: 'nom' });
      }
    });
  }
  (S.awards || []).filter(x => x.st === 'nom' && x.day <= S.day).forEach(x => { x.st = 'done'; S.pending.push({ type: 'ceremony', d: { a: x.a, song: x.song } }); });
  if (Math.random() > .13) return;
  const pool = [];
  if (p >= 15) pool.push(['beef', 2]);
  if (p >= 10) pool.push(['scandal', 1.4 * m.scandal]);
  if (p >= 8) pool.push(['interview', 2]);
  if (p >= 8 && S.songs.some(s => s.st === 'draft')) pool.push(['leak', .8]);
  if (p >= 4) pool.push(['battle', 1.1]);
  if (S.fans >= 200) pool.push(['fan', 1.4]);
  if (p >= 3) pool.push(['viral', .9]);
  if (released().filter(s => S.day - s.rel > 60).length) pool.push(['resurge', .7]);
  if (S.money > 20000) pool.push(['money', .6]);
  if (!pool.length) return;
  const tot = pool.reduce((a, x) => a + x[1], 0);
  let r = Math.random() * tot, t = pool[0][0];
  for (const x of pool) { r -= x[1]; if (r <= 0) { t = x[0]; break; } }
  const d = EVENTS[t].make ? EVENTS[t].make() : {};
  if (d) S.pending.push({ type: t, d });
}

/* ---------- достижения ---------- */
const ACH = [
  ['first', 'Первый релиз', 'Выпусти первый трек', () => released().length > 0],
  ['concert', 'Первый концерт', 'Отыграй первое шоу', () => S.stats.concerts > 0],
  ['10k', '10 000 прослушиваний', 'Суммарно по всем релизам', () => totalStreams() >= 1e4],
  ['feat', 'Первый фит', 'Выпусти трек с приглашённым артистом', () => released().some(s => s.feat)],
  ['viral', 'Вирусный момент', 'Твой контент завирусился', () => S.flags.viral],
  ['breakout', 'Прорыв', 'Трек внезапно выстрелил за один день', () => S.flags.breakout],
  ['1m', 'Первый миллион', '1 000 000 прослушиваний', () => totalStreams() >= 1e6],
  ['soldout', 'Первый солд-аут', 'Продай все билеты на концерт', () => S.stats.soldouts > 0],
  ['label', 'Контракт', 'Подпиши контракт с лейблом', () => S.flags.signed],
  ['hit', 'Первый хит', 'Попади в топ-10 любого чарта', () => S.hits > 0],
  ['album', 'Альбом', 'Выпусти полноформатный альбом', () => S.albums.some(a => a.st === 'rel' && a.type !== 'EP')],
  ['million', 'Миллионер', '1 000 000 ₴ на счету', () => S.money >= 1e6],
  ['gold', 'Золотой статус', 'Трек набрал 75 млн прослушиваний', () => S.songs.some(s => s.cert >= 1)],
  ['no1', 'Номер один', 'Займи 1 место в любом чарте', () => S.flags.no1],
  ['global', 'Global Top 100', 'Попади в мировой чарт', () => S.flags.global],
  ['award', 'Лауреат', 'Выиграй музыкальную премию', () => S.flags.award],
  ['ownlabel', 'Свой лейбл', 'Основай собственный лейбл', () => !!S.label],
  ['plat', 'Платиновый статус', 'Трек набрал 150 млн прослушиваний', () => S.songs.some(s => s.cert >= 2)],
  ['stadium', 'Первый стадион', 'Выступи на стадионе (заполненность 50%+)', () => S.flags.stadium],
  ['world', 'Мировой тур', 'Заверши тур минимум в 3 регионах мира', () => S.flags.world],
  ['star', 'Глобальная суперзвезда', 'Популярность 95+ и 10 млн фанатов', () => S.pop >= 95 && S.fans >= 1e7]
];
function checkAch() {
  ACH.forEach(([id, n]) => {
    if (S.ach[id] == null) { let ok = false; try { ok = ACH.find(a => a[0] === id)[3](); } catch (e) { ok = false; }
      if (ok) { S.ach[id] = S.day; news(`Достижение получено: «${n}»`, 'ach'); toast(`Достижение: ${n}`, 'y'); } }
  });
}

/* ---------- сохранение ---------- */
function save() {
  if (!S) return;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { }
}
function breakout(s) {
  const q = s.q;
  s.bo = S.day; s.ceilM = R(5, 9);
  s.viral = Math.max(s.viral, R(10, 25));
  s.mom = Math.max(s.mom, Math.pow(10, q / 17) * s.ceilM * .4);
  S.breakouts = (S.breakouts || 0) + 1; S.lift = 1 + S.breakouts * .4;
  S.hype = 100; S.flags.viral = true; S.flags.breakout = true;
  S.foll.tt += 2000 + s.tot * .02; S.foll.ig += 800 + s.tot * .01;
  S.auth = clamp(S.auth + 5, 0, 100);
  news(`ПРОРЫВ! Трек «${s.title}» за один день разлетелся по TikTok, плейлистам и пабликам. О ${S.p.alias} говорят все.`, 'good');
  S.pending.push({ type: 'breakout', d: { id: s.id } });
}
function syncFriend() { const A = D.ARTISTS.find(a => a.friend); if (A && S) A.pop = Math.round(clamp(8 + S.pop * .6, 8, 70) * 10) / 10; }
function migrate(x) {
  x.startY = x.startY || 2027;
  x.snips = x.snips || [];
  x.breakouts = x.breakouts || 0; x.lift = x.lift || 1;
  if (!x.flags.morty) { x.flags.morty = true; x.news.unshift({ day: x.day, text: 'Твой друг детства Lil Morty тоже читает рэп и готов записать с тобой фит бесплатно — загляни в «Артисты» → «Друзья».', type: 'me' }); }
  x.work = x.work || { job: null, shifts: {}, total: 0, earned: 0, last: -1, miss: 0, log: [] };
  x.foll.tw = x.foll.tw || 0;
  x.skills.beat = x.skills.beat ?? 10;
  x.tw = x.tw || { subs: 0, streams: [], beats: [], earned: 0, last: -1, sold: 0, status: 0 };
}
function load() {
  try { const t = localStorage.getItem(SAVE_KEY); if (t) { const x = JSON.parse(t); if (x && x.v === 1) { migrate(x); return x; } } } catch (e) { }
  return null;
}
