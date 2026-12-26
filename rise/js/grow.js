/* Навыки и таланты, реклама клипов, ежедневный рост подписчиков, живой эфир Twitch по ходам. */
{
const U = G.u, D = G.d, X = G.sim, A = G.act, { rnd, int, chance, pick, clamp } = U, no = m => { throw new Error(m) };
const needE = e => { if (G.s.energy < e) no(`Не хватает энергии: нужно ${e}, есть ${Math.floor(G.s.energy)}.`) }, needM = c => { if (G.s.money < c) no(`Не хватает денег: нужно ${U.money(c)}.`) };
const init = s => { s.tal ||= {}; s.prac ||= {}; s.fd ||= {}; s.fh ||= []; if (s.course === undefined) s.course = null };
const boot = X.boot; X.boot = () => { boot(); if (G.s) init(G.s) };
const create = G.create; G.create = o => { const s = create(o); init(s); if (o.sand) { s.sand = 1; s.money = G.SAND } return s };
G.SAND = 1e8; // стартовый баланс песочницы
A.sand = k => { const s = G.s; if (!s.sand) no('Доступно только в песочнице.'); if (k == 'money') { s.money += G.SAND; return 'На счёт добавлено 100 000 000 ₴.' } if (k == 'energy') { s.energy = 100; return 'Энергия восстановлена.' } if (k == 'fans') { X.addFans(1e5); s.pop = G.popOf(s.fans); return 'Фанатов стало больше.' } if (k == 'skills') { for (const q in s.sk) s.sk[q] = Math.min(100, s.sk[q] + 10); return 'Все навыки выросли на 10.' } no('Неизвестное действие.') };

// ================= навыки =================
DB.ranks = [[0, 'Новичок'], [20, 'Любитель'], [35, 'Уверенный'], [50, 'Профи'], [70, 'Мастер'], [88, 'Легенда']];
DB.talents = [ // id, навык, название, эффект одного уровня
  ['take', 'vocal', 'Чистый дубль', '+1 к качеству каждого трека'], ['live', 'vocal', 'Живой голос', '+6% спроса на билеты'],
  ['hook', 'writing', 'Цепкий хук', '+1 к качеству каждого трека'], ['line', 'writing', 'Вирусная строчка', 'старые видео залетают в полтора раза чаще'],
  ['deal', 'production', 'Свои люди в студии', '−10% к цене записи'], ['flow', 'production', 'Быстрый рабочий процесс', 'запись возвращает 4 энергии'],
  ['show', 'performance', 'Шоумен', '+6% спроса на билеты'], ['iron', 'performance', 'Выносливость', '+3 энергии каждый день'],
  ['magnet', 'charisma', 'Магнит', '+15% новых подписчиков во всех соцсетях'], ['host', 'charisma', 'Душа чата', '+12% зрителей на Twitch'],
].map(([id, k, name, t]) => ({ id, k, name, t }));
const tal = X.tal = id => G.s.tal?.[id] || 0;
X.rank = v => DB.ranks.filter(r => v >= r[0]).at(-1)[1];
X.talPoints = () => { const s = G.s, got = U.sum(Object.values(s.sk), v => Math.max(0, Math.floor(v / 10) - 1)), used = U.sum(Object.values(s.tal), n => n * (n + 1) / 2); return { got, free: got - used } };
A.talent = id => { const s = G.s, t = DB.talents.find(t => t.id == id), n = tal(id); if (n >= 3) no('Талант уже на максимуме.'); if (X.talPoints().free < n + 1) no(`Нужно очков: ${n + 1}. Очко даётся за каждые 10 единиц навыка, начиная с 20.`); s.tal[id] = n + 1; return `${t.name}: уровень ${n + 1}.` };
A.practice = k => { const s = G.s; if (s.prac[k] == s.day) no('Сегодня вы это уже репетировали.'); needE(8); s.energy -= 8; s.prac[k] = s.day; const o = s.sk[k]; X.skill(k, .7); return `Репетиция дома: ${o.toFixed(1)} → ${s.sk[k].toFixed(1)}`.replace(/\./g, ',') + '.' };
A.courseCost = k => A.trainCost(k) * 6;
A.course = k => { const s = G.s, c = A.courseCost(k); if (s.course) no('Сначала закончите текущий курс.'); if (s.sk[k] >= 99.5) no('Навык уже на максимуме.'); needM(c); G.tx('Обучение', -c); s.course = { k, n: 14, from: s.sk[k] }; return 'Курс начался: 14 дней, навык растёт каждый день.' };
const qual = A.quality; A.quality = o => clamp(qual(o) + (tal('take') + tal('hook')), 2, 97);
const cost = A.studioCost; A.studioCost = o => Math.round(cost(o) * (1 - tal('deal') * .1));
const rec = A.record; A.record = o => { const x = rec(o); G.s.energy = Math.min(100, G.s.energy + tal('flow') * 4); return x };
const dem = X.demand; X.demand = (sh, n) => dem(sh, n) * (1 + (tal('live') + tal('show')) * .06);

// ================= реклама клипов на YouTube =================
DB.adFmt = { feed: ['В рекомендациях', .3, .006, 1, 'Дороже, зато зрители подписываются'], skip: ['Перед видео', .16, .002, .4, 'Много просмотров, подписок меньше'], shorts: ['В Shorts', .1, .0014, .28, 'Самые дешёвые просмотры'] };
X.adPlan = (x, o) => { const s = G.s, F = DB.adFmt[o.fmt], b = Math.max(0, +o.b || 0), c = o.cc && DB.countryBy[o.cc]; const v = b / (F[1] * X.infl() * (c ? .45 + .55 * c.price : 1)) * (.5 + x.clip.q / 100) / (1 + b / (6e5 + s.fans * 3)); return { v: Math.round(v), sub: Math.round(v * F[2] * (.5 + x.clip.q / 80)), fans: Math.round(v * .004 * F[3] * x.clip.q / 60) } };
A.clipAd = (id, o) => {
  const s = G.s, x = A.song(id), b = Math.round(+o.b), n = +o.n; if (!x.clip || !X.live(x)) no('Сначала снимите клип на этот трек.'); if (x.cad) no('У клипа уже идёт реклама. Остановите её или дождитесь конца.');
  if (!(b >= 300)) no('Минимальный бюджет — 300 ₴.'); if (![3, 7, 14, 30].includes(n)) no('Выберите срок.'); if (!DB.adFmt[o.fmt]) no('Выберите формат.'); needM(b); G.tx('Реклама клипов', -b);
  const p = X.adPlan(x, { ...o, b }); x.cad = { b, n, left: n, fmt: o.fmt, cc: o.cc || '', v: p.v / n, got: 0, sub: 0, fans: 0 }; return `Реклама запущена: около ${U.num(p.v / n)} просмотров в день.`;
};
A.clipAdStop = id => { const x = A.song(id), c = x.cad || no('Реклама уже закончилась.'), back = Math.round(c.b * c.left / c.n * .9); G.tx('Возврат', back); x.cad = null; return `Реклама остановлена, вернулось ${U.money(back)}.` };
const adDay = () => { const s = G.s; for (const x of s.songs) { const c = x.cad; if (!c) continue; if (!X.live(x) || !x.clip) { x.cad = null; continue } const F = DB.adFmt[c.fmt], v = U.round(c.v * rnd(.8, 1.2)), sub = U.round(v * F[2] * (.5 + x.clip.q / 80)), f = Math.max(0, X.addFans(v * .004 * F[3] * x.clip.q / 60, x.l, c.cc || undefined)); x.clip.v += v; x.p.yt = (x.p.yt || 0) + v; s.plays.yt = (s.plays.yt || 0) + v; s.yt.views += v; s.total += v; s.yt.f += sub; x.vi = (x.vi || 0) + v * .02; c.got += v; c.sub += sub; c.fans += f; if (--c.left <= 0) { G.news('me', `Реклама клипа «${x.t}» закончилась: ${U.num(c.got)} просмотров, +${U.num(c.sub)} подписчиков YouTube.`, 1); x.cad = null } } };

// ================= подписчики каждый день =================
DB.soc = { tt: ['TikTok', 1.4, 'tiktok'], ig: ['Instagram', 1.2, 'instagram'], tg: ['Telegram', .5, 'telegram'], yt: ['YouTube', .8, 'youtube'], tw: ['Twitch', .4, 'twitch'], sp: ['Spotify', 1, 'spotify'], am: ['Apple Music', .35, 'apple'], sc: ['SoundCloud', .3, 'soundcloud'], ym: ['YouTube Music', .4, 'ytmusic'] };
const SK = Object.keys(DB.soc);
X.subDay = () => { const s = G.s, rep = clamp(s.rep / 50, .5, 1.6), h = 1 + s.hype / 60; for (const p of SK) { const q = p == 'yt' ? 'ys' : p, act = p == 'tw' ? s.day - (s.tw.last || -99) < 8 : ['tt', 'ig', 'tg', 'ys'].includes(q) ? s.posts.some(x => x.pl == q && s.day - x.d < 8) : s.songs.some(X.live); s[p].f += Math.max(1, U.round((1.5 + s.fans ** .7 * .05) * DB.soc[p][1] * h * rep * (act ? 1.5 : .7) * (1 + tal('magnet') * .15) * rnd(.6, 1.4))) } };

const day = X.day; X.day = () => {
  const s = G.s; if (s.tw.live) A.twEnd(); const b = SK.map(p => s[p].f); day(); adDay(); X.subDay();
  s.energy = Math.min(100, s.energy + tal('iron') * 3);
  if (s.course) { X.skill(s.course.k, .5); s.energy = Math.max(0, s.energy - 3); if (--s.course.n <= 0) { const c = s.course; s.course = null; G.news('me', `Курс закончен. Навык «${A.SK[c.k]}»: ${Math.round(c.from)} → ${Math.round(s.sk[c.k])}.`, 1) } }
  if (tal('line')) for (const p of s.posts) if ((p.pl == 'tt' || p.pl == 'ys') && !p.vir && p.left <= 0 && s.day - p.d > 2 && s.day - p.d < 60 && chance(.0008 * tal('line'))) { p.vir = p.late = 1; p.goal = p.left = Math.round(10 ** (4 + Math.random() ** 1.8 * (1.5 + s.pop / 50))); G.news('me', `Старое видео неожиданно залетает: «${p.txt || p.type}».`, 1) }
  SK.forEach((p, k) => { s[p].f = Math.round(s[p].f); s.fd[p] = s[p].f - Math.round(b[k]) }); s.fh.push(SK.map(p => s[p].f)); if (s.fh.length > 60) s.fh.shift();
};
const adv = X.advance; X.advance = n => { const s = G.s, b = U.sum(SK, p => s[p].f), r = adv(n); r.sub = U.sum(SK, p => s[p].f) - b; return r };

// ================= живой эфир =================
// Ход = 30 минут. Настроение чата тянет за собой зрителей; повторы утомляют, выполненные просьбы радуют.
DB.tw.acts = {
  play: ['Сыграть трек', 5, 'disc'], demo: ['Показать демо', 5, 'waves'], free: ['Фристайл', 7, 'mic'], beat: ['Собрать бит', 6, 'chartI'], talk: ['Поговорить с чатом', 3, 'chat'],
  game: ['Сыграть в игру', 4, 'grid'], react: ['Разобрать треки фанатов', 5, 'note'], subs: ['Позвать подписаться', 2, 'heart'], help: ['Рассказать о сборе', 4, 'coin'], rest: ['Перерыв на чай', 0, 'pause'],
};
DB.tw.love = { music: ['play', 'demo', 'free'], talk: ['talk', 'react'], games: ['game', 'talk'], react: ['react', 'talk'], beat: ['beat', 'demo'], help: ['help', 'play', 'talk'] };
DB.tw.ask = { play: ['сыграй что-нибудь своё', 'давай тот самый трек'], demo: ['покажи, что в работе', 'есть что-то новое?'], free: ['фристайл, фристайл!', 'слабо без подготовки?'], beat: ['собери бит из ничего', 'покажи, как делаешь биты'], talk: ['расскажи, как всё началось', 'ответь на вопросы'], game: ['давай каточку', 'поиграем с чатом?'], react: ['послушай мой трек', 'разбери треки чата'], help: ['как помочь со сбором?', 'напомни про сбор'] };
DB.tw.mood = { good: ['это лучший стрим', 'клипаем это', 'кричу на всю квартиру', 'ещё, ещё', 'вот за этим я и пришёл'], mid: ['неплохо', 'привет чату', 'я с работы, что пропустил?', 'слушаю фоном', 'звук супер'], bad: ['скучновато', 'опять то же самое?', 'я спать', 'давай что-то другое', 'пойду чай налью'] };
DB.tw.ev = {
  troll: ['В чат пришёл тролль и портит всем настроение.', ['Забанить', 'Отшутиться', 'Поспорить']], lag: ['Картинка зависла, чат пишет «лаги».', ['Перезапустить эфир', 'Терпеть и продолжать']],
  raid: ['К вам рейд!', ['Поприветствовать новых', 'Сразу дать музыку']], big: ['Крупный донат: «Спой припев для моей девушки».', ['Спеть, 4 энергии', 'Вежливо отказаться']],
};
X.twActs = () => Object.keys(DB.tw.acts).filter(k => (k != 'help' || X.war()) && (k != 'play' || G.s.songs.some(X.live)) && (k != 'demo' || G.s.songs.some(x => x.st == 'demo')));
const say = (L, t, n, k = '') => { L.log.push({ n: n || pick(DB.nicks), t, k }); if (L.log.length > 28) L.log.splice(0, L.log.length - 28) };
const chatter = L => { const m = DB.tw.mood[L.mood > 62 ? 'good' : L.mood > 38 ? 'mid' : 'bad']; for (let i = 0; i < 2; i++) say(L, chance(.25) && L.cat == 'help' ? pick(DB.tw.help) : pick(m)) };
const ask = L => { L.ask = null; const c = X.twActs().filter(k => DB.tw.ask[k] && k != L.prev); if (chance(.6) && c.length) { L.ask = pick(c); say(L, pick(DB.tw.ask[L.ask]), null, 'ask') } };
A.twStart = o => {
  const s = G.s, t = s.tw, c = A.twCats().find(c => c[0] == o.cat) || no('Выберите категорию эфира.'); if (t.live) no('Эфир уже идёт.'); if (t.last == s.day) no('Сегодня эфир уже был. Следующий — завтра.'); needE(8); s.energy -= 4; t.last = s.day;
  const base = Math.min(3e5, (3 + t.f * .035 + s.fans * .002) * c[2] * (.6 + s.sk.charisma / 100) * (1 + t.eq * .13) * (1 + s.hype / 120) * (1 + tal('host') * .12) * Math.exp(U.gauss() * .2)), v = Math.max(1, Math.round(base * .55));
  const L = t.live = { cat: c[0], title: (o.title || '').trim().slice(0, 80) || c[1], base, step: 0, max: 12, v, vs: [v], mood: 50, f: 0, subs: 0, don: 0, fans: 0, log: [], cnt: {}, prev: '', ask: null, ev: null, best: null, raid: null, cs: int(1, 1e9), goal: Math.max(5, Math.round(base * 1.9)) };
  say(L, 'Эфир начался. Уведомления ушли фолловерам.', '', 'sys'); chatter(L); ask(L); return L;
};
const sat = () => 1 / (1 + G.s.tw.f / (3000 + G.s.fans * .12)) ** 1.5; // чем больше канал, тем труднее расти
const live = () => G.s.tw.live || no('Эфир не идёт.');
const tick = (L, dm, note, k) => { // общий итог хода
  const s = G.s, o = L.v; L.mood = clamp(L.mood + (50 - L.mood) * .14 + dm, 3, 100); L.step++;
  const heat = L.step < 9 ? 1 + L.step * .06 : 1.5 - (L.step - 8) * .1, goal = L.base * (.35 + L.mood / 62) * heat; L.v = Math.max(1, Math.round((L.v + (goal - L.v) * .5) * rnd(.93, 1.08))); L.vs.push(L.v);
  const m = L.mood / 60, f = U.round(L.v * .05 * m * sat()), don = Math.round(L.v * .5 * rnd(.8, 3.2) * X.infl() * m * (L.cat == 'help' ? 2.2 : 1)); L.f += f; L.don += don; L.fans += X.addFans(L.v * .003 * m, s.a.lang) || 0; if (s.tw.aff) L.subs += U.round(L.v * .005 * m);
  say(L, note, '', 'sys'); if (dm >= 11 && dm > (L.best?.d || 0)) L.best = { d: dm, t: note, q: Math.round(L.mood), k }; chatter(L); L.ask = null;
  if (L.step >= L.max) return A.twEnd(); const r = Math.random(); L.ev = r < .07 ? { k: 'troll' } : r < .12 ? { k: 'lag' } : r < .19 ? { k: 'raid', by: pick(DB.rivals).name, v: Math.round(rnd(15, 60) + L.v * rnd(.3, .9)) } : r < .25 ? { k: 'big', m: Math.round((120 + L.v * rnd(2, 6)) * X.infl()) } : null; if (!L.ev) ask(L); return { d: L.v - o, note };
};
A.twDo = k => {
  const s = G.s, L = live(), a = DB.tw.acts[k]; if (!a || !X.twActs().includes(k)) no('Сейчас это недоступно.'); if (L.ev) no('Сначала решите, что делать с ситуацией в чате.'); needE(a[1]); s.energy -= a[1];
  const n = L.cnt[k] = (L.cnt[k] || 0) + 1, sk = s.sk, tired = k == 'rest' ? 1 : 1 / (1 + (n - 1) * .45), wish = L.ask == k; let m = 0, t = '';
  if (k == 'play') { const S = s.songs.filter(X.live).sort((a, b) => b.q - a.q), x = S[(n - 1) % Math.min(S.length, 8)]; m = (x.q - 32) / 6 + sk.performance / 25; x.vi = (x.vi || 0) + L.v * .05; L.now = x.id; t = `Звучит «${x.t}»`; X.skill('performance', .12) }
  else if (k == 'demo') { const S = s.songs.filter(x => x.st == 'demo').sort((a, b) => b.q - a.q), x = S[(n - 1) % S.length]; m = (x.q - 26) / 5; s.hype = Math.min(100, s.hype + .8); L.now = x.id; t = `Премьера демо «${x.t}», чат обсуждает` }
  else if (k == 'free') { const ok = chance(.35 + sk.writing / 150 + sk.vocal / 400); m = ok ? 15 : -8; t = ok ? 'Фристайл зашёл, чат в восторге' : 'Фристайл сбился на середине'; X.skill('writing', .2) }
  else if (k == 'beat') { const ok = chance(.4 + sk.production / 160); m = ok ? 12 : 1; t = ok ? 'Бит собран за полчаса, качает' : 'Бит пока сырой, зато видно процесс'; X.skill('production', .25) }
  else if (k == 'talk') { m = 4 + sk.charisma / 12; t = 'Разговор по душам с чатом'; X.skill('charisma', .15) }
  else if (k == 'game') { const ok = chance(.55); m = ok ? 11 : 2; t = ok ? 'Победа в последнюю секунду' : 'Проиграли, но было весело' }
  else if (k == 'react') { m = 6 + sk.production / 18; t = 'Разбор треков подписчиков'; G.rep(.15, 'Помощь начинающим') }
  else if (k == 'subs') { const ok = L.mood >= 60 && n < 3, f = ok ? U.round(L.v * .12 * L.mood / 60 * sat() + 1) : 0, z = ok && s.tw.aff ? U.round(L.v * .015 * L.mood / 60) : 0; L.f += f; L.subs += z; m = ok ? -4 : -10; t = ok ? `Подписались: ${U.num(f)}${z ? `, платно ${U.num(z)}` : ''}` : L.mood < 60 ? 'Чат не в духе, просьба не сработала' : 'Слишком часто зовёте подписаться' }
  else if (k == 'help') { const d = Math.round((60 + L.v * rnd(1, 3)) * X.infl() * (L.mood / 60)); L.help = (L.help || 0) + d; m = 5; t = `Собрано на помощь: ${U.money(d)}` }
  else { m = L.mood < 40 ? 5 : -3; t = 'Перерыв на чай, играет заставка' }
  if (DB.tw.love[L.cat].includes(k)) m = m > 0 ? m * 1.25 : m; if (m > 0) m *= tired; if (L.prev == k && k != 'rest') m -= 5; if (wish) m += 9; L.prev = k; m -= 2.5; // без активности интерес медленно падает
  return tick(L, m, t + (wish ? '. Чат получил, что просил' : ''), k);
};
A.twEv = i => {
  const s = G.s, L = live(), e = L.ev || no('Уже решено.'); i = +i; let m = 0, t = '';
  if (e.k == 'troll') { if (i == 0) { m = 3; t = 'Тролль забанен, чат выдохнул' } else if (i == 1) { const ok = chance(.35 + s.sk.charisma / 130); m = ok ? 13 : -7; t = ok ? 'Шутка попала в цель, чат рыдает' : 'Шутка не зашла' } else { m = -9; L.base *= 1.15; G.rep(-.6, 'Спор в эфире'); t = 'Спор собрал зевак, но осадок остался' } }
  else if (e.k == 'lag') { if (i == 0) { L.v = Math.max(1, Math.round(L.v * .8)); m = 1; t = 'Эфир перезапущен, картинка чистая' } else { m = chance(.35) ? 2 : -10; t = m > 0 ? 'Лаги прошли сами' : 'Лаги продолжаются, люди уходят' } }
  else if (e.k == 'raid') { const music = i == 1 && s.songs.some(X.live), keep = i == 0 ? .55 + s.sk.charisma / 400 : music ? .5 : .25; L.v += Math.round(e.v * keep); L.base += e.v * keep * .5; L.raid = { n: e.by, v: e.v }; const f = U.round(e.v * keep * .25 * sat()); L.f += f; m = music ? 9 : i == 0 ? 6 : -2; t = `${e.by} привёл ${U.num(e.v)} зрителей, новых фолловеров: ${U.num(f)}` }
  else if (i == 0) { needE(4); s.energy -= 4; L.don += e.m; m = 6 + s.sk.vocal / 14; t = `Припев спет, донат ${U.money(e.m)}` } else { L.don += Math.round(e.m * .4); m = -1; t = `Вежливый отказ, осталось ${U.money(e.m * .4)}` }
  L.ev = null; return tick(L, m, t, 'ev');
};
A.twEnd = () => {
  const s = G.s, t = s.tw, L = live(), hrs = L.step / 2, avg = Math.round(U.sum(L.vs) / L.vs.length), peak = Math.max(...L.vs), ads = t.aff ? Math.round(avg * hrs * .35) : 0, help = L.cat == 'help' ? L.don : 0; t.live = null;
  if (L.step < 1) { t.last = 0; return { empty: 1 } }
  const hit = peak >= L.goal; if (hit) L.f += U.round(L.f * .15 + 1);
  t.f += L.f; t.subs += L.subs; t.n++; t.min += hrs * 60; t.peak = Math.max(t.peak, peak); X.skill('charisma', .2 * hrs);
  if (help) { s.sky.given += help } else if (L.don) G.tx('Twitch', L.don); if (L.help) s.sky.given += L.help; if (help || L.help) G.rep(Math.min(2.5, .6 + Math.log10(help + (L.help || 0) + 1) * .3), 'Благотворительный эфир'); if (ads) G.tx('Twitch', ads);
  const r = { d: s.day, cat: DB.tw.cats.find(c => c[0] == L.cat)[1], k: L.cat, title: L.title, hrs, avg, peak, f: L.f, subs: L.subs, don: L.don, help: L.help || 0, ads, raid: L.raid, clip: 0, best: L.best, vs: L.vs, goal: L.goal, hit: hit ? 1 : 0, stars: 1 + (L.mood > 45) + (L.mood > 65) + (L.step >= 6) + (hit ? 1 : 0), cs: L.cs };
  t.h.unshift(r); t.h.length = Math.min(t.h.length, 20); for (const q of t.h.slice(1)) delete q.vs; return r;
};
A.twClip = () => { const s = G.s, r = s.tw.h[0]; if (!r?.best || r.clip) no('Клип уже выложен.'); if (r.d != s.day) no('Момент остыл: клип нужно выложить в день эфира.'); needE(2); s.energy -= 2; const p = A.mkPost({ pl: 'tt', type: 'clip', prod: Math.min(3, s.tw.eq), song: 0, txt: r.best.t, au: 1 }, .8 + r.best.q / 160, 'Клип со стрима'); r.clip = p.id; if (p.vir) G.news('me', 'Клип со стрима залетает в TikTok.', 1); return p.vir ? 'Клип в TikTok. Похоже, он залетает!' : 'Клип выложен в TikTok.' };
// быстрый эфир: игра ведёт сама, без реакции на просьбы, поэтому итог скромнее
A.stream = o => { const s = G.s, n = clamp(Math.round((+o.hrs || 2) * 2), 1, 12); A.twStart(o); let r = null; for (let i = 0; i < n && s.tw.live; i++) { const L = s.tw.live; if (L.ev) { r = A.twEv(L.ev.k == 'big' ? 1 : 0); continue } const c = X.twActs().filter(k => k != 'rest' && k != 'subs' && DB.tw.acts[k][1] <= s.energy - 2); r = A.twDo(c.length ? pick(c) : 'rest') } return s.tw.live ? A.twEnd() : s.tw.h[0] };
}
