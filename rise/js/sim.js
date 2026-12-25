/* Симуляция: рынок, стриминг, соцсети, концерты, события. Один вызов G.sim.day() = один игровой день. */
{
const U = G.u, D = G.d, { rnd, int, chance, pick, clamp, sum } = U, X = G.sim = {};
const ACCESS = { CN: .15, IN: .11, ID: .25, NG: .13, EG: .35, MA: .5, BR: .7, PE: .6, UZ: .4, KG: .4, ZA: .5 };
const OLDUSSR = ['UA', 'BY', 'KZ', 'MD', 'GE', 'AM', 'AZ', 'UZ', 'KG', 'LT', 'LV', 'EE', 'RU'];
const WAR = D.mk(2022, 2, 24), SPRU = D.mk(2022, 4, 11);
X.WAR = WAR;
X.war = (d = G.s.day) => G.s.real && d >= WAR;
X.infl = (d = G.s.day) => { const t = clamp((d - 18628) / 365.25, 0, 12); return 1 + .12 * t };
const acc = c => ACCESS[c.id] ?? .9;
X.year = () => D.of(G.s.day).y;
X.trend = g => { const y = clamp((G.s.day - 18628) / 365.25, 0, 5.99), t = DB.genreBy[g].tr, i = Math.floor(y); return (t[i] + (t[i + 1] - t[i]) * (y - i)) * (1 + (G.s.tr[g] || 0)) };
X.npcPop = a => { const t = clamp((G.s.day - 18628) / 1826, 0, 1.2); return clamp(a.a + (a.b - a.a) * t + ((G.s.nd || {})[a.id] || 0), 3, 100) };

// ---- языки и страны ----
X.langW = (c, lang) => {
  const me = G.s, home = c.id == me.a.c ? 1 : 0; let w;
  if (lang == 'none') w = .3;
  else { const i = c.langs.indexOf(lang); w = i == 0 ? 1 : i > 0 ? .7 : lang == 'en' ? (OLDUSSR.includes(c.id) ? .22 : ['CN', 'JP', 'KR'].includes(c.id) ? .12 : .28) : lang == 'es' || lang == 'ko' ? .06 : lang == 'uk' && ['PL', 'CZ', 'DE', 'CA'].includes(c.id) ? .035 : lang == 'ru' && ['IL', 'DE', 'LT'].includes(c.id) ? .06 : .008 }
  if (X.war() && c.id == 'UA' && lang == 'ru') w *= .35;
  if (X.war() && ((c.id == 'RU' && me.a.c == 'UA') || (c.id == 'UA' && me.a.c == 'RU'))) w *= .15;
  return home ? Math.max(w, .3) : w;
};
let lwCache = {};
const spread = lang => { // веса распределения новых фанатов по странам
  const s = G.s, key = s.day + lang; if (lwCache[key]) return lwCache[key];
  const r = []; let tot = 0, room = 0, all = 0;
  for (const c of DB.countries) {
    const lw = X.langW(c, lang), cap = c.pop * acc(c) * .3 * Math.min(1, lw * 1.3), have = s.fc[c.id] || 0, free = Math.max(0, 1 - have / (cap + 1));
    const w = (c.pop * acc(c) / 1e6) ** .75 * lw * (1 + (c.id == s.a.c ? 14 / (1 + s.fans / 2e5) : 0)) * (1 + 5 * have / (s.fans + 50)) * free;
    r.push([c.id, w]); tot += w; room += w; all += w / (free || 1);
  }
  lwCache = { [key]: { r, tot, sat: all ? room / all : 0 } }; return lwCache[key];
};
X.addFans = (n, lang = G.s.a.lang, cc) => {
  const s = G.s; if (n <= 0) return X.loseFans(-n);
  if (cc) { const c = DB.countryBy[cc], cap = c.pop * acc(c) * .5, h = s.fc[cc] || 0; n *= Math.max(0, 1 - h / cap); s.fc[cc] = h + n; s.fans += n; return n }
  const sp = spread(lang); n *= sp.sat;
  if (n < 30) { let x = rnd(sp.tot); for (const [c, w] of sp.r) if ((x -= w) <= 0) { s.fc[c] = (s.fc[c] || 0) + n; break } }
  else for (const [c, w] of sp.r) if (w) s.fc[c] = (s.fc[c] || 0) + n * w / sp.tot;
  s.fans += n; return n;
};
X.loseFans = n => { const s = G.s, k = clamp(1 - n / (s.fans + 1), .5, 1); for (const c in s.fc) s.fc[c] *= k; s.fans *= k; return -n };

// ---- платформы ----
const mix = () => { // доли платформ и средняя ставка по географии фанатов
  const s = G.s, r = { sp: 0, am: 0, sc: 0, yt: 0, ym: 0 }; let pay = 0, tot = 0; const small = clamp(1 - Math.log10(s.fans + 10) / 5, 0, .7);
  for (const c in s.fc) {
    const f = s.fc[c]; if (!f) continue; const ru = c == 'RU' && s.real && s.day >= SPRU; tot += f; pay += f * DB.countryBy[c].pay;
    const b = ru ? [0, .13, .17, .45, .25] : [.38, .13, .07, .27, .15]; b[2] += small * .3;
    const t = sum(b);['sp', 'am', 'sc', 'yt', 'ym'].forEach((p, i) => r[p] += f * b[i] / t);
  }
  for (const p in r) r[p] /= tot || 1; return { r, pay: pay / (tot || 1) };
};
X.mix = mix;
X.live = s => s.st == 'out' && !s.off;
X.songTotal = x => sum(Object.values(x.p));

// ---- чарты и конкуренты ----
const title = lat => lat ? (chance(.5) ? pick(DB.titles.en) + ' ' + pick(DB.titles.en2) : pick(chance(.5) ? DB.titles.en : DB.titles.en2)) : (chance(.5) ? pick(DB.titles.a) + ' ' + pick(DB.titles.b) : cap1(pick(DB.titles.b)));
const cap1 = s => s[0].toUpperCase() + s.slice(1); X.title = title;
const CIS = ['UA', 'RU', 'BY', 'KZ', 'MD', 'KG', 'UZ'];
X.npcSong = (d, quiet) => {
  const s = G.s, home = s.a.c, q = Math.random(); let a;
  if (q < .5) { const pool = X.topPool ||= DB.artists.filter(a => Math.max(a.a, a.b) > 70); a = pick(pool) }
  else if (q < .78) { const pool = DB.artists.filter(a => a.c == home); a = pool.length ? pick(pool) : pick(DB.artists) }
  else a = pick(DB.artists);
  const p = X.npcPop(a); if (p < 20 && chance(.7)) return;
  const n = { a: a.id, t: title(!CIS.includes(a.c)), d, s: +clamp((p - 45) / 55 * 6 + rnd(-.5, 4) * (X.trend(a.genre) ** .5), .5, 10).toFixed(1) };
  s.npc.push(n);
  if (!quiet && p > 40 && chance(.3)) G.news('release', `${a.name} выпускает трек «${n.t}».`);
  return n;
};
const ndec = (n, d) => { const g = d - n.d; return g < 0 ? 0 : Math.min(1, (g + 2) / 9) * (.05 + .95 * Math.exp(-g / (30 + n.s * 11))) };
const PF = { sp: 1, am: .38, sc: .09, yt: .8, ym: .42 };
let chCache = {};
X.chart = (scope, plat, n = 50) => {
  const s = G.s, key = s.day + scope + plat + s.songs.length; if (chCache.k != s.day + ':' + s.slot) chCache = { k: s.day + ':' + s.slot };
  if (chCache[key]) return chCache[key].slice(0, n);
  const rows = [], C = DB.countryBy[scope], late = s.real && scope == 'RU' && s.day >= SPRU && plat == 'sp';
  if (!late) {
    for (const x of s.npc) {
      const dc = ndec(x, s.day); if (dc < .02) continue; const a = DB.artistBy[x.a]; let v;
      if (scope == 'W') v = 10 ** (5.25 + x.s * .15) * dc;
      else {
        const p = a ? X.npcPop(a) : 80, loc = a && a.c == scope; let k = loc ? 10 ** ((p - 66) / 26) * (.5 + x.s / 10) : (x.s / 10) ** 3 * .75;
        if (!loc && a && CIS.includes(a.c) && !CIS.includes(scope)) k *= .02; if (!loc && a && p < 70) k *= CIS.includes(scope) && CIS.includes(a.c) ? .5 : .1;
        if (X.war() && a && ((scope == 'UA' && a.c == 'RU') || (scope == 'RU' && a.c == 'UA'))) k *= .08;
        v = C.pop * acc(C) * .0032 * k * dc;
      }
      if (plat == 'sc') v *= a && ['rap', 'trap', 'drill', 'plug', 'rage', 'hyperpop', 'cloud', 'emo', 'electronic', 'exp'].includes(a.genre) ? 1.6 : .4;
      if (plat == 'am') v *= a && ['rap', 'trap', 'rnb', 'drill'].includes(a.genre) ? 1.25 : .95;
      v *= PF[plat] * (.92 + (U.hash(x.t + plat + s.day) % 160) / 1000);
      rows.push({ t: x.t, n: x.a, v: Math.round(v), d: x.d });
    }
    const sh = scope == 'W' ? 1 : (s.fc[scope] || 0) / (s.fans + 1);
    for (const x of s.songs) if (X.live(x) && x.ld) rows.push({ t: x.t, n: s.a.stage + (x.f ? ' feat. ' + x.f.join(', ') : ''), v: Math.round((x.ld[plat] || 0) * sh), me: x.id, d: x.day });
  }
  rows.sort((a, b) => b.v - a.v); const r = chCache[key] = rows.filter(r => r.v > 0).slice(0, 100); return r.slice(0, n);
};

// ---- старт и загрузка ----
X.init = () => {
  const s = G.s; s.nd = {};
  for (const h of DB.hits) { const d = D.parse(h.ym + '-05'); if (d <= s.day && s.day - d < 420) s.npc.push({ a: h.a, t: h.t, d, s: h.s }) }
  for (let i = 0; i < 260; i++) X.npcSong(s.day - int(0, 210), 1);
  s.pop = G.popOf(s.fans); s.hist.push({ d: s.day, f: Math.round(s.fans), m: s.money, st: 0 });
  G.news('me', `${s.a.stage} начинает карьеру. ${D.str(s.day)}, город ${DB.cityBy[s.a.city].name}. Впереди всё.`, 1);
  G.news('trend', `Жанр, который сейчас растёт быстрее всех: ${DB.genres.slice().sort((a, b) => X.trend(b.id) - X.trend(a.id))[0].name}.`);
};
X.boot = () => { lwCache = {}; chCache = {} };
X.status = (p = G.s.pop) => { let i = 0; const v = p * .92 + (G.s.rep - 50) * .06 + Math.min(4, G.s.awards.filter(a => a.win).length); DB.statuses.forEach((x, j) => { if (v >= x[1]) i = j }); return { i, name: DB.statuses[i][0], next: DB.statuses[i + 1], v } };
X.age = () => { const b = D.of(D.parse(G.s.a.birth)), n = D.of(G.s.day); return n.y - b.y - (n.m < b.m || n.m == b.m && n.d < b.d ? 1 : 0) };
X.cost = p => 700 * 10 ** (p / 21) * X.infl(); // базовая стоимость внимания артиста с популярностью p
X.scale = () => 1800 * 10 ** (G.s.pop / 28) * X.infl(); // масштаб денег в событиях

// ---- стриминг за день ----
X.streams = () => {
  const s = G.s, { r, pay } = mix(), act = s.songs.filter(X.live), infl = X.infl(), lab = s.contract, day = { sp: 0, am: 0, sc: 0, yt: 0, ym: 0 }, inc = {}, wk = [0, 5, 6].includes(D.of(s.day).w) ? 1.12 : .95;
  const push = (1 + (lab ? lab.lv * .16 : s.own ? .1 : 0)) * (1 + s.hype / 65) * (.75 + s.rep / 200), fresh = act.filter(x => s.day - x.bd < 40).length;
  let newF = 0;
  for (const x of act) {
    const age = s.day - x.bd, k = x.rk || 1, dec = .035 + .965 * k * Math.exp(-age / (14 + x.q * .32)), qf = (x.q / 55) ** 1.9, tr = X.trend(x.g);
    const fan = s.fans ** .97 * .15 * (.4 + x.q / 100) * dec / (1 + .1 * Math.max(0, fresh - 1) + .015 * act.length);
    let org = (22 + .19 * s.fans ** .86) * qf * tr * dec * push * (x.w || 1) * (x.ff || 1) / (1 + .12 * Math.max(0, fresh - 1));
    const vi = x.vi || 0; x.vi = vi * .92; if (x.vi < 1) x.vi = 0;
    let pl = 0; x.pl = (x.pl || []).filter(p => p.e > s.day); for (const p of x.pl) pl += p.r;
    let ad = 0; if (x.ad && x.ad.n > 0) { ad = x.ad.r; x.ad.n-- }
    let tot = (fan + org + vi + pl + ad) * wk * rnd(.9, 1.1);
    let cv = 0; if (x.clip) { const ca = s.day - x.clip.d; cv = ((fan + org) * (.25 + x.clip.q / 45) + 30 * (x.clip.q / 50) ** 2) * Math.exp(-ca / 45) * rnd(.85, 1.15); x.clip.v += Math.round(cv) }
    x.ld = {}; const only = x.sc;
    for (const p in day) { let v = U.round(only ? (p == 'sc' ? tot * .3 : 0) : tot * r[p] + (p == 'yt' ? cv : 0)); x.ld[p] = v; x.p[p] = (x.p[p] || 0) + v; day[p] += v;
      if (p != 'yt' || s.yt.mon) { const plt = DB.platforms.find(q => q.id == p), g = v * plt.pay * pay * infl * (1 - (x.roy || 0)) * (p == 'sc' && s.sc.f < 1000 ? 0 : 1); inc[p] = (inc[p] || 0) + g; x.inc = (x.inc || 0) + g } }
    const t = sum(Object.values(x.ld)); x.h.push(t); if (x.h.length > 60) x.h.shift();
    // конверсия: органика и плейлисты превращаются в фанатов, реклама — вдвое хуже
    const conv = Math.min(.026, .013 * Math.max(.25, qf)) / (1 + s.fans / 2.5e6) ** .8 * (1 + 1.6 / (1 + s.fans / 1500));
    newF += X.addFans((org + vi + pl * .7 + cv * .3 + ad * .45) * conv * (only ? .4 : 1), x.l);
    x.lk = (x.lk || 0) + U.round(t * .012 * (.5 + x.q / 80)); x.rp = (x.rp || 0) + U.round(t * .0025 * (x.q / 60));
  }
  const names = { sp: 'Spotify', am: 'Apple Music', sc: 'SoundCloud', yt: 'YouTube', ym: 'YouTube Music' };
  for (const p in inc) { let g = inc[p]; if (!g) continue; g += s.frac?.[p] || 0; s.frac ||= {}; s.frac[p] = g % 1; g = Math.floor(g); if (lab) g = X.split(g); G.tx(names[p], g) }
  s.plays = day; s.total += sum(Object.values(day)); s.yt.views += day.yt;
  s.ph ||= []; s.ph.push(day); if (s.ph.length > 90) s.ph.shift();
  // подписчики тянутся за числом фанатов
  const tgt = { sp: .3 * (r.sp / .38), am: .09, sc: .12 + (s.fans < 1e4 ? .25 : 0), yt: .26, ym: .1, tt: .4, ig: .42, tg: .12 };
  if (act.length) for (const p in tgt) { const t = s.fans * tgt[p]; if (s[p].f < t) s[p].f += U.round((t - s[p].f) * .03) }
  return newF;
};
X.split = g => { const c = G.s.contract; let mine = g * c.share / 100; if (c.recoup > 0) { const h = Math.min(c.recoup, mine * .5); c.recoup -= h; mine -= h } c.earned = (c.earned || 0) + g - mine; return Math.round(mine) };
X.listeners = p => { const h = (G.s.ph || []).slice(-28); return Math.round(sum(h, x => x[p]) / (p == 'yt' ? 1 : 3.4)) };

// ---- публикации ----
X.postDay = () => {
  const s = G.s;
  for (const p of s.posts) {
    if (p.left <= 0) continue; const v = Math.min(p.left, Math.max(1, Math.round(p.goal * (s.day - p.d <= 1 ? .5 : .22)))); p.left -= v; p.v += v; const eng = .5 + p.q / 80;
    const lk = U.round(v * .07 * eng), rp = U.round(v * .006 * eng), cm = U.round(v * .004 * eng), sub = U.round(v * (p.vir ? .004 : .007) * eng * (p.pl == 'tg' ? .3 : 1));
    p.lk += lk; p.rp += rp; p.cm += cm; p.sub += sub; s[p.pl == 'ys' ? 'yt' : p.pl].f += sub;
    const song = p.song && s.songs.find(x => x.id == p.song), small = 1 + 2 / (1 + s.fans / 1500);
    X.addFans(v * .0009 * eng * small * (p.pl == 'tg' ? .3 : 1), song ? song.l : s.a.lang);
    if (song && X.live(song)) song.vi = (song.vi || 0) + v * .0035 * (song.q / 50); else if (song) s.hype = Math.min(100, s.hype + Math.min(1.5, v / (s.fans * .3 + 2500)));
    if (p.pl == 'ys') s.yt.views += v;
  }
  if (s.posts.length > 90) s.posts.length = 90;
};
X.comments = (q, n) => { const r = []; for (let i = 0; i < n; i++) { const m = q + rnd(-30, 30), k = m > 48 ? 'good' : m > 28 ? 'mid' : 'bad'; r.push({ n: pick(DB.nicks), t: pick(DB.comments[k]), k }) } return r };

// ---- концерты ----
X.venueRule = (cc, type, day) => {
  const s = G.s; if (!s.real) return { k: 1 };
  if (cc == 'UA' && day >= WAR) { if (day < D.mk(2022, 6, 1)) return { k: 0, t: 'После начала вторжения концерты в Украине приостановлены до июня 2022.' }; if (['arena', 'stadium', 'festival', 'palace'].includes(type)) return { k: .4, t: 'Военное время: вместимость ограничена укрытиями (40%).' } }
  if (day < D.mk(2021, 6, 1)) return { k: .3, t: 'Карантин: разрешено 30% вместимости.' }; if (day < D.mk(2022, 2, 1)) return { k: .65, t: 'Карантин: разрешено 65% вместимости.' };
  return { k: 1 };
};
X.fair = cc => 130 * DB.countryBy[cc].price * (1 + G.s.pop ** 2 / 850) * X.infl();
X.cityFans = city => { const c = DB.cityBy[city], C = DB.countryBy[c.c], f = G.s.fc[c.c] || 0; return f * Math.min(.75, c.pop * 1.7 / (C.pop * .6)) * (city == G.s.a.city ? 1.25 + 1.5 / (1 + G.s.fans / 1e4) : 1) };
X.demand = (sh, noise = 1) => {
  const s = G.s, c = DB.cityBy[sh.city], fair = X.fair(c.c), f = X.cityFans(sh.city), pf = clamp(Math.exp(-1.15 * (sh.price / fair - 1)), 0, 1.7), ad = 1 + .6 * (1 - Math.exp(-sh.ad / (sh.cap * fair * .06 + 1500)));
  const walk = Math.min(sh.cap * .22, 5 + c.pop / 1e5 * 1.2 + s.pop * .4), rep = s.shows.filter(x => x.done && x.city == sh.city && s.day - x.day < 120).length;
  const small = 1 + 6 / (1 + f / 250); // первые фанаты гораздо активнее ходят на концерты
  return (f * .04 * small * (1 + s.hype / 110) * (.65 + s.rep / 145) + walk) * pf * ad * .6 ** rep * (sh.tour ? 1.12 : 1) * noise;
};
const RF = { club: 1, hall: 1.2, theatre: 1.4, palace: 1.5, arena: 2.3, stadium: 3, festival: 1.6 };
X.km = (a, b) => { const r = Math.PI / 180, p = DB.cityBy[a], q = DB.cityBy[b], h = Math.sin((q.lat - p.lat) * r / 2) ** 2 + Math.cos(p.lat * r) * Math.cos(q.lat * r) * Math.sin((q.lon - p.lon) * r / 2) ** 2; return Math.round(12742 * Math.asin(Math.sqrt(h))) };
X.showCost = (city, v, from) => {
  const s = G.s, C = DB.countryBy[DB.cityBy[city].c], i = X.infl(), crew = 1 + s.pop / 14 + v.cap / 4000, k = s.team.includes('tour') ? .82 : 1, km = X.km(from || s.a.city, city);
  const rent = Math.round(v.cap * 17 * C.price * RF[v.type] * i * k), tech = Math.round((v.cap * 6 * C.price + (v.cap > 800 ? 9000 * C.price : 0)) * i * k), trip = Math.round(km * 2.4 * crew * i * k);
  return { rent, tech, trip, km, total: rent + tech + trip };
};
X.book = o => { const s = G.s, sh = { id: G.id(), sold: 0, ...o, made: s.day }; s.shows.push(sh); return sh };
X.showDay = () => {
  const s = G.s, res = [];
  for (const sh of s.shows) {
    if (sh.done || sh.off) continue;
    const c = DB.cityBy[sh.city], rule = X.venueRule(c.c, sh.type, sh.day);
    if (rule.k == 0) { sh.off = 1; G.tx('Возврат', sh.dep); G.news('me', `Концерт в городе ${c.name} отменён: ${rule.t} Депозит возвращён.`, 1); continue }
    const lim = Math.floor(sh.cap * Math.min(1, rule.k / (sh.rk || 1))), prog = clamp((s.day - sh.made + 1) / Math.max(1, sh.day - sh.made), .04, 1) ** .75;
    const t = Math.min(lim, Math.round(X.demand(sh, sh.nz ||= rnd(.82, 1.2)) * prog)); if (t > sh.sold) sh.sold = t;
    if (sh.day > s.day) continue;
    // день концерта
    const songs = s.songs.filter(X.live), need = sh.len / 3.6, lack = clamp(1 - songs.length / need, 0, 1), occ = sh.sold / lim, avg = songs.length ? sum(songs.slice().sort((a, b) => b.q - a.q).slice(0, 15), x => x.q) / Math.min(15, songs.length) : 10;
    const ex = X.showCost(sh.city, sh, sh.from), rest = ex.total - sh.dep, gross = sh.sold * sh.price, venue = Math.round(gross * .12);
    let score = 18 + s.sk.performance * .38 + avg * .28 + occ * 16 + (s.energy > 35 ? 5 : (s.energy - 35) * .4) - lack * 26 + rnd(-6, 7) + (sh.len > 130 ? -4 : 0); score = Math.round(clamp(score, 5, 100));
    sh.done = 1; sh.score = score; sh.gross = gross; sh.exp = ex.total + sh.ad + venue; sh.lim = lim;
    let net = gross - venue; if (s.contract?.lv >= 4) net = Math.round(net * .9);
    G.tx('Концерты', net); G.tx('Расходы на концерты', -rest); sh.profit = net - ex.total - sh.ad;
    let ms = 0; for (const m of s.merch) if (m.stock > 0) { const n = Math.min(m.stock, U.round(sh.sold * .05 * (m.q / 60))); m.stock -= n; m.sold += n; ms += n * m.price } if (ms) { G.tx('Мерч', ms); sh.merch = ms }
    const gain = sh.sold * .05 * (score / 60) * (1 + 2 / (1 + s.fans / 3000)); X.addFans(gain, s.a.lang, c.c); s.energy = clamp(s.energy - 14 - sh.len / 7 + (s.team.includes('guard') ? 5 : 0), 0, 100);
    X.skill('performance', 1.6); G.rep((score - 55) / 14 * Math.min(1.5, .4 + sh.cap / 5000), `Концерт: ${sh.vn}`); s.hype = Math.min(100, s.hype + (score - 40) / 12 * Math.min(2, .5 + sh.cap / 3000)); s.cnt.shows++; if (occ > .98) sh.full = 1;
    sh.rv = [score > 72 ? pick(['Лучший концерт в моей жизни.', 'Весь зал пел хором, голос пропал у всех.', 'Живой звук мощнее, чем в записи.']) : score > 50 ? pick(['Хорошее шоу, но ждал побольше песен.', 'Атмосфера классная, звук средний.', 'Не зря приехали.']) : pick(['Было видно, что артист устал.', 'Звук подвёл, половины слов не слышно.', 'Надеюсь, дальше будет лучше.']), lack > .35 ? 'Песен не хватило: программа явно растянута.' : occ < .35 ? 'Полупустой зал, но выложились для тех, кто пришёл.' : occ > .95 ? 'Народу битком, билеты достали с трудом.' : sh.price > X.fair(c.c) * 1.4 ? 'Билет дороговат для такого шоу.' : 'Свет и сцена на уровне.'];
    G.news('me', `Концерт в городе ${c.name} (${sh.vn}): ${U.full(sh.sold)} из ${U.full(lim)} мест, ${sh.profit >= 0 ? 'прибыль' : 'убыток'} ${U.money(Math.abs(sh.profit))}.`, 1); res.push(sh);
    if (s.a.c == 'UA' && c.c == 'RU' && X.war() || s.a.c == 'RU' && c.c == 'UA' && X.war()) { G.rep(-18, 'Концерт в стране-противнике'); if (s.fc[s.a.c]) { const l = s.fc[s.a.c] * .3; s.fc[s.a.c] -= l; s.fans -= l } G.news('scandal', `${s.a.stage}: выступление вызвало волну критики на родине.`, 1) }
  }
  for (const t of s.tours) if (!t.done && !t.off) { const sh = s.shows.filter(x => x.tour == t.id); if (sh.every(x => x.done || x.off)) { t.done = 1; const p = sum(sh, x => x.profit || 0), n = sum(sh, x => x.off ? 0 : x.sold); G.rep(3, `Тур «${t.name}»`); G.news('me', `Тур «${t.name}» завершён: ${U.full(n)} зрителей, итог ${U.money(p)}.`, 1) } }
  return res;
};
X.skill = (k, n) => { const s = G.s; s.sk[k] = Math.min(100, s.sk[k] + n * (1 - s.sk[k] / 108)) };

// ---- релизы ----
X.publish = r => {
  const s = G.s; r.out = 1; r.day = s.day; const tr = r.tracks.map(id => s.songs.find(x => x.id == id)).filter(Boolean), rival = s.npc.filter(n => n.d >= s.day - 3 && n.s > 8.4).length;
  const boost = (1 + .08 * Math.min(6, r.pre || 0)) * (rival > 2 ? .88 : 1), n = tr.length;
  tr.forEach((x, i) => { const first = x.st != 'out' || x.sc; x.st = 'out'; x.sc = 0; x.rid ||= r.id; if (first) { x.day = s.day; x.bd = s.day; x.rk = 1; x.w = boost * (n > 1 ? Math.max(.35, 1.1 - i * .09) : 1) } else { x.bd = s.day; x.rk = .45 } x.new = first ? 1 : 0 });
  const avg = sum(tr, x => x.q) / n; r.avg = Math.round(avg);
  r.cr = DB.critics.slice().sort(() => Math.random() - .5).slice(0, r.type == 'single' ? 2 : 4).map(c => { const v = Math.round(clamp(avg + rnd(-13, 12) + (r.type == 'album' ? 2 : 0), 3, 100)); return { c, v, t: v > 80 ? pick(['Работа, о которой будут говорить годами.', 'Редкий случай: ни одной лишней секунды.']) : v > 62 ? pick(['Уверенный релиз с собственным лицом.', 'Есть пара слабых мест, но в целом сильно.']) : v > 42 ? pick(['Крепко, хотя риска не хватает.', 'Задел хороший, ждём следующего шага.']) : pick(['Сыро: идеи есть, исполнение подводит.', 'Похоже на черновик, который поспешили выпустить.']) } });
  r.score = Math.round(sum(r.cr, x => x.v) / r.cr.length); G.rep((r.score - 45) / (r.type == 'single' ? 22 : 9), `Критики о релизе «${r.title}»`);
  s.hype = Math.min(100, s.hype + (r.type == 'single' ? 3 : r.type == 'ep' ? 6 : 10) * (.4 + avg / 100));
  if (s.contract && (r.type == 'album')) { s.contract.left = Math.max(0, s.contract.left - 1) }
  // алгоритмы могут сами поставить трек в плейлист
  for (const x of tr) if (x.new && chance(.05 + x.q / 220 + (s.contract ? s.contract.lv * .05 : 0))) X.playlist(x, 'sp');
  G.news('me', `${s.a.stage} выпускает ${{ single: 'сингл', ep: 'EP', album: 'альбом', deluxe: 'делюкс-версию' }[r.type]} «${r.title}». Оценка критиков: ${r.score}/100.`, 1);
  if (tr.some(x => x.f)) for (const x of tr) if (x.f) for (const a of x.f) s.rel[a] = clamp((s.rel[a] || 0) + 6, -100, 100);
};
X.PL = { sp: ['Свежие релизы', 'Ночной город', 'Радар: новые имена', 'Вирусное за неделю', 'Горячие хиты', 'Главное в мире'], am: ['Новинки дня', 'В тренде', 'Список А', 'Открытия недели', 'Мировой топ'] };
X.playlist = (x, p) => { const s = G.s, L = X.PL[p], lv = clamp(Math.floor((x.q - 25) / 16 + s.pop / 30 + rnd(-1, .8)), 0, L.length - 1), r = Math.round((60 * 5.2 ** lv * (.5 + x.q / 80) + s.fans * .004) * (p == 'am' ? .45 : 1)); x.pl = x.pl || []; if (x.pl.some(q => q.n == L[lv])) return null; x.pl.push({ n: L[lv], r, e: s.day + int(12, 30), p }); G.news('me', `Трек «${x.t}» попал в плейлист «${L[lv]}» (${p == 'sp' ? 'Spotify' : 'Apple Music'}): около ${U.num(r)} прослушиваний в день.`, 1); return L[lv] };

// ---- входящие предложения ----
X.mail = (k, t, x, d, days = 10, urgent) => { const s = G.s, m = { id: G.id(), k, t, x, d, e: s.day + days, u: urgent ? 1 : 0, at: s.day }; s.inbox.unshift(m); return m };
X.cond = a => { const h = U.hash(a.id), p = X.npcPop(a); return { studio: p > 78 ? 3 : p > 55 ? 2 : p > 35 ? 1 : 0, roy: 15 + h % 5 * 5 + (p > 70 ? 10 : 0), clip: p > 50 && h % 3 == 0, q: p > 65 ? 45 + h % 15 : 0 } };
X.featCost = a => { const s = G.s, r = s.rel[a.id] || 0, gap = clamp(1.25 - s.pop / (X.npcPop(a) + 5) * .55, .35, 1.3); return Math.round(X.cost(X.npcPop(a)) * gap * (1 - clamp(r, 0, 100) / 180) / 100) * 100 };
X.featP = (a, k = 1) => { const s = G.s, p = X.npcPop(a), r = s.rel[a.id] || 0, gap = p - s.pop; let v = .72 - Math.max(0, gap - 6) * .021 + r / 160 + (s.rep - 50) / 240 + (k - 1) * .5 + (a.genre == s.a.genre ? .08 : 0) + (a.c == s.a.c ? .08 : 0) + (s.team.includes('manager') ? .1 : 0); if (X.war() && (a.c == 'UA' && s.a.c == 'RU' || a.c == 'RU' && s.a.c == 'UA')) v = Math.min(v - .6, .02); return clamp(v, .01, .97) };
X.labelOffer = (l, k = 1) => { const s = G.s, base = X.cost(s.pop + 6) * (1 + l.lv * .7) * rnd(.8, 1.25) * k; const alb = int(1, l.lv > 3 ? 4 : 3), law = s.team.includes('lawyer') ? 5 : 0; return { l: l.id, lv: l.lv, adv: Math.round(base / 1000) * 1000, share: Math.round(clamp(68 - l.lv * 5 + s.pop * .12 + rnd(-5, 5) + law, 30, 85)), alb, mon: alb * 12 + pick([0, 6, 12]), pen: Math.round(base * rnd(1.2, 2) * (law ? .6 : 1) / 1000) * 1000, posts: l.lv > 2 ? 4 : 2, tries: 0 } };
X.canLabel = l => { const s = G.s, need = [0, 10, 22, 36, 48, 58][l.lv]; return { need, ok: s.pop >= need && (!l.g || l.g.includes(s.a.genre)) } };
X.brandOffer = b => { const s = G.s, pl = pick(['tt', 'ig', 'tg', 'ys']), n = int(1, 4); return { b: b.name, kind: b.kind, rep: b.rep, pl, n, days: 14 + n * 7, pay: Math.round(X.cost(s.pop) * .55 * (.6 + n * .4) * (b.rep < -2 ? 2.4 : 1) / 100) * 100 + 500 } };
X.offers = () => {
  const s = G.s, m = s.team.includes('manager') ? 1.6 : 1, has = k => s.inbox.filter(x => x.k == k).length;
  if (s.pop > 9 && !s.contract && !s.own && has('label') < 2 && chance(.018 * m)) { const L = DB.labels.filter(l => X.canLabel(l).ok); if (L.length) { const l = pick(L.slice(-9)), o = X.labelOffer(l); X.mail('label', `Контракт от ${l.name}`, 'Лейбл следил за вашими цифрами и готов обсудить сотрудничество.', o, 21) } }
  if (s.pop > 9 && has('brand') < 3 && chance(.035 * m)) { const B = DB.brands.filter(b => s.pop >= b.min && (s.rep > 35 || b.rep < 0)); if (B.length) { const b = pick(B); X.mail('brand', `Реклама: ${b.name}`, `Бренд (${b.kind}) хочет интеграцию в ваших соцсетях.`, X.brandOffer(b), 9) } }
  if (s.pop > 11 && has('featin') < 2 && s.songs.some(X.live) && chance(.02 * m)) { const A = DB.artists.filter(a => Math.abs(X.npcPop(a) - s.pop) < 11 && (a.c == s.a.c || s.pop > 50) && X.featP(a) > .1), a = A.length && pick(A); if (a) X.mail('featin', `${a.name} зовёт на фит`, `Артист предлагает записать куплет на своём треке. Жанр: ${DB.genreBy[a.genre].name}.`, { a: a.id, pay: Math.round(X.cost(s.pop) * .35 / 100) * 100 }, 8) }
  if (s.pop > 14 && has('int') < 1 && chance(.018 * (s.team.includes('pr') ? 1.7 : 1))) X.mail('int', `Интервью: ${pick(DB.critics)}`, 'Три вопроса в прямом эфире. Ответы повлияют на репутацию и хайп.', { q: DB.interviews.slice().sort(() => Math.random() - .5).slice(0, 3).map(q => DB.interviews.indexOf(q)) }, 7);
  // фестивали приглашают за 1–3 месяца
  const n = D.of(s.day); if (chance(.05 * m)) for (const f of DB.festivals) { const left = (f.month - n.m + 12) % 12; if (left < 1 || left > 3 || s.pop < f.min || (s.fst ||= {})[f.id + '-' + n.y] || !chance(.25)) continue; const cc = DB.cityBy[f.city].c, day = D.mk(n.y + (f.month < n.m ? 1 : 0), f.month, 14); if (X.venueRule(cc, 'festival', day).k < .3 || (cc != s.a.c && s.pop < f.min + 4) || X.war() && (cc == 'RU' && s.a.c == 'UA' || cc == 'UA' && s.a.c == 'RU')) continue; s.fst[f.id + '-' + n.y] = 1; X.fest(f, day); break }
};
X.fest = (f, day) => { const s = G.s, head = s.pop > f.min + 16; X.mail('fest', `${f.name}, ${D.of(day).y}`, `${head ? 'Вас зовут хедлайнером' : 'Вам предлагают дневной слот'}. ${DB.cityBy[f.city].name}, ${D.str(day)}.`, { f: f.id, day, fee: Math.round(X.cost(s.pop) * (head ? 1.1 : .45) / 100) * 100, head }, 14) };

// ---- случайные события ----
X.event = () => {
  const s = G.s; if (s.inbox.some(x => x.u) || !chance(.045)) return;
  const L = DB.events.filter(e => s.pop >= e.min && s.day - (s.evs[e.id] || -999) > 160 && (e.id != 'plag' && e.id != 'series' && e.id != 'remixer' || s.songs.some(X.live)) && (e.id != 'leak' || s.songs.some(x => x.st == 'demo'))); if (!L.length) return;
  const e = pick(L); s.evs[e.id] = s.day; X.mail('event', e.t, e.d, { e: e.id }, 6, 1);
};
// конфликт с вымышленным соперником
X.beefDay = () => {
  const s = G.s, b = s.beef;
  if (!b) { if (s.pop > 16 && chance(.004)) { const R = DB.rivals.filter(r => Math.abs(r.pop - s.pop) < 18); if (R.length) { const r = pick(R); X.mail('diss', `${r.name} выпустил дисс`, 'Соперник прошёлся по вашим текстам и концертам. Публика ждёт ответа.', { r: r.id }, 7, 1) } } return }
  if (s.day > b.e) { const win = b.me > b.him; G.news('scandal', win ? `Публика решила: в конфликте с ${b.n} победа за ${s.a.stage}.` : `Баттл с ${b.n} закончился не в пользу ${s.a.stage}.`, 1); G.rep(win ? 5 : -4, `Конфликт с ${b.n}`); if (win) X.addFans(s.fans * .04 + 40); s.beef = null }
};

// ---- мир ----
X.world = () => {
  const s = G.s, n = D.of(s.day), iso = D.iso(s.day);
  if (chance(.95)) X.npcSong(s.day);
  for (const h of DB.hits) if (h.ym + '-05' == iso) { s.npc.push({ a: h.a, t: h.t, d: s.day, s: h.s }); G.news('release', `${h.a} выпускает «${h.t}» — трек сразу подхватывают по всему миру.`) }
  if (n.d == 1) s.npc = s.npc.filter(x => s.day - x.d < 430);
  for (const t of DB.timeline) if (t.date == iso) { if (t.k == 'world' && !s.real) continue; G.news(t.k, t.text); if (t.g) s.tr[t.g] = clamp((s.tr[t.g] || 0) + .1, -.3, .35) }
  if (iso == '2022-02-24' && s.real) s.hype *= .3;
  if (n.w == 1) { for (const g of DB.genres) s.tr[g.id] = clamp((s.tr[g.id] || 0) * .9 + rnd(-.05, .05), -.3, .35); s.ttTrend = int(0, DB.ttTrends.length - 1); if (chance(.35)) G.news('trend', `Тренд недели в коротких видео: «${DB.ttTrends[s.ttTrend]}».`) }
  if (chance(.02)) { const g = pick(DB.genres), up = chance(.55); s.tr[g.id] = clamp((s.tr[g.id] || 0) + (up ? .14 : -.12), -.3, .35); G.news('trend', up ? `${g.name} переживает всплеск: слушателей жанра стало заметно больше.` : `Интерес к жанру ${g.name} снижается, стриминги меняют подборки.`) }
  if (chance(.1)) { const a = pick(DB.artists), p = X.npcPop(a); if (p > 45) { const k = int(0, 3), nd = s.nd ||= {}; if (k == 0) { nd[a.id] = clamp((nd[a.id] || 0) + 1.5, -6, 6); G.news('industry', `${a.name}: билеты на новый тур разлетаются быстрее ожиданий.`) } else if (k == 1) G.news('industry', `${a.name} работает над новым материалом.`); else if (k == 2) { nd[a.id] = clamp((nd[a.id] || 0) + 1, -6, 6); G.news('charts', `${a.name} набирает новых слушателей на стримингах.`) } else G.news('industry', `Фанаты ждут совместный трек: ${a.name} и ${pick(DB.artists).name}?`) } }
  if (chance(.03)) { const r = pick(DB.rivals), q = pick(DB.rivals); G.news('scandal', pick([`${r.name} и ${q.name} публично поссорились из-за очереди в студии.`, `${r.name} отменил концерт за час до начала: «Не тот вайб».`, `${r.name} против продюсера: спор о том, кому принадлежит хук.`, `Дисс недели: ${r.name} против ${q.name}.`])) }
  if (n.d == 10) { const f = DB.festivals.filter(f => f.month == (n.m + 2) % 12 + 1); if (f.length) G.news('fest', pick(DB.festNews).replace('{f}', pick(f).name)) }
  if (n.w == 5 && chance(.5)) { const c = X.chart('W', 'sp', 1)[0]; if (c) G.news('charts', `Первое место мирового чарта: ${c.n} — «${c.t}».`) }
};
X.awards = () => {
  const s = G.s, n = D.of(s.day);
  for (const a of DB.awards) if (a.m == n.m && a.d == n.d) {
    if (a.c && a.c != s.a.c || a.c == null || (!a.c && a.name.startsWith('Нац') && s.a.c == 'UA')) continue;
    const c = s.releases.filter(r => r.out && !r.off && s.day - r.day < 380), best = Math.max(0, ...c.map(r => r.score || 0)); if (!best || s.pop < a.min - 3 || best < 45) continue;
    const p = clamp((s.pop - a.min) / 34 + (best - 62) / 75 + (s.rep - 50) / 220, .03, .85), win = chance(p), nm = pick(['Артист года', 'Прорыв года', 'Альбом года', 'Трек года', 'Лучшее выступление']); s.awards.unshift({ d: s.day, name: a.name, nom: nm, win });
    G.rep(win ? 7 : 2, `${a.name}: ${win ? 'победа' : 'номинация'}`); if (win) { X.addFans(s.fans * .05); s.hype = Math.min(100, s.hype + 18) } G.news('award', win ? `${s.a.stage} получает ${a.name} в категории «${nm}».` : `${s.a.stage} в числе номинантов ${a.name}, но награда ушла другому.`, 1);
  }
};
X.month = () => {
  const s = G.s, i = X.infl(), h = DB.housing[s.home], t = DB.transport[s.car];
  G.tx('Аренда жилья', -h.cost * i); G.tx('Транспорт', -t.cost * i); G.tx('Еда и быт', -(3800 + s.pop ** 2 * 6) * i);
  for (const k of s.team) G.tx('Команда', -X.teamCost(DB.team.find(x => x.id == k)));
  const b = s.taxBase, tax = b * .05 + Math.max(0, b - 7e5 * i) * .14; if (tax > 1) G.tx('Налоги', -tax); s.taxBase = 0;
  if (s.loan > 0) { const p = Math.min(s.loan, Math.max(1500, s.loan0 * .1)), pr = s.loan * .025; G.tx('Кредит: платёж', -(p + pr)); s.loan = Math.round(s.loan - p) }
  if (s.own) { for (const a of s.own.a) { const inc = 260 * 10 ** (a.pop / 23) * i * (1 - a.split / 100) * rnd(.7, 1.3); G.tx('Свой лейбл', inc); G.tx('Лейбл: артисты и офис', -a.cost * i); a.inc = Math.round(inc); a.pop = clamp(a.pop + (a.tal - 45) / 45 + rnd(-.8, 1.1) + s.own.lv * .25, 4, 88); if (chance(.2)) G.news('release', `${a.name} (${s.own.name}) выпускает «${title(0)}».`, 1) } G.tx('Лейбл: артисты и офис', -9000 * s.own.lv ** 2 * i) }
  const c = s.contract; if (c && s.day >= c.end) { if (c.left > 0) { const f = Math.round(c.adv * .5 * c.left / c.alb); G.tx('Штрафы', -f); G.news('me', `Контракт с ${c.l} истёк, но сдано не всё. Удержано ${U.money(f)}.`, 1) } else G.news('me', `Контракт с ${c.l} выполнен. Вы снова независимы.`, 1); s.contract = null }
};
X.teamCost = t => t.cost * X.infl() * (.6 + G.s.pop / 45);

// ---- один день ----
X.day = () => {
  const s = G.s, f0 = s.fans, m0 = s.money, rec = X.rec = []; s.day++; const n = D.of(s.day);
  X.world(); if (n.d == 1) X.month();
  // работа
  if (s.job) { const J = DB.jobs.find(j => j.id == s.job.id), [a, b] = J.sch.split('/').map(Number); if ((s.day - s.job.d) % (a + b) < a) X.shift(J) }
  s.energy = clamp(s.energy + 40 + DB.housing[s.home].rest + DB.transport[s.car].e, 0, 100);
  for (const r of s.releases) if (!r.out && r.day <= s.day) { X.publish(r); rec.push(r) }
  // SMM публикует сам каждые 2 дня
  if (s.team.includes('smm') && s.day % 2 == 0) G.act.autoPost();
  X.postDay(); X.streams(); const sh = X.showDay(); rec.push(...sh);
  // концерт на фестивале
  for (const f of s.gigs || []) if (!f.done && f.day <= s.day) { f.done = 1; const F = DB.festivals[f.f], cc = DB.cityBy[F.city].c; G.tx('Фестивали', f.fee); s.cnt.fests++; X.addFans(F.cap * (f.head ? .035 : .012) * (.5 + s.sk.performance / 100), s.a.lang, cc); X.skill('performance', 2); s.hype = Math.min(100, s.hype + 14); s.energy = Math.max(0, s.energy - 25); G.rep(3, F.name); G.news('me', `${s.a.stage} выступает на ${F.name}. Гонорар ${U.money(f.fee)}.`, 1) }
  // мерч
  for (const m of s.merch) if (m.stock > 0) { const M = DB.merch.find(x => x.id == m.k), el = Math.exp(-1.6 * (m.price / (M.price * X.infl()) - 1)); const q = Math.min(m.stock, U.round(s.fans * .00006 * M.w * el * (.3 + m.q / 70) * (1 + s.hype / 50) * rnd(.6, 1.4))); if (q) { m.stock -= q; m.sold += q; G.tx('Мерч', q * m.price) } }
  X.offers(); X.event(); X.beefDay(); X.awards(); X.replies();
  s.inbox = s.inbox.filter(x => { if (x.e >= s.day) return true; if (x.k == 'event') G.act.choose(x, 1, 1); if (x.k == 'diss') G.news('me', 'Вы проигнорировали дисс. Обсуждение утихло.', 1); return false });
  for (const b of s.brands) if (!b.ok && b.e < s.day) { b.ok = -1; G.tx('Штрафы', -Math.round(b.pay * .3)); G.rep(-4, `Сорван контракт ${b.b}`); G.news('me', `Контракт с ${b.b} сорван: не хватило публикаций.`, 1) }
  // затухание
  s.hype *= .965; s.rep += (50 - s.rep) * .0012; const lastR = Math.max(s.start, ...s.releases.filter(r => r.out).map(r => r.day)); if (s.day - lastR > 75) X.loseFans(s.fans * .0006); s.fans = Math.max(1, sum(Object.values(s.fc)));
  s.pop = G.popOf(s.fans); X.chartDay();
  if (s.money < 0) { s.debt++; if (s.debt == 30) G.news('me', 'Долг тянется уже месяц. Кредиторы напоминают о себе.', 1); if (s.debt >= 90) { s.debt = 45; s.home = 0; s.car = 0; s.team = []; G.rep(-6, 'Просроченный долг'); G.news('me', 'Из-за долгов пришлось съехать к родителям и распустить команду.', 1) } } else s.debt = 0;
  s.hist.push({ d: s.day, f: Math.round(s.fans), m: s.money, st: sum(Object.values(s.plays)) }); if (s.hist.length > 420) s.hist.shift();
  X.goals(); const st = X.status().i; if (st > (s.stBest || 0)) { s.stBest = st; G.news('me', `Новый статус: ${DB.statuses[st][0]}.`, 1) }
  s.df = s.fans - f0; s.dm = s.money - m0;
};
X.shift = J => { const s = G.s, j = s.job; if (s.energy < J.tired * .7) { j.miss = (j.miss || 0) + 1; if (j.miss >= 4) { G.news('me', `Вас уволили: слишком много пропущенных смен (${J.name}).`, 1); s.jobXp[J.id] = j.xp; s.job = null } return false } s.energy -= J.tired; j.xp++; j.miss = Math.max(0, (j.miss || 0) - .2); s.cnt.shifts++; G.tx('Зарплата', X.wage(J, j.lv)); if (J.skill) X.skill(J.skill, .12); return true };
X.wage = (J, lv) => Math.round(J.pay * (1 + .3 * lv) * X.infl() * (.55 + .45 * DB.countryBy[G.s.a.c].price));
X.chartDay = () => {
  const s = G.s; if (!s.songs.some(x => X.live(x) && x.ld)) return;
  for (const [sc, f, b, nm] of [[s.a.c, 'chart', 'bestL', DB.countryBy[s.a.c].name], ['W', 'global', 'bestG', 'мировом чарте']]) { const c = X.chart(sc, s.real && sc == 'RU' && s.day >= SPRU ? 'yt' : 'sp', 50); c.forEach((r, i) => { if (!r.me) return; const x = s.songs.find(y => y.id == r.me), pos = i + 1, k = sc == 'W' ? 'cg' : 'cl'; s.cnt[f]++; if (!x[k]) { G.news('charts', `«${x.t}» дебютирует на ${pos} месте: ${sc == 'W' ? 'мировой чарт' : 'чарт, ' + nm}.`, 1); G.rep(sc == 'W' ? 3 : 1.5, 'Попадание в чарт') } if (!x[k] || pos < x[k]) { if (pos == 1 && x[k] != 1) G.news('charts', `«${x.t}» возглавляет ${sc == 'W' ? 'мировой чарт' : 'чарт: ' + nm}!`, 1); x[k] = pos } if (!s.cnt[b] || pos < s.cnt[b]) s.cnt[b] = pos }) }
};
X.goals = () => { const s = G.s; for (const g of DB.goals) if (!s.goals.includes(g.id) && g.f(s)) { s.goals.push(g.id); G.tx('Награды за цели', g.m); G.news('me', `Цель выполнена: ${g.t}. Награда ${U.money(g.m)}.`, 1) } };
// ответы артистов на предложения фитов
X.replies = () => {
  const s = G.s; for (const f of s.feats) if (f.st == 'wait' && f.at <= s.day) {
    const a = DB.artistBy[f.a], p = X.featP(a, f.k), x = Math.random();
    if (x < p * .82) { f.st = 'ok'; X.agree(f) }
    else if (x < p) { f.st = 'bid'; f.bid = Math.round(f.price * rnd(1.25, 1.6) / 100) * 100; X.mail('bid', `${a.name}: вас перебивают`, `Другой артист (${pick(DB.rivals).name}) предложил больше. Чтобы сохранить фит, нужно ${U.money(f.bid)}.`, { f: f.id }, 5) }
    else if (x < p + .28) { f.st = 'counter'; f.bid = Math.round(X.featCost(a) * rnd(1.15, 1.5) * Math.max(1, f.k) / 100) * 100; X.mail('bid', `${a.name}: встречные условия`, `Артисту интересен трек, но за ${U.money(f.bid)}.`, { f: f.id }, 7) }
    else { f.st = 'no'; f.until = s.day + 45; G.news('me', `${a.name} отказывается от фита: ${X.npcPop(a) - s.pop > 25 ? 'пока слишком разный масштаб.' : 'плотный график.'}`, 1) }
  }
  s.feats = s.feats.filter(f => !(f.st == 'no' && f.until < s.day) && !(f.st == 'used' && s.day - f.at > 400));
};
X.agree = f => { const s = G.s; if (!G.can(f.price)) { f.st = 'no'; f.until = s.day + 15; G.news('me', `Фит с ${f.a} сорвался: на счету не хватило ${U.money(f.price)}.`, 1); return false } G.tx('Фиты', -f.price); f.st = 'ok'; s.rel[f.a] = clamp((s.rel[f.a] || 0) + 8, -100, 100); G.news('me', `${f.a} соглашается на фит. Запишите совместный трек в студии.`, 1); return true };
X.advance = n => { // последовательная прокрутка; останавливается, если нужно решение
  const s = G.s, r = { from: s.day, f: s.fans, m: s.money, t: s.total, rep: s.rep, stop: false, ev: [] }, top = s.news[0];
  for (let i = 0; i < n; i++) { X.day(); r.ev.push(...X.rec); if (s.inbox.some(x => x.u)) { r.stop = i < n - 1; break } }
  r.days = s.day - r.from; r.f = s.fans - r.f; r.m = s.money - r.m; r.t = s.total - r.t; r.rep = s.rep - r.rep; r.news = s.news.filter(x => x.me && x.d > r.from).slice(0, 14); return r;
};
}
