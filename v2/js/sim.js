/* MUSIC STAR SIMULATOR — симуляция дней, чарты, события, игровые действия */
'use strict';

const LABELS = ['Ночной Звук Records', 'Neon Wave Music', 'Kyiv Underground', 'Global Pulse Records', 'Orbit Entertainment', 'Blue Hour Label', 'Skyline Music Group'];
const PLAYLISTS = [
  {n: 'Свежие треки', size: 8000, minQ: 45, minPop: 0},
  {n: 'Новый андеграунд', size: 25000, minQ: 50, minPop: 5},
  {n: 'Хиты недели', size: 120000, minQ: 58, minPop: 20},
  {n: 'Тренды Украины', size: 300000, minQ: 60, minPop: 30},
  {n: 'Rap Wave', size: 900000, minQ: 64, minPop: 45},
  {n: 'Новая музыка пятницы', size: 2500000, minQ: 68, minPop: 55},
  {n: 'Top Hits Today', size: 9000000, minQ: 75, minPop: 70},
  {n: 'Global Viral', size: 6000000, minQ: 72, minPop: 62}
];
const CLIP_TIERS = [
  {id: 'phone', name: 'Клип на телефон', price: 0, q: 25},
  {id: 'begin', name: 'Начинающий клипмейкер', price: 15000, q: 45},
  {id: 'pro', name: 'Профессиональный клипмейкер', price: 120000, q: 65},
  {id: 'top', name: 'Топ-режиссёр', price: 900000, q: 82, minPop: 40},
  {id: 'holly', name: 'Голливудский продакшн', price: 6500000, q: 95, minPop: 65}
];
const PROMO_OPTS = [
  {id: 'ig', name: 'Таргет в Instagram', per: 0.9, plat: 'ig'},
  {id: 'tt', name: 'Продвижение в TikTok', per: 0.7, plat: 'tt'},
  {id: 'sp', name: 'Spotify Marquee', per: 1.2, plat: 'sp'},
  {id: 'yt', name: 'Реклама на YouTube', per: 1.0, plat: 'yt'},
  {id: 'pl', name: 'Питчинг в плейлисты', per: 1.6, plat: 'pl'},
  {id: 'tg', name: 'Посевы в Telegram-каналах', per: 0.8, plat: 'tg'},
  {id: 'bl', name: 'Интеграции у блогеров', per: 0.6, plat: 'bl'}
];
const MERCH_ITEMS = [
  {id: 'tee', name: 'Футболка', cost: 250, price: 800},
  {id: 'hood', name: 'Худи', cost: 700, price: 2200},
  {id: 'cap', name: 'Кепка', cost: 180, price: 650},
  {id: 'vinyl', name: 'Виниловая пластинка', cost: 600, price: 1600},
  {id: 'poster', name: 'Постер с автографом', cost: 60, price: 350}
];

const SOC_CAP = {ig: 1.6e8, tt: 9e7, yt: 6e7, tg: 6e6, x: 9e7, sc: 1.2e7};
const sat = (v, cap) => Math.max(0, 1 - v / cap);

/* ================= ГЛАВНЫЙ ЦИКЛ ================= */
function nextDay(quiet) {
  S._dayInc = 0; S._dayExp = 0; S._events = [];
  S.day++; S.clock = 9 * 60; S.postsToday = {};
  const dt = dateOf(S.day);
  const home = homeEffects();
  const st = S.st;

  // восстановление
  st.energy = clamp(st.energy + 32 + home.energy + (S.partner ? 4 : 0), 0, 100);
  st.happy = clamp(st.happy + (home.happy / 30 + (S.partner ? 0.4 : 0) - 0.35 + (st.energy > 60 ? 0.2 : -0.3)), 0, 100);
  if (dt.getUTCDate() === 1) monthlyBills();

  // стриминг
  const rel = released();
  let total = 0, spT = 0, amT = 0, scT = 0;
  const n = Math.max(1, rel.length);
  const labelMul = S.label ? 1 + S.label.boost : 1;
  rel.forEach(t => {
    const age = S.day - t.relDay; if (age < 0) { t.today = 0; return; }
    const qf = trackQf(t);
    const fresh = 0.16 + 0.84 * Math.exp(-age / 55);
    const fanPart = st.fans * 0.2 * qf * fresh / Math.sqrt(n);
    const organic = (6 + Math.pow(st.pop, 2.3) * 0.05) * qf * fresh * trend(t.genre);
    const fa = artistById(t.feat);
    const featB = fa ? [0, 400, 2500, 18000, 140000, 800000][fa.t] * fresh * qf : 0;
    let pl = 0;
    if (t.pl) { if (t.pl.until >= S.day) pl = t.pl.size * 0.01 * qf; else t.pl = null; }
    let tr = 0;
    if (S.trend && S.trend.trackId === t.id && S.trend.until >= S.day) tr = S.trend.power;
    const jitter = rand(0.88, 1.12) * labelMul;
    const boom = t.boom || 0; t.boom = 0;
    let s = boom + (fanPart + organic + featB + pl + t.hype + t.viral + tr) * jitter * clamp(Math.pow(180 / trackDur(t), 0.3), 0.8, 1.3);
    s = Math.max(0, Math.round(s));
    t.newL = boom * 0.6 + (organic + featB + pl + t.hype + t.viral + tr) * jitter; // новые слушатели (не фанаты)
    t.today = s; t.streams += s; t.hist.push(s); if (t.hist.length > 60) t.hist.shift();
    t.hype *= 0.8; t.viral *= 0.86; if (t.hype < 1) t.hype = 0; if (t.viral < 1) t.viral = 0;
    t.shazToday = Math.round(s * 0.011 * (0.4 + fresh) + t.viral * 0.02);
    t.shazam = (t.shazam || 0) + t.shazToday;
    if (S.trend && S.trend.trackId === t.id) t.ttUses = (t.ttUses || 0) + Math.round(S.trend.power * 0.03);
    total += s;
  });
  // распределение по платформам
  spT = total * 0.56; amT = total * 0.2; const ytm = total * 0.14; scT = total * 0.04; const other = total * 0.06;
  const share = S.label ? S.label.share : 1;
  const r = rate('USD');
  const inc = {
    spotify: spT * 0.0032 * r * share,
    apple: amT * 0.0068 * r * share,
    youtube: ytm * 0.0011 * r * share,
    soundcloud: (scT * 0.0025 + other * 0.002) * r * share
  };
  Object.entries(inc).forEach(([k, v]) => { if (v >= 1) addTx(v, k, 'Роялти ' + CAT_NAMES[k]); });
  S.daily.push(Math.round(total)); if (S.daily.length > 60) S.daily.shift();
  S.totals.streams += total; S.yearStreams += total;

  // соцсети: рост просмотров у недавних публикаций
  socialTick();

  // фанаты
  let newFans = 0;
  rel.forEach(t => { newFans += (t.newL || 0) * 0.004 * clamp(trackQf(t), 0.3, 1.7); });
  newFans *= sat(st.fans, 1.2e8);
  const inactive = rel.length === 0 || (S.day - Math.max(...rel.map(t => t.relDay))) > 90;
  st.fans = Math.max(10, st.fans * (inactive ? 0.9994 : 0.9998) + newFans + (S._socFans || 0) * sat(st.fans, 1.2e8));
  S._socFans = 0;

  // медийность / репутация
  const pr = teamItem('pr');
  const baseMedia = assetMedia() + (pr ? pr.rep * 40 : 0) + st.pop * 0.25;
  st.media = clamp(st.media + (baseMedia - st.media) * 0.03, 0, 100);
  st.rep = clamp(st.rep + (55 - st.rep) * 0.004 + (pr ? pr.rep * 0.05 : 0), 0, 100);
  // популярность
  const ml = monthlyListeners();
  st.pop = clamp(Math.log10(ml + 10) * 13 - 20 + st.media * 0.18, 0, 100);
  // география фанатов растёт с уровнем
  const lvl = levelIdx();
  if (lvl >= 3) COUNTRIES.forEach(c => { if (c.c !== S.player.country) S.geo[c.c] = (S.geo[c.c] || 0) + 0.00004 * lvl * lvl * (c.pop / 60); });

  // мерч
  merchTick(); if (typeof snipTick === 'function') snipTick();
  // концерты
  concertsTick(); festTick();
  // релизы по расписанию
  S.releases.filter(r2 => r2.status === 'scheduled' && r2.day <= S.day).forEach(r2 => goLive(r2));
  // чарты
  npcTick(); computeCharts(); chartNews();
  // события
  randomEvents();
  backgroundNews();
  awardsTick();
  // контракт лейбла
  if (S.label && S.day >= S.label.until) { pushTimeline('Контракт с ' + S.label.name + ' завершён'); addNews('industry', S.player.alias + ' покидает ' + S.label.name, 'Контракт истёк: артист снова независим.', 'studio', true); S.label = null; }
  // предложения истекают
  S.msgs.forEach(th => th.list.forEach(m => { if (m.offer && m.offer.status === 'open' && m.offer.exp && m.offer.exp < S.day) m.offer.status = 'expired'; }));
  // уровень
  const nl = levelIdx(); S.flags.curLvl = nl;
  if (nl > (S.flags.maxLvl || 0)) {
    S.flags.maxLvl = nl;
    pushTimeline('Новый статус: ' + LEVELS[nl].name);
    addNews('career', S.player.alias + ' — теперь «' + LEVELS[nl].name + '»', 'Аналитики отмечают стремительный рост: ' + fmtN(ml) + ' слушателей в месяц.', 'fans', true);
    S._events.push({title: 'Новый уровень карьеры!', text: 'Ты достиг статуса «' + LEVELS[nl].name + '». Открылись новые площадки, артисты и возможности.', big: true});
  }
  if (dt.getUTCMonth() === 0 && dt.getUTCDate() === 1) { S.yearStreams = 0; S.player.age++; }
  record();
  return S._events;
}

function monthlyBills() {
  const h = homeEffects();
  if (h.rent) addTx(-h.rent, 'rent', 'Аренда: ' + h.name);
  Object.keys(S.team).forEach(role => { const t = teamItem(role); if (t) addTx(-t.salary, 'team', 'Зарплата: ' + t.name); });
  if (S.assets.studio) { const s = OWN_STUDIOS.find(x => x.id === S.assets.studio); addTx(-Math.round(s.price * 0.004), 'rent', 'Обслуживание студии'); }
  if (S.assets.cars.length) addTx(-S.assets.cars.length * 3500, 'lifestyle', 'Обслуживание автомобилей');
  if (S.money < 0) {
    notify('bank', 'Банк', 'Баланс отрицательный: ' + money(S.money) + '. Срочно найди доход!');
    S.st.happy = clamp(S.st.happy - 8, 0, 100);
    if (S.money < -50000) { // увольнение команды при долгах
      Object.keys(S.team).forEach(k => S.team[k] = null);
      if (h.rent) S.assets.home = 'parents';
      S._events.push({title: 'Финансовый кризис', text: 'Долги слишком большие: команда ушла, пришлось съехать из арендованного жилья.'});
    }
  }
}

function record() {
  S.hist.push({d: S.day, ml: monthlyListeners(), fans: Math.round(S.st.fans), m: Math.round(S.money), s: S.daily[S.daily.length - 1] || 0, f: totalFollowers(), inc: Math.round(S._dayInc || 0), exp: Math.round(S._dayExp || 0), pop: +S.st.pop.toFixed(1)});
  if (S.hist.length > 730) S.hist.shift();
}

/* ================= СОЦСЕТИ ================= */
function socialTick() {
  const s = S.soc; let gained = 0;
  const pop = S.st.pop, fans = S.st.fans;
  // органический прирост подписчиков
  const grow = (k, base) => {
    const lastPost = S.flags['last_' + k] || 0; const idle = S.day - lastPost;
    let g = fans * base * rand(.5, 1.5) + pop * 0.15 * rand(0, 1);
    g *= sat(s[k].f, SOC_CAP[k]);
    if (idle > 14) g = -s[k].f * 0.0012;
    s[k].f = Math.max(0, Math.round(s[k].f + g)); gained += Math.max(0, g);
  };
  grow('ig', 0.0016); grow('tt', 0.0014); grow('tg', 0.0005); grow('yt', 0.0006); grow('x', 0.0007); grow('sc', 0.0003);
  // дорост лайков у свежих постов
  const settle = list => list.forEach(p => { if (p.tl && p.likes < p.tl) { const add = Math.round((p.tl - p.likes) * 0.55); p.likes += add; p.cm = Math.round(p.likes * p.cr); if (p.views != null && p.tv) p.views += Math.round((p.tv - p.views) * 0.55); } });
  settle(s.ig.posts); settle(s.x.posts); settle(s.tg.posts);
  // TikTok: дорост просмотров
  s.tt.vids.forEach(v => {
    if (S.day - v.d < 6 && v.tv > v.views) { const add = Math.round((v.tv - v.views) * 0.5); v.views += add; v.likes = Math.round(v.views * v.lr); v.cm = Math.round(v.likes * 0.02); S.totals.ttViews += add;
      if (v.trackId) { const t = trackById(v.trackId); if (t && t.status === 'released') t.hype += add * 0.005; }
      s.tt.f += Math.round(add * 0.004 * sat(s.tt.f, SOC_CAP.tt));
    }
  });
  // YouTube: просмотры клипов
  let ytRev = 0;
  s.yt.vids.forEach(v => {
    const age = S.day - v.d; if (age < 0) return;
    const t = trackById(v.trackId);
    let d = (v.base * Math.exp(-age / (v.type === 'short' ? 4 : 30)) + (t ? t.today * 0.08 : 0) + v.boost) * rand(.85, 1.15);
    v.boost *= 0.8; d = Math.round(d);
    v.today = d; v.views += d; v.likes = Math.round(v.views * 0.035); v.cm = Math.round(v.views * 0.0015);
    s.yt.f += Math.round(d * (v.type === 'short' ? 0.0015 : 0.003) * sat(s.yt.f, SOC_CAP.yt));
    S.totals.ytViews += d;
    if (s.yt.mon) ytRev += d * (v.type === 'short' ? 0.00006 : 0.0013);
    if (t && v.type === 'clip') t.hype += d * 0.02;
  });
  if (ytRev > 0) { const v = usd(ytRev); s.yt.earn += v; addTx(v, 'youtube', 'Монетизация YouTube'); }
  // TikTok creator fund
  if (s.tt.f >= 10000) { const v = usd(s.tt.vids.filter(x => S.day - x.d < 3).reduce((a, x) => a + x.views, 0) * 0.00002); if (v >= 1) addTx(v, 'tiktok', 'Фонд авторов TikTok'); }
  // SoundCloud демо
  s.sc.tracks.forEach(d => {
    const age = S.day - d.d; const p = Math.round((s.sc.f * 0.08 + d.q * 1.2) * Math.exp(-age / 40) * rand(.6, 1.4));
    d.plays += p; d.likes = Math.round(d.plays * 0.06); d.reposts = Math.round(d.plays * 0.008); d.cm = Math.round(d.plays * 0.004);
    s.sc.f += Math.round(p * 0.01 * sat(s.sc.f, SOC_CAP.sc));
  });
  // TikTok тренд
  if (S.trend && S.trend.until < S.day) S.trend = null;
  if (S.trend) { S.trend.power *= 0.95; s.tt.f += Math.round(S.trend.power * 0.01); }
  S._socFans = (S._socFans || 0) + gained * 0.08;
}

function postReach(k, mul) {
  const f = S.soc[k].f; const same = S.postsToday[k] || 0; S.postsToday[k] = same + 1;
  S.flags['last_' + k] = S.day;
  return (f * rand(.1, .32) + rand(15, 60) * (1 + S.st.pop / 25)) * reachMul() * (mul || 1) * Math.pow(0.6, same);
}
function contentBoost() { const b = S.flags.contentBoost || 0; if (b) S.flags.contentBoost = 0; return 1 + b; }

function postInstagram(o) {
  if (!useEnergy(o.type === 'reel' ? 12 : 5, 30)) return null;
  const tag = artistById(o.tag);
  let mul = {photo: 1, story: 0.7, reel: 1.6, carousel: 1.2}[o.type] * contentBoost();
  if (tag) mul *= 1 + tag.t * 0.25;
  if (['concert', 'studio'].includes(o.scene)) mul *= 1.15;
  const reach = postReach('ig', mul);
  const likes = Math.round(reach * rand(.06, .14));
  const p = {id: uid(), type: o.type, scene: o.scene, seed: uid(), cap: o.cap || '', tag: o.tag || null, d: S.day, likes: Math.round(likes * 0.45), tl: likes, cr: rand(.015, .045), cm: 0, views: o.type === 'reel' || o.type === 'story' ? Math.round(reach * 0.45) : null, tv: Math.round(reach * (o.type === 'reel' ? 2.2 : 1)), reach: Math.round(reach), ad: o.ad || null};
  p.cm = Math.round(p.likes * p.cr);
  const nf = Math.round(reach * rand(.006, .02) * (o.type === 'reel' ? 1.6 : 1) * sat(S.soc.ig.f, SOC_CAP.ig));
  S.soc.ig.f += nf; S._socFans = (S._socFans || 0) + nf * 0.15;
  S.st.media = clamp(S.st.media + 0.15, 0, 100);
  if (tag) { S.rel[tag.id] = clamp((S.rel[tag.id] || 0) + 1, 0, 100); }
  if (o.type === 'story') { S.soc.ig.stories.unshift(p); S.soc.ig.stories.length = Math.min(S.soc.ig.stories.length, 20); }
  else { S.soc.ig.posts.unshift(p); if (S.soc.ig.posts.length > 60) S.soc.ig.posts.length = 60; }
  if (o.ad) { const a = o.ad; addTx(a.pay, 'ads', 'Реклама в Instagram: ' + a.brand); S.st.rep = clamp(S.st.rep - 0.5, 0, 100); }
  if (o.trackId) { const t = trackById(o.trackId); if (t && t.status === 'released') t.hype += reach * 0.02; }
  return {p, nf};
}

function postTikTok(o) {
  if (!useEnergy(10, 45)) return null;
  const t = trackById(o.trackId);
  const typeMul = {snippet: 1.1, dance: 1.3, lipsync: 1, behind: 0.8, challenge: 1.5, humor: 1.2}[o.type] || 1;
  let views = (S.soc.tt.f * rand(.25, .7) + rand(180, 900) * (1 + S.st.pop / 20)) * reachMul() * typeMul * Math.pow(0.65, S.postsToday.tt || 0) * contentBoost();
  S.postsToday.tt = (S.postsToday.tt || 0) + 1; S.flags.last_tt = S.day;
  let p = 0.012 + (t ? (t.q / 100) * 0.05 * GENRE_INFO[t.genre].tt * trend(t.genre) : 0.01) + (o.type === 'challenge' ? 0.025 : 0) + (o.type === 'dance' ? 0.012 : 0);
  let viral = false;
  if (chance(p)) { viral = true; views = Math.min(views * rand(8, 40) + rand(80000, 600000), rand(2e7, 6e7)); }
  views = Math.round(views);
  const v = {id: uid(), type: o.type, trackId: o.trackId || null, cap: o.cap || '', d: S.day, seed: uid(), views: Math.round(views * 0.35), tv: views, lr: rand(.07, .15), likes: 0, cm: 0, viral};
  v.likes = Math.round(v.views * v.lr); v.cm = Math.round(v.likes * .02);
  S.soc.tt.vids.unshift(v); if (S.soc.tt.vids.length > 60) S.soc.tt.vids.length = 60;
  S.totals.ttViews += v.views;
  const nf = Math.round(v.views * rand(.004, .012) * sat(S.soc.tt.f, SOC_CAP.tt)); S.soc.tt.f += nf;
  S._socFans = (S._socFans || 0) + nf * 0.12;
  if (t && t.status === 'released') { t.hype += v.views * 0.006; t.ttUses = (t.ttUses || 0) + Math.round(views * 0.0004); if (viral) t.viral += views * 0.006; }
  if (viral) {
    S.st.media = clamp(S.st.media + 3, 0, 100);
    addNews('viral', 'Ролик ' + S.player.alias + ' взорвал TikTok', 'Видео набирает ' + fmtN(views) + ' просмотров' + (t ? ', а трек «' + t.title + '» массово используют в роликах.' : '.'), 'fans', true);
    pushTimeline('Вирусное видео в TikTok: ' + fmtN(views) + ' просмотров');
  }
  return {v, nf, viral};
}

function postTelegram(o) {
  if (!useEnergy(3, 15)) return null;
  const mul = {text: 1, announce: 1.2, photo: 1.1, voice: 1.3, poll: 1.1}[o.type] || 1;
  const f = S.soc.tg.f; S.flags.last_tg = S.day;
  const views = Math.round((f * rand(.35, .7) + rand(3, 15)) * mul * Math.pow(0.8, S.postsToday.tg || 0));
  S.postsToday.tg = (S.postsToday.tg || 0) + 1;
  const p = {id: uid(), type: o.type, text: o.text, d: S.day, t: clockStr(), views: Math.round(views * .5), tv: views, likes: Math.round(views * .03), tl: Math.round(views * .08), cr: rand(.05, .15), cm: 0, poll: o.type === 'poll' ? [ri(20, 60), ri(10, 50)] : null, ad: o.ad || null, seed: uid()};
  S.soc.tg.posts.unshift(p); if (S.soc.tg.posts.length > 60) S.soc.tg.posts.length = 60;
  const nf = Math.round(views * rand(.005, .02) * (o.type === 'announce' ? 1.5 : 1) * sat(S.soc.tg.f, SOC_CAP.tg)); S.soc.tg.f += nf;
  if (o.ad) addTx(o.ad.pay, 'ads', 'Рекламный пост в Telegram: ' + o.ad.brand);
  if (o.trackId) { const t = trackById(o.trackId); if (t && t.status === 'released') t.hype += views * 0.2; }
  return {p, nf};
}

function postX(o) {
  if (!useEnergy(2, 10)) return null;
  const f = S.soc.x.f; S.flags.last_x = S.day;
  const tone = o.tone || 'normal';
  const mul = {normal: 1, joke: 1.3, announce: 1.1, provoke: 2.2, support: 1}[tone];
  const reach = (f * rand(.08, .3) + rand(10, 40) * (1 + S.st.pop / 25)) * mul * reachMul();
  const likes = Math.round(reach * rand(.03, .08));
  const p = {id: uid(), text: o.text, d: S.day, t: clockStr(), likes: Math.round(likes * .5), tl: likes, cr: rand(.08, .2), cm: 0, rt: Math.round(likes * .15), views: Math.round(reach * 3), tone};
  S.soc.x.posts.unshift(p); if (S.soc.x.posts.length > 60) S.soc.x.posts.length = 60;
  let nf = Math.round(reach * rand(.004, .015) * sat(S.soc.x.f, SOC_CAP.x));
  let scandal = false;
  if (tone === 'provoke' && chance(0.35)) {
    scandal = true; const pr = teamItem('pr'); const soft = pr ? 1 - pr.rep * 2 : 1;
    S.st.media = clamp(S.st.media + 4, 0, 100); S.st.rep = clamp(S.st.rep - 5 * soft, 0, 100); nf *= 4; p.likes *= 3; p.tl *= 3;
    addNews('scandal', 'Скандал: пост ' + S.player.alias + ' возмутил пользователей X', 'Высказывание артиста за сутки собрало тысячи цитирований. Одни поддерживают, другие требуют извинений.', 'party', true);
    pushTimeline('Скандал в X');
  }
  if (tone === 'support') S.st.rep = clamp(S.st.rep + 0.5, 0, 100);
  S.soc.x.f += nf;
  return {p, nf, scandal};
}

function uploadSoundCloud(trackId) {
  const t = trackById(trackId); if (!t) return null;
  if (S.soc.sc.tracks.find(x => x.trackId === trackId)) { toast('Этот трек уже на SoundCloud', 'bad'); return null; }
  if (!useEnergy(4, 20)) return null;
  const d = {id: uid(), trackId, title: t.title + (t.status === 'released' ? '' : ' (demo)'), d: S.day, q: t.q, plays: ri(5, 40) + Math.round(S.soc.sc.f * .3), likes: 0, reposts: 0, cm: 0, seed: t.cover.seed};
  S.soc.sc.tracks.unshift(d); S.flags.last_sc = S.day;
  if (t.status !== 'released') t.demoHype = (t.demoHype || 0) + d.plays;
  return d;
}

function uploadYouTube(o) {
  const t = trackById(o.trackId);
  if (o.type === 'clip') {
    const tier = CLIP_TIERS.find(x => x.id === o.tier);
    if (tier.minPop && S.st.pop < tier.minPop) { toast('Нужна популярность ' + tier.minPop, 'bad'); return null; }
    if (!canPay(tier.price)) { toast('Недостаточно денег на клип', 'bad'); return null; }
    if (!useEnergy(35, 240)) return null;
    pay(tier.price, 'clips', 'Клип «' + t.title + '»: ' + tier.name);
  } else if (!useEnergy(o.type === 'short' ? 6 : 10, 40)) return null;
  const q = o.type === 'clip' ? (CLIP_TIERS.find(x => x.id === o.tier).q * 0.6 + t.q * 0.4) : (t ? t.q * 0.6 : 40);
  const qf = Math.pow(q / 60, 2);
  const base = (S.soc.yt.f * (o.type === 'short' ? 0.6 : 0.35) + S.st.fans * (o.type === 'clip' ? 0.12 : 0.03) + 40) * qf * (o.premiere ? 1.3 : 1) * rand(.8, 1.2) * (o.type === 'short' ? 2 : 1);
  const v = {id: uid(), type: o.type, trackId: o.trackId, title: o.title, d: S.day, base: Math.round(base), boost: 0, views: 0, today: 0, likes: 0, cm: 0, q: Math.round(q), premiere: !!o.premiere, seed: uid()};
  S.soc.yt.vids.unshift(v); if (S.soc.yt.vids.length > 60) S.soc.yt.vids.length = 60;
  S.flags.last_yt = S.day;
  if (o.type === 'clip' && t) { t.video = v.id; t.hype += base * 0.5; addNews('release', 'Премьера клипа: ' + S.player.alias + ' — «' + t.title + '»', 'Новое видео уже на YouTube. Режиссура: ' + CLIP_TIERS.find(x => x.id === o.tier).name.toLowerCase() + '.', 'concert', true); pushTimeline('Клип «' + t.title + '»'); }
  return v;
}

/* ================= СТУДИЯ И РЕЛИЗЫ ================= */
function studioQuality(o) {
  const beat = BEAT_TIERS.find(b => b.id === o.beat) || BEAT_TIERS[0];
  const teamProd = teamItem('producer');
  const prod = o.producer === 'team' && teamProd ? {q: teamProd.q} : (PRODUCERS.find(p => p.id === o.producer) || PRODUCERS[0]);
  let beatQ = o.beat === 'team' && teamProd ? teamProd.q : beat.q;
  if (String(o.beat).startsWith('bm:')) { const b = S.beats.find(x => 'bm:' + x.id === o.beat); beatQ = b ? b.q : 30; }
  if (o.beat === 'snip') beatQ = Math.max(30, ...snipsOf(o).map(s => s.beatQ || 40));
  const recQ = o.rec === 'own' && S.assets.studio ? OWN_STUDIOS.find(x => x.id === S.assets.studio).q : (REC_STUDIOS.find(x => x.id === o.rec) || REC_STUDIOS[0]).q;
  const mix = (MIX_OPTS.find(x => x.id === o.mix) || MIX_OPTS[0]).q;
  const takes = +o.takes || 3;
  const fa = artistById(o.feat);
  const skill = S.st.skill;
  let q = beatQ * 0.22 + prod.q * 0.2 + recQ * 0.15 + mix * 0.15 + skill * 0.2 + Math.min(takes, 10) * 0.9 + (fa ? fa.t * 2 : 0) + (S.st.happy - 50) * 0.04;
  if (o.genre === S.player.genre) q += 2;
  q += durQ(o);
  const ss = snipsOf(o); if (ss.length) q += sum(ss.map(s => s.q)) / ss.length * 0.06 + (ss.length - 1) * 1.5;
  return clamp(q, 5, 99);
}
function durQ(o) {
  const d = +o.dur || 180;
  if (d < 90) return -4; if (d < 120) return -1.5;
  if (d > 330) return ['Rock', 'Electronic', 'Alternative'].includes(o.genre) ? 1 : -3;
  return 0;
}
function durMul(o) { return clamp((+o.dur || 180) / 180, 0.6, 2.4); }
function recEnergy(o) { return 20 + (+o.takes || 3) * 2 + Math.round((+o.dur || 180) / 60); }
function snipsOf(o) { return (o.fromSnips || []).map(id => S.snips.find(s => s.id === id)).filter(Boolean); }
function studioCost(o) {
  const teamProd = teamItem('producer');
  const beat = o.beat === 'team' || o.beat === 'snip' || String(o.beat).startsWith('bm:') ? 0 : (BEAT_TIERS.find(b => b.id === o.beat) || {price: 0}).price;
  const prod = o.producer === 'team' ? 0 : (PRODUCERS.find(p => p.id === o.producer) || {fee: 0}).fee;
  const rec = o.rec === 'own' ? 0 : Math.round((REC_STUDIOS.find(x => x.id === o.rec) || {price: 0}).price * Math.ceil((+o.takes || 3) / 4) * durMul(o));
  const mix = Math.round((MIX_OPTS.find(x => x.id === o.mix) || {price: 0}).price * (0.7 + durMul(o) * 0.3));
  const f = S.feats[o.feat]; const feat = o.feat && f && f.status === 'accepted' ? f.fee : 0;
  return {beat, prod, rec, mix, feat, total: beat + prod + rec + mix + feat, teamProd};
}
function recordTrack(o) {
  const c = studioCost(o);
  if (!o.title.trim()) { toast('Введи название трека', 'bad'); return null; }
  if (!canPay(c.total)) { toast('Не хватает денег: нужно ' + money(c.total), 'bad'); return null; }
  const en = recEnergy(o);
  if (S.st.energy < en) { toast('Нужно ' + en + ' энергии для записи', 'bad'); return null; }
  S.st.energy -= en; S.clock += 180 + o.takes * 20;
  if (c.beat) addTx(-c.beat, 'producers', 'Бит для «' + o.title + '»');
  if (c.prod) addTx(-c.prod, 'producers', 'Продюсер для «' + o.title + '»');
  if (c.rec) addTx(-c.rec, 'recording', 'Студия: «' + o.title + '»');
  if (c.mix) addTx(-c.mix, 'mixing', 'Сведение и мастеринг «' + o.title + '»');
  if (c.feat) addTx(-c.feat, 'feats', 'Гонорар за фит: ' + artistById(o.feat).n);
  let q = studioQuality(o) + rand(-7, 7);
  q = Math.round(clamp(q, 5, 99));
  const t = {id: uid(), title: o.title.trim(), genre: o.genre, mood: o.mood, beatStyle: o.beatStyle, beat: o.beat, producer: o.producer, rec: o.rec, mix: o.mix, takes: +o.takes, feat: o.feat || null, q, cover: o.cover, created: S.day, status: 'draft', dur: +o.dur || 180, relDay: null, streams: 0, today: 0, hist: [], hype: 0, viral: 0, pl: null, peak: {}, shazam: 0, shazToday: 0, ttUses: 0, lyric: o.lyric || ''};
  S.tracks.unshift(t);
  S.st.skill = clamp(S.st.skill + 0.6, 0, 100);
  if (String(o.beat).startsWith('bm:')) S.beats = S.beats.filter(x => 'bm:' + x.id !== o.beat);
  const ss = snipsOf(o);
  if (ss.length) {
    t.fromSnips = ss.map(s => s.id); t.snd = ss[0].snd; t.snipReq = Math.round(sum(ss.map(s => s.req)));
    t.demoHype = (t.demoHype || 0) + t.snipReq; ss.forEach(s => { s.status = 'used'; s.trackId = t.id; });
  }
  if (o.feat) { const f = S.feats[o.feat]; f.status = 'used'; S.rel[o.feat] = clamp((S.rel[o.feat] || 0) + 10, 0, 100); }
  return t;
}
function releaseLen(ids) { return sum(ids.map(id => trackDur(trackById(id)))); }
function releaseType(x) {
  const ids = Array.isArray(x) ? x : null; const n = ids ? ids.length : x; const len = ids ? releaseLen(ids) : n * 180;
  if (n <= 3 && len < 30 * 60) return 'Сингл';
  if (n <= 6 && len < 30 * 60) return 'EP';
  return 'Альбом';
}
function createRelease(o) {
  const ids = o.tracks; if (!ids.length) { toast('Выбери треки', 'bad'); return null; }
  let type = o.type || releaseType(ids);
  const promoCost = sum(Object.values(o.promo || {}).map(Number));
  if (!canPay(promoCost)) { toast('Недостаточно денег на промо', 'bad'); return null; }
  if (promoCost) addTx(-promoCost, 'promo', 'Промо-кампания «' + o.title + '»');
  const r = {id: uid(), type, title: o.title.trim() || trackById(ids[0]).title, cover: o.cover, day: S.day + (+o.delay || 0), tracks: ids.slice(), status: 'scheduled', promo: o.promo || {}, joint: o.joint || null, parent: o.parent || null, reaction: '', score: 0, peak: null, created: S.day};
  ids.forEach(id => { const t = trackById(id); t.status = 'scheduled'; });
  S.releases.unshift(r);
  if (r.day <= S.day) goLive(r);
  else {
    addNews('release', S.player.alias + ' анонсировал ' + type.toLowerCase() + ' «' + r.title + '»', 'Релиз выйдет ' + fmtDate(r.day) + '. Фанаты уже делают пресейв.', 'studio', true);
    // пресейв-хайп копится
    r.presave = Math.round(S.st.fans * 0.05 * (+o.delay));
  }
  return r;
}
function goLive(r) {
  r.status = 'out'; r.day = Math.min(r.day, S.day);
  const ts = r.tracks.map(trackById);
  const promoTot = sum(Object.values(r.promo || {}).map(Number));
  const labelBoost = S.label ? S.label.promo : 0;
  let avgQ = sum(ts.map(t => t.q)) / ts.length;
  ts.forEach((t, i) => {
    t.status = 'released'; t.relDay = r.day;
    const focus = i === 0 ? 1 : 0.55;
    t.hype += (promoTot / 3.5 + labelBoost + (r.presave || 0) + (t.demoHype || 0) * 0.3 + S.st.fans * 0.3) * focus / Math.sqrt(ts.length);
    const p = r.promo || {};
    if (+p.pl && chance(0.25 + (+p.pl) / 40000 + t.q / 300)) assignPlaylist(t, true);
    if (+p.tt) S.soc.tt.f += Math.round(+p.tt * 0.05);
    if (+p.ig) S.soc.ig.f += Math.round(+p.ig * 0.06);
    if (+p.yt) S.soc.yt.f += Math.round(+p.yt * 0.01);
    if (+p.tg) S.soc.tg.f += Math.round(+p.tg * 0.03);
    if (t.snipReq) {
      t.hype += t.snipReq * 1.2 * focus;
      if (t.snipReq > 150) { addNews('release', 'Фанаты дождались: ' + S.player.alias + ' выпустил полную версию «' + t.title + '»', 'Сниппет этого трека гулял по сети неделями: ' + fmtN(t.snipReq) + ' человек просили слить полную версию. Теперь она на всех площадках.', 'studio', true); S.st.media = clamp(S.st.media + Math.min(4, t.snipReq / 4000), 0, 100); }
    }
    const fa = artistById(t.feat); if (fa && fa.c !== S.player.country) S.geo[fa.c] = (S.geo[fa.c] || 0) + 0.05 * fa.t;
  });
  if (r.type === 'Альбом' || r.type === 'Deluxe' || r.type === 'Совместный альбом') avgQ += 2;
  r.score = Math.round(avgQ);
  r.reaction = avgQ >= 80 ? 'Восторг: критики называют релиз лучшим в карьере' : avgQ >= 65 ? 'Тёплый приём: слушатели в восторге' : avgQ >= 50 ? 'Смешанные отзывы' : avgQ >= 38 ? 'Холодный приём' : 'Провал: слушатели разочарованы';
  S.st.rep = clamp(S.st.rep + (avgQ - 55) * 0.08, 0, 100);
  S.st.happy = clamp(S.st.happy + (avgQ > 55 ? 6 : -4), 0, 100);
  const jt = r.joint ? artistById(r.joint) : null;
  addNews('release', 'Вышел новый ' + (r.type === 'Сингл' ? 'сингл' : r.type) + ': ' + S.player.alias + (jt ? ' & ' + jt.n : '') + ' — «' + r.title + '»', r.reaction + '. ' + (ts.length > 1 ? 'Треклист: ' + ts.length + ' песен.' : 'Жанр: ' + ts[0].genre + ', настроение: ' + ts[0].mood.toLowerCase() + '.'), 'studio', true);
  if (avgQ < 40) addNews('flop', 'Релиз «' + r.title + '» провалился', 'Слушатели ожидали большего: оценки на платформах ниже среднего.', 'city', true);
  pushTimeline('Релиз: ' + r.type + ' «' + r.title + '»');
  notify('spotify', 'Spotify for Artists', '«' + r.title + '» уже доступен на всех платформах');
}
function assignPlaylist(t, pitched) {
  const ok = PLAYLISTS.filter(p => t.q >= p.minQ - (pitched ? 4 : 0) && S.st.pop >= p.minPop);
  if (!ok.length) return null;
  const w = ok.map((p, i) => Math.pow(0.45, ok.length - 1 - i)); let x = Math.random() * sum(w), k = 0; while (x > w[k]) { x -= w[k]; k++; }
  const pl = ok[Math.max(0, Math.min(ok.length - 1, k - (pitched ? 0 : 1)))];
  t.pl = {n: pl.n, size: pl.size, until: S.day + ri(14, 35)};
  addNews('playlist', '«' + t.title + '» попал в плейлист «' + pl.n + '»', 'Редакторы добавили трек ' + S.player.alias + ' в подборку с ' + fmtN(pl.size) + ' подписчиками.', 'studio', true);
  pushTimeline('Плейлист «' + pl.n + '»: ' + t.title);
  return pl;
}
function featRequest(id, offer) {
  const a = artistById(id); const ti = TIER_INFO[a.t];
  if (S.feats[id] && S.feats[id].status === 'pending') { toast('Запрос уже отправлен — ждём ответ', 'bad'); return; }
  const fee = Math.round(+offer);
  const rel = S.rel[id] || 0;
  const mgr = teamItem('manager');
  let p = 0.25 + (S.st.pop - ti.minPop) / 30 + rel / 120 + (fee / ti.fee - 1) * 0.35 + (mgr ? mgr.bonus * 0.05 : 0) + (a.g === S.player.genre ? 0.05 : 0) + (S.st.rep - 50) / 200;
  p = clamp(p, 0.02, 0.95);
  if (S.st.pop < ti.minPop - 12) p = Math.min(p, 0.03);
  S.feats[id] = {status: 'pending', fee, day: S.day, answer: S.day + ri(1, 3), p};
  addMsg({from: a.n, kind: 'artist'}, '').list.pop(); // создаём ветку
  const th = S.msgs.find(m => m.from === a.n); th.list.push({me: true, text: 'Привет! Есть идея для совместного трека. Предлагаю гонорар ' + money(fee) + '. Что скажешь?', d: S.day}); th.unread = 0;
  S.notifs.shift();
}
function featAnswers() {
  Object.entries(S.feats).forEach(([id, f]) => {
    if (f.status !== 'pending' || f.answer > S.day) return;
    const a = artistById(id);
    if (chance(f.p)) {
      f.status = 'accepted';
      addMsg({from: a.n, kind: 'artist'}, pick(['Слушал твои треки — вайб есть. Давай сделаем! Скидывай бит, гонорар ок.', 'Я в деле. Запишем куплет на этой неделе. Трек будет огонь.', 'Респект, давно слежу за тобой. Договорились!']) + ' (Фит доступен в Студии)');
      addNews('rumor', 'Слухи: ' + a.n + ' и ' + S.player.alias + ' готовят совместный трек', 'Инсайдеры сообщают, что артистов видели вместе на студии.', 'studio', true);
      S.rel[id] = clamp((S.rel[id] || 0) + 8, 0, 100);
    } else {
      f.status = 'declined';
      addMsg({from: a.n + ' (менеджмент)', kind: 'artist'}, pick(['Спасибо за предложение, но сейчас график забит. Возможно, позже.', 'К сожалению, это не соответствует текущим планам артиста.', 'Пока рано. Наберите аудиторию и вернитесь с предложением.']));
    }
  });
}

/* ================= КОНЦЕРТЫ ================= */
function concertDemand(c) {
  const co = country(c.country);
  const cityIdx = Math.max(0, co.cities.indexOf(c.city));
  const cityShare = cityIdx === 0 ? 0.3 : 0.12 / (1 + cityIdx * 0.15);
  const fansHere = S.st.fans * geoShare(c.country) * cityShare;
  const casual = monthlyListeners() * geoShare(c.country) * cityShare * 0.015;
  const interest = 0.1 + S.st.pop / 220 + S.st.rep / 1000;
  const fair = fairPrice(c.country);
  const ratio = c.price / fair;
  const pf = ratio > 1 ? Math.exp(-1.7 * (ratio - 1)) : 1 + 0.35 * (1 - ratio);
  const local = c.country === S.player.country && c.city === S.player.city ? 25 : 4;
  return Math.max(0, (fansHere * interest + casual + local) * pf * (1 + (c.promo || 0) / 40000));
}
function bookConcert(o, silent) {
  const v = VENUES.find(x => x.id === o.venue); const co = country(o.country);
  const lvl = levelIdx();
  if (lvl < v.minLvl) { if (!silent) toast('Площадка доступна со статуса «' + LEVELS[v.minLvl].name + '»', 'bad'); return null; }
  const sec = teamItem('security');
  if (v.sec && (!sec || sec.lvl < v.sec)) { if (!silent) toast('Для этой площадки нужна охрана: ' + (v.sec === 2 ? 'служба безопасности' : 'охранник'), 'bad'); return null; }
  const rent = Math.round(v.rent * co.cost);
  const promo = +o.promo || 0;
  if (!canPay(rent + promo)) { if (!silent) toast('Нужно ' + money(rent + promo) + ' на аренду и промо', 'bad'); return null; }
  addTx(-rent, 'concert_cost', 'Аренда: ' + v.name + ', ' + o.city);
  if (promo) addTx(-promo, 'promo', 'Афиши и реклама концерта, ' + o.city);
  const c = {id: uid(), country: o.country, city: o.city, venue: v.id, cap: v.cap, price: +o.price, day: S.day + (+o.days), booked: S.day, sold: 0, status: 'planned', promo, rent, prod: Math.round(v.prod * co.cost), tour: o.tour || null, seed: uid()};
  c.demand = concertDemand(c);
  S.concerts.push(c);
  if (!silent) addNews('tour', S.player.alias + ' объявил концерт: ' + o.city + ', ' + v.name, 'Шоу пройдёт ' + fmtDate(c.day) + '. Билеты от ' + money(c.price) + '.', 'concert', true);
  return c;
}
function concertsTick() {
  S.concerts.filter(c => c.status === 'planned').forEach(c => {
    const total = c.day - c.booked; const passed = S.day - c.booked;
    c.demand = c.demand * 0.85 + concertDemand(c) * 0.15;
    const prog = clamp(passed / Math.max(1, total), 0, 1);
    const target = Math.min(c.cap, c.demand) * (0.25 + 0.75 * Math.pow(prog, 1.3));
    c.sold = Math.round(Math.max(c.sold, Math.min(c.cap, target)));
    if (c.day <= S.day) playConcert(c);
  });
}
function playConcert(c) {
  const v = VENUES.find(x => x.id === c.venue);
  c.sold = Math.round(Math.min(c.cap, c.demand * rand(.92, 1.08)));
  const perf = clamp(S.st.skill * 0.5 + S.st.energy * 0.25 + S.st.happy * 0.25 + rand(-10, 10), 5, 100);
  const gross = c.sold * c.price;
  const merch = c.sold * rand(.08, .2) * 600 * (1 + S.st.pop / 80);
  addTx(gross, 'concerts', 'Билеты: ' + c.city + ' (' + v.name + ')');
  addTx(merch, 'merch', 'Мерч на концерте, ' + c.city);
  addTx(-c.prod, 'concert_cost', 'Продакшн шоу, ' + c.city);
  S.st.energy = clamp(S.st.energy - 30, 0, 100);
  S.st.fans += c.sold * (0.2 + perf / 400);
  S.geo[c.country] = (S.geo[c.country] || 0) + 0.004 * Math.log10(c.sold + 10);
  S.st.rep = clamp(S.st.rep + (perf - 50) * 0.03, 0, 100);
  S.st.media = clamp(S.st.media + Math.log10(c.sold + 1) * 0.4, 0, 100);
  S.st.skill = clamp(S.st.skill + 0.4, 0, 100);
  S.totals.concerts++; S.totals.tickets += c.sold;
  c.status = 'done';
  c.res = {att: c.sold, gross: Math.round(gross), merch: Math.round(merch), net: Math.round(gross + merch - c.rent - c.prod - c.promo), perf: Math.round(perf)};
  const full = c.sold >= c.cap * 0.97;
  if (full || c.sold > 1000) addNews('tour', (full ? 'Аншлаг! ' : '') + S.player.alias + ' собрал ' + fmtN(c.sold) + ' зрителей в городе ' + c.city, (perf > 70 ? 'Зрители называют шоу одним из лучших в году.' : perf > 45 ? 'Публика пела каждую песню.' : 'Некоторые фанаты жаловались на звук и уставший вид артиста.'), 'concert', true);
  S._events.push({title: 'Концерт в городе ' + c.city, text: 'Пришло ' + fmtN(c.sold) + ' из ' + fmtN(c.cap) + ' зрителей. Выручка: ' + money(gross + merch) + ', прибыль: ' + money(c.res.net) + '. Оценка шоу: ' + c.res.perf + '/100.'});
  pushTimeline('Концерт: ' + c.city + ', ' + v.name + ' (' + fmtN(c.sold) + ' зрителей)');
}
function cancelConcert(id) {
  const c = S.concerts.find(x => x.id === id); if (!c || c.status !== 'planned') return;
  c.status = 'cancelled';
  if (c.sold) addTx(-c.sold * c.price * 0.1, 'concert_cost', 'Неустойка за отмену, ' + c.city);
  S.st.rep = clamp(S.st.rep - 3, 0, 100);
  addNews('tour', S.player.alias + ' отменил концерт в городе ' + c.city, 'Фанаты разочарованы, деньги за билеты вернут.', 'city', true);
}

/* ================= МЕРЧ ================= */
function launchMerch(itemId, qty, price) {
  const it = MERCH_ITEMS.find(x => x.id === itemId); const cost = it.cost * qty;
  if (!pay(cost, 'other', 'Производство мерча: ' + it.name + ' × ' + qty)) return false;
  S.merch = S.merch || {lines: []};
  S.merch.lines.push({id: uid(), item: itemId, stock: qty, price: +price, sold: 0, d: S.day});
  return true;
}
function merchTick() {
  if (!S.merch) return;
  S.merch.lines.forEach(l => {
    if (l.stock <= 0) return;
    const it = MERCH_ITEMS.find(x => x.id === l.item);
    const pf = Math.exp(-1.4 * Math.max(0, l.price / it.price - 1));
    const n = Math.min(l.stock, Math.round(S.st.fans * 0.00025 * pf * rand(.5, 1.5) * (1 + S.st.media / 50)));
    if (n > 0) { l.stock -= n; l.sold += n; addTx(n * l.price, 'merch', 'Онлайн-продажи мерча: ' + it.name + ' × ' + n); }
  });
}

/* ================= ЧАРТЫ ================= */
function chartRegions() {
  const list = CHART_REGIONS.slice();
  const h = S.player.country;
  if (!list.find(r => r.c === h)) { const co = country(h); list.splice(1, 0, {c: h, n: co.n, top: Math.round(co.pop * 3500)}); }
  return list;
}
function npcTick() {
  S.npc.forEach(s => { s.age++; s.sc *= rand(.965, 1.03) * (s.age > 60 ? 0.995 : 1); });
  S.npc.sort((a, b) => b.sc - a.sc);
  const out = S.npc.splice(-ri(1, 3));
  for (let i = 0; i < out.length; i++) S.npc.push(newNpcSong(false));
}
function computeCharts() {
  S.prevCharts = {};
  Object.entries(S.charts || {}).forEach(([k, list]) => { S.prevCharts[k] = {}; list.forEach((e, i) => S.prevCharts[k][e.k] = i + 1); });
  const charts = {};
  const regs = chartRegions();
  const mine = released().filter(t => t.today > 0);
  const make = (plat, reg, topMul, getMine, noise) => {
    const top = reg.top * topMul;
    const aff = s => reg.c === 'GLOBAL' ? Math.pow(s.tier, 2.2) : (s.c === reg.c ? 4 * s.tier : (s.tier >= 4 ? Math.pow(s.tier, 1.6) * .25 : 0.05));
    const npc = S.npc.map(s => ({s, w: s.sc * aff(s) * (noise ? (0.8 + (hash(s.id + plat) % 40) / 100) : 1)})).sort((a, b) => b.w - a.w).slice(0, 50);
    let list = npc.map((x, i) => ({k: x.s.id, t: x.s.t, a: x.s.a, g: x.s.g, v: Math.round(top * Math.pow(i + 1, -0.62) * rand(.97, 1.03))}));
    mine.forEach(t => { const v = getMine(t, reg); if (v > list[list.length - 1].v) list.push({k: t.id, t: t.title, a: trackArtists(t), g: t.genre, v: Math.round(v), me: true}); });
    list.sort((a, b) => b.v - a.v); list = list.slice(0, 50);
    charts[plat + ':' + reg.c] = list;
    list.forEach((e, i) => { if (e.me) { const t = trackById(e.k); const key = plat + ':' + reg.c; if (!t.peak[key] || i + 1 < t.peak[key]) t.peak[key] = i + 1; t.chart = t.chart || {}; t.chart[key] = i + 1; } });
  };
  mine.forEach(t => t.chart = {});
  const share = (t, reg) => reg.c === 'GLOBAL' ? 1 : geoShare(reg.c);
  regs.forEach(reg => make('sp', reg, 1, (t, r) => t.today * 0.56 * share(t, r)));
  regs.forEach(reg => make('am', reg, 0.36, (t, r) => t.today * 0.2 * share(t, r), true));
  regs.filter(r => ['GLOBAL', 'UA', 'US', S.player.country].includes(r.c)).forEach(reg => make('sz', reg, 0.018, (t, r) => t.shazToday * share(t, r), true));
  S.charts = charts;
}
function chartNews() {
  released().forEach(t => {
    Object.entries(t.chart || {}).forEach(([k, pos]) => {
      const [plat, reg] = k.split(':');
      const prev = (S.prevCharts[k] || {})[t.id];
      const pn = {sp: 'Spotify', am: 'Apple Music', sz: 'Shazam'}[plat];
      const rn = (chartRegions().find(r => r.c === reg) || {}).n;
      if (!prev && plat !== 'sz') { addNews('chart', '«' + t.title + '» дебютировал в чарте ' + pn + ' (' + rn + ') на #' + pos, 'Трек ' + S.player.alias + ' набирает ' + fmtN(t.today) + ' прослушиваний в день.', 'fans', true); }
      if (pos === 1 && prev !== 1 && plat === 'sp') { addNews('chart', S.player.alias + ' возглавил чарт ' + pn + ' (' + rn + ')!', '«' + t.title + '» — трек №1. Это исторический момент для артиста.', 'concert', true); pushTimeline('#1 в чарте ' + pn + ' ' + rn + ': ' + t.title); S._events.push({title: '№1 в чарте!', text: '«' + t.title + '» занял первое место в ' + pn + ' Top 50 (' + rn + ').', big: true}); }
      else if (pos <= 10 && (!prev || prev > 10) && plat === 'sp') { addNews('chart', '«' + t.title + '» ворвался в топ-10 ' + pn + ' (' + rn + ')', 'Текущая позиция: #' + pos + '.', 'fans', true); }
    });
  });
}

/* ================= СОБЫТИЯ ================= */
function randomEvents() {
  featAnswers();
  const st = S.st, rel = released(), lvl = levelIdx(), home = S.player.country;
  const recent = rel.filter(t => S.day - t.relDay < 120);
  // вирусный трек
  const vc = recent.filter(t => t.q >= 42);
  if (vc.length && chance(0.005 * (0.5 + S.st.pop / 60))) {
    const t = pick(vc); if (chance(Math.min(1, Math.pow(trackQf(t), 1.5)))) {
    const v = rand(20000, 200000) * (1 + st.pop / 30) * trackQf(t);
    t.viral += v * 0.4; t.ttUses = (t.ttUses || 0) + Math.round(v * 0.01); S.soc.tt.f += Math.round(v * 0.01);
    addNews('viral', '«' + t.title + '» стал вирусным', 'Трек ' + S.player.alias + ' внезапно разлетелся по TikTok и Reels: тысячи роликов за сутки.', 'fans', true);
    S._events.push({title: 'Трек стал вирусным!', text: '«' + t.title + '» разлетелся по соцсетям. Прослушивания резко растут.', big: true});
    pushTimeline('Вирусный трек: ' + t.title);
  } }
  // блогер использовал песню
  if (recent.length && chance(0.02)) {
    const t = pick(recent); const b = pick(BLOGGERS); t.hype += 300 + st.pop * st.pop * 2;
    addNews('viral', 'Блогер ' + b + ' использовал трек «' + t.title + '»', 'Ролик с песней ' + S.player.alias + ' собрал заметные просмотры.', 'fans', true);
  }
  // плейлист
  recent.forEach(t => { if (!t.pl && t.q >= 45 && S.day - t.relDay < 45 && chance(0.002 + Math.pow(t.q / 100, 3) * 0.012)) assignPlaylist(t); });
  // предложение фита
  if (st.pop > 8 && chance(0.02 + st.pop / 2500)) {
    const cand = ARTISTS.filter(a => TIER_INFO[a.t].minPop <= st.pop + 10 && (!S.feats[a.id] || ['declined', 'used'].includes(S.feats[a.id].status)));
    if (cand.length) {
      const a = pick(cand); const fee = Math.round(TIER_INFO[a.t].fee * rand(.2, .5));
      addMsg({from: a.n, kind: 'artist'}, 'Йо! Слежу за твоими релизами. Хочу сделать совместку. Мой гонорар для тебя — ' + money(fee) + '.', {type: 'feat', artist: a.id, fee, status: 'open', exp: S.day + 7});
      S._events.push({title: 'Предложение фита', text: a.n + ' предлагает записать совместный трек. Подробности в «Сообщениях».'});
    }
  }
  // лейбл
  if (typeof labelTick !== 'function' && !S.label && st.pop > 35 && chance(0.012)) { // заменено системой лейблов (labels.js)
    const name = pick(LABELS); const k = lvl + 1;
    const offer = {type: 'label', name, adv: Math.round(30000 * Math.pow(k, 2.6) * rand(.7, 1.3)), share: +(rand(.35, .6)).toFixed(2), boost: +(0.15 + k * 0.05).toFixed(2), promo: Math.round(2000 * k * k), days: 365 * ri(1, 3), status: 'open', exp: S.day + 10};
    addMsg({from: name, kind: 'label'}, 'Здравствуйте! Мы следим за вашим ростом и готовы предложить контракт: аванс ' + money(offer.adv) + ', вы получаете ' + Math.round(offer.share * 100) + '% роялти, мы вкладываемся в продвижение (+' + Math.round(offer.boost * 100) + '% к прослушиваниям). Срок — ' + Math.round(offer.days / 365) + ' г.', offer);
    S._events.push({title: 'Лейбл предлагает контракт', text: name + ' хочет подписать тебя. Открой «Сообщения», чтобы принять решение.', big: true});
  }
  // бренды
  if (S.soc.ig.f > 1500 && chance(0.035)) {
    const brand = pick(BRANDS); const pay = Math.round(S.soc.ig.f * rand(.12, .3) + 500);
    const plat = pick(['ig', 'ig', 'tg', 'tt']);
    addMsg({from: brand, kind: 'brand'}, 'Добрый день! Предлагаем рекламную интеграцию у вас в ' + ({ig: 'Instagram', tg: 'Telegram', tt: 'TikTok'}[plat]) + '. Бюджет: ' + money(pay) + '.', {type: 'brand', brand, pay, plat, status: 'open', exp: S.day + 5});
  }
  // фестиваль / промоутер
  if (lvl >= 1 && chance(0.018)) {
    const co = country(chance(.7) ? home : pick(COUNTRIES).c); const city = pick(co.cities);
    const fee = Math.round(3000 * Math.pow(lvl + 1, 2.8) * co.price * rand(.7, 1.3));
    const fest = pick(['Atlas Weekend', 'Neon Fest', 'Summer Bass', 'City Sound', 'Open Air', 'Night Wave']);
    addMsg({from: 'Промоутер ' + fest, kind: 'promoter'}, 'Приглашаем выступить на фестивале ' + fest + ' (' + city + '). Гонорар ' + money(fee) + ', выступление через 10 дней.', {type: 'fest', fest, city, country: co.c, fee, status: 'open', exp: S.day + 5});
  }
  // интервью
  if (st.pop > 25 && chance(0.02)) {
    const media = pick(['Rolling Stone UA', 'Музыкальный подкаст «Бит»', 'YouTube-шоу «Вписка»', 'Радио «Хит FM»', 'Журнал «Новый звук»']);
    addMsg({from: media, kind: 'media'}, 'Хотим записать с вами интервью. Это хороший охват и медийность.', {type: 'interview', media, status: 'open', exp: S.day + 4});
  }
  // конфликт
  if (st.pop > 18 && chance(0.01)) {
    const rival = pick(NPC_ARTISTS.filter(a => a[2] === home || a[3] >= 3));
    addNews('beef', rival[0] + ' высказался в адрес ' + S.player.alias, 'В новом интервью ' + rival[0] + ' назвал музыку ' + S.player.alias + ' «пустой». Фанаты ждут ответа.', 'party', true);
    addMsg({from: 'Новости индустрии', kind: 'media'}, rival[0] + ' публично раскритиковал тебя. Как ответишь?', {type: 'beef', rival: rival[0], status: 'open', exp: S.day + 5});
  }
  // флешмоб
  if (st.fans > 3000 && chance(0.008)) {
    const g = Math.round(st.fans * rand(.01, .04)); S.soc.ig.f += g; S.soc.tt.f += g;
    addNews('fans', 'Фанаты ' + S.player.alias + ' устроили флешмоб', 'Тысячи роликов под хэштегом #' + S.player.alias.replace(/\s/g, '') + ' заполнили ленты.', 'fans', true);
  }
  // клип набрал миллионы
  const fresh = S.soc.yt.vids.filter(v => v.type === 'clip' && S.day - v.d < 21);
  if (fresh.length && chance(0.015)) {
    const v = pick(fresh); v.boost += 200000 + st.pop * 20000;
    addNews('viral', 'Клип «' + v.title + '» набирает миллионы', 'Видео попало в тренды YouTube.', 'concert', true);
  }
  // фанатские сообщения
  if (st.fans > 80 && chance(0.25)) addMsg({from: '@' + pick(USERNAMES_A) + '_' + pick(USERNAMES_B) + ri(1, 99), kind: 'fan'}, pick(FAN_DMS));
  // хейт
  if (st.pop > 20 && chance(0.006)) { st.happy = clamp(st.happy - 10, 0, 100); addNews('scandal', 'Волна хейта в комментариях у ' + S.player.alias, 'Анонимные аккаунты атакуют профиль артиста.', 'city', true); }
  // выгорание
  if (st.happy < 20 && chance(0.1)) { st.energy = clamp(st.energy - 40, 0, 100); S._events.push({title: 'Выгорание', text: 'Ты чувствуешь апатию. Отдохни, съезди в поездку или проведи время с близкими.'}); }
  // партнёр
  if (S.partner && chance(0.04)) addMsg({from: S.partner.n, kind: 'partner'}, pick(['Скучаю. Может, ужин сегодня?', 'Горжусь тобой!', 'Ты слишком много работаешь, отдохни немного', 'Видел(а) тебя в новостях, ты там классно выглядишь']));
}

function backgroundNews() {
  if (chance(0.5)) {
    const s = S.npc[ri(0, 25)];
    const k = ri(0, 5);
    if (k === 0) addNews('release', s.a + ' выпустил трек «' + s.t + '»', 'Новинка в жанре ' + s.g + ' уже в плейлистах.', 'studio');
    else if (k === 1) addNews('tour', s.a + ' объявил мировой тур', 'Билеты разлетаются за считанные минуты.', 'concert');
    else if (k === 2) addNews('chart', '«' + s.t + '» держится в топе чартов', 'Трек ' + s.a + ' продолжает набирать прослушивания.', 'fans');
    else if (k === 3) addNews('scandal', s.a + ' удалил все посты из Instagram', 'Фанаты гадают: это начало новой эры или скандал?', 'city');
    else if (k === 4) addNews('interview', s.a + ': «Я пишу музыку, а не контент»', 'Артист рассказал о давлении алгоритмов и о новом альбоме.', 'studio');
    else addNews('industry', 'Стриминг растёт: ' + pick(['Spotify', 'Apple Music', 'YouTube Music']) + ' отчитался о рекордной аудитории', 'Платформа продолжает инвестировать в локальную музыку.', 'industry');
  }
}

function awardsTick() {
  const dt = dateOf(S.day); const m = dt.getUTCMonth(), d = dt.getUTCDate();
  const best = released().slice().sort((a, b) => b.streams - a.streams)[0];
  if (m === 11 && d === 12) ceremony('Премия «Золотая Волна»', 'national', 4e6, best);
  if (m === 1 && d === 8) ceremony('World Sound Awards', 'world', 4e8, best);
}
function ceremony(name, kind, thr, best) {
  const ys = S.yearStreams + (kind === 'world' ? S.totals.streams * 0.2 : 0);
  if (!best || ys < thr * 0.35) return;
  const cats = kind === 'national' ? ['Прорыв года', 'Лучший ' + S.player.genre + '-артист', 'Песня года', 'Артист года'] : ['Best New Artist', 'Best ' + S.player.genre + ' Performance', 'Song of the Year'];
  const cat = ys > thr * 3 ? cats[cats.length - 1] : ys > thr ? cats[2] : pick(cats.slice(0, 2));
  const p = clamp(ys / (thr * 2) * (S.st.rep / 60), 0.1, 0.85);
  const win = chance(p);
  const prize = kind === 'national' ? 200000 : 2000000;
  S.awards.push({name, cat, y: dateOf(S.day).getUTCFullYear(), win, track: best.title});
  if (win) {
    addTx(prize, 'awards', name + ': ' + cat);
    S.st.rep = clamp(S.st.rep + 8, 0, 100); S.st.media = clamp(S.st.media + 8, 0, 100); S.st.fans *= 1.05;
    addNews('award', S.player.alias + ' получил награду ' + name + ' в номинации «' + cat + '»', 'Артист посвятил награду фанатам. Трек года: «' + best.title + '».', 'concert', true);
    S._events.push({title: 'Музыкальная награда!', text: 'Ты победил в номинации «' + cat + '» на ' + name + '. Приз: ' + money(prize) + '.', big: true});
    pushTimeline('Награда: ' + name + ' — ' + cat);
  } else {
    addNews('award', S.player.alias + ' номинирован на ' + name, 'Номинация «' + cat + '». Награда ушла другому артисту, но это уже большой успех.', 'concert', true);
    S.st.media = clamp(S.st.media + 3, 0, 100);
  }
}

/* ================= ОТВЕТЫ НА ПРЕДЛОЖЕНИЯ ================= */
function answerOffer(threadId, idx, accept, extra) {
  const th = S.msgs.find(t => t.id === threadId); const m = th.list[idx]; const o = m.offer;
  if (!o || o.status !== 'open') return;
  o.status = accept ? 'accepted' : 'declined';
  const reply = t => th.list.push({me: true, text: t, d: S.day});
  if (o.type === 'feat') {
    if (accept) { S.feats[o.artist] = {status: 'accepted', fee: o.fee, day: S.day}; reply('Договорились! Скоро будем на студии.'); toast('Фит доступен в Студии', 'good'); }
    else reply('Спасибо, но пока не время.');
  } else if (o.type === 'label') {
    if (accept) { S.label = {name: o.name, share: o.share, boost: o.boost, promo: o.promo, until: S.day + o.days, since: S.day}; addTx(o.adv, 'contracts', 'Аванс от ' + o.name); reply('Подписываем!'); addNews('industry', S.player.alias + ' подписал контракт с ' + o.name, 'Сумма аванса не раскрывается, но инсайдеры говорят о серьёзной сделке.', 'studio', true); pushTimeline('Контракт с лейблом ' + o.name); }
    else reply('Благодарю, но я остаюсь независимым артистом.');
  } else if (o.type === 'brand') {
    if (accept) {
      reply('Согласен, присылайте ТЗ.');
      const ad = {brand: o.brand, pay: o.pay};
      if (o.plat === 'ig') postInstagram({type: 'photo', scene: 'city', cap: 'Мой выбор — ' + o.brand + ' #реклама', ad});
      else if (o.plat === 'tg') postTelegram({type: 'photo', text: 'Партнёрский пост: попробуйте ' + o.brand + '! #реклама', ad});
      else { postTikTok({type: 'humor', cap: o.brand + ' #реклама'}); addTx(o.pay, 'ads', 'Реклама в TikTok: ' + o.brand); }
      toast('Интеграция опубликована: +' + money(o.pay), 'good');
    } else reply('Спасибо, но не подходит.');
  } else if (o.type === 'fest') {
    if (accept) { addTx(o.fee * 0.3, 'concerts', 'Предоплата фестиваля ' + o.fest); S.concerts.push({id: uid(), country: o.country, city: o.city, venue: 'fest', fest: o.fest, cap: 15000, price: 0, day: S.day + 10, booked: S.day, sold: 15000, status: 'fest', fee: o.fee, seed: uid()}); reply('Будем! Райдер пришлём.'); }
    else reply('В эти даты не получится.');
  } else if (o.type === 'interview') {
    if (accept) { if (S.st.energy < 15) { o.status = 'open'; toast('Нужно 15 энергии', 'bad'); return; } S.st.energy -= 15; S.st.media = clamp(S.st.media + 4, 0, 100); S.st.fans += 50 + S.st.fans * 0.01; S.st.rep = clamp(S.st.rep + 1, 0, 100); addNews('interview', S.player.alias + ' дал интервью ' + o.media, 'Артист рассказал о детстве, первых треках и планах на будущее.', 'studio', true); reply('Отлично, до встречи!'); }
    else reply('Сейчас не до интервью.');
  } else if (o.type === 'beef') {
    if (extra === 'diss') { S.st.media = clamp(S.st.media + 6, 0, 100); S.st.rep = clamp(S.st.rep - 3, 0, 100); S.soc.x.f += Math.round(S.soc.x.f * 0.1 + 200); released().slice(0, 2).forEach(t => t.hype += S.st.fans * 0.2); addNews('beef', S.player.alias + ' жёстко ответил ' + o.rival, 'Ответ разлетелся по соцсетям. Битва за внимание продолжается.', 'party', true); reply('Ответил дисом.'); }
    else if (extra === 'peace') { S.st.rep = clamp(S.st.rep + 3, 0, 100); addNews('beef', S.player.alias + ' не стал отвечать на провокацию', 'Фанаты оценили спокойствие артиста.', 'city', true); reply('Без ответа. Работаем дальше.'); }
  }
}
function festTick() {
  S.concerts.filter(c => c.status === 'fest' && c.day <= S.day).forEach(c => {
    c.status = 'done'; addTx(c.fee * 0.7, 'concerts', 'Гонорар фестиваля ' + c.fest);
    S.st.fans += 1500 + S.st.fans * 0.01; S.st.media = clamp(S.st.media + 2, 0, 100); S.geo[c.country] = (S.geo[c.country] || 0) + 0.01;
    c.res = {att: c.cap, gross: c.fee, merch: 0, net: c.fee, perf: Math.round(S.st.skill)};
    S._events.push({title: 'Выступление на ' + c.fest, text: 'Ты выступил перед тысячами людей. Гонорар: ' + money(c.fee) + '.'});
    pushTimeline('Фестиваль ' + c.fest + ', ' + c.city);
  });
}

/* ================= ЖИЗНЬ ================= */
function buyItem(kind, id) {
  if (kind === 'home') {
    const h = HOMES.find(x => x.id === id);
    if (h.buy) { if (S.assets.owned.includes(id)) { S.assets.home = id; return true; } if (!pay(h.buy, 'lifestyle', 'Покупка: ' + h.name)) return false; S.assets.owned.push(id); pushTimeline('Покупка недвижимости: ' + h.name); addNews('life', S.player.alias + ' купил ' + h.name.toLowerCase(), 'Артист показал новое жильё в сторис.', 'city', h.buy > 5e6); }
    S.assets.home = id; S.st.happy = clamp(S.st.happy + 5, 0, 100); return true;
  }
  if (kind === 'car') { const c = CARS.find(x => x.id === id); if (S.assets.cars.includes(id)) return false; if (!pay(c.price, 'lifestyle', 'Автомобиль: ' + c.name)) return false; S.assets.cars.push(id); S.st.happy = clamp(S.st.happy + c.happy, 0, 100); S.flags.contentBoost = 0.5; pushTimeline('Новый автомобиль: ' + c.name); if (c.price > 5e6) addNews('life', S.player.alias + ' приобрёл ' + c.name, 'Фото с новым автомобилем собрали тысячи лайков.', 'car', true); return true; }
  if (kind === 'cloth') { const c = CLOTHES.find(x => x.id === id); if (S.assets.clothes.includes(id)) return false; if (!pay(c.price, 'lifestyle', 'Стиль: ' + c.name)) return false; S.assets.clothes.push(id); S.st.happy = clamp(S.st.happy + 2, 0, 100); S.flags.contentBoost = 0.3; return true; }
  if (kind === 'studio') { const s = OWN_STUDIOS.find(x => x.id === id); if (!pay(s.price, 'lifestyle', 'Покупка студии: ' + s.name)) return false; S.assets.studio = id; pushTimeline('Собственная студия: ' + s.name); addNews('life', S.player.alias + ' открыл собственную студию', 'Теперь артист сможет записываться в любое время.', 'studio', true); return true; }
}
function hire(role, id) {
  const it = TEAM[role].find(x => x.id === id);
  if (it.minLvl && levelIdx() < it.minLvl) { toast('Доступно со статуса «' + LEVELS[it.minLvl].name + '»', 'bad'); return false; }
  if (!pay(it.salary, 'team', 'Первая зарплата: ' + it.name)) return false;
  S.team[role] = id; pushTimeline('В команде: ' + it.name); return true;
}
function goParty(id) {
  const p = PARTIES.find(x => x.id === id);
  if (levelIdx() < p.minLvl) { toast('Нужен статус «' + LEVELS[p.minLvl].name + '»', 'bad'); return null; }
  if (S.st.energy < p.energy) { toast('Мало энергии', 'bad'); return null; }
  if (!pay(p.price, 'lifestyle', 'Вечеринка: ' + p.name)) return null;
  S.st.energy -= p.energy; S.clock += 300;
  S.st.happy = clamp(S.st.happy + 10, 0, 100); S.st.media = clamp(S.st.media + p.media, 0, 100);
  const pool = ARTISTS.filter(a => TIER_INFO[a.t].minPop <= S.st.pop + 20);
  const met = [];
  for (let i = 0; i < Math.min(3, pool.length); i++) { const a = pick(pool); if (!met.includes(a)) { met.push(a); S.rel[a.id] = clamp((S.rel[a.id] || 0) + p.rel + ri(0, 4), 0, 100); if (S.rel[a.id] >= 30 && !S.friends.includes(a.id)) S.friends.push(a.id); } }
  let scandal = false;
  const sec = teamItem('security');
  if (chance(p.risk * (sec ? 0.5 : 1))) { scandal = true; S.st.rep = clamp(S.st.rep - 6, 0, 100); S.st.media = clamp(S.st.media + 5, 0, 100); addNews('scandal', 'Скандал на вечеринке с участием ' + S.player.alias, 'Видео с вечеринки разошлось по Telegram-каналам.', 'party', true); }
  S.flags.contentBoost = 0.4;
  return {met, scandal};
}
function goTrip(id) {
  const t = TRIPS.find(x => x.id === id);
  if (!pay(t.price, 'lifestyle', 'Поездка: ' + t.name)) return false;
  S.st.happy = clamp(S.st.happy + t.happy, 0, 100); S.st.energy = 100; S.clock += 120;
  S.geo[t.c] = (S.geo[t.c] || 0) + 0.01; S.flags.contentBoost = 0.8;
  pushTimeline('Поездка: ' + t.name); return true;
}
function takeLesson(id) {
  const l = LESSONS.find(x => x.id === id);
  if (S.st.energy < l.energy) { toast('Мало энергии', 'bad'); return false; }
  if (!pay(l.price, 'other', 'Обучение: ' + l.name)) return false;
  S.st.energy -= l.energy; S.clock += 90; S.st.skill = clamp(S.st.skill + l.skill * (1 - S.st.skill / 130), 0, 100); return true;
}
function datingPool() {
  if (!S.dating.length || S.flags.poolDay !== S.day) {
    S.flags.poolDay = S.day;
    const fem = S.player.gender !== 'Женский';
    const names = fem ? FEMALE_NAMES : MALE_NAMES;
    const jobs = ['Модель', 'Диджей', 'Фотограф', 'Блогер', 'Актёр/актриса', 'Дизайнер', 'Танцор', 'Стилист', 'Студент(ка)', 'Певица/певец'];
    S.dating = Array.from({length: 4}, () => ({id: uid(), n: pick(names), age: clamp(S.player.age + ri(-4, 4), 18, 60), job: pick(jobs), chem: ri(20, 90), media: ri(0, 10), av: {skin: ri(0, 5), hair: ri(0, 8), hc: ri(0, 8), acc: ri(0, 7), out: ri(0, 7), bg: ri(0, 5)}, stage: 0}));
  }
  return S.dating;
}
function dateAction(id) {
  const p = S.dating.find(x => x.id === id); if (!p) return null;
  if (S.st.energy < 15) { toast('Мало энергии', 'bad'); return null; }
  const cost = 1500 + S.st.pop * 150;
  if (!pay(cost, 'lifestyle', 'Свидание с ' + p.n)) return null;
  S.st.energy -= 15; S.clock += 180;
  const ok = chance(p.chem / 100 + S.st.happy / 400);
  if (ok) { p.stage++; S.st.happy = clamp(S.st.happy + 6, 0, 100); }
  if (p.stage >= 2) { S.partner = {n: p.n, job: p.job, since: S.day, av: p.av}; S.dating = []; S.st.media = clamp(S.st.media + 3 + p.media, 0, 100); addNews('life', 'У ' + S.player.alias + ' новые отношения', 'Артиста заметили вместе с ' + p.n + ' (' + p.job.toLowerCase() + ').', 'city', true); pushTimeline('Отношения с ' + p.n); return {partner: true, p}; }
  return {ok, p};
}
function breakUp() { if (!S.partner) return; addNews('life', S.player.alias + ' и ' + S.partner.n + ' расстались', 'Пара больше не появляется вместе.', 'city', true); S.partner = null; S.st.happy = clamp(S.st.happy - 15, 0, 100); S.st.media = clamp(S.st.media + 2, 0, 100); }
function hangWithFriend(id) {
  if (S.st.energy < 10) { toast('Мало энергии', 'bad'); return false; }
  if (!pay(3000 + S.st.pop * 100, 'lifestyle', 'Встреча с ' + artistById(id).n)) return false;
  S.st.energy -= 10; S.clock += 120; S.rel[id] = clamp((S.rel[id] || 0) + ri(4, 9), 0, 100); S.st.happy = clamp(S.st.happy + 4, 0, 100); return true;
}
function startTrend(trackId, budget) {
  const t = trackById(trackId);
  if (!pay(budget, 'promo', 'TikTok-челлендж «' + t.title + '»')) return false;
  const power = budget * 0.6 * trackQf(t) * GENRE_INFO[t.genre].tt;
  S.trend = {trackId, until: S.day + 14, power, tag: '#' + t.title.replace(/\s+/g, '').toLowerCase() + 'challenge'};
  S.soc.tt.f += Math.round(budget * 0.02);
  addNews('viral', 'Новый тренд в TikTok: ' + S.trend.tag, 'Блогеры подхватили челлендж под трек ' + S.player.alias + ' «' + t.title + '».', 'fans', true);
  return true;
}
function buyTgAds(budget) {
  if (!pay(budget, 'promo', 'Реклама канала в Telegram')) return 0;
  const n = Math.round(budget / rand(4, 8)); S.soc.tg.f += n; return n;
}
