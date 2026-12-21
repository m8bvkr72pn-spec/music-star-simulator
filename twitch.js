/* MUSIC STAR SIMULATOR — Twitch: стримы, демки битов, заработок */
const TW_COL = '#9146ff';
const TW_TYPES = {
  beat: { n: 'Делаю бит с нуля', d: 'Создаёшь демку бита прямо в эфире, чат подкидывает идеи. Бит попадёт в твою библиотеку: продавай его в лизинг, эксклюзивом или используй в своём треке.', vf: 1 },
  review: { n: 'Слушаю треки подписчиков', d: 'Разбираешь треки зрителей. Много чата, растут репутация и авторитет.', vf: 1.15 },
  chat: { n: 'Общение с чатом', d: 'Just Chatting: вопросы, истории, закулисье. Больше всего донатов.', vf: .9 },
  live: { n: 'Живое исполнение', d: 'Исполняешь свои треки вживую — выбранный трек получает новых слушателей.', vf: 1.1 },
  collab: { n: 'Совместный стрим', d: 'Стрим с другим стримером: почти гарантированный рейд и приток зрителей. Организация — 5 000 ₴.', vf: 1.5 }
};
const TW_HOURS = [2, 4, 6, 8];
const TW_STREAMERS = ['beatmaker_oleg', 'nightowl_live', 'LUNA_vibes', 'kyivbeats', 'dj_parovoz', 'MiraStreams', 'prod_by_kit', '808_mafia_ua'];
const TW_NICKS = ['bass_hunter', 'kotyk228', 'vibe_check', 'lil_borsch', '808fan', 'sasha_beats', 'nightdrive', 'misha_pro', 'tonya_kitty', 'grime_ua', 'dniprobass', 'olya_lofi', 'trap_dad', 'sonya_k', 'vovan_777', 'neon_rider', 'lofi_ua', 'pivo_i_bity'];
const TW_CHAT = {
  beat: ['Добавь 808 пожирнее', 'Кик тихий, подними', 'Это огонь, продай мне этот бит', 'BPM 140?', 'Сделай в стиле phonk', 'Хай-хэты топ', 'Этот луп — космос', 'Сэмпл откуда?'],
  review: ['Послушай мой трек!!!', 'Жёстко, но честно', 'Мой следующий, плиз', 'Сведение у него норм', 'Разнос по делу'],
  chat: ['Как начать карьеру?', 'Когда альбом?', 'Привет из Львова', 'Расскажи про концерты', 'Сколько стоит студия?'],
  live: ['Мурашки', 'Спой ещё раз', 'Лучше студийной версии', 'Скинь трек в ТГ', 'Вживую ещё сильнее'],
  collab: ['Лучший дуэт', 'Давайте фит вдвоём', 'Рейд был мощный', 'Ещё такой стрим!']
};
const DON_MSG = ['Держи на новый микрофон', 'За бит!', 'Спасибо за стрим', 'Сделай ещё трап', 'Привет из Конотопа', 'Лучший стример', 'На кофе', 'Жду альбом'];
const BEAT_STYLES = ['Trap', 'Drill', 'Phonk', 'Lo-fi', 'Cloud', 'Boom bap', 'Rage', 'R&B', 'Hyperpop', 'Afro'];
const BEAT_NAMES = ['Midnight', 'Ghost', 'Вітер', 'Neon Rain', 'Dark Room', 'Ice', 'Сни', 'Smoke', 'Glory', 'Static', 'Pulse', 'Хвиля', 'Chrome', 'Velvet', 'Ракета', 'Космос', 'Fog', 'Ember'];
const TW_ST = ['Стример', 'Компаньон Twitch', 'Партнёр Twitch'];

ACH.splice(ACH.length - 1, 0,
  ['twaff', 'Компаньон Twitch', '50 фолловеров и 3+ зрителя в среднем', () => S.tw.status >= 1],
  ['beats', 'Битмейкер', 'Продай 10 битов', () => S.tw.sold >= 10],
  ['twpart', 'Партнёр Twitch', '1 000 фолловеров и 75+ зрителей в среднем', () => S.tw.status >= 2]
);

const twAvg = () => { const a = S.tw.streams.slice(0, 10); return a.length ? a.reduce((x, s) => x + s.avg, 0) / a.length : 0; };
const twCalcStatus = () => { const f = S.foll.tw, a = twAvg(); return f >= 1000 && a >= 75 ? 2 : f >= 50 && a >= 3 ? 1 : 0; };
const reach = () => Math.log10((S.foll.tw || 0) + S.foll.yt + 10);
const leasePrice = b => Math.round((300 + b.q * 25) * (1 + reach() * .15) / 50) * 50;
const exclPrice = b => Math.round(leasePrice(b) * 12 / 100) * 100;
function beatQ(h) { return Math.round(clamp(S.skills.beat * .75 + (S.shop.laptop ? 6 : 0) + (S.shop.home ? 5 : 0) + (S.shop.ownstudio ? 6 : 0) + R(-8, 12) + h, 5, 95)); }

/* ---------- стрим ---------- */
function doStream() {
  const o = UI.tw, T = TW_TYPES[o.type], h = +o.hours, en = h * 5, tw = S.tw;
  if (tw.last === S.day) return toast('Сегодня ты уже стримил. Следующий эфир — завтра.', 'r');
  const s = o.type === 'live' ? song(o.song) : null;
  if (o.type === 'live' && (!s || s.st !== 'rel')) return toast('Выбери выпущенный трек для живого исполнения', 'r');
  if (o.type === 'collab' && S.money < 5000) return toast('Нужно 5 000 ₴ на организацию совместного стрима', 'r');
  if (!useEnergy(en)) return;
  if (o.type === 'collab') spend(5000, 'Совместный стрим: организация');
  const st0 = tw.status;
  const base = S.foll.tw * .02 + Math.pow(S.pop, 1.6) * .1 + 1.5 + S.hype * .05 + (o.type === 'beat' ? S.skills.beat / 25 : 0);
  let avg = base * T.vf * (.85 + h * .06) * Math.sqrt(mods().social) * R(.7, 1.3);
  let raid = null, raidV = 0;
  if (Math.random() < (o.type === 'collab' ? .65 : .1)) { raidV = Math.round(RI(15, 250) * (1 + S.pop / 30)); raid = pick(TW_STREAMERS); avg += raidV * .4; }
  avg = Math.max(1, Math.round(avg));
  const peak = Math.round(avg * R(1.3, 1.8) + raidV);
  const newF = Math.round((avg * h * .08 + raidV * .15 + 1) * R(.6, 1.3) / (1 + S.foll.tw / 3e5));
  const don = Math.round(avg * h * R(.8, 3) * (o.type === 'chat' ? 1.5 : 1) * (1 + S.pop / 80));
  const subsG = st0 ? Math.round(avg * h * .004 * R(.5, 1.5) * 10) / 10 : 0;
  const ads = st0 ? Math.round(avg * h * (st0 === 2 ? .6 : .3)) : 0;
  const bits = st0 ? Math.round(avg * h * .15 * R(.5, 1.5)) : 0;
  const total = don + ads + bits;
  const title = (o.title || '').trim() || T.n;
  if (total > 0) earn(total, `Twitch: стрим «${title.slice(0, 30)}»`, 'other');
  S.foll.tw += newF; tw.subs += subsG; tw.earned += total; tw.last = S.day; S.lastPost = S.day;
  S.hype = clamp(S.hype + Math.min(6, avg / 200 + (raid ? 3 : 0)), 0, 100);
  // донаты для ленты
  const dl = [], nd = clamp(Math.round(avg * h * .02), don > 0 ? 1 : 0, 8);
  let left = don; for (let i = 0; i < nd; i++) { const a = i === nd - 1 ? left : Math.round(left * R(.1, .45)); left -= a; if (a > 0) dl.push([pick(TW_NICKS), a, pick(DON_MSG)]); }
  let beat = null, extra = '';
  if (o.type === 'beat') {
    beat = { id: uid(), n: pick(BEAT_NAMES), style: pick(BEAT_STYLES), bpm: RI(70, 160), q: beatQ(h), day: S.day, listed: false, leases: 0, earned: 0, excl: false, used: 0 };
    tw.beats.unshift(beat); addSkill('beat', 1.5 + h * .3);
    if (Math.random() < .3 + beat.q / 300) { const p = leasePrice(beat); beat.leases++; beat.earned += p; tw.sold++; earn(p, `Лизинг бита «${beat.n}» зрителю`, 'other'); extra = `Зритель сразу купил лизинг бита за ${money(p)}!`; }
  }
  if (o.type === 'review') { S.rep = clamp(S.rep + 1, 0, 100); S.auth = clamp(S.auth + .5, 0, 100); }
  if (o.type === 'chat') S.rep = clamp(S.rep + .5, 0, 100);
  if (o.type === 'live') { s.mom += avg * h * 2; s.boost = Math.max(s.boost, 1.15); addSkill('stage', 1); extra = `«${s.title}» получил волну новых слушателей.`; }
  addFans(avg * .3, homeCity().r);
  const rec = { day: S.day, type: o.type, title, h, avg, peak, newF, subsG, don, ads, bits, total, raid, raidV, beat: beat ? beat.id : null };
  tw.streams.unshift(rec); if (tw.streams.length > 40) tw.streams.length = 40;
  const st1 = twCalcStatus();
  if (st1 > tw.status) { tw.status = st1; news(`${S.p.alias} получает статус «${TW_ST[st1]}»!`, 'good'); }
  if (raid) news(`Стример ${raid} зарейдил канал ${S.p.alias}: +${fmt(raidV)} зрителей.`, 'ind');
  after();
  streamResult(rec, dl, beat, extra, st1 > st0 ? TW_ST[st1] : '');
}
function twPlayer(title, v, live = true) {
  return `<div style="aspect-ratio:16/9;border-radius:14px;background:radial-gradient(circle at 30% 30%,#9146ff55,transparent 60%),radial-gradient(circle at 80% 80%,#ec489944,transparent 60%),#0b0b12;position:relative;display:grid;place-items:center;overflow:hidden;border:1px solid #9146ff55">
  <div class="col" style="align-items:center">${avatarSVG(S.p.av, 86)}<div class="eq"><i></i><i></i><i></i><i></i><i></i></div></div>
  <span class="tag" style="position:absolute;left:10px;top:10px;background:${live ? '#e91916' : '#333'};color:#fff;border:0">${live ? 'В ЭФИРЕ' : 'ЗАПИСЬ'}</span>
  <span class="tag" style="position:absolute;right:10px;top:10px;background:#000a;color:#fff">${fmt(v)} зрителей</span>
  <b style="position:absolute;left:12px;bottom:10px;right:12px;font-size:14px;text-shadow:0 1px 4px #000">${esc(title)}</b></div>`;
}
function streamResult(r, dl, beat, extra, up) {
  const chat = Array.from({ length: 4 }, () => `<div class="cm"><b style="color:hsl(${RI(0, 359)} 80% 70%)">${pick(TW_NICKS)}:</b> ${esc(pick(TW_CHAT[r.type]))}</div>`).join('');
  modal(`<h2>Стрим окончен</h2><p class="mut small" style="margin-bottom:10px">${TW_TYPES[r.type].n} · ${r.h} ч${r.raid ? ` · рейд от ${esc(r.raid)} (+${fmt(r.raidV)})` : ''}</p>
  ${twPlayer(r.title, r.peak)}
  <div class="grid k4" style="margin-top:12px">${kpi('Зрители в среднем', fmt(r.avg), 'пик ' + fmt(r.peak))}${kpi('Новые фолловеры', '+' + fmt(r.newF))}${kpi('Донаты', smoney(r.don))}${kpi('Итого заработано', smoney(r.total), r.ads || r.bits ? `реклама ${smoney(r.ads)} · bits ${smoney(r.bits)}` : 'реклама и bits — со статуса компаньона', 'grn')}</div>
  ${up ? `<p class="tag g" style="margin-top:10px">Новый статус: ${up}</p>` : ''}
  ${beat ? `<div class="card" style="margin-top:12px;border-color:#9146ff77"><b>Новая демка: «${esc(beat.n)}»</b> <span class="mut small">${beat.style} · ${beat.bpm} BPM</span><div class="row" style="margin-top:6px">${qTag(beat.q)}<span class="tag">лизинг ${money(leasePrice(beat))}</span><span class="tag">эксклюзив ${money(exclPrice(beat))}</span></div></div>` : ''}
  ${extra ? `<p style="margin-top:10px">${esc(extra)}</p>` : ''}
  <div class="grid g2" style="margin-top:12px"><div><h3>Донаты</h3>${dl.length ? dl.map(d => `<div class="cm"><b class="grn">${money(d[1])}</b> от ${esc(d[0])}: ${esc(d[2])}</div>`).join('') : '<p class="note">Донатов не было</p>'}</div><div><h3>Чат</h3>${chat}</div></div>
  <div class="choices">${beat ? `<button class="btn pri" data-a="beatList" data-id="${beat.id}" data-close="1">Выставить бит в магазин</button>` : ''}<button class="btn ${beat ? '' : 'pri'}" data-a="mclose">Готово</button></div>`, true);
}

/* ---------- ежедневно ---------- */
function tickTwitch() {
  const tw = S.tw;
  S.foll.tw += Math.pow(S.pop / 25, 2) * R(.2, 1);
  if (S.day - tw.last > 7) tw.subs *= .97;
  if (S.day % 30 === 0 && tw.subs >= 1) { const p = Math.round(tw.subs) * 105 * (tw.status === 2 ? .7 : .5); earn(p, `Подписки Twitch (${fmt(tw.subs)} саб.)`, 'other'); tw.earned += p; }
  tw.beats.forEach(b => {
    if (!b.listed || b.excl) return;
    const ch = clamp((.01 + reach() * .012) * Math.pow(b.q / 70, 2), 0, .4);
    if (Math.random() < ch) { const p = leasePrice(b); b.leases++; b.earned += p; tw.sold++; earn(p, `Лизинг бита «${b.n}» в магазине`, 'other'); }
    if (b.q > 60 && !b.used && Math.random() < .004) offer('beatbuy', { beat: b.id, who: pick([...D.NPC.UA, ...D.NPC.GL]), price: Math.round(exclPrice(b) * R(.9, 1.6) / 100) * 100 });
  });
  const st = twCalcStatus(); if (st > tw.status) { tw.status = st; news(`${S.p.alias} получает статус «${TW_ST[st]}»!`, 'good'); }
}

/* ---------- раздел ---------- */
VIEWS.twitch = () => {
  if (!UI.tw) UI.tw = { type: 'beat', hours: 4, title: '', song: '' };
  const o = UI.tw, tw = S.tw, T = TW_TYPES[o.type], avg = twAvg(), done = tw.last === S.day;
  const rs = released();
  const next = tw.status === 0 ? `<p class="small" style="margin-top:10px">До статуса компаньона (подписки, bits и реклама):</p>${hbar('Фолловеры', S.foll.tw / 50 * 100, `${fmt(S.foll.tw)}/50`, TW_COL)}${hbar('Зрители в среднем', avg / 3 * 100, `${avg.toFixed(1)}/3`, TW_COL)}`
    : tw.status === 1 ? `<p class="small" style="margin-top:10px">До партнёрки (70% с подписок, больше рекламы):</p>${hbar('Фолловеры', S.foll.tw / 1000 * 100, `${short(S.foll.tw)}/1 000`, TW_COL)}${hbar('Зрители в среднем', avg / 75 * 100, `${avg.toFixed(1)}/75`, TW_COL)}` : '<p class="small grn" style="margin-top:10px">Максимальный статус: Партнёр Twitch</p>';
  const hist = tw.streams.slice(0, 20).reverse().map(s => s.avg);
  return `<div class="sec-h"><div><h1>Twitch</h1><p>Веди стримы, делай демки битов прямо в эфире, продавай их и зарабатывай на донатах, подписках и рекламе. Внутриигровая имитация сервиса.</p></div></div>
  <div class="card glow" style="border-color:#9146ff77;background:linear-gradient(135deg,#9146ff33,#111119 60%)"><div class="row" style="gap:16px">${avatarSVG(S.p.av, 72)}<div style="flex:1"><h2>twitch.tv/${esc(S.p.alias.toLowerCase().replace(/[^a-z0-9а-яіїєё_]/gi, '_'))}</h2><div class="row" style="margin-top:6px"><span class="tag v">${TW_ST[tw.status]}</span>${done ? '<span class="tag">сегодня уже был стрим</span>' : '<span class="tag p">готов к эфиру</span>'}</div></div></div>
    <div class="grid k4" style="margin-top:14px">${kpi('Фолловеры', short(S.foll.tw))}${kpi('Платные подписки', fmt(tw.subs))}${kpi('Зрители в среднем', avg.toFixed(1), 'по последним 10 стримам')}${kpi('Заработано на Twitch', smoney(tw.earned), '', 'grn')}</div>${next}</div>
  <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,400px),1fr));margin-top:14px">
  <div class="card"><h3>Новый стрим</h3>
    <div class="chips">${Object.entries(TW_TYPES).map(([k, t]) => `<button class="chip ${o.type === k ? 'on' : ''}" data-a="twType" data-v="${k}">${t.n}</button>`).join('')}</div>
    <p class="small mut" style="margin:10px 0">${T.d}</p>
    <div class="f mut small" style="font-weight:700;margin-bottom:6px">Длительность</div><div class="chips">${TW_HOURS.map(h => `<button class="chip ${+o.hours === h ? 'on' : ''}" data-a="twHours" data-v="${h}">${h} ч · ${h * 5} энергии</button>`).join('')}</div>
    <div class="fgrid" style="margin-top:12px"><label class="f">Название стрима<input id="tw-title" data-f="tw.title" value="${esc(o.title)}" maxlength="60" placeholder="${esc(T.n)}" autocomplete="off"></label>
    ${o.type === 'live' ? `<label class="f">Трек для исполнения${sel('tw', 'song', [['', rs.length ? 'Выбери трек' : 'Нет выпущенных треков']].concat(rs.map(s => [s.id, s.title])), o.song)}</label>` : ''}</div>
    ${o.type === 'beat' ? `<p class="note" style="margin-top:8px">Навык битмейкинга: ${Math.round(S.skills.beat)}. Качество бита растёт с навыком, длительностью стрима и оборудованием (ноутбук с DAW, домашняя или своя студия).</p>` : ''}
    <div class="row" style="margin-top:14px"><button class="btn pri" style="background:linear-gradient(135deg,#9146ff,#ec4899)" data-a="twGo" ${done ? 'disabled' : ''}>${done ? 'Следующий стрим — завтра' : 'Начать стрим'}</button></div>
  </div>
  <div class="card"><h3>Последний эфир</h3>${tw.streams[0] ? twPlayer(tw.streams[0].title, tw.streams[0].peak, false) + `<p class="small mut" style="margin-top:8px">${dstr(tw.streams[0].day)} · ${fmt(tw.streams[0].avg)} зрителей в среднем · ${smoney(tw.streams[0].total)}</p>` : empty('Стримов ещё не было', 'Запусти первый эфир — даже 2 зрителя это начало')}
    <h3 style="margin-top:14px">Зрители по стримам</h3>${lineChart(hist, TW_COL, 100)}</div></div>
  <div class="card" style="margin-top:14px"><div class="row between"><h3>Библиотека битов</h3><span class="tag">продано лизингов и эксклюзивов: ${tw.sold}</span></div>
    <p class="note" style="margin-bottom:8px">Биты в магазине продаются в лизинг сами, пока ты занимаешься другим. Чем больше фолловеров на Twitch и YouTube и выше качество — тем чаще покупают. Покупатели — вымышленные артисты.</p>
    ${tw.beats.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Бит</th><th>Качество</th><th>Лизинг</th><th>Продажи</th><th>Доход</th><th></th></tr></thead><tbody>${(UI.twAll ? tw.beats : tw.beats.slice(0, 8)).map(b => `<tr><td><b>${esc(b.n)}</b><div class="note">${b.style} · ${b.bpm} BPM · ${dshort(b.day)}</div></td><td>${qTag(b.q)}</td><td>${money(leasePrice(b))}</td><td>${b.excl ? '<span class="tag y">эксклюзив продан</span>' : b.leases}</td><td class="grn">${smoney(b.earned)}</td><td>${b.excl ? '' : `<div class="row" style="gap:6px"><button class="btn sm ${b.listed ? '' : 'pri'}" data-a="beatList" data-id="${b.id}">${b.listed ? 'Снять с продажи' : 'В магазин'}</button><button class="btn sm" data-a="beatStudio" data-id="${b.id}">В свой трек</button><button class="btn sm" data-a="beatExcl" data-id="${b.id}" ${b.used ? 'disabled title="Бит уже использован в твоём треке"' : ''}>Эксклюзив ${smoney(exclPrice(b))}</button></div>`}</td></tr>`).join('')}</tbody></table></div>${tw.beats.length > 8 ? `<button class="btn sm" style="margin-top:10px" data-a="twAll">${UI.twAll ? 'Свернуть' : 'Показать все биты (' + tw.beats.length + ')'}</button>` : ''}` : empty('Битов нет', 'Проведи стрим «Делаю бит с нуля»')}</div>
  <div class="card" style="margin-top:14px"><h3>История стримов</h3>${tw.streams.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Дата</th><th>Стрим</th><th>Зрители</th><th>Фолловеры</th><th>Доход</th></tr></thead><tbody>${tw.streams.slice(0, 15).map(s => `<tr><td>${dshort(s.day)}</td><td>${esc(s.title)}<div class="note">${TW_TYPES[s.type].n} · ${s.h} ч${s.raid ? ' · рейд' : ''}</div></td><td>${fmt(s.avg)} (пик ${fmt(s.peak)})</td><td>+${fmt(s.newF)}</td><td class="grn">${smoney(s.total)}</td></tr>`).join('')}</tbody></table></div>` : empty('Пока пусто')}</div>`;
};
ACT2.twType = d => { UI.tw.type = d.v; render(); };
ACT2.twHours = d => { UI.tw.hours = +d.v; render(); };
ACT2.twGo = () => doStream();
ACT2.twAll = () => { UI.twAll = !UI.twAll; render(); };
ACT2.beatList = d => { const b = S.tw.beats.find(x => x.id === d.id); if (!b) return; b.listed = !b.listed; toast(b.listed ? `«${b.n}» выставлен в магазин битов` : 'Бит снят с продажи', 'g'); if (d.close) closeModal(); after(); };
ACT2.beatStudio = d => { if (!UI.st) UI.st = stDefaults(); UI.st.beat = 'own_' + d.id; closeModal(); go('studio'); };
ACT2.beatExcl = d => { const b = S.tw.beats.find(x => x.id === d.id); modal(`<h2>Продать эксклюзив?</h2><p>Бит «${esc(b.n)}» уйдёт покупателю навсегда за <b>${money(exclPrice(b))}</b>. Ты больше не сможешь использовать или сдавать его в лизинг.</p><div class="choices"><button class="btn pri" data-a="beatExclYes" data-id="${b.id}">Продать</button><button class="btn" data-a="mclose">Отмена</button></div>`); };
ACT2.beatExclYes = d => { const b = S.tw.beats.find(x => x.id === d.id); if (!b || b.excl) return; const p = exclPrice(b); b.excl = true; b.listed = false; b.earned += p; S.tw.sold++; earn(p, `Эксклюзив бита «${b.n}»`, 'other'); closeModal(); toast(`Эксклюзив продан: +${money(p)}`, 'g'); after(); };
