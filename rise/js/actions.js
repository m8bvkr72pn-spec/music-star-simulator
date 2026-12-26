/* Действия игрока. Каждое возвращает строку результата или бросает Error с понятным объяснением. */
{
const U = G.u, D = G.d, X = G.sim, { rnd, int, chance, pick, clamp, sum } = U, A = G.act = {};
const no = m => { throw new Error(m) };
const need = (m, e = 0) => { const s = G.s; if (e && s.energy < e) no(`Не хватает энергии: нужно ${e}, есть ${Math.floor(s.energy)}. Пропустите день.`); if (m && s.money < m) no(`Не хватает денег: нужно ${U.money(m)}, на счету ${U.money(s.money)}.`) };
const song = id => G.s.songs.find(x => x.id == id) || no('Трек не найден');
const P = n => Math.round(n * X.infl()); A.P = P;
A.song = song;

// ---- студия ----
A.studioCost = (o) => { const st = DB.studios[o.studio], b = DB.beats.find(x => x.id == o.beat); return P(st.cost * (G.s.home == 5 ? .5 : 1) + b.cost) };
A.quality = o => { // ожидаемое качество без случайности
  const s = G.s, k = s.sk, st = DB.studios[o.studio], b = DB.beats.find(x => x.id == o.beat);
  const bq = b.self ? k.production * .13 - 2 : b.q, inst = o.vocal == DB.vocals[7];
  const base = inst ? k.production * .55 + k.writing * .1 : k.writing * .2 + k.vocal * .22 + k.production * .08;
  const G0 = DB.genreBy[o.g], bpm = o.bpm < G0.lo - 8 || o.bpm > G0.hi + 8 ? -4 : 0, len = o.len < 95 ? -2 : o.len > 330 ? -3 : 0;
  const feat = (o.f || []).length ? Math.min(6, 1 + sum(o.f, a => X.npcPop(DB.artistBy[a]) / 22)) : 0;
  const lang = o.l == s.a.lang || o.l == 'none' ? 0 : s.a.langs.includes(o.l) ? -1.5 : -6;
  return clamp(9 + base + st.q + bq + bpm + len + feat + lang + (o.g == s.a.genre ? 2 : -1) + (s.team.includes('producer') ? 4 : 0) + (s.energy < 35 ? -4 : 0), 2, 97);
};
A.record = o => {
  const s = G.s, st = DB.studios[o.studio]; if (!o.t.trim()) no('Введите название трека.');
  const cost = A.studioCost(o); need(cost, st.e);
  for (const a of o.f || []) { const c = X.cond(DB.artistBy[a]); if (o.studio < c.studio) no(`Условие ${a}: студия не ниже «${DB.studios[c.studio].name}».`); const f = s.feats.find(f => f.a == a && f.st == 'ok'); if (!f) no(`С ${a} нет согласованного фита.`) }
  const q = Math.round(clamp(A.quality(o) + rnd(-6, 8), 1, 100)); G.tx('Студия', -cost); s.energy -= st.e;
  let roy = 0, ff = 1; for (const a of o.f || []) { const f = s.feats.find(f => f.a == a && f.st == 'ok'), p = X.npcPop(DB.artistBy[a]); f.st = 'used'; f.at = s.day; roy += X.cond(DB.artistBy[a]).roy / 100; ff += Math.min(3.2, 10 ** ((p - s.pop) / 45) * .4); s.cnt.feats++ }
  const x = { id: G.id(), t: o.t.trim().slice(0, 60), g: o.g, sub: o.sub, mood: o.mood, bpm: +o.bpm, len: +o.len, beat: o.beat, l: o.l, vocal: o.vocal, q, studio: o.studio, cs: o.cs || int(1, 1e9), ci: o.ci || '', st: 'demo', made: s.day, p: {}, h: [], f: o.f?.length ? o.f : null, roy: Math.min(.6, roy), ff, rmx: o.rmx || 0 };
  s.songs.push(x); X.skill('writing', .7); X.skill('vocal', .6); X.skill('production', o.beat == 'self' ? 1.6 : .4); return x;
};
A.rerecord = (id, studio) => {
  const s = G.s, x = song(id), st = DB.studios[studio], c = P(st.cost * .6 + 300); need(c, 16); G.tx('Студия', -c); s.energy -= 16; X.skill('vocal', .9);
  const b = DB.beats.find(b => b.id == x.beat), pot = Math.round(clamp(A.quality({ ...x, studio: Math.max(studio, 0), g: x.g, l: x.l, f: x.f }) + rnd(-3, 7), 1, 100)), old = x.q; x.studio = Math.max(x.studio, studio);
  if (pot > x.q) { x.q = Math.min(pot, x.q + 14); return `Новый вокал лучше: качество ${old} → ${x.q}.` } return 'Новый дубль не лучше старого, оставили прежний.';
};
A.remix = (id, style) => { const s = G.s, b = song(id), c = P(1800); need(c, 16); G.tx('Студия', -c); s.energy -= 16; X.skill('production', 1.3); const x = { ...b, id: G.id(), t: b.t.replace(/ \(.*Remix\)$/, '') + ` (${DB.genreBy[style].name} Remix)`, g: style, sub: pick(DB.genreBy[style].subs), q: Math.round(clamp(b.q * .55 + s.sk.production * .3 + rnd(4, 22), 1, 100)), st: 'demo', made: s.day, p: {}, h: [], cs: int(1, 1e9), ci: '', rmx: b.id, rid: 0, clip: null, pl: [], vi: 0, ad: null, cl: 0, cg: 0, lk: 0, rp: 0, inc: 0, sc: 0, off: 0, ld: null, cm: null, pit: null, ff: 1 }; s.songs.push(x); return `Ремикс готов: «${x.t}», качество ${x.q}.` };
A.clip = (id, k) => { const s = G.s, x = song(id), c = DB.clips.find(c => c.id == k), cost = P(c.cost); if (!X.live(x) || x.sc) no('Клип можно выпустить только на изданный трек.'); if (x.clip && x.clip.q >= c.q) no('У трека уже есть клип такого или лучшего уровня.'); need(cost, 22); G.tx('Клипы', -cost); s.energy -= 22; const v = x.clip?.v || 0; x.clip = { q: Math.round(clamp(c.q + rnd(-8, 10) + s.sk.charisma * .1, 5, 100)), k: c.id, d: s.day, v }; s.cnt.clips++; X.skill('charisma', 1); s.hype = Math.min(100, s.hype + c.q / 14); G.news('me', `Вышел клип «${x.t}» (${c.name.toLowerCase()}).`, 1); return `Клип снят, уровень ${x.clip.q}/100.` };
A.delSong = id => { const s = G.s, x = song(id); if (x.st == 'demo') { s.songs = s.songs.filter(y => y != x); for (const r of s.releases) if (!r.out) r.tracks = r.tracks.filter(t => t != id); s.releases = s.releases.filter(r => r.out || r.tracks.length); return 'Демо удалено.' } x.off = 1; return 'Трек снят со всех платформ.' };
A.scDemo = id => { const s = G.s, x = song(id); if (x.st != 'demo') no('Трек уже издан.'); need(0, 4); s.energy -= 4; x.st = 'out'; x.sc = 1; x.day = x.bd = s.day; x.rk = 1; x.w = 1; x.cm = X.comments(x.q, 4); return `«${x.t}» опубликован на SoundCloud. Позже его можно издать на всех платформах.` };
A.train = k => { const s = G.s, c = P(600 + s.sk[k] ** 2 * 1.6); if (s.train[k] == s.day) no('Сегодня этот навык уже тренировали.'); need(c, 14); G.tx('Обучение', -c); s.energy -= 14; s.train[k] = s.day; const o = s.sk[k]; X.skill(k, 1.7); return `Навык вырос: ${o.toFixed(1)} → ${s.sk[k].toFixed(1)}`.replace(/\./g, ',') + '.' };
A.trainCost = k => P(600 + G.s.sk[k] ** 2 * 1.6);

// ---- релизы ----
A.RT = { single: ['Сингл', 1, 2], ep: ['EP', 3, 6], album: ['Альбом', 7, 25], deluxe: ['Делюкс', 1, 30] };
A.release = o => {
  const s = G.s, [n, lo, hi] = A.RT[o.type], tr = o.tracks.map(Number); let title = o.title.trim();
  const base = o.type == 'deluxe' && s.releases.find(r => r.id == o.base); if (o.type == 'deluxe' && !base) no('Выберите альбом, для которого делаете Deluxe.');
  if (base && !title) title = base.title.replace(/ \(Deluxe\)$/, '') + ' (Deluxe)'; if (o.type == 'single' && !title && tr[0]) title = song(tr[0]).t; if (!title) no('Введите название релиза.');
  if (tr.length < lo || tr.length > hi) no(`${n}: нужно от ${lo} до ${hi} треков, выбрано ${tr.length}.`);
  if (o.type != 'album' && o.type != 'ep' && tr.some(t => song(t).st == 'out' && !song(t).sc)) no('Для этого формата нужны неизданные треки.');
  if ((o.type == 'album' || o.type == 'ep') && tr.filter(t => song(t).st == 'demo' || song(t).sc).length < Math.ceil(tr.length / 2)) no('Хотя бы половина треков должна быть новой.');
  const day = Math.max(s.day, D.parse(o.day)); if (!day || day > s.day + 400) no('Дата релиза слишком далеко.');
  if (tr.some(t => s.releases.some(r => !r.out && r.tracks.includes(t)))) no('Один из треков уже стоит в другом запланированном релизе.');
  need(P(o.type == 'single' ? 250 : 900)); G.tx('Дистрибуция', -P(o.type == 'single' ? 250 : 900));
  const r = { id: G.id(), type: o.type, title: title.slice(0, 60), tracks: base ? [...base.tracks, ...tr] : tr, day, cs: o.cs || int(1, 1e9), ci: o.ci || '', out: 0, pre: 0, base: base?.id };
  s.releases.push(r); if (day <= s.day) { X.publish(r); return { r, msg: `«${r.title}» уже на площадках. Критики: ${r.score}/100.` } } return { r, msg: `Релиз «${r.title}» запланирован на ${D.str(day)}. Анонсируйте его в соцсетях.` };
};
A.rerelease = id => { const s = G.s, x = song(id); if (!X.live(x) || x.sc) no('Перевыпустить можно только изданный трек.'); if (s.day - x.bd < 120) no('Перевыпуск имеет смысл не раньше чем через 120 дней.'); const c = P(2500); need(c, 8); G.tx('Дистрибуция', -c); s.energy -= 8; x.bd = s.day; x.rk = .55; x.q = Math.min(100, x.q + 2); G.news('me', `Перевыпуск: «${x.t}» получает вторую жизнь.`, 1); return `«${x.t}» перевыпущен с новым мастерингом.` };
A.delRelease = id => { const s = G.s, r = s.releases.find(r => r.id == id) || no('Релиз не найден'); if (!r.out) { s.releases = s.releases.filter(x => x != r); return 'Запланированный релиз отменён, треки вернулись в демо.' } r.off = 1; for (const t of r.tracks) if (!s.releases.some(q => q != r && q.out && !q.off && q.tracks.includes(t))) { const x = s.songs.find(x => x.id == t); if (x) x.off = 1 } return `Релиз «${r.title}» удалён с платформ.` };
A.pitch = (id, p) => { const s = G.s, x = song(id); if (!X.live(x) || x.sc) no('Сначала издайте трек.'); x.pit ||= {}; if (x.pit[p] && s.day - x.pit[p] < 45) no(`Заявку на этот трек можно повторить через ${45 - (s.day - x.pit[p])} дн.`); need(0, 5); s.energy -= 5; x.pit[p] = s.day; const pr = clamp((x.q - 22) / 90 + s.pop / 190 + (s.team.includes('manager') ? .08 : 0) + (s.contract ? s.contract.lv * .06 : 0) - Math.max(0, s.day - x.day - 30) / 300, .03, .9); if (chance(pr)) { const n = X.playlist(x, p); if (n) return `Редакторы взяли трек в «${n}»!` } return 'Редакторы отказали. Поможет более высокое качество трека.' };
A.promote = (id, sum_, days = 7) => { const s = G.s, x = song(id), b = Math.round(+sum_); if (!X.live(x)) no('Сначала издайте трек.'); if (!(b >= 200)) no('Минимальный бюджет — 200 ₴.'); need(b); G.tx('Продвижение', -b); const r = b / (.42 * X.infl()) * (.55 + x.q / 110) / days / (1 + b / (4e5 + s.fans * 2)); x.ad = { n: days, r: Math.round(r + (x.ad?.n > 0 ? x.ad.r * x.ad.n / days : 0)) }; return `Реклама запущена: примерно ${U.num(x.ad.r)} прослушиваний в день, ${days} дней.` };
A.monet = () => { const s = G.s; if (s.yt.mon) no('Монетизация уже включена.'); if (s.yt.f < 1000 || s.yt.views < 40000) no(`Нужно 1 000 подписчиков и 40 000 просмотров. Сейчас: ${U.num(s.yt.f)} и ${U.num(s.yt.views)}.`); s.yt.mon = true; return 'Монетизация YouTube включена.' };

// ---- соцсети ----
A.post = o => {
  const s = G.s, T = DB.postTypes[o.pl].find(t => t[0] == o.type), [, nm, e, k, sg] = T, c = +o.prod ? P([0, 700, 6000, 60000][o.prod]) : 0; if (sg && !o.song) no('Выберите трек для этой публикации.'); need(c, e); if (c) G.tx('Съёмка контента', -c); s.energy -= e;
  if (o.type == 'announce') { const r = s.releases.find(r => !r.out && r.tracks.includes(+o.song)); if (r) r.pre = Math.min(6, r.pre + 1) } return A.mkPost(o, k, nm);
};
A.mkPost = (o, k, nm) => {
  const s = G.s, sg = o.song ? s.songs.find(x => x.id == o.song) : null, plk = o.pl == 'ys' ? 'yt' : o.pl, F = s[plk].f, recent = s.posts.filter(p => p.pl == o.pl && s.day - p.d < 3).length;
  const q = clamp(16 + s.sk.charisma * .5 + [0, 8, 18, 30][o.prod || 0] + (sg ? sg.q * .22 : 6) + rnd(-10, 14), 3, 100), trend = o.type == 'trend';
  const base = { tt: 160 + F * .33, ig: 70 + F * .3, tg: 15 + F * .6, ys: 110 + F * .28 }[o.pl], sm = s.team.includes('smm') ? 1.2 : 1;
  let goal = base * k * (.35 + q / 65) * (1 + s.hype / 90) * sm / (1 + recent * .45) * Math.exp(U.gauss() * .45), vir = 0;
  const pv = (.01 + q / 100 * .04 + (trend ? .025 : 0) + s.hype / 4000) / (1 + recent * .5) * (o.pl == 'tg' ? .12 : o.pl == 'ig' ? .6 : 1);
  if (chance(pv)) { vir = 1; goal = Math.max(goal * 2.5, 10 ** (4 + Math.random() ** 1.7 * (1.7 + s.pop / 48))) } goal = Math.round(Math.min(goal, 6e7));
  const p = { id: G.id(), pl: o.pl, type: nm, txt: (o.txt || '').trim().slice(0, 220), d: s.day, q: Math.round(q), goal, left: goal, v: 0, lk: 0, rp: 0, cm: 0, sub: 0, song: sg ? sg.id : 0, vir, cs: int(1, 1e9), ci: o.ci || '', c: X.comments(q + (s.rep - 50) * .4, 3), au: o.au || 0 };
  s.posts.unshift(p); if (!o.au) { s.cnt.posts++; X.skill('charisma', .35) } if (sg && !X.live(sg)) s.hype = Math.min(100, s.hype + 1.2);
  const b = s.brands.find(b => !b.ok && b.b == o.brand && b.pl == o.pl); if (b) { b.done = (b.done || 0) + 1; p.ad = b.b; if (b.done >= b.n) { b.ok = 1; G.tx('Рекламные контракты', b.pay); G.rep(b.rep, `Реклама ${b.b}`); G.news('me', `Контракт с ${b.b} выполнен, получено ${U.money(b.pay)}.`, 1) } }
  return p;
};
A.autoPost = () => { const s = G.s, pl = pick(['tt', 'ig', 'ys', 'tg']), x = s.songs.filter(X.live).slice(-3); A.mkPost({ pl, type: 'auto', prod: 1, song: x.length ? pick(x).id : 0, txt: pick(['Закулисье этой недели', 'Спасибо, что слушаете', 'Угадайте, что скоро выйдет', 'Кусочек репетиции']), au: 1 }, .8, 'Пост от SMM') };
A.reply = (pid, i, tone) => { const s = G.s, p = s.posts.find(p => p.id == pid), c = p && p.c[i]; if (!c || c.a) no('Уже отвечено.'); need(0, 1); s.energy -= 1; const T = { warm: ['Спасибо! Обнимаю.', 'Вы лучшие, правда.', 'Для вас и пишу.'], joke: ['Мама, перестань.', 'Записал в тетрадь хейтера.', 'Автотюн передаёт привет.'], hard: ['Не нравится — не слушай.', 'Запиши лучше, послушаем.'] }; c.a = pick(T[tone]); const small = Math.min(1, 4000 / (s.fans + 1)); if (tone == 'warm') { G.rep(.12 * (.3 + small), ''); X.addFans(.6 * Math.random()) } else if (tone == 'joke') { s.hype = Math.min(100, s.hype + .4); p.left += Math.round(p.goal * .02) } else { s.hype = Math.min(100, s.hype + .9); G.rep(-.35, '') } X.skill('charisma', .08); return 'Ответ опубликован.' };
A.boost = (pid, m) => { const s = G.s, p = s.posts.find(p => p.id == pid) || no('Публикация не найдена'); m = Math.round(+m); if (!(m >= 100)) no('Минимум 100 ₴.'); need(m); G.tx('Реклама в соцсетях', -m); const v = Math.round(m / (.11 * X.infl()) * (.5 + p.q / 100)); p.goal += v; p.left += v; p.bst = (p.bst || 0) + m; return `Реклама запущена, ожидаем ещё ${U.num(v)} просмотров.` };

// ---- фиты ----
A.feat = (id, k) => { const s = G.s, a = DB.artistBy[id], c = X.cond(a), price = Math.round(X.featCost(a) * k / 100) * 100, o = s.feats.find(f => f.a == id && f.st != 'used'); if (o) no(o.st == 'no' ? `От ${id} недавно пришёл отказ. Повторите после ${D.str(o.until)}.` : 'Предложение уже отправлено или согласовано.'); if (c.q && !s.songs.some(x => X.live(x) && x.q >= c.q - 12)) no(`${id} требует показать изданный трек качеством от ${c.q - 12}.`); need(price, 4); s.energy -= 4; s.feats.push({ id: G.id(), a: id, price, k, st: 'wait', at: s.day + int(1, 4) }); return `Предложение отправлено: ${U.money(price)}. Ответ придёт в течение нескольких дней.` };
A.hang = id => { const s = G.s, a = DB.artistBy[id], r = s.rel[id] || 0, k = 'h' + id; s.hg ||= {}; if (s.day - (s.hg[k] || -99) < 7) no('Вы недавно общались. Подождите неделю.'); need(0, 6); s.energy -= 6; s.hg[k] = s.day; const gap = X.npcPop(a) - s.pop; if (chance(clamp(.9 - gap / 70, .06, .95))) { s.rel[id] = clamp(r + int(5, 11), -100, 100); return `${id}: ответ пришёл, отношения улучшились.` } return `${id}: сообщение осталось без ответа.` };

// ---- концерты ----
A.book = o => {
  const s = G.s, v = DB.venues[o.city][o.v], c = DB.cityBy[o.city], day = D.parse(o.day); if (!s.songs.some(X.live)) no('Сначала выпустите хотя бы один трек.'); if (!(day >= s.day + 5)) no('Концерт нужно назначать минимум за 5 дней.'); if (day > s.day + 540) no('Слишком далёкая дата.');
  if (s.shows.some(x => !x.off && !x.done && x.day == day) || (s.gigs || []).some(g => !g.done && g.day == day)) no('В этот день у вас уже есть выступление.');
  const ru = X.venueRule(c.c, v.type, day); if (ru.k == 0) no(ru.t); const cap = Math.round(v.cap * o.fill / 100), x = { ...v, cap }, price = Math.round(+o.price), ad = Math.max(0, Math.round(+o.ad || 0)); if (!(price >= 1)) no('Укажите цену билета.');
  const cs = X.showCost(o.city, x, o.from), dep = Math.round(cs.total * .3); need(dep + ad); G.tx('Расходы на концерты', -dep); if (ad) G.tx('Реклама концертов', -ad); if (!o.tour) s.energy = Math.max(0, s.energy - 4);
  return X.book({ city: o.city, vn: v.name, type: v.type, cap, day, price, ad, len: +o.len, dep, tour: o.tour || 0, from: o.from, rk: 1 });
};
A.cancelShow = id => { const s = G.s, x = s.shows.find(x => x.id == id); if (!x || x.done) no('Концерт уже прошёл.'); x.off = 1; G.rep(-1 - x.sold / 2500, 'Отмена концерта'); G.news('me', `Концерт в городе ${DB.cityBy[x.city].name} отменён, билеты возвращены.`, 1); return 'Концерт отменён. Депозит не возвращается.' };
A.pickVenue = (city, day) => { const s = G.s, L = DB.venues[city], c = DB.cityBy[city]; let best = 0, bp = -1e18; L.forEach((v, i) => { const r = X.venueRule(c.c, v.type, day); if (!r.k) return; const lim = v.cap * r.k, price = X.fair(c.c), d = Math.min(lim, X.demand({ city, cap: v.cap, price, ad: 0 })), p = d * price * .88 - X.showCost(city, v).total + (d / lim > .5 ? 1 : 0); if (p > bp) { bp = p; best = i } }); return best };
A.tour = o => {
  const s = G.s; if (!o.name.trim()) no('Назовите тур.'); if (o.stops.length < 3) no('В туре должно быть минимум 3 города.'); if (s.songs.filter(X.live).length < 6) no('Для тура нужно минимум 6 изданных треков.');
  let dep = 0, day = D.parse(o.day); if (!(day >= s.day + 14)) no('Тур нужно начинать минимум через 14 дней.'); const plan = [];
  o.stops.forEach((st, i) => { const c = DB.cityBy[st.city], v = DB.venues[st.city][st.v], from = i ? o.stops[i - 1].city : s.a.city, d = day + i * o.gap, r = X.venueRule(c.c, v.type, d); if (!r.k) no(`${c.name}: ${r.t}`); if (s.shows.some(x => !x.off && !x.done && x.day == d)) no(`${D.str(d)} уже занято другим концертом.`); dep += Math.round(X.showCost(st.city, v, from).total * .3) + +o.ad; plan.push({ city: st.city, v: st.v, day: D.iso(d), price: Math.round(X.fair(c.c) * o.pk), ad: +o.ad, len: o.len, fill: 100, from }) });
  need(dep, 10); s.energy -= 10; const t = { id: G.id(), name: o.name.trim().slice(0, 50), made: s.day }; s.tours.push(t); for (const p of plan) A.book({ ...p, tour: t.id }); s.hype = Math.min(100, s.hype + 6); G.news('me', `Объявлен тур «${t.name}»: ${plan.length} городов.`, 1); return `Тур «${t.name}» запущен, билеты в продаже.`;
};
A.applyFest = id => { const s = G.s, f = DB.festivals[id], n = D.of(s.day), cc = DB.cityBy[f.city].c, y = n.y + (f.month <= n.m ? 1 : 0), k = f.id + '-' + y, day = D.mk(y, f.month, 14); s.fst ||= {}; if (s.fst[k]) no('Заявка на этот год уже рассмотрена.'); if (day - s.day > 300) no('Приём заявок ещё не открыт (за 10 месяцев до фестиваля).'); if (X.venueRule(cc, 'festival', day).k < .3) no('Фестиваль в этом году не проводится.'); need(0, 5); s.energy -= 5; s.fst[k] = 1; if (chance(clamp(.45 + (s.pop - f.min) / 24, .02, .95))) { X.fest(f, day); return 'Заявку одобрили! Предложение во входящих.' } return `${f.name}: в этом году отказ. Нужна популярность около ${f.min}.` };

// ---- работа и деньги ----
A.job = id => { const s = G.s, J = DB.jobs.find(j => j.id == id); if (J.skill && s.sk[J.skill] < J.min) no(`Нужен навык ${SK[J.skill]} от ${J.min}.`); if (s.job) s.jobXp[s.job.id] = s.job.xp; const xp = s.jobXp[id] || 0; s.job = { id, lv: Math.min(3, Math.floor(xp / 60)), xp, d: s.day + 1 }; return `Вы приняты: ${J.name}. Первая смена завтра.` };
const SK = A.SK = { vocal: 'вокал', writing: 'тексты', production: 'продакшн', performance: 'сцена', charisma: 'харизма' };
A.quit = () => { const s = G.s; if (!s.job) no('Вы не работаете.'); s.jobXp[s.job.id] = s.job.xp; s.job = null; return 'Вы уволились.' };
A.extra = () => { const s = G.s, J = s.job && DB.jobs.find(j => j.id == s.job.id); if (!J) no('Сначала устройтесь на работу.'); if (s.xs == s.day) no('Сегодня дополнительная смена уже отработана.'); need(0, J.tired); s.xs = s.day; X.shift(J); return `Дополнительная смена: ${U.money(X.wage(J, s.job.lv))}.` };
A.promo = () => { const s = G.s, j = s.job; if (!j) no('Вы не работаете.'); const n = [25, 60, 120][j.lv]; if (j.lv > 2) no('Вы уже на высшей должности.'); if (j.xp < n) no(`Нужно ${n} смен опыта, сейчас ${j.xp}.`); if (s.day - (j.ask || -99) < 14) no('О повышении можно спрашивать раз в две недели.'); j.ask = s.day; if (chance(.5 + s.sk.charisma / 200 - (j.miss || 0) * .1)) { j.lv++; return `Повышение! Новая должность: ${DB.jobs.find(x => x.id == j.id).ranks[j.lv]}.` } return 'Начальник обещал подумать. Попробуйте через две недели.' };
A.rest = () => { const s = G.s; if (s.rst == s.day) no('Сегодня вы уже отдыхали.'); s.rst = s.day; s.energy = Math.min(100, s.energy + 18); return 'Вы отдохнули: +18 энергии.' };
A.house = i => { const s = G.s, h = DB.housing[i], c = P(h.cost * 2); if (i == s.home) no('Вы уже живёте здесь.'); if (i > s.home) { need(c); if (c) G.tx('Аренда жилья', -c) } s.home = i; return `Новый адрес: ${h.name}. ${i ? 'Залог и первый месяц оплачены.' : ''}` };
A.carBuy = i => { const s = G.s, t = DB.transport[i], c = P(t.buy); if (s.car == i) no('Уже выбрано.'); if (!s.cars.includes(i)) { need(c); G.tx('Транспорт', -c); s.cars.push(i); G.rep(i > 3 ? 1 : 0, 'Имидж') } s.car = i; return `Теперь вы ездите так: ${t.name}.` };
A.hire = id => { const s = G.s, t = DB.team.find(t => t.id == id); if (s.team.includes(id)) { s.team = s.team.filter(x => x != id); return `${t.name}: сотрудничество завершено.` } if (s.pop < t.min) no(`Специалист работает с артистами от ${t.min} популярности.`); const c = X.teamCost(t); need(c); G.tx('Команда', -c); s.team.push(id); return `${t.name} теперь в команде. Первый месяц оплачен.` };
A.loan = n => { const s = G.s, max = A.maxLoan(); n = Math.round(+n); if (s.loan > 0) no('Сначала погасите текущий кредит.'); if (!(n >= 1000) || n > max) no(`Банк одобряет от 1 000 ₴ до ${U.money(max)}.`); s.loan = s.loan0 = n; G.tx('Кредит', n); return `Кредит ${U.money(n)} зачислен. Ставка 2,5% в месяц.` };
A.maxLoan = () => Math.round((15000 + X.scale() * 4) / 1000) * 1000;
A.payLoan = () => { const s = G.s; if (!s.loan) no('Кредита нет.'); need(s.loan); G.tx('Кредит: платёж', -s.loan); s.loan = 0; return 'Кредит погашен.' };
A.merch = o => { const s = G.s, m = DB.merch.find(m => m.id == o.k), n = Math.round(+o.n), pr = Math.round(+o.price); if (m.album && !s.releases.some(r => r.out && r.type != 'single')) no('Для этого товара нужен выпущенный EP или альбом.'); if (!(n >= 10)) no('Минимальный тираж — 10 штук.'); if (!(pr > 0)) no('Укажите цену.'); const bulk = n >= 5000 ? .62 : n >= 1000 ? .74 : n >= 200 ? .88 : 1, c = P(m.cost * n * bulk + [0, 4000, 40000][o.des]); need(c); G.tx('Производство мерча', -c); s.merch.push({ id: G.id(), k: o.k, name: (o.name || '').trim().slice(0, 40) || m.name, price: pr, stock: n, sold: 0, q: clamp([35, 62, 88][o.des] + int(-8, 8), 5, 100), cs: int(1, 1e9) }); return `Партия готова: ${n} шт. за ${U.money(c)}.` };
A.merchCost = o => { const m = DB.merch.find(m => m.id == o.k), n = +o.n || 0, bulk = n >= 5000 ? .62 : n >= 1000 ? .74 : n >= 200 ? .88 : 1; return P(m.cost * n * bulk + [0, 4000, 40000][o.des]) };

// ---- лейблы ----
A.demo = id => { const s = G.s, l = DB.labels.find(l => l.id == id), k = 'l' + id, c = X.canLabel(l); s.hg ||= {}; if (s.contract?.l == id) no('Вы уже подписаны на этот лейбл.'); if (s.own) no('У вас собственный лейбл.'); if (s.day - (s.hg[k] || -99) < 45) no('Лейбл рассматривает заявки раз в 45 дней.'); if (!s.songs.some(x => x.q > 20)) no('Нужен хотя бы один достойный трек.'); need(0, 5); s.energy -= 5; s.hg[k] = s.day; const best = Math.max(...s.songs.map(x => x.q)); if (chance(clamp((s.pop - c.need) / 18 + best / 150 + (c.ok ? .1 : -.35), .01, .92))) { X.mail('label', `Контракт от ${l.name}`, 'Лейбл послушал демо и прислал условия.', X.labelOffer(l), 21); return `${l.name} прислал контракт. Смотрите входящие.` } return `${l.name}: «Спасибо, но сейчас не подходит».${c.ok ? '' : ` Ориентир — популярность ${c.need}.`}` };
A.sign = m => { const s = G.s, o = m.d; if (s.own) no('Сначала закройте собственный лейбл.'); if (s.contract) { const f = A.penalty(); need(f - o.adv); G.tx('Штрафы', -f); G.news('me', `Переход: контракт с ${s.contract.l} выкуплен за ${U.money(f)}.`, 1) } s.contract = { ...o, left: o.alb, recoup: o.adv, start: s.day, end: s.day + Math.round(o.mon * 30.4) }; G.tx('Авансы лейблов', o.adv); A.drop(m); G.news('me', `${s.a.stage} подписывает контракт с ${o.l}. Аванс ${U.money(o.adv)}.`, 1); s.hype = Math.min(100, s.hype + 5 * o.lv); return `Контракт с ${o.l} подписан.` };
A.penalty = () => { const c = G.s.contract; return c ? Math.round(c.pen * clamp((c.end - G.s.day) / (c.end - c.start), .15, 1) * (G.s.team.includes('lawyer') ? .6 : 1)) : 0 };
A.breakC = () => { const s = G.s, f = A.penalty(); if (!s.contract) no('Контракта нет.'); need(f); G.tx('Штрафы', -f); G.rep(-3, 'Разрыв контракта'); G.news('me', `${s.a.stage} расторгает контракт с ${s.contract.l}.`, 1); s.contract = null; return 'Контракт расторгнут, вы независимый артист.' };
A.haggle = (m, what) => { const o = m.d; if (o.tries >= 3) no('Лейбл больше не обсуждает условия.'); o.tries++; const p = .55 + G.s.sk.charisma / 250 + (G.s.team.includes('lawyer') ? .15 : 0) + (G.s.team.includes('manager') ? .08 : 0) - o.tries * .12; if (chance(p)) { if (what == 'adv') o.adv = Math.round(o.adv * 1.2 / 1000) * 1000; else if (what == 'share') o.share = Math.min(90, o.share + 4); else o.alb = Math.max(1, o.alb - 1); return 'Лейбл согласился на ваши условия.' } if (chance(.22)) { A.drop(m); return 'Переговоры сорвались, предложение отозвано.' } return 'Лейбл не уступил.' };
A.own = name => { const s = G.s, c = P(180000); if (s.own) no('Лейбл уже создан.'); if (s.contract) no('Сначала завершите или расторгните контракт.'); if (!name.trim()) no('Введите название лейбла.'); need(c); G.tx('Лейбл: артисты и офис', -c); s.own = { name: name.trim().slice(0, 40), lv: 1, a: [], d: s.day }; G.news('me', `${s.a.stage} открывает лейбл ${s.own.name}.`, 1); G.rep(3, 'Собственный лейбл'); return `Лейбл ${s.own.name} зарегистрирован.` };
A.ownUp = () => { const s = G.s, c = P(250000 * 3 ** s.own.lv); if (s.own.lv >= 5) no('Максимальный уровень.'); need(c); G.tx('Лейбл: артисты и офис', -c); s.own.lv++; return `Офис улучшен до уровня ${s.own.lv}.` };
A.ownClose = () => { const s = G.s; s.own = null; return 'Лейбл закрыт.' };
A.scouts = () => { const s = G.s, k = Math.floor(s.day / 14); if (s.own.sk != k) { s.own.sk = k; s.own.sc = Array.from({ length: 4 }, () => { const pop = Math.round(rnd(5, 16 + s.own.lv * 6)), tal = int(30, 62 + s.own.lv * 7); return { name: X.title(chance(.5)).split(' ')[0] + ' ' + pick(['Kid', 'Мори', 'Vega', 'Лис', 'Noir', 'Сокол', 'June', 'Рэй']), g: pick(DB.genres).id, pop, tal, split: int(45, 75), cost: Math.round((3000 + tal * 90 + pop * 260) / 100) * 100, bon: Math.round(P(500 * 10 ** (pop / 24) + tal * 350) / 100) * 100 } }) } return s.own.sc };
A.signA = i => { const s = G.s, a = A.scouts()[i]; if (!a) no('Артист недоступен.'); if (s.own.a.length >= s.own.lv * 3) no(`На уровне ${s.own.lv} можно держать до ${s.own.lv * 3} артистов.`); need(a.bon); G.tx('Лейбл: артисты и офис', -a.bon); s.own.a.push(a); s.own.sc.splice(i, 1); return `${a.name} подписывает контракт с ${s.own.name}.` };
A.dropA = i => { const s = G.s, [a] = s.own.a.splice(i, 1); return `${a.name} покидает лейбл.` };
A.invest = (i) => { const s = G.s, a = s.own.a[i], c = P(9000 + a.pop ** 2 * 45); if (a.iv && s.day - a.iv < 20) no('В этого артиста недавно вложились. Подождите 20 дней.'); need(c); G.tx('Лейбл: артисты и офис', -c); a.iv = s.day; const g = rnd(.5, 3.2) * a.tal / 60; a.pop = clamp(a.pop + g, 1, 90); return `${a.name}: популярность +${g.toFixed(1)}.` };
A.investCost = a => P(9000 + a.pop ** 2 * 45);

// ---- входящие ----
A.drop = m => { G.s.inbox = G.s.inbox.filter(x => x != m) };
A.accept = m => {
  const s = G.s, d = m.d;
  if (m.k == 'label') return A.sign(m);
  if (m.k == 'brand') { A.drop(m); s.brands.push({ ...d, e: s.day + d.days, ok: 0, done: 0 }); return `Контракт подписан: ${d.n} публ. в ${DB.socials[d.pl]} до ${D.str(s.day + d.days)}.` }
  if (m.k == 'featin') { need(0, 15); s.energy -= 15; A.drop(m); const a = DB.artistBy[d.a], p = X.npcPop(a); G.tx('Гостевые куплеты', d.pay); X.addFans(G.fansOf(p) * .0025 + 20); s.rel[d.a] = clamp((s.rel[d.a] || 0) + 18, -100, 100); s.hype = Math.min(100, s.hype + 6); X.skill('vocal', .8); X.npcSong; s.npc.push({ a: a.id, t: X.title(!['UA', 'RU', 'BY', 'KZ'].includes(a.c)) + ` (feat. ${s.a.stage})`, d: s.day, s: clamp((p - 45) / 9 + 2, 1, 9) }); G.news('me', `${a.name} и ${s.a.stage} выпустили совместный трек.`, 1); return `Куплет записан, получено ${U.money(d.pay)}.` }
  if (m.k == 'fest') { if (s.shows.some(x => !x.off && !x.done && x.day == d.day)) no('В этот день у вас концерт.'); A.drop(m); (s.gigs ||= []).push({ f: d.f, day: d.day, fee: d.fee, head: d.head, id: G.id() }); return `Вы в программе ${DB.festivals[d.f].name}.` }
  if (m.k == 'bid') { const f = s.feats.find(f => f.id == d.f); if (!f) { A.drop(m); no('Предложение устарело.') } need(f.bid); f.price = f.bid; X.agree(f); A.drop(m); return `Договорились с ${f.a}.` }
  if (m.k == 'diss') { need(0, 25); s.energy -= 25; const r = DB.rivals.find(r => r.id == d.r); s.beef = { n: r.name, me: s.sk.writing * .6 + s.sk.charisma * .4 + rnd(-12, 25), him: r.pop * .7 + rnd(-5, 20), e: s.day + 14 }; s.hype = Math.min(100, s.hype + 16); A.drop(m); X.skill('writing', 1.5); G.news('scandal', `${s.a.stage} отвечает на дисс ${r.name}. Итог публика подведёт через две недели.`, 1); return 'Ответ записан и выложен.' }
};
A.decline = m => { const s = G.s; A.drop(m); if (m.k == 'featin') s.rel[m.d.a] = (s.rel[m.d.a] || 0) - 6; if (m.k == 'diss') { G.rep(1.5, 'Не опустились до ответа'); s.hype *= .85 } if (m.k == 'bid') { const f = s.feats.find(f => f.id == m.d.f); if (f) { f.st = 'no'; f.until = s.day + 30 } } return 'Предложение отклонено.' };
A.choose = (m, i, auto) => {
  const s = G.s, e = DB.events.find(e => e.id == m.d.e), o = e.o[Math.min(i, e.o.length - 1)], f = o[1], sc = X.scale(); let msg = o[2];
  if (!auto && f.m < 0 && s.money < -f.m * sc) no(`На это нужно ${U.money(-f.m * sc)}.`);
  const bad = f.risk && chance(f.risk), out = [];
  if (f.m) { G.tx(f.m > 0 ? 'Разовые доходы' : 'Непредвиденные расходы', f.m * sc); out.push((f.m > 0 ? '+' : '−') + U.money(Math.abs(f.m * sc))) }
  if (bad) { G.rep(-6, m.t); msg = 'Вышло не так, как планировалось: реакция оказалась негативной.'; out.push('репутация −6') }
  else { if (f.r) { G.rep(f.r, m.t); out.push(`репутация ${f.r > 0 ? '+' : '−'}${Math.abs(f.r)}`) } if (f.f) { X.addFans(s.fans * f.f / 100); out.push(`фанаты ${f.f > 0 ? '+' : '−'}${Math.abs(f.f)}%`) } if (f.fa) { X.addFans(f.fa, s.a.lang, s.a.c); out.push(`+${f.fa} фанатов`) } if (f.h) { s.hype = clamp(s.hype + f.h, 0, 100); out.push(`хайп ${f.h > 0 ? '+' : '−'}${Math.abs(f.h)}`) } }
  if (f.e) { s.energy = clamp(s.energy + f.e, 0, 100); out.push(`энергия ${f.e > 0 ? '+' : '−'}${Math.abs(f.e)}`) } if (f.s) { X.skill(f.s, 3); out.push(`навык: ${SK[f.s]}`) }
  A.drop(m); if (e.k == 'scandal') G.news('scandal', `${m.t}: ${msg}`, 1); return msg + (out.length ? ` (${out.join(', ')})` : '');
};
A.interview = (m, ans) => { const s = G.s; need(0, 10); s.energy -= 10; let r = 0, h = 0, f = 0; m.d.q.forEach((q, i) => { const e = DB.interviews[q][1][ans[i]][1]; r += e.r || 0; h += e.h || 0; f += e.f || 0 }); G.rep(r * .6, 'Интервью'); s.hype = Math.min(100, s.hype + h); X.addFans(s.fans * f / 100 + 8); X.skill('charisma', 1.4); A.drop(m); G.news('interview', `Вышло большое интервью: ${s.a.stage} о музыке и планах.`, 1); return `Интервью вышло. Репутация ${r >= 0 ? '+' : '−'}${Math.abs(r * .6).toFixed(1).replace('.', ',')}, хайп +${h}.` };
A.diss = id => { const s = G.s, r = DB.rivals.find(r => r.id == id); if (s.beef) no(`Сначала закончится конфликт с ${s.beef.n}.`); if (s.day - (s.lastD || -99) < 60) no('Новый дисс можно выпустить через 60 дней после прошлого.'); need(0, 25); s.energy -= 25; s.lastD = s.day; X.skill('writing', 1.5); s.beef = { n: r.name, me: s.sk.writing * .6 + s.sk.charisma * .4 + rnd(-10, 25), him: r.pop * .75 + rnd(0, 20), e: s.day + 14 }; s.hype = Math.min(100, s.hype + 14); G.rep(-2, `Дисс на ${r.name}`); G.news('scandal', `${s.a.stage} выпускает дисс на ${r.name}.`, 1); return 'Дисс вышел. Итог через две недели.' };
}
