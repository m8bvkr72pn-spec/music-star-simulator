/* MUSIC STAR SIMULATOR — основной интерфейс: меню, создание артиста, разделы игры */
'use strict';

const UI = {tab: 'home', studioTab: 'new', relTab: 'new', conTab: 'new', lifeTab: 'home', finTab: 'overview', auto: null, busy: false};
const NAV = [
  ['home', 'Главная', IC.home], ['studio', 'Студия', IC.mic], ['releases', 'Релизы', IC.disc], ['concerts', 'Концерты', IC.ticket],
  ['life', 'Жизнь', IC.life], ['finance', 'Финансы', IC.wallet], ['career', 'Карьера', IC.trophy]
];

/* ---------- общие элементы ---------- */
function toast(text, kind = '') {
  const el = document.createElement('div'); el.className = 'toast ' + kind; el.textContent = text;
  $('#toasts').appendChild(el); setTimeout(() => el.remove(), 3200);
}
function modal(html, opts = {}) {
  const m = $('#modal'); m.classList.remove('hidden');
  m.innerHTML = `<div class="mbox ${opts.big ? 'big' : ''}" role="dialog" aria-modal="true">${html}</div>`;
  m.onclick = e => { if (e.target === m && !opts.lock) closeModal(); };
}
function closeModal() { $('#modal').classList.add('hidden'); $('#modal').innerHTML = ''; }
ACT.closeModal = () => closeModal();
function seg(name, opts, cur, act = 'set') { return `<div class="seg">${opts.map(([v, n]) => `<button type="button" class="${String(cur) === String(v) ? 'on' : ''}" data-act="${act}" data-k="${name}" data-v="${esc(v)}">${n}</button>`).join('')}</div>`; }
function tabsBar(list, cur, act) { return `<div class="tabs">${list.map(([k, n]) => `<button class="${cur === k ? 'on' : ''}" data-act="${act}" data-v="${k}">${n}</button>`).join('')}</div>`; }
function tile(k, v, d, cls = '') { return `<div class="tile ${cls}"><div class="k">${k}</div><div class="v">${v}</div>${d ? `<div class="d">${d}</div>` : ''}</div>`; }
function delta(a, b) { const x = a - b; if (!b && !x) return '<span class="dim">—</span>'; return `<span class="${x >= 0 ? 'good' : 'bad'}">${x >= 0 ? '▲' : '▼'} ${fmtN(Math.abs(x))}</span>`; }
function deltaM(a, b) { const x = a - b; if (!x) return '<span class="dim">—</span>'; return `<span class="${x >= 0 ? 'good' : 'bad'}">${x >= 0 ? '▲' : '▼'} ${money(Math.abs(x))}</span>`; }
function bar(p, cls = '') { return `<div class="bar ${cls}"><i style="width:${clamp(p, 0, 100)}%"></i></div>`; }

/* графики: рисуются по ширине контейнера */
const CHARTS = {};
function chartBox(id, series, opts = {}) { CHARTS[id] = {series, opts}; return `<svg class="chart" id="${id}" role="img" aria-label="${esc(opts.label || 'График')}"></svg>`; }
function drawCharts() {
  Object.entries(CHARTS).forEach(([id, c]) => {
    const svg = document.getElementById(id); if (!svg) { delete CHARTS[id]; return; }
    const W = svg.clientWidth || 600, H = svg.clientHeight || 170, pad = {l: 8, r: 8, t: 12, b: 22};
    const all = c.series.flatMap(s => s.v); if (!all.length) { svg.innerHTML = `<text x="${W / 2}" y="${H / 2}" text-anchor="middle">Пока нет данных</text>`; return; }
    const max = Math.max(1, ...all), min = Math.min(0, ...all);
    const n = Math.max(...c.series.map(s => s.v.length));
    const X = i => pad.l + (W - pad.l - pad.r) * (n <= 1 ? 0.5 : i / (n - 1));
    const Y = v => pad.t + (H - pad.t - pad.b) * (1 - (v - min) / (max - min || 1));
    let out = `<line x1="${pad.l}" x2="${W - pad.r}" y1="${Y(0)}" y2="${Y(0)}" stroke="#262636"/>`;
    c.series.forEach((s, k) => {
      const pts = s.v.map((v, i) => [X(i), Y(v)]);
      const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
      const gid = id + 'g' + k;
      out += `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s.c}" stop-opacity=".35"/><stop offset="1" stop-color="${s.c}" stop-opacity="0"/></linearGradient></defs>`;
      if (pts.length > 1) out += `<path d="${d} L${pts[pts.length - 1][0]} ${Y(min)} L${pts[0][0]} ${Y(min)}Z" fill="url(#${gid})"/><path d="${d}" fill="none" stroke="${s.c}" stroke-width="2.5" stroke-linejoin="round"/>`;
      const lp = pts[pts.length - 1]; if (lp) out += `<circle cx="${lp[0]}" cy="${lp[1]}" r="4" fill="${s.c}"/>`;
    });
    if (c.opts.labels && c.opts.labels.length > 2) { const L = c.opts.labels; [0, Math.floor(L.length / 2), L.length - 1].forEach((i, j) => { if (L[i] != null) out += `<text x="${X(i)}" y="${H - 5}" text-anchor="${j === 0 ? 'start' : j === 2 ? 'end' : 'middle'}">${esc(L[i])}</text>`; }); }
    out += `<text x="${W - pad.r}" y="${pad.t + 2}" text-anchor="end">${esc(c.opts.fmt ? c.opts.fmt(max) : fmtN(max))}</text>`;
    svg.innerHTML = out;
  });
}
const chartRO = new ResizeObserver(() => drawCharts());

/* ---------- делегирование событий ---------- */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  if (el.closest('[data-stop]') && el.dataset.act === 'sheetBg') return;
  const fn = ACT[el.dataset.act]; if (!fn) return;
  if (el.tagName === 'A') e.preventDefault();
  fn(el.dataset, el, e);
});
document.addEventListener('input', e => {
  const el = e.target;
  if (el.dataset.bind) { const [o, k] = el.dataset.bind.split('.'); const obj = FORMS[o](); obj[k] = el.type === 'checkbox' ? el.checked : el.value; if (el.dataset.live && LIVE[el.dataset.live]) LIVE[el.dataset.live](); }
  else if (el.dataset.live && LIVE[el.dataset.live]) LIVE[el.dataset.live](el);
});
document.addEventListener('change', e => { const el = e.target; if (el.dataset.rr) { if (el.dataset.bind) { const [o, k] = el.dataset.bind.split('.'); FORMS[o]()[k] = el.value; } RR[el.dataset.rr](); } });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (!$('#modal').classList.contains('hidden')) closeModal(); else if (P.open) { if (P.app) back(); else closePhone(); } }
  if (e.key === 'Enter' && e.target.name === 'dm') { e.preventDefault(); const b = e.target.parentElement.querySelector('[data-act="dmSend"]'); if (b) b.click(); }
});
const FORMS = {C: () => C, ST: () => ST, RL: () => RL, CO: () => CO, TR: () => TR};
const LIVE = {}; const RR = {};
ACT.set = d => { const [o, k] = d.k.split('.'); FORMS[o]()[k] = d.v; RR[o] ? RR[o]() : renderView(); };

/* ================= МЕНЮ ================= */
function showScreen(id) { ['menu', 'create', 'game'].forEach(x => $('#' + x).classList.toggle('hidden', x !== id)); ['daybar', 'phoneBtn'].forEach(x => $('#' + x).classList.toggle('hidden', id !== 'game')); }
function showMenu() {
  stopAuto(); Player.stop(true);
  showScreen('menu');
  const slots = Array.from({length: SLOTS}, (_, i) => ({i, d: slotInfo(i)}));
  const last = storage() ? +(storage().getItem('mss_last') || 0) : 0;
  const cont = slots.find(s => s.i === last && s.d) || slots.find(s => s.d);
  const icons = ['ig', 'tt', 'spotify', 'yt', 'tg', 'apple', 'sc', 'shazam', 'x'];
  $('#menu').innerHTML = `<div class="menu-box"><div class="col" style="gap:16px"><div class="logo">MUSIC <span>STAR</span><br>SIMULATOR</div><p class="mute" style="font-size:17px;max-width:46ch;margin:0">Начни с нуля: без денег и фанатов. Записывай треки, веди соцсети со своего телефона, давай концерты и стань легендой музыки.</p>
  <div class="row">${cont ? `<button class="btn pri" data-act="loadSlot" data-i="${cont.i}">Продолжить: ${esc(cont.d.player.alias)}</button>` : ''}<button class="btn ${cont ? '' : 'pri'}" data-act="newGame">Новая карьера</button></div>
  <div class="col" style="gap:8px;margin-top:6px"><div class="small mute b">Слоты сохранения</div>${slots.map(s => s.d ? `<div class="slot"><span class="av">${avatarSvg(s.d.player.av)}</span><div class="sp"><b>${esc(s.d.player.alias)}</b><div class="tiny mute">Слот ${s.i + 1} · ${esc(s.d.player.genre)} · ${fmtDateStatic(s.d.day)} · ${money(s.d.money, s.d.currency)}</div></div><button class="btn sm" data-act="loadSlot" data-i="${s.i}">Играть</button><button class="btn sm danger" data-act="delSlot" data-i="${s.i}" aria-label="Удалить">${IC.close}</button></div>` : `<div class="slot" style="opacity:.6"><span class="av" style="display:grid;place-items:center">${IC.plus}</span><div class="sp"><b>Пустой слот ${s.i + 1}</b></div><button class="btn sm" data-act="newGame" data-i="${s.i}">Создать</button></div>`).join('')}</div>
  ${storage() ? '' : '<div class="small warn">Хранилище браузера недоступно — прогресс не сохранится после закрытия вкладки.</div>'}</div>
  <div class="hero-art" aria-hidden="true"><div class="disc"></div><div class="ph">${icons.map(i => `<i>${appIcon(i)}</i>`).join('')}</div></div></div>`;
}
function fmtDateStatic(d) { const t = new Date(d * 864e5); return t.getUTCDate() + ' ' + MONTHS_GEN[t.getUTCMonth()] + ' ' + t.getUTCFullYear(); }
ACT.loadSlot = d => { const st = slotInfo(+d.i); if (!st) return; S = migrate(st); enterGame(); };
ACT.delSlot = d => modal(`<h2>Удалить сохранение?</h2><p class="mute">Карьера в слоте ${+d.i + 1} будет удалена без возможности восстановления.</p><div class="row"><button class="btn danger" data-act="delSlotYes" data-i="${d.i}">Удалить</button><button class="btn" data-act="closeModal">Отмена</button></div>`);
ACT.delSlotYes = d => { deleteSlot(+d.i); closeModal(); showMenu(); };
ACT.toMenu = () => { if (S) saveGame(); if (P.open) closePhone(); showMenu(); };
ACT.newGame = d => { if (P.open) closePhone(); closeModal(); startCreate(d && d.i != null ? +d.i : null); };

/* ================= СОЗДАНИЕ ПЕРСОНАЖА ================= */
let C = null;
function startCreate(slot) {
  stopAuto();
  if (slot == null) { slot = 0; for (let i = 0; i < SLOTS; i++) if (!slotInfo(i)) { slot = i; break; } }
  C = {step: 0, slot, first: '', last: '', alias: '', age: 19, gender: 'Мужской', country: 'UA', city: 'Киев', year: 2020, genre: 'Rap', capital: 20000, currency: 'UAH', av: {skin: 1, hair: 0, hc: 0, acc: 0, out: 0, bg: 0}};
  showScreen('create'); renderCreate();
}
const CAPITALS = [[5000, 'Почти ничего', 'Хардкор: только телефон и мечта'], [20000, 'Сбережения', 'Хватит на пару битов и сведение'], [100000, 'Помощь семьи', 'Комфортный старт'], [500000, 'Инвестор', 'Можно сразу вкладываться в промо']];
function renderCreate() {
  const steps = ['Личность', 'Происхождение', 'Музыка', 'Внешность', 'Старт'];
  const co = country(C.country);
  let body = '';
  if (C.step === 0) body = `<div class="grid g2"><label class="f">Имя<input data-bind="C.first" value="${esc(C.first)}" placeholder="Например, Максим" maxlength="20" id="c_first"></label><label class="f">Фамилия<input data-bind="C.last" value="${esc(C.last)}" placeholder="Например, Коваленко" maxlength="24" id="c_last"></label>
    <label class="f">Музыкальный псевдоним<input data-bind="C.alias" value="${esc(C.alias)}" placeholder="Сценическое имя" maxlength="20" id="c_alias"></label><label class="f">Возраст<input type="number" min="14" max="60" data-bind="C.age" value="${C.age}" id="c_age"></label></div>
    <div style="margin-top:14px"><div class="small mute b" style="margin-bottom:8px">Пол</div>${seg('C.gender', [['Мужской', 'Мужской'], ['Женский', 'Женский'], ['Другой', 'Другой']], C.gender)}</div>
    <div class="row" style="margin-top:12px"><button class="btn sm" data-act="cRandom">Случайный псевдоним</button></div>`;
  if (C.step === 1) body = `<div class="grid g2"><label class="f">Страна<select data-bind="C.country" data-rr="C" id="c_country">${COUNTRIES.map(c => `<option value="${c.c}" ${c.c === C.country ? 'selected' : ''}>${c.n}</option>`).join('')}</select></label><label class="f">Город<select data-bind="C.city" id="c_city">${co.cities.map(c => `<option ${c === C.city ? 'selected' : ''}>${c}</option>`).join('')}</select></label></div>
    <div style="margin-top:16px"><div class="small mute b" style="margin-bottom:8px">Год начала карьеры</div>${seg('C.year', Array.from({length: 12}, (_, i) => [2015 + i, 2015 + i]), C.year)}<p class="small mute">От года зависят тренды жанров (например, фонк на пике в 2021–2023) и курс валют.</p></div>`;
  if (C.step === 2) body = `<div class="genre-grid">${GENRES.map(g => `<button class="${C.genre === g ? 'on' : ''}" style="--gc:${GENRE_INFO[g].color}" data-act="set" data-k="C.genre" data-v="${g}"><b>${g}</b><span class="tiny mute">${GENRE_INFO[g].bpm} BPM · тренд ${C.year}: ${GENRE_TRENDS[g][C.year - 2015] >= 1.15 ? '<span class="good">высокий</span>' : GENRE_TRENDS[g][C.year - 2015] >= .95 ? 'средний' : '<span class="warn">низкий</span>'}</span></button>`).join('')}</div>`;
  if (C.step === 3) {
    const row = (k, n, list, labels) => `<div><div class="small mute b" style="margin-bottom:6px">${n}</div><div class="seg">${list.map((x, i) => `<button class="${C.av[k] === i ? 'on' : ''}" data-act="cAv" data-k="${k}" data-v="${i}" ${labels ? '' : `style="width:38px;padding:0;background:${Array.isArray(x) ? 'linear-gradient(135deg,' + x[0] + ',' + x[1] + ')' : x}" aria-label="${n} ${i + 1}"`}>${labels ? x : ''}</button>`).join('')}</div></div>`;
    body = `<div class="grid g2" style="align-items:start"><div><div class="av-big">${avatarSvg(C.av)}</div><div class="row" style="justify-content:center;margin-top:12px"><button class="btn sm" data-act="cAvRand">Случайно</button></div></div><div class="col" style="gap:14px">${row('skin', 'Тон кожи', SKIN)}${row('hair', 'Причёска', HAIR_STYLES, true)}${row('hc', 'Цвет волос', HAIR_COLORS)}${row('acc', 'Аксессуар', ACCS, true)}${row('out', 'Одежда', OUTFITS)}${row('bg', 'Фон', AV_BG)}</div></div>`;
  }
  if (C.step === 4) body = `<div class="small mute b" style="margin-bottom:8px">Начальный капитал</div><div class="grid g2">${CAPITALS.map(([v, n, d]) => `<button class="optc ${+C.capital === v ? 'on' : ''}" data-act="set" data-k="C.capital" data-v="${v}"><span><span class="n">${n}</span><div class="s">${d}</div></span><span class="p">${v.toLocaleString('ru-RU')} ₴</span></button>`).join('')}</div>
    <div style="margin-top:16px"><div class="small mute b" style="margin-bottom:8px">Валюта отображения</div>${seg('C.currency', [['UAH', 'Гривна ₴'], ['USD', 'Доллар $'], ['EUR', 'Евро €']], C.currency)}</div>
    <div style="margin-top:16px"><div class="small mute b" style="margin-bottom:8px">Слот сохранения</div>${seg('C.slot', Array.from({length: SLOTS}, (_, i) => [i, 'Слот ' + (i + 1) + (slotInfo(i) ? ' (перезаписать)' : '')]), C.slot)}</div>
    <div class="card glow row" style="margin-top:18px"><span class="av" style="width:64px;height:64px">${avatarSvg(C.av)}</span><div class="sp"><b style="font-family:var(--disp);font-size:20px">${esc(C.alias || 'Без псевдонима')}</b><div class="small mute">${esc(C.first)} ${esc(C.last)}, ${C.age} · ${esc(C.city)}, ${co.n} · ${C.genre} · старт ${C.year}</div></div></div>`;
  $('#create').innerHTML = `<div class="wiz"><div class="row"><button class="btn sm ghost" data-act="toMenu">${IC.back} Меню</button></div><h1 style="font-size:clamp(28px,4vw,40px);margin-top:14px">Создание артиста</h1><div class="steps">${steps.map((s, i) => `<i class="${i <= C.step ? 'on' : ''}"></i>`).join('')}</div><h2 style="margin-bottom:16px">${C.step + 1}. ${steps[C.step]}</h2><div class="card">${body}</div>
  <div class="row" style="margin-top:18px">${C.step ? '<button class="btn" data-act="cPrev">Назад</button>' : ''}<span class="sp"></span>${C.step < 4 ? '<button class="btn pri" data-act="cNext">Далее</button>' : '<button class="btn pri" data-act="cStart">Начать карьеру</button>'}</div></div>`;
}
RR.C = () => { if (C.step === 1) { const co = country(C.country); if (!co.cities.includes(C.city)) C.city = co.cities[0]; } renderCreate(); };
ACT.cAv = d => { C.av[d.k] = +d.v; renderCreate(); };
ACT.cAvRand = () => { C.av = {skin: ri(0, 5), hair: ri(0, 8), hc: ri(0, 8), acc: ri(0, 7), out: ri(0, 7), bg: ri(0, 5)}; renderCreate(); };
ACT.cRandom = () => { C.alias = pick(['Lil ', 'Young ', 'MC ', '', '', 'Big ', 'Kid ']) + pick(['Nova', 'Vortex', 'Neon', 'Ghost', 'Kairo', 'Sava', 'Mirage', 'Orbit', 'Lumo', 'Riven', 'Static', 'Zefir', 'Echo']); renderCreate(); };
ACT.cPrev = () => { C.step--; renderCreate(); };
ACT.cNext = () => {
  if (C.step === 0) {
    if (!C.first.trim() || !C.last.trim() || !C.alias.trim()) { toast('Заполни имя, фамилию и псевдоним', 'bad'); return; }
    if (+C.age < 14 || +C.age > 60) { toast('Возраст от 14 до 60', 'bad'); return; }
  }
  C.step++; renderCreate(); window.scrollTo(0, 0);
};
ACT.cStart = () => {
  S = newState(C); initWorld(); saveGame();
  UI.tab = 'home'; enterGame();
  modal(`<h2>Добро пожаловать, ${esc(S.player.alias)}!</h2><p class="mute">Сейчас ${fmtDate(S.day)}. У тебя ${money(S.money)}, немного друзей в соцсетях и огромная мечта.</p><div class="col small" style="gap:8px"><div><b>1.</b> Запиши первый трек в разделе <b>Студия</b>.</div><div><b>2.</b> Выпусти его в разделе <b>Релизы</b> — с промо или без.</div><div><b>3.</b> Открой <b>Телефон</b>: публикуй в Instagram, TikTok, Telegram, следи за Spotify.</div><div><b>4.</b> Нажимай <b>«Следующий день»</b> — растут прослушивания, приходят предложения и события.</div></div><div class="row" style="margin-top:16px"><button class="btn pri" data-act="closeModal">Поехали</button></div>`, {big: true});
};

/* ================= ИГРОВОЙ ЭКРАН ================= */
function enterGame() { showScreen('game'); closeModal(); renderAll(); }
function renderAll() { refreshTop(); renderSide(); renderDaybar(); renderView(); }
function refreshTop() {
  if (!S) return;
  const lvl = levelIdx();
  $('#top').innerHTML = `<button class="who" data-act="tab" data-v="career" style="text-align:left"><span class="av">${avatarSvg(S.player.av)}</span><span style="min-width:0"><div class="nm">${esc(S.player.alias)}</div><div class="tiny mute">${LEVELS[lvl].name}</div></span></button><span class="sp"></span>
  <div class="stat hide-m"><b>${fmtN(monthlyListeners())}</b><span>слушателей/мес</span></div>
  <div class="stat hide-m"><b>${fmtN(S.st.fans)}</b><span>фанатов</span></div>
  <div class="stat"><b class="${S.money < 0 ? 'bad' : ''}">${money(S.money)}</b><span>баланс</span></div>
  <div class="stat en"><b style="font-size:13px">${Math.round(S.st.energy)}%</b>${bar(S.st.energy, 'blue')}<span>энергия</span></div>
  <button class="btn sm ghost hide-m" data-act="toMenu" aria-label="Меню">${IC.gear}</button>`;
  const unread = sum(S.msgs.map(m => m.unread)) + S.notifs.filter(n => !n.read && n.app !== 'msgs').length;
  $('#phoneBtn').innerHTML = `${IC.phone}${unread ? `<span class="badge">${unread > 99 ? '99+' : unread}</span>` : ''}<small>Телефон</small>`;
}
function renderSide() {
  $('#side').innerHTML = NAV.map(([k, n, ic]) => `<button class="${UI.tab === k ? 'on' : ''}" data-act="tab" data-v="${k}">${ic}<span>${n}</span></button>`).join('') + `<div class="grow"></div><button class="extra" data-act="openPhone">${IC.phone}<span>Телефон</span></button><button class="extra" data-act="toMenu">${IC.gear}<span>Меню и сохранения</span></button>`;
}
function renderDaybar() {
  const dt = dateOf(S.day);
  $('#daybar').innerHTML = `<div class="date"><b>${fmtDate(S.day)}</b><span>${['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'][dt.getUTCDay()]} · ${clockStr()}</span></div><button class="btn pri" data-act="day" data-n="1" ${UI.busy ? 'disabled' : ''}>Следующий день</button><button class="btn sm" data-act="day" data-n="7" ${UI.busy ? 'disabled' : ''} title="Промотать неделю">+7</button><button class="btn sm" data-act="day" data-n="30" ${UI.busy ? 'disabled' : ''} title="Промотать месяц">+30</button><button class="btn sm ${UI.auto ? 'pri' : ''}" data-act="auto" title="Автоматическое течение времени">${UI.auto ? IC.pause : IC.ff}</button>`;
}
function setTab(t) { UI.tab = t; renderSide(); renderView(); window.scrollTo(0, 0); }
ACT.tab = d => setTab(d.v);
function renderView() {
  if (!S) return;
  const v = {home: viewHome, studio: viewStudio, releases: viewReleases, concerts: viewConcerts, life: viewLife, finance: viewFinance, career: viewCareer}[UI.tab] || viewHome;
  $('#view').innerHTML = v();
  requestAnimationFrame(() => { drawCharts(); $$('.chart').forEach(c => chartRO.observe(c)); });
}

/* ---------- смена дней ---------- */
ACT.day = d => advance(+d.n);
function advance(n) {
  if (UI.busy) return; UI.busy = true;
  const before = {fans: S.st.fans, money: S.money, ml: monthlyListeners(), streams: S.totals.streams, f: totalFollowers()};
  const events = [];
  for (let i = 0; i < n; i++) { const ev = nextDay(); ev.forEach(e => events.push(Object.assign({d: S.day}, e))); if (n > 1 && ev.some(e => e.big)) break; }
  saveGame(); UI.busy = false;
  renderAll(); if (P.open) renderPhone();
  const days = S.day - (S.hist[S.hist.length - 1 - (n - 1)] || {d: S.day}).d;
  const summary = `<div class="grid g2" style="gap:8px;margin:12px 0">${tile('Прослушивания', '+' + fmtN(S.totals.streams - before.streams))}${tile('Фанаты', (S.st.fans - before.fans >= 0 ? '+' : '') + fmtN(S.st.fans - before.fans))}${tile('Деньги', (S.money - before.money >= 0 ? '+' : '') + money(S.money - before.money))}${tile('Подписчики', (totalFollowers() - before.f >= 0 ? '+' : '') + fmtN(totalFollowers() - before.f))}</div>`;
  if (UI.auto) { if (events.some(e => e.big)) { stopAuto(); showEvents(events, summary); } else events.forEach(e => toast(e.title)); return; }
  if (events.length || n > 1) showEvents(events, summary, n);
  else toast(fmtDate(S.day) + ': +' + fmtN(S.totals.streams - before.streams) + ' прослушиваний', '');
}
function showEvents(events, summary, n) {
  const big = events.some(e => e.big);
  modal(`<h2>${n > 1 ? 'Итоги ' + n + ' дн.' : fmtDate(S.day)}</h2><div class="small mute">Сейчас ${fmtDate(S.day)}</div>${summary}${events.length ? `<div class="col" style="gap:10px">${events.slice(0, 8).map(e => `<div class="tile" style="${e.big ? 'border-color:rgba(236,72,153,.5)' : ''}"><b>${esc(e.title)}</b><div class="small mute">${esc(e.text)}</div></div>`).join('')}</div>` : '<div class="small mute">Спокойные дни. Самое время записать трек или выпустить контент.</div>'}<div class="row" style="margin-top:16px"><button class="btn pri" data-act="closeModal">Продолжить</button><button class="btn" data-act="openPhoneFrom" data-id="news">Новости</button><button class="btn" data-act="openPhoneFrom" data-id="msgs">Сообщения</button></div>`, {big});
}
ACT.openPhoneFrom = d => { closeModal(); openPhone(d.id); };
ACT.auto = () => { if (UI.auto) stopAuto(); else { UI.auto = setInterval(() => { if ($('#modal').classList.contains('hidden') || !UI.auto) advance(1); }, 1500); renderDaybar(); toast('Автоматическое время включено'); } };
function stopAuto() { if (UI.auto) { clearInterval(UI.auto); UI.auto = null; if (S && $('#daybar')) renderDaybar(); } }

/* ================= ГЛАВНАЯ ================= */
function viewHome() {
  const lvl = levelIdx(); const next = LEVELS[lvl + 1]; const ml = monthlyListeners();
  const prog = next ? clamp((Math.log10(ml + 1) - Math.log10(LEVELS[lvl].ml + 1)) / (Math.log10(next.ml + 1) - Math.log10(LEVELS[lvl].ml + 1)) * 100, 0, 100) : 100;
  const h = S.hist; const h7 = h[Math.max(0, h.length - 8)] || h[0];
  const top = released().slice().sort((a, b) => b.today - a.today).slice(0, 5);
  const up = [...S.concerts.filter(c => (c.status === 'planned' || c.status === 'fest') && c.day >= S.day).map(c => ({d: c.day, t: (c.fest ? c.fest + ', ' : 'Концерт: ') + c.city, s: c.fest ? 'фестиваль' : 'продано ' + fmtN(c.sold) + ' из ' + fmtN(c.cap)})), ...S.releases.filter(r => r.status === 'scheduled').map(r => ({d: r.day, t: r.type + ' «' + r.title + '»', s: 'релиз'}))].sort((a, b) => a.d - b.d).slice(0, 4);
  const hh = h.slice(-60);
  const openOffers = S.msgs.filter(m => m.list.some(x => x.offer && x.offer.status === 'open')).length;
  return `<div class="hero"><span class="av">${avatarSvg(S.player.av)}</span><div><div class="row"><span class="chip">${LEVELS[lvl].name}</span><span class="chip blue">${esc(S.player.genre)}</span>${S.label ? `<span class="chip pink">${esc(S.label.name)}</span>` : '<span class="chip gray">Независимый артист</span>'}</div><h1 style="margin:8px 0 2px">${esc(S.player.alias)}</h1><div class="mute small">${esc(S.player.first)} ${esc(S.player.last)}, ${S.player.age} · ${esc(S.player.city)}, ${country(S.player.country).n} · день карьеры ${S.day - S.startDay + 1}</div>
  <div class="lvl-steps">${LEVELS.map((l, i) => `<i class="${i <= lvl ? 'on' : ''}" title="${l.name}"></i>`).join('')}</div><div class="tiny mute" style="margin-top:6px">${next ? `До статуса «${next.name}»: ${fmtN(next.ml)} слушателей в месяц${next.awards ? ' и ' + next.awards + ' награды' : ''} · ${Math.round(prog)}%` : 'Максимальный статус'}</div></div></div>
  <div class="grid g4" style="margin-top:14px">${tile('Популярность', S.st.pop.toFixed(1) + '/100', bar(S.st.pop))}${tile('Фанаты', fmtN(S.st.fans), delta(S.st.fans, h7.fans) + ' <span class="dim">за неделю</span>')}${tile('Слушатели в месяц', fmtN(ml), delta(ml, h7.ml) + ' <span class="dim">за неделю</span>')}${tile('Деньги', money(S.money), deltaM(S.money, h7.m) + ' <span class="dim">за неделю</span>')}
  ${tile('Репутация', Math.round(S.st.rep) + '/100', bar(S.st.rep, 'green'))}${tile('Медийность', Math.round(S.st.media) + '/100', bar(S.st.media, 'blue'))}${tile('Всего прослушиваний', fmtN(S.totals.streams), '+' + fmtN(S.daily[S.daily.length - 1] || 0) + ' вчера')}${tile('Подписчики в соцсетях', fmtN(totalFollowers()), delta(totalFollowers(), h7.f) + ' <span class="dim">за неделю</span>')}</div>
  <div class="grid g2" style="margin-top:14px"><div class="card"><div class="row"><h3 class="sp" style="margin:0">Ежемесячные слушатели</h3><span class="chip gray">60 дней</span></div>${chartBox('chML', [{v: hh.map(x => x.ml), c: '#a855f7'}], {labels: hh.map(x => fmtShort(x.d)), label: 'Слушатели в месяц'})}</div>
  <div class="card"><div class="row"><h3 class="sp" style="margin:0">Прослушивания в день</h3><span class="chip gray">60 дней</span></div>${chartBox('chS', [{v: hh.map(x => x.s), c: '#22d3ee'}], {labels: hh.map(x => fmtShort(x.d)), label: 'Прослушивания'})}</div></div>
  <div class="grid g3" style="margin-top:14px"><div class="card"><h3>Быстрые действия</h3><div class="col"><button class="btn pri" data-act="tab" data-v="studio">${IC.mic} Записать трек</button><button class="btn" data-act="openPhoneFrom" data-id="ig">Пост в Instagram</button><button class="btn" data-act="openPhoneFrom" data-id="tt">Видео в TikTok</button><button class="btn" data-act="tab" data-v="concerts">${IC.ticket} Концерт</button>${openOffers ? `<button class="btn blue" data-act="openPhoneFrom" data-id="msgs">Предложения: ${openOffers}</button>` : ''}</div><div class="small mute" style="margin-top:12px">Энергия ${Math.round(S.st.energy)}% · Настроение ${Math.round(S.st.happy)}% · Вокал ${Math.round(S.st.skill)}</div><div style="margin-top:6px">${bar(S.st.happy, 'green')}</div></div>
  <div class="card"><h3>Топ треков сегодня</h3>${top.length ? `<div class="list">${top.map(t => `<div class="li"><span class="cov">${coverSvg(trackCover(t), '')}</span><div class="tx"><div class="t1">${esc(t.title)}</div><div class="t2">+${fmtN(t.today)} вчера · ${fmtN(t.streams)} всего${t.pl ? ' · ' + esc(t.pl.n) : ''}</div></div><button class="btn sm" data-act="playMain" data-id="${t.id}" aria-label="Слушать">${Player.playing && Player.track && Player.track.id === t.id ? IC.pause : IC.play}</button></div>`).join('')}</div>` : '<div class="empty">Нет релизов. Запиши и выпусти первый трек.</div>'}</div>
  <div class="card"><h3>Скоро</h3>${up.length ? `<div class="list">${up.map(u => `<div class="li"><div class="tx"><div class="t1">${esc(u.t)}</div><div class="t2">${fmtDate(u.d)} · ${esc(u.s)}</div></div><span class="chip">${u.d - S.day} дн.</span></div>`).join('')}</div>` : '<div class="empty">Ничего не запланировано</div>'}
  <h3 style="margin-top:16px">Последние новости</h3><div class="list">${S.news.slice(0, 4).map(n => `<button class="li" style="text-align:left;width:100%" data-act="openNews" data-id="${n.id}"><div class="tx"><div class="t1" style="white-space:normal">${esc(n.title)}</div><div class="t2">${ago(n.d)}${n.me ? ' · о тебе' : ''}</div></div></button>`).join('')}</div></div></div>`;
}
ACT.openNews = d => { openPhone('news'); go('art', d.id); };
ACT.playMain = d => { const t = trackById(d.id); if (Player.track && Player.track.id === t.id && Player.playing) Player.stop(); else Player.play(t); renderView(); };
function renderNowPlaying() { if (UI.tab === 'home' && !P.open && $('#view')) renderView(); }

/* ================= СТУДИЯ ================= */
let ST = null;
function resetST() {
  ST = {title: '', genre: S.player.genre, mood: MOODS[0], beatStyle: BEAT_STYLES[S.player.genre][0], beat: teamItem('producer') ? 'team' : 'mp3', producer: teamItem('producer') ? 'team' : 'self', rec: S.assets.studio ? 'own' : 'home', mix: 'fr', takes: 4, feat: '', dur: 165, fromSnips: [], cover: {style: 'gradient', c: 0, seed: uid()}, lyric: ''};
}
function viewStudio() {
  if (!ST) resetST();
  const t = UI.studioTab;
  const head = `<div class="vh"><h1 class="sp">Студия звукозаписи</h1><span class="chip gray">Энергия ${Math.round(S.st.energy)}%</span><span class="chip">Вокал ${Math.round(S.st.skill)}</span></div>${tabsBar([['new', 'Новый трек'], ['drafts', 'Черновики (' + S.tracks.filter(x => x.status === 'draft').length + ')'], ['snips', 'Сниппеты (' + S.snips.filter(x => x.status === 'snip').length + ')'], ['feats', 'Фиты'], ['lessons', 'Развитие']], t, 'stTab')}`;
  if (t === 'drafts') return head + studioDrafts();
  if (t === 'feats') return head + studioFeats();
  if (t === 'snips') return head + studioSnips();
  if (t === 'lessons') return head + studioLessons();
  const c = studioCost(ST); const q = studioQuality(ST);
  const tp = teamItem('producer');
  const optList = (key, list, priceKey, qKey = 'q', extra = []) => `<div class="opt">${extra.concat(list).map(o => { const locked = o.minPop && S.st.pop < o.minPop; const price = o[priceKey]; return `<button type="button" class="optc ${ST[key] === o.id ? 'on' : ''}" data-act="set" data-k="ST.${key}" data-v="${o.id}" ${locked ? 'disabled' : ''}><span><span class="n">${esc(o.name)}</span><div class="s">Качество ${o[qKey]}${o.note ? ' · ' + o.note : ''}${locked ? ' · нужна популярность ' + o.minPop : ''}</div></span><span class="p">${price ? money(price) + (key === 'rec' ? '/смена' : '') : 'бесплатно'}</span></button>`; }).join('')}</div>`;
  const feats = Object.entries(S.feats).filter(([, f]) => f.status === 'accepted');
  return head + `${snipBanner()}<div class="studio-grid"><div class="col" style="gap:14px">
  <div class="card"><h3>1. Идея</h3><div class="grid g2"><label class="f">Название трека<input id="st_title" data-bind="ST.title" value="${esc(ST.title)}" maxlength="40" placeholder="Например: ${esc(pick(TITLE_IDEAS))}"></label><label class="f">Жанр<select data-bind="ST.genre" data-rr="ST" id="st_genre">${GENRES.map(g => `<option ${g === ST.genre ? 'selected' : ''}>${g}</option>`).join('')}</select></label></div>
  <div class="row" style="margin-top:8px"><button class="btn sm" data-act="stIdea">Придумать название</button><span class="small mute">Тренд жанра в ${year()}: ×${trend(ST.genre).toFixed(2)}${ST.genre === S.player.genre ? ' · твой основной жанр (+2 к качеству)' : ''}</span></div>
  <div class="small mute b" style="margin:14px 0 8px">Настроение</div>${seg('ST.mood', MOODS.map(m => [m, m]), ST.mood)}
  <label class="f" style="margin-top:14px">Длительность трека: <b id="durV" style="color:#fff">${fmtDur(ST.dur)}</b><input type="range" min="60" max="420" step="5" value="${ST.dur}" data-bind="ST.dur" data-live="studio" id="st_dur"></label><div class="tiny mute" id="durHint">${durHint(ST)}</div>
  <label class="f" style="margin-top:14px">Текст / тема (по желанию)<textarea id="st_lyric" data-bind="ST.lyric" maxlength="400" placeholder="О чём этот трек?">${esc(ST.lyric)}</textarea></label></div>
  <div class="card"><h3>2. Бит</h3><div class="small mute b" style="margin-bottom:8px">Стиль</div>${seg('ST.beatStyle', BEAT_STYLES[ST.genre].map(b => [b, b + ' · ' + (GENRE_INFO[ST.genre].bpm + (hash(b) % 9) - 4) + ' BPM']), ST.beatStyle)}<div class="small mute b" style="margin:14px 0 8px">Источник бита</div>${optList('beat', BEAT_TIERS, 'price', 'q', beatExtras())}</div>
  <div class="card"><h3>3. Продюсер</h3>${optList('producer', PRODUCERS, 'fee', 'q', tp ? [{id: 'team', name: tp.name + ' (в команде)', fee: 0, q: tp.q}] : [])}</div>
  <div class="card"><h3>4. Запись вокала</h3>${optList('rec', REC_STUDIOS, 'price', 'q', S.assets.studio ? [{id: 'own', name: 'Своя студия: ' + OWN_STUDIOS.find(x => x.id === S.assets.studio).name, price: 0, q: OWN_STUDIOS.find(x => x.id === S.assets.studio).q}] : [])}
  <label class="f" style="margin-top:14px">Количество дублей: <b id="takesV" style="color:#fff">${ST.takes}</b><input type="range" min="1" max="12" value="${ST.takes}" data-bind="ST.takes" data-live="studio" id="st_takes"></label><div class="tiny mute">Больше дублей — выше качество, но больше энергии и смен в студии.</div></div>
  <div class="card"><h3>5. Сведение и мастеринг</h3>${optList('mix', MIX_OPTS, 'price')}</div>
  <div class="card"><h3>6. Фит</h3>${feats.length ? `<div class="opt"><button class="optc ${!ST.feat ? 'on' : ''}" data-act="set" data-k="ST.feat" data-v=""><span class="n">Без фита</span></button>${feats.map(([id, f]) => { const a = artistById(id); return `<button class="optc ${ST.feat === id ? 'on' : ''}" data-act="set" data-k="ST.feat" data-v="${id}"><span class="row nw"><span class="av" style="width:34px;height:34px">${npcAvatar(a.n)}</span><span><span class="n">${esc(a.n)}</span><div class="s">${esc(a.g)} · ${TIER_INFO[a.t].label} · +${a.t * 2} к качеству</div></span></span><span class="p">${money(f.fee)}</span></button>`; }).join('')}</div>` : `<div class="small mute">Нет подтверждённых фитов. Отправь запрос артисту во вкладке «Фиты» — ответ придёт в «Сообщения» через 1–3 дня.</div><button class="btn sm" style="margin-top:10px" data-act="stTab" data-v="feats">Найти артиста</button>`}</div>
  <div class="card"><h3>7. Обложка</h3><div class="grid g2" style="align-items:start"><div class="cov-big" id="covPrev">${coverSvg(ST.cover, ST.title || 'Название')}</div><div><div class="small mute b" style="margin-bottom:6px">Стиль</div><div class="cover-pick">${COVER_STYLES.map(s => `<button data-act="stCov" data-k="style" data-v="${s.id}" class="${ST.cover.style === s.id ? 'on' : ''}" title="${s.name}">${art(ST.cover.seed, s.id, COVER_COLORS[ST.cover.c])}</button>`).join('')}</div><div class="small mute b" style="margin:10px 0 6px">Палитра</div><div class="seg">${COVER_COLORS.map((c, i) => `<button data-act="stCov" data-k="c" data-v="${i}" class="${ST.cover.c === i ? 'on' : ''}" style="width:38px;padding:0;background:linear-gradient(135deg,${c[0]},${c[1]})" aria-label="Палитра ${i + 1}"></button>`).join('')}</div><button class="btn sm" style="margin-top:10px" data-act="stCov" data-k="seed">Сгенерировать заново</button></div></div></div>
  </div><div class="card glow" style="position:sticky;top:80px"><h3>Итог</h3><div class="row"><div><div class="tiny mute">Ожидаемое качество</div><div class="qmeter" id="qv">${Math.round(q - 7)}–${Math.round(Math.min(99, q + 7))}</div></div></div>${bar(q)}
  <div class="list" style="margin-top:12px" id="costList">${costRows(c)}</div>
  <div class="small mute" style="margin-top:10px" id="enV">${enText()}</div>
  <button class="btn pri" style="width:100%;margin-top:14px" data-act="stRecord">${IC.mic} Записать трек</button><div class="tiny mute" style="margin-top:8px">После записи трек попадёт в черновики. Выпустить его можно в разделе «Релизы», выложить демо — в SoundCloud.</div></div></div>`;
}
function costRows(c) { return [['Бит', c.beat], ['Продюсер', c.prod], ['Студия', c.rec], ['Сведение', c.mix], ['Фит', c.feat]].map(([n, v]) => `<div class="li" style="padding:6px 0"><span class="tx small">${n}</span><b class="small">${v ? money(v) : '—'}</b></div>`).join('') + `<div class="li" style="padding:8px 0"><span class="tx b">Итого</span><b class="${canPay(c.total) ? '' : 'bad'}">${money(c.total)}</b></div>`; }
LIVE.studio = () => { const q = studioQuality(ST); $('#takesV').textContent = ST.takes; $('#qv').textContent = Math.round(q - 7) + '–' + Math.round(Math.min(99, q + 7)); $('#costList').innerHTML = costRows(studioCost(ST)); $('#enV').textContent = enText(); if ($('#durV')) { $('#durV').textContent = fmtDur(ST.dur); $('#durHint').textContent = durHint(ST); } };
function enText() { return 'Энергия: ' + recEnergy(ST) + ' · Длительность: ' + fmtDur(ST.dur) + ' · Время: ~' + Math.round((180 + ST.takes * 20) / 60) + ' ч'; }
function durHint(o) { const d = +o.dur; return d < 90 ? 'Очень коротко: трек звучит как набросок (−4 к качеству), зато его чаще переслушивают.' : d < 120 ? 'Короткий трек для TikTok-эпохи: больше повторных прослушиваний, немного проще по содержанию.' : d <= 240 ? 'Классический формат: оптимальный баланс прослушиваний и качества.' : d <= 330 ? 'Длинный трек: дороже запись и сведение, чуть меньше повторов.' : (['Rock', 'Electronic', 'Alternative'].includes(o.genre) ? 'Эпичный длинный трек: для твоего жанра это плюс.' : 'Слишком длинно для жанра: слушатели могут переключать (−3 к качеству).'); }
document.addEventListener('input', e => { if (e.target.id === 'st_title' && $('#covPrev')) $('#covPrev').innerHTML = coverSvg(ST.cover, ST.title || 'Название'); });
RR.ST = () => { if (!BEAT_STYLES[ST.genre].includes(ST.beatStyle)) ST.beatStyle = BEAT_STYLES[ST.genre][0]; const y = window.scrollY; renderView(); window.scrollTo(0, y); };
ACT.stTab = d => { UI.studioTab = d.v; renderView(); };
ACT.stIdea = () => { ST.title = pick(TITLE_IDEAS); RR.ST(); };
ACT.stCov = d => { if (d.k === 'seed') ST.cover.seed = uid(); else ST.cover[d.k] = d.k === 'c' ? +d.v : d.v; RR.ST(); };
ACT.stRecord = () => {
  const o = Object.assign({}, ST, {takes: +ST.takes, dur: +ST.dur});
  const c = studioCost(o);
  if (!o.title.trim()) { toast('Введи название трека', 'bad'); $('#st_title').focus(); return; }
  if (!canPay(c.total)) { toast('Не хватает денег: нужно ' + money(c.total), 'bad'); return; }
  if (S.st.energy < recEnergy(o)) { toast('Мало энергии. Отдохни до следующего дня.', 'bad'); return; }
  modal(`<h2>Идёт запись…</h2><p class="mute">«${esc(o.title)}» · ${esc(o.beatStyle)}</p><div class="rec-anim">${Array.from({length: 24}, (_, i) => `<i style="animation-delay:${(i % 7) * .08}s"></i>`).join('')}</div><p class="small mute" id="recStep">Запись вокала…</p>`, {lock: true});
  const steps = ['Запись вокала…', 'Дубли и бэки…', 'Сведение…', 'Мастеринг…'];
  let i = 0; const iv = setInterval(() => { i++; const el = $('#recStep'); if (el && steps[i]) el.textContent = steps[i]; }, 450);
  setTimeout(() => {
    clearInterval(iv);
    const t = recordTrack(o); if (!t) { closeModal(); return; }
    saveGame(); resetST(); renderAll();
    const verdict = t.q >= 80 ? 'Это потенциальный хит!' : t.q >= 65 ? 'Очень достойно.' : t.q >= 50 ? 'Нормально, но можно лучше.' : 'Звучит сыровато.';
    modal(`<h2>Трек записан!</h2><div class="rel-card" style="margin:12px 0"><span class="cov">${coverSvg(t.cover, t.title)}</span><div><b style="font-size:18px">${esc(t.title)}</b><div class="small mute">${esc(trackArtists(t))} · ${esc(t.genre)} · ${esc(t.mood)}</div><div class="qmeter" style="font-size:34px;margin-top:6px">${t.q}/100</div><div class="small">${verdict}</div></div></div><div class="row"><button class="btn pri" data-act="relWith" data-id="${t.id}">Выпустить</button><button class="btn" data-act="playMain2" data-id="${t.id}">${IC.play} Послушать</button><button class="btn" data-act="closeModal">Позже</button></div>`, {big: t.q >= 75});
  }, 1900);
};
ACT.playMain2 = d => { Player.play(trackById(d.id)); };
ACT.relWith = d => { closeModal(); UI.tab = 'releases'; UI.relTab = 'new'; resetRL(); RL.sel = [d.id]; RL.title = trackById(d.id).title; RL.cover = Object.assign({}, trackById(d.id).cover); renderAll(); };
function studioDrafts() {
  const ds = S.tracks.filter(t => t.status === 'draft');
  if (!ds.length) return '<div class="card"><div class="empty">Черновиков нет. Запиши трек во вкладке «Новый трек».</div></div>';
  return `<div class="grid auto">${ds.map(t => `<div class="card"><div class="rel-card"><span class="cov">${coverSvg(t.cover, t.title)}</span><div><b>${esc(t.title)}</b><div class="small mute">${esc(trackArtists(t))}</div><div class="small">${esc(t.genre)} · ${esc(t.mood)}</div><div class="row" style="margin-top:6px"><span class="chip">Качество ${t.q}</span><span class="chip gray">${fmtDur(trackDur(t))}</span>${t.fromSnips ? '<span class="chip blue">из сниппетов</span>' : ''}${S.soc.sc.tracks.find(x => x.trackId === t.id) ? '<span class="chip pink">демо на SoundCloud</span>' : ''}</div></div></div><div class="row" style="margin-top:12px"><button class="btn sm pri" data-act="relWith" data-id="${t.id}">Выпустить</button><button class="btn sm" data-act="playMain2" data-id="${t.id}">${IC.play}</button><button class="btn sm" data-act="scDemo" data-id="${t.id}">Демо в SoundCloud</button><button class="btn sm danger" data-act="delDraft" data-id="${t.id}">Удалить</button></div></div>`).join('')}</div>`;
}
ACT.scDemo = d => { const r = uploadSoundCloud(d.id); if (r) { toast('Демо загружено на SoundCloud', 'good'); saveGame(); renderView(); } };
ACT.delDraft = d => { S.tracks = S.tracks.filter(t => t.id !== d.id); S.soc.sc.tracks = S.soc.sc.tracks.filter(x => x.trackId !== d.id); saveGame(); renderView(); };
function studioFeats() {
  const f = UI.featF || 'UA';
  const list = ARTISTS.filter(a => f === 'all' || (f === 'UA' ? a.c === 'UA' : f === 'RU' ? ['RU', 'KZ'].includes(a.c) : f === 'US' ? ['US', 'CA'].includes(a.c) : !['UA', 'RU', 'KZ', 'US', 'CA'].includes(a.c)));
  const mgr = teamItem('manager');
  return `<div class="card" style="margin-bottom:14px"><div class="small mute">Согласие зависит от твоей популярности (${S.st.pop.toFixed(1)}), предложенного гонорара, отношений с артистом и репутации. ${mgr ? 'Менеджер повышает шансы.' : 'Менеджер повысил бы шансы.'} Ответ придёт в «Сообщения» через 1–3 дня. Гонорар оплачивается при записи трека.</div></div>
  ${tabsBar([['UA', 'Украина'], ['RU', 'Россия и Казахстан'], ['US', 'США и Канада'], ['other', 'Другие страны'], ['all', 'Все']], f, 'featF')}
  <div class="grid auto">${list.map(a => { const ti = TIER_INFO[a.t]; const st = S.feats[a.id]; const rel = Math.round(S.rel[a.id] || 0); const hard = S.st.pop < ti.minPop - 12; return `<div class="card"><div class="row nw"><span class="av" style="width:52px;height:52px">${npcAvatar(a.n)}</span><div class="sp"><b>${esc(a.n)}</b><div class="tiny mute">${esc(a.g)} · ${country(a.c).n}</div><span class="chip ${a.t >= 4 ? 'pink' : a.t >= 3 ? '' : 'gray'}">${ti.label}</span></div></div><div class="small" style="margin:10px 0 4px">Отношения: ${rel}/100</div>${bar(rel, 'green')}<div class="small mute" style="margin-top:8px">Обычный гонорар: ${money(ti.fee)} · нужна популярность ≈${ti.minPop}</div>
  ${st && st.status === 'pending' ? '<div class="chip blue" style="margin-top:10px">Ждём ответ…</div>' : st && st.status === 'accepted' ? '<div class="chip green" style="margin-top:10px">Согласен на фит — выбери в студии</div>' : `<div class="row nw" style="margin-top:10px"><select id="fee_${a.id}" style="min-height:40px">${[0.5, 1, 1.5, 2.5].map(k => `<option value="${Math.round(ti.fee * k)}" ${k === 1 ? 'selected' : ''}>${money(ti.fee * k)}</option>`).join('')}</select><button class="btn sm ${hard ? '' : 'pri'}" data-act="featReq" data-id="${a.id}">Написать</button></div>${st && st.status === 'declined' ? '<div class="tiny bad" style="margin-top:6px">Прошлый запрос отклонён</div>' : ''}${hard ? '<div class="tiny warn" style="margin-top:6px">Пока почти без шансов</div>' : ''}`}</div>`; }).join('')}</div>`;
}
ACT.featF = d => { UI.featF = d.v; renderView(); };
ACT.featReq = d => { const fee = +$('#fee_' + d.id).value; featRequest(d.id, fee); toast('Сообщение отправлено ' + artistById(d.id).n, 'good'); saveGame(); renderAll(); };
function studioLessons() {
  return `<div class="grid g2"><div class="card"><h3>Вокал и сцена</h3><div class="small mute" style="margin-bottom:12px">Навык вокала: <b style="color:#fff">${Math.round(S.st.skill)}/100</b> — влияет на качество треков (20%) и концертов.</div>${bar(S.st.skill)}<div class="opt" style="margin-top:14px">${LESSONS.map(l => `<button class="optc" data-act="lesson" data-id="${l.id}"><span><span class="n">${l.name}</span><div class="s">+${l.skill} к навыку · −${l.energy} энергии</div></span><span class="p">${l.price ? money(l.price) : 'бесплатно'}</span></button>`).join('')}</div></div>
  <div class="card"><h3>Как сделать хит</h3><div class="col small mute"><div>• Качество трека — главный фактор: бит, продюсер, студия, сведение и твой вокал.</div><div>• Трендовые жанры года получают больше органики и шанс вирусности в TikTok.</div><div>• Промо-кампания перед релизом и пресейв дают старт в первые дни.</div><div>• Плейлисты от редакторов Spotify дают стабильный поток прослушиваний.</div><div>• Фиты со звёздами приводят их аудиторию и открывают новые страны.</div><div>• Клип на YouTube продлевает жизнь трека.</div></div></div></div>`;
}
ACT.lesson = d => { if (takeLesson(d.id)) { toast('Навык вокала: ' + Math.round(S.st.skill), 'good'); saveGame(); renderAll(); } };

/* ================= РЕЛИЗЫ ================= */
let RL = null;
function resetRL() { RL = {sel: [], title: '', type: 'auto', cover: {style: 'orbs', c: 1, seed: uid()}, delay: 0, promo: {}, joint: '', parent: ''}; }
const PROMO_STEPS = [0, 1000, 5000, 20000, 100000, 500000, 2000000];
function viewReleases() {
  if (!RL) resetRL();
  const t = UI.relTab;
  const head = `<div class="vh"><h1 class="sp">Релизы и дискография</h1></div>${tabsBar([['new', 'Новый релиз'], ['disco', 'Дискография (' + S.releases.length + ')'], ['clips', 'Клипы'], ['merch', 'Мерч']], t, 'relTab')}`;
  if (t === 'disco') return head + relDisco();
  if (t === 'clips') return head + relClips();
  if (t === 'merch') return head + relMerch();
  const drafts = S.tracks.filter(x => x.status === 'draft');
  if (!drafts.length) return head + `<div class="card"><div class="empty">Нет готовых треков. Сначала запиши трек в Студии.<br><br><button class="btn pri" data-act="tab" data-v="studio">Перейти в студию</button></div></div>`;
  const n = RL.sel.length;
  const autoType = releaseType(RL.sel); const relLen = releaseLen(RL.sel);
  const albums = S.releases.filter(r => r.status === 'out' && r.type === 'Альбом');
  const friends = ARTISTS.filter(a => (S.rel[a.id] || 0) >= 60);
  const typeOpts = [['auto', 'Авто: ' + (n ? autoType : '—')], ['Сингл', 'Сингл'], ['EP', 'EP'], ['Альбом', 'Альбом'], ...(albums.length ? [['Deluxe', 'Deluxe-альбом']] : []), ...(friends.length ? [['Совместный альбом', 'Совместный альбом']] : [])];
  const promoTot = sum(Object.values(RL.promo).map(Number));
  const avgQ = n ? Math.round(sum(RL.sel.map(id => trackById(id).q)) / n) : 0;
  const forecast = n ? Math.round((S.st.fans * 0.33 * Math.pow(avgQ / 60, 2.2) + (6 + Math.pow(S.st.pop, 2.3) * 0.05) * Math.pow(avgQ / 60, 2.2) + (promoTot / 3.5 + S.st.fans * 0.3) * 0.25 + S.st.fans * 0.2 * Math.pow(avgQ / 60, 2.2)) * (S.label ? 1 + S.label.boost : 1)) : 0;
  return head + `<div class="studio-grid"><div class="col" style="gap:14px"><div class="card"><h3>1. Треклист</h3><div class="list">${drafts.map(x => `<label class="li" style="cursor:pointer"><input type="checkbox" style="width:22px;min-height:22px" data-act="rlSel" data-id="${x.id}" ${RL.sel.includes(x.id) ? 'checked' : ''}><span class="cov">${coverSvg(x.cover, '')}</span><span class="tx"><span class="t1">${RL.sel.includes(x.id) ? (RL.sel.indexOf(x.id) + 1) + '. ' : ''}${esc(x.title)}</span><span class="t2">${esc(trackArtists(x))} · ${esc(x.genre)} · ${fmtDur(trackDur(x))} · качество ${x.q}</span></span></label>`).join('')}</div><div class="tiny mute" style="margin-top:8px">1–3 трека — сингл, 4–6 — EP, 7+ треков или от 30 минут — альбом. Первый выбранный трек — фокус-трек.</div></div>
  <div class="card"><h3>2. Оформление</h3><div class="grid g2" style="align-items:start"><div><label class="f">Название релиза<input id="rl_title" data-bind="RL.title" value="${esc(RL.title)}" maxlength="40" placeholder="Название"></label><div class="small mute b" style="margin:12px 0 6px">Тип</div>${seg('RL.type', typeOpts, RL.type)}
  ${RL.type === 'Deluxe' ? `<label class="f" style="margin-top:10px">Основной альбом<select data-bind="RL.parent" id="rl_parent">${albums.map(a => `<option value="${a.id}">${esc(a.title)}</option>`).join('')}</select></label>` : ''}
  ${RL.type === 'Совместный альбом' ? `<label class="f" style="margin-top:10px">Соавтор (отношения от 60)<select data-bind="RL.joint" id="rl_joint">${friends.map(a => `<option value="${a.id}">${esc(a.n)}</option>`).join('')}</select></label>` : ''}
  <div class="small mute b" style="margin:12px 0 6px">Дата выхода</div>${seg('RL.delay', [[0, 'Сегодня'], [3, 'Через 3 дня'], [7, 'Через неделю'], [14, 'Через 2 недели'], [30, 'Через месяц']], RL.delay)}<div class="tiny mute">Отложенный релиз собирает пресейвы и новости-анонсы.</div></div>
  <div><div class="cov-big">${coverSvg(RL.cover, RL.title || 'Релиз')}</div><div class="cover-pick" style="margin-top:10px">${COVER_STYLES.map(s => `<button data-act="rlCov" data-k="style" data-v="${s.id}" class="${RL.cover.style === s.id ? 'on' : ''}">${art(RL.cover.seed, s.id, COVER_COLORS[RL.cover.c])}</button>`).join('')}</div><div class="seg" style="margin-top:8px">${COVER_COLORS.map((c, i) => `<button data-act="rlCov" data-k="c" data-v="${i}" class="${RL.cover.c === i ? 'on' : ''}" style="width:34px;padding:0;background:linear-gradient(135deg,${c[0]},${c[1]})" aria-label="Палитра ${i + 1}"></button>`).join('')}</div></div></div></div>
  <div class="card"><h3>3. Рекламная кампания</h3><div class="small mute" style="margin-bottom:12px">Бюджет распределяется на первые дни после релиза. ${S.label ? 'Лейбл добавит своё продвижение.' : ''}</div><div class="col" style="gap:14px">${PROMO_OPTS.map(p => `<div><div class="row"><b class="small sp">${p.name}</b><span class="small">${RL.promo[p.id] ? money(RL.promo[p.id]) : '—'}</span></div><div class="seg" style="margin-top:6px">${PROMO_STEPS.filter(x => x <= Math.max(20000, S.money)).map(x => `<button class="${(+RL.promo[p.id] || 0) === x ? 'on' : ''}" data-act="rlPromo" data-k="${p.id}" data-v="${x}">${x ? money(x) : '0'}</button>`).join('')}</div></div>`).join('')}</div></div></div>
  <div class="card glow" style="position:sticky;top:80px"><h3>Сводка</h3><div class="list"><div class="li"><span class="tx small">Тип</span><b class="small">${RL.type === 'auto' ? (n ? autoType : '—') : RL.type}</b></div><div class="li"><span class="tx small">Треков</span><b class="small">${n}</b></div><div class="li"><span class="tx small">Общая длительность</span><b class="small">${n ? fmtTotal(relLen) : '—'}</b></div><div class="li"><span class="tx small">Среднее качество</span><b class="small">${avgQ || '—'}</b></div><div class="li"><span class="tx small">Промо</span><b class="small ${canPay(promoTot) ? '' : 'bad'}">${money(promoTot)}</b></div><div class="li"><span class="tx small">Выход</span><b class="small">${fmtDate(S.day + +RL.delay)}</b></div><div class="li"><span class="tx small">Прогноз 1-го дня</span><b class="small">~${fmtN(forecast)} прослушиваний</b></div></div>
  <button class="btn pri" style="width:100%;margin-top:14px" data-act="rlGo" ${n ? '' : 'disabled'}>${+RL.delay ? 'Запланировать релиз' : 'Выпустить сейчас'}</button></div></div>`;
}
ACT.relTab = d => { UI.relTab = d.v; renderView(); };
ACT.rlSel = d => { const i = RL.sel.indexOf(d.id); if (i >= 0) RL.sel.splice(i, 1); else RL.sel.push(d.id); if (RL.sel.length === 1 && !RL.title) RL.title = trackById(d.id).title; RR.RL(); };
ACT.rlCov = d => { RL.cover[d.k] = d.k === 'c' ? +d.v : d.v; RR.RL(); };
ACT.rlPromo = d => { RL.promo[d.k] = +d.v; RR.RL(); };
RR.RL = () => { const y = window.scrollY; renderView(); window.scrollTo(0, y); };
ACT.rlGo = () => {
  let type = RL.type === 'auto' ? releaseType(RL.sel) : RL.type;
  let title = RL.title.trim() || trackById(RL.sel[0]).title;
  if (type === 'Deluxe') { const p = S.releases.find(r => r.id === (RL.parent || (S.releases.find(x => x.type === 'Альбом') || {}).id)); if (p) title = p.title + ' (Deluxe)'; }
  const joint = type === 'Совместный альбом' ? (RL.joint || (ARTISTS.find(a => (S.rel[a.id] || 0) >= 60) || {}).id) : null;
  const r = createRelease({tracks: RL.sel, title, type, cover: Object.assign({}, RL.cover), delay: +RL.delay, promo: RL.promo, joint, parent: RL.parent});
  if (!r) return;
  saveGame(); resetRL(); UI.relTab = 'disco'; renderAll();
  modal(`<h2>${r.status === 'out' ? 'Релиз вышел!' : 'Релиз запланирован'}</h2><div class="rel-card" style="margin:12px 0"><span class="cov">${coverSvg(r.cover, r.title)}</span><div><b style="font-size:18px">${esc(r.title)}</b><div class="small mute">${r.type} · ${r.tracks.length} тр. · ${fmtDate(r.day)}</div>${r.reaction ? `<div class="small" style="margin-top:6px">${esc(r.reaction)}</div>` : '<div class="small" style="margin-top:6px">Фанаты делают пресейвы. Анонсируй релиз в соцсетях!</div>'}</div></div><div class="row"><button class="btn pri" data-act="openPhoneFrom" data-id="spotify">Открыть Spotify</button><button class="btn" data-act="openPhoneFrom" data-id="ig">Анонс в Instagram</button><button class="btn" data-act="closeModal">Закрыть</button></div>`, {big: r.status === 'out'});
};
function relDisco() {
  if (!S.releases.length) return '<div class="card"><div class="empty">Дискография пуста.</div></div>';
  return `<div class="col" style="gap:14px">${S.releases.map(r => {
    const ts = r.tracks.map(trackById); const str = releaseStreams(r);
    const inc = str * (0.56 * 0.0032 + 0.2 * 0.0068 + 0.14 * 0.0011 + 0.1 * 0.0023) * rate('USD') * (S.label ? S.label.share : 1);
    const peak = ts.reduce((b, t) => { Object.entries(t.peak || {}).forEach(([k, p]) => { if (k.startsWith('sp:') && (!b || p < b.p)) b = {p, r: k.slice(3)}; }); return b; }, null);
    const jt = r.joint ? artistById(r.joint) : null;
    return `<div class="card"><div class="rel-card"><span class="cov">${coverSvg(r.cover, r.title)}</span><div><div class="row"><b style="font-family:var(--disp);font-size:18px" class="sp">${esc(r.title)}</b><span class="chip">${r.type}</span>${r.status === 'scheduled' ? `<span class="chip blue">выйдет ${fmtShort(r.day)}</span>` : ''}</div><div class="small mute">${esc(S.player.alias)}${jt ? ' & ' + esc(jt.n) : ''} · ${fmtDate(r.day)} · ${esc(ts[0].genre)}</div>
    <div class="grid g4" style="gap:8px;margin-top:10px">${tile('Прослушивания', fmtN(str))}${tile('Доход (оценка)', money(inc))}${tile('Пик в чартах', peak ? '#' + peak.p + ' ' + ((chartRegions().find(x => x.c === peak.r) || {}).n || '') : '—')}${tile('Оценка', r.score ? r.score + '/100' : '—')}</div>${r.reaction ? `<div class="small" style="margin-top:8px">Реакция аудитории: <b>${esc(r.reaction)}</b></div>` : ''}</div></div>
    <div class="scroll" style="margin-top:12px"><table><thead><tr><th>#</th><th>Трек</th><th class="num">Качество</th><th class="num">Вчера</th><th class="num">Всего</th><th class="num">Shazam</th><th></th></tr></thead><tbody>${ts.map((t, i) => `<tr><td>${i + 1}</td><td><b>${esc(t.title)}</b>${t.feat ? ' <span class="mute small">feat. ' + esc(artistById(t.feat).n) + '</span>' : ''}${t.pl ? ' <span class="chip green">' + esc(t.pl.n) + '</span>' : ''}${t.video ? ' <span class="chip pink">клип</span>' : ''}</td><td class="num">${t.q}</td><td class="num">${fmtN(t.today)}</td><td class="num">${fmtN(t.streams)}</td><td class="num">${fmtN(t.shazam)}</td><td><button class="btn sm" data-act="playMain2" data-id="${t.id}" aria-label="Слушать">${IC.play}</button></td></tr>`).join('')}</tbody></table></div>
    ${r.status === 'out' ? `<div class="row" style="margin-top:10px"><button class="btn sm" data-act="boostRel" data-id="${r.id}">Докупить промо</button><button class="btn sm" data-act="clipFor" data-id="${r.tracks[0]}">Снять клип</button></div>` : ''}</div>`;
  }).join('')}</div>`;
}
ACT.boostRel = d => {
  const r = S.releases.find(x => x.id === d.id);
  modal(`<h2>Продвижение «${esc(r.title)}»</h2><p class="small mute">Дополнительный бюджет даёт быстрый прирост прослушиваний в ближайшие дни.</p><div class="seg">${[2000, 10000, 50000, 250000, 1000000].map(b => `<button data-act="boostGo" data-id="${r.id}" data-b="${b}">${money(b)}</button>`).join('')}</div><div class="row" style="margin-top:14px"><button class="btn" data-act="closeModal">Отмена</button></div>`);
};
ACT.boostGo = d => { const r = S.releases.find(x => x.id === d.id); if (!pay(+d.b, 'promo', 'Продвижение «' + r.title + '»')) return; r.tracks.forEach((id, i) => { trackById(id).hype += +d.b / 0.9 * (i ? .4 : 1) / Math.sqrt(r.tracks.length); }); closeModal(); toast('Кампания запущена', 'good'); saveGame(); renderAll(); };
ACT.clipFor = d => { UI.relTab = 'clips'; UI.clipTrack = d.id; renderView(); };
function relClips() {
  const rel = released();
  if (!rel.length) return '<div class="card"><div class="empty">Клип можно снять на выпущенный трек.</div></div>';
  const tid = UI.clipTrack && trackById(UI.clipTrack) && trackById(UI.clipTrack).status === 'released' ? UI.clipTrack : rel[0].id;
  const tier = UI.clipTier || 'begin';
  const clips = S.soc.yt.vids.filter(v => v.type === 'clip');
  return `<div class="studio-grid"><div class="card"><h3>Новый музыкальный клип</h3><label class="f">Трек<select id="clipT" data-live="clipT">${rel.map(t => `<option value="${t.id}" ${t.id === tid ? 'selected' : ''}>${esc(t.title)}${t.video ? ' (клип уже есть)' : ''}</option>`).join('')}</select></label><div class="opt" style="margin-top:12px">${CLIP_TIERS.map(c => `<button class="optc ${tier === c.id ? 'on' : ''}" data-act="clipTier" data-v="${c.id}" ${c.minPop && S.st.pop < c.minPop ? 'disabled' : ''}><span><span class="n">${c.name}</span><div class="s">Качество ${c.q}${c.minPop ? ' · нужна популярность ' + c.minPop : ''}</div></span><span class="p">${c.price ? money(c.price) : 'бесплатно'}</span></button>`).join('')}</div><label class="row small" style="margin-top:12px"><input type="checkbox" id="clipPrem" style="width:20px;min-height:20px"> Премьера на YouTube (+30% в первый день)</label><button class="btn pri" style="width:100%;margin-top:14px" data-act="clipGo">${IC.video} Снять и опубликовать (−35 энергии)</button></div>
  <div class="card"><h3>Мои клипы</h3>${clips.length ? `<div class="list">${clips.map(v => `<div class="li"><span class="cov" style="width:80px;height:46px;border-radius:8px">${trackById(v.trackId) ? coverSvg(trackCover(trackById(v.trackId)), '') : ''}</span><div class="tx"><div class="t1">${esc(v.title)}</div><div class="t2">${fmtN(v.views)} просмотров · +${fmtN(v.today)} вчера · ${fmtDate(v.d)}</div></div></div>`).join('')}</div>` : '<div class="empty">Клипов пока нет</div>'}</div></div>`;
}
LIVE.clipT = el => { UI.clipTrack = el.value; };
ACT.clipTier = d => { UI.clipTrack = $('#clipT').value; UI.clipTier = d.v; renderView(); };
ACT.clipGo = () => { const t = trackById($('#clipT').value); const v = uploadYouTube({type: 'clip', trackId: t.id, tier: UI.clipTier || 'begin', title: S.player.alias + ' — ' + t.title + ' (Official Video)', premiere: $('#clipPrem').checked}); if (v) { toast('Клип опубликован на YouTube', 'good'); saveGame(); renderAll(); } };
function relMerch() {
  const lines = (S.merch && S.merch.lines) || [];
  const it = UI.merchItem || 'tee';
  const item = MERCH_ITEMS.find(x => x.id === it);
  return `<div class="studio-grid"><div class="card"><h3>Запустить мерч</h3><div class="small mute" style="margin-bottom:10px">Продажи идут онлайн каждый день и зависят от числа фанатов, медийности и цены. На концертах мерч продаётся отдельно.</div><div class="opt">${MERCH_ITEMS.map(m => `<button class="optc ${it === m.id ? 'on' : ''}" data-act="merchItem" data-v="${m.id}"><span><span class="n">${m.name}</span><div class="s">Себестоимость ${money(m.cost)} · рекомендуемая цена ${money(m.price)}</div></span></button>`).join('')}</div>
  <div class="grid g2" style="margin-top:12px"><label class="f">Тираж<select id="mQty">${[50, 200, 1000, 5000, 20000].map(q => `<option value="${q}">${q.toLocaleString('ru-RU')} шт. — ${money(q * item.cost)}</option>`).join('')}</select></label><label class="f">Цена продажи, ₴<input type="number" id="mPrice" value="${item.price}" min="1"></label></div><button class="btn pri" style="width:100%;margin-top:14px" data-act="merchGo">Произвести партию</button></div>
  <div class="card"><h3>Партии</h3>${lines.length ? `<div class="list">${lines.slice().reverse().map(l => { const m = MERCH_ITEMS.find(x => x.id === l.item); return `<div class="li"><div class="tx"><div class="t1">${m.name}</div><div class="t2">Продано ${fmtN(l.sold)} · осталось ${fmtN(l.stock)} · ${money(l.price)}/шт.</div></div><b class="small good">${money(l.sold * l.price)}</b></div>`; }).join('')}</div>` : '<div class="empty">Мерча пока нет</div>'}<div class="small mute" style="margin-top:10px">Доход с мерча за всё время: <b style="color:#fff">${money(S.fin.merch || 0)}</b></div></div></div>`;
}
ACT.merchItem = d => { UI.merchItem = d.v; renderView(); };
ACT.merchGo = () => { if (launchMerch(UI.merchItem || 'tee', +$('#mQty').value, Math.max(1, +$('#mPrice').value))) { toast('Партия мерча в продаже', 'good'); saveGame(); renderAll(); } };

/* ================= КОНЦЕРТЫ ================= */
let CO = null, TR = null;
function resetCO() { const c = S.player.country; CO = {country: c, city: S.player.city, venue: 'bar', price: Math.round(fairPrice(c) / 10) * 10 || 150, days: 7, promo: 0}; TR = {region: 'home', venue: 'club', mult: 1, start: 21, n: 5}; }
const TOUR_REGIONS = {home: () => [S.player.country], eu: () => ['PL', 'DE', 'UK', 'FR'], na: () => ['US', 'CA'], cis: () => ['KZ', 'GE', 'BY'], world: () => ['US', 'UK', 'DE', 'FR', 'PL', 'JP', 'BR', 'AE', 'TR', S.player.country]};
function viewConcerts() {
  if (!CO) resetCO();
  const t = UI.conTab;
  const planned = S.concerts.filter(c => c.status === 'planned' || c.status === 'fest');
  const done = S.concerts.filter(c => c.status === 'done');
  const head = `<div class="vh"><h1 class="sp">Концерты и туры</h1><span class="chip gray">Справедливая цена билета: ${money(fairPrice(S.player.country))}</span></div>${tabsBar([['new', 'Организовать концерт'], ['tour', 'Тур'], ['plan', 'Афиша (' + planned.length + ')'], ['done', 'Отчёты (' + done.length + ')']], t, 'conTab')}`;
  if (t === 'plan') return head + (planned.length ? `<div class="grid auto">${planned.sort((a, b) => a.day - b.day).map(c => concertCard(c)).join('')}</div>` : '<div class="card"><div class="empty">Нет запланированных концертов</div></div>');
  if (t === 'done') {
    const tot = sum(done.map(c => c.res.net));
    return head + (done.length ? `<div class="grid g4" style="margin-bottom:14px">${tile('Концертов', done.length)}${tile('Зрителей', fmtN(sum(done.map(c => c.res.att))))}${tile('Прибыль', money(tot))}${tile('Средняя оценка', Math.round(sum(done.map(c => c.res.perf)) / done.length) + '/100')}</div><div class="card scroll"><table class="stack"><thead><tr><th>Дата</th><th>Город</th><th>Площадка</th><th class="num">Зрители</th><th class="num">Билеты</th><th class="num">Мерч</th><th class="num">Прибыль</th><th class="num">Шоу</th></tr></thead><tbody>${done.slice().reverse().map(c => `<tr><td>${fmtDate(c.day)}</td><td>${esc(c.city)}</td><td>${c.fest ? esc(c.fest) : (VENUES.find(v => v.id === c.venue) || {}).name}</td><td class="num">${fmtN(c.res.att)}${c.fest ? '' : '/' + fmtN(c.cap)}</td><td class="num">${money(c.res.gross)}</td><td class="num">${money(c.res.merch)}</td><td class="num ${c.res.net >= 0 ? 'good' : 'bad'}">${money(c.res.net)}</td><td class="num">${c.res.perf}</td></tr>`).join('')}</tbody></table></div>` : '<div class="card"><div class="empty">Ты ещё не выступал</div></div>');
  }
  const lvl = levelIdx(); const sec = teamItem('security');
  const venueOpts = (cur, act, k) => `<div class="opt">${VENUES.map(v => { const lock = lvl < v.minLvl; const noSec = v.sec && (!sec || sec.lvl < v.sec); return `<button class="optc ${cur === v.id ? 'on' : ''}" data-act="${act}" data-k="${k}" data-v="${v.id}" ${lock ? 'disabled' : ''}><span><span class="n">${v.name}</span><div class="s">до ${fmtN(v.cap)} зрителей${lock ? ' · со статуса «' + LEVELS[v.minLvl].name + '»' : noSec ? ' · нужна охрана' : ''}</div></span><span class="p">${money(v.rent * country(k === 'CO.venue' ? CO.country : S.player.country).cost)}</span></button>`; }).join('')}</div>`;
  if (t === 'tour') {
    const countries = TOUR_REGIONS[TR.region]();
    const cities = []; countries.forEach(c => country(c).cities.slice(0, TR.region === 'home' ? 8 : 2).forEach(ct => cities.push([c, ct])));
    const list = cities.slice(0, +TR.n);
    const v = VENUES.find(x => x.id === TR.venue);
    let cost = 0, rev = 0;
    list.forEach(([c, ct], i) => { const price = Math.round(fairPrice(c) * TR.mult); const fake = {country: c, city: ct, price, promo: 0}; const att = Math.min(v.cap, concertDemand(fake)); cost += (v.rent + v.prod) * country(c).cost; rev += att * price; });
    return head + `<div class="studio-grid"><div class="card"><h3>Планирование тура</h3><div class="small mute b" style="margin-bottom:6px">Регион</div>${seg('TR.region', [['home', 'Тур по стране'], ['eu', 'Европа'], ['na', 'Северная Америка'], ['cis', 'Казахстан, Грузия, Беларусь'], ['world', 'Мировой тур']], TR.region)}
    <div class="small mute b" style="margin:14px 0 6px">Городов: ${list.length}</div>${seg('TR.n', [[3, '3'], [5, '5'], [8, '8'], [12, '12']], TR.n)}
    <div class="small mute b" style="margin:14px 0 6px">Площадки</div>${venueOpts(TR.venue, 'set', 'TR.venue')}
    <div class="small mute b" style="margin:14px 0 6px">Цена билетов</div>${seg('TR.mult', [[0.7, 'Доступная'], [1, 'Справедливая'], [1.4, 'Премиум'], [2, 'VIP']], TR.mult)}
    <div class="small mute b" style="margin:14px 0 6px">Старт тура</div>${seg('TR.start', [[14, 'Через 2 недели'], [21, 'Через 3 недели'], [30, 'Через месяц'], [60, 'Через 2 месяца']], TR.start)}</div>
    <div class="card glow" style="position:sticky;top:80px"><h3>Афиша тура</h3><div class="list">${list.map(([c, ct], i) => `<div class="li" style="padding:7px 0"><span class="chip gray">${fmtShort(S.day + +TR.start + i * 3)}</span><span class="tx small">${esc(ct)}, ${country(c).n}</span><span class="small">${money(fairPrice(c) * TR.mult)}</span></div>`).join('')}</div><div class="list" style="margin-top:10px"><div class="li"><span class="tx small">Аренда и продакшн</span><b class="small">${money(cost)}</b></div><div class="li"><span class="tx small">Прогноз выручки</span><b class="small good">${money(rev)}</b></div><div class="li"><span class="tx small">Аренда сразу</span><b class="small">${money(sum(list.map(([c]) => v.rent * country(c).cost)))}</b></div></div><button class="btn pri" style="width:100%;margin-top:14px" data-act="tourGo">Объявить тур</button><div class="tiny mute" style="margin-top:8px">Прогноз основан на текущей популярности; фанаты в новых странах появляются после фитов, поездок и релизов.</div></div></div>`;
  }
  const co = country(CO.country); const v = VENUES.find(x => x.id === CO.venue);
  const demand = concertDemand({country: CO.country, city: CO.city, price: +CO.price, promo: +CO.promo});
  const att = Math.min(v.cap, demand);
  const rent = v.rent * co.cost, prod = v.prod * co.cost;
  const profit = att * CO.price + att * 0.14 * 600 - rent - prod - +CO.promo;
  const minDays = {bar: 3, club: 7, hall: 14, theatre: 21, arena: 30, mega: 45, stadium: 60}[v.id];
  if (+CO.days < minDays) CO.days = minDays;
  return head + `<div class="studio-grid"><div class="col" style="gap:14px"><div class="card"><h3>Где</h3><div class="grid g2"><label class="f">Страна<select data-bind="CO.country" data-rr="CO" id="co_c">${COUNTRIES.map(c => `<option value="${c.c}" ${c.c === CO.country ? 'selected' : ''}>${c.n} · фанатов ${fmtN(S.st.fans * geoShare(c.c))}</option>`).join('')}</select></label><label class="f">Город<select data-bind="CO.city" data-rr="CO" id="co_city">${co.cities.map(c => `<option ${c === CO.city ? 'selected' : ''}>${c}</option>`).join('')}</select></label></div></div>
  <div class="card"><h3>Площадка</h3>${venueOpts(CO.venue, 'set', 'CO.venue')}</div>
  <div class="card"><h3>Билеты и дата</h3><label class="f">Цена билета: <b style="color:#fff" id="coPriceV">${money(CO.price)}</b> <span class="tiny">(справедливая ≈ ${money(fairPrice(CO.country))})</span><input type="range" id="co_price" min="${Math.round(fairPrice(CO.country) * 0.3)}" max="${Math.round(fairPrice(CO.country) * 3)}" step="10" value="${CO.price}" data-bind="CO.price" data-live="concert"></label>
  <div class="small mute b" style="margin:14px 0 6px">Дата концерта (минимум ${minDays} дн. на подготовку)</div>${seg('CO.days', [3, 7, 14, 21, 30, 45, 60, 90].filter(x => x >= minDays).map(x => [x, 'Через ' + x + ' дн.']), CO.days)}
  <div class="small mute b" style="margin:14px 0 6px">Промо концерта (афиши, таргет)</div>${seg('CO.promo', [[0, 'Без промо'], [2000, money(2000)], [10000, money(10000)], [50000, money(50000)], [250000, money(250000)]], CO.promo)}</div></div>
  <div class="card glow" style="position:sticky;top:80px"><h3>Прогноз</h3><div id="coFc">${coForecast(att, v, demand, rent, prod, profit)}</div><button class="btn pri" style="width:100%;margin-top:14px" data-act="coGo">Забронировать (${money(rent + +CO.promo)})</button><div class="tiny mute" style="margin-top:8px">Аренда оплачивается сразу, продакшн — в день концерта. Слишком дорогие билеты снижают число зрителей.</div></div></div>`;
}
function coForecast(att, v, demand, rent, prod, profit) {
  return `<div class="list"><div class="li"><span class="tx small">Спрос</span><b class="small">${fmtN(demand)} чел.</b></div><div class="li"><span class="tx small">Ожидаемо зрителей</span><b class="small">${fmtN(att)} / ${fmtN(v.cap)}</b></div><div class="li" style="display:block">${bar(att / v.cap * 100)}</div><div class="li"><span class="tx small">Выручка с билетов</span><b class="small">${money(att * CO.price)}</b></div><div class="li"><span class="tx small">Аренда + продакшн</span><b class="small">${money(rent + prod)}</b></div><div class="li"><span class="tx small">Прибыль (с мерчем)</span><b class="small ${profit >= 0 ? 'good' : 'bad'}">${money(profit)}</b></div></div>${att < v.cap * 0.4 ? '<div class="small warn" style="margin-top:8px">Зал будет полупустым — выбери площадку меньше или снизь цену.</div>' : att >= v.cap * 0.97 ? '<div class="small good" style="margin-top:8px">Ожидается аншлаг!</div>' : ''}`;
}
LIVE.concert = () => { const co = country(CO.country), v = VENUES.find(x => x.id === CO.venue); const demand = concertDemand({country: CO.country, city: CO.city, price: +CO.price, promo: +CO.promo}); const att = Math.min(v.cap, demand); const rent = v.rent * co.cost, prod = v.prod * co.cost; $('#coPriceV').textContent = money(+CO.price); $('#coFc').innerHTML = coForecast(att, v, demand, rent, prod, att * CO.price + att * .14 * 600 - rent - prod - +CO.promo); };
RR.CO = () => { const co = country(CO.country); if (!co.cities.includes(CO.city)) CO.city = co.cities[0]; CO.price = clamp(+CO.price, Math.round(fairPrice(CO.country) * .3), Math.round(fairPrice(CO.country) * 3)); const y = window.scrollY; renderView(); window.scrollTo(0, y); };
RR.TR = () => { const y = window.scrollY; renderView(); window.scrollTo(0, y); };
ACT.conTab = d => { UI.conTab = d.v; renderView(); };
ACT.coGo = () => { const c = bookConcert({country: CO.country, city: CO.city, venue: CO.venue, price: +CO.price, days: +CO.days, promo: +CO.promo}); if (c) { toast('Концерт забронирован: ' + c.city + ', ' + fmtDate(c.day), 'good'); saveGame(); UI.conTab = 'plan'; renderAll(); } };
ACT.tourGo = () => {
  const countries = TOUR_REGIONS[TR.region](); const cities = [];
  countries.forEach(c => country(c).cities.slice(0, TR.region === 'home' ? 8 : 2).forEach(ct => cities.push([c, ct])));
  const list = cities.slice(0, +TR.n); const tourId = uid(); let ok = 0;
  const v = VENUES.find(x => x.id === TR.venue);
  const need = sum(list.map(([c]) => v.rent * country(c).cost));
  if (!canPay(need)) { toast('Нужно ' + money(need) + ' на аренду площадок', 'bad'); return; }
  for (let i = 0; i < list.length; i++) { const [c, ct] = list[i]; if (bookConcert({country: c, city: ct, venue: TR.venue, price: Math.round(fairPrice(c) * TR.mult), days: +TR.start + i * 3, promo: 0, tour: tourId}, true)) ok++; else break; }
  if (!ok) { toast('Не удалось забронировать: проверь статус и охрану', 'bad'); return; }
  const name = {home: 'Тур по стране', eu: 'Европейский тур', na: 'Североамериканский тур', cis: 'Тур', world: 'Мировой тур'}[TR.region];
  S.tours.push({id: tourId, name, n: ok, start: S.day + +TR.start});
  addNews('tour', S.player.alias + ' объявил ' + name.toLowerCase() + ': ' + ok + ' городов', 'Старт — ' + fmtDate(S.day + +TR.start) + '. Билеты уже в продаже.', 'concert', true);
  pushTimeline(name + ': ' + ok + ' городов');
  toast(name + ' объявлен!', 'good'); saveGame(); UI.conTab = 'plan'; renderAll();
};
function concertCard(c) {
  const v = VENUES.find(x => x.id === c.venue);
  if (c.fest) return `<div class="card"><div class="row"><b class="sp">${esc(c.fest)}</b><span class="chip pink">фестиваль</span></div><div class="small mute">${esc(c.city)} · ${fmtDate(c.day)}</div><div class="small" style="margin-top:8px">Гонорар: ${money(c.fee)} (30% предоплата получена)</div></div>`;
  return `<div class="card"><div style="aspect-ratio:2.4;border-radius:12px;overflow:hidden;margin-bottom:10px;position:relative">${scene('concert', c.seed)}<div style="position:absolute;left:12px;bottom:8px;font-family:var(--disp);font-weight:800;text-shadow:0 2px 8px #000">${esc(S.player.alias)} · ${esc(c.city)}</div></div><div class="row"><b class="sp">${esc(c.city)}, ${country(c.country).n}</b><span class="chip">${c.day - S.day} дн.</span></div><div class="small mute">${v.name} · ${fmtDate(c.day)} · ${money(c.price)}</div><div class="small" style="margin:10px 0 4px">Продано: ${fmtN(c.sold)} / ${fmtN(c.cap)}</div>${bar(c.sold / c.cap * 100)}<div class="row" style="margin-top:10px"><button class="btn sm" data-act="coPromo" data-id="${c.id}">Промо +${money(10000)}</button><button class="btn sm danger" data-act="coCancel" data-id="${c.id}">Отменить</button></div></div>`;
}
ACT.coPromo = d => { const c = S.concerts.find(x => x.id === d.id); if (!pay(10000, 'promo', 'Промо концерта, ' + c.city)) return; c.promo = (c.promo || 0) + 10000; c.demand = concertDemand(c); toast('Реклама запущена', 'good'); saveGame(); renderAll(); };
ACT.coCancel = d => modal(`<h2>Отменить концерт?</h2><p class="mute small">Аренда не вернётся, придётся заплатить неустойку 10% от проданных билетов, репутация снизится.</p><div class="row"><button class="btn danger" data-act="coCancelYes" data-id="${d.id}">Отменить концерт</button><button class="btn" data-act="closeModal">Нет</button></div>`);
ACT.coCancelYes = d => { cancelConcert(d.id); closeModal(); saveGame(); renderAll(); };

/* ================= ЖИЗНЬ ================= */
function viewLife() {
  const t = UI.lifeTab;
  const head = `<div class="vh"><h1 class="sp">Жизнь музыканта</h1><span class="chip gray">Настроение ${Math.round(S.st.happy)}%</span><span class="chip gray">Энергия ${Math.round(S.st.energy)}%</span></div>${tabsBar([['home', 'Недвижимость'], ['cars', 'Автомобили'], ['style', 'Стиль'], ['studio', 'Своя студия'], ['team', 'Команда'], ['love', 'Отношения'], ['friends', 'Друзья-артисты'], ['party', 'Вечеринки'], ['trips', 'Поездки']], t, 'lifeTab')}`;
  let body = '';
  if (t === 'home') body = `<div class="grid auto">${HOMES.map(h => { const cur = S.assets.home === h.id; const own = S.assets.owned.includes(h.id); return `<div class="card ${cur ? 'glow' : ''}"><div style="aspect-ratio:1.8;border-radius:12px;overflow:hidden;margin-bottom:10px">${art(h.id, h.id === 'villa' ? 'sun' : 'city', [['#1e3a8a', '#a855f7'], ['#7c2d12', '#f97316'], ['#312e81', '#ec4899']][hash(h.id) % 3])}</div><b>${h.name}</b><div class="small mute">${h.desc}</div><div class="small" style="margin:8px 0">+${h.energy} энергии/день · настроение +${h.happy} · медийность +${h.media}</div><div class="row"><b class="sp">${h.buy ? money(h.buy) : h.rent ? money(h.rent) + '/мес' : 'бесплатно'}</b>${cur ? '<span class="chip green">Ты живёшь здесь</span>' : `<button class="btn sm pri" data-act="buy" data-k="home" data-id="${h.id}">${own ? 'Переехать' : h.buy ? 'Купить' : 'Заселиться'}</button>`}</div></div>`; }).join('')}</div>`;
  if (t === 'cars') body = `<div class="grid auto">${CARS.map(c => { const own = S.assets.cars.includes(c.id); return `<div class="card"><div style="aspect-ratio:1.8;border-radius:12px;overflow:hidden;margin-bottom:10px">${scene('car', c.id)}</div><b>${c.name}</b><div class="small mute">медийность +${c.media} · настроение +${c.happy}</div><div class="row" style="margin-top:10px"><b class="sp">${money(c.price)}</b>${own ? '<span class="chip green">В гараже</span>' : `<button class="btn sm pri" data-act="buy" data-k="car" data-id="${c.id}">Купить</button>`}</div></div>`; }).join('')}</div><div class="small mute" style="margin-top:10px">Обслуживание: ${money(3500)} в месяц за каждый автомобиль. Фото с новой машиной дают бонус к охвату следующего поста.</div>`;
  if (t === 'style') body = `<div class="grid auto">${CLOTHES.map(c => { const own = S.assets.clothes.includes(c.id); return `<div class="card"><b>${c.name}</b><div class="small mute">медийность +${c.media}</div><div class="row" style="margin-top:10px"><b class="sp">${money(c.price)}</b>${own ? '<span class="chip green">Куплено</span>' : `<button class="btn sm pri" data-act="buy" data-k="cloth" data-id="${c.id}">Купить</button>`}</div></div>`; }).join('')}</div><div class="card" style="margin-top:14px"><h3>Сменить образ</h3><div class="small mute" style="margin-bottom:10px">Обнови внешность аватара — это заметят фанаты.</div><button class="btn" data-act="restyle">Открыть редактор образа (${money(2000)})</button></div>`;
  if (t === 'studio') body = `<div class="card" style="margin-bottom:14px"><div class="small mute">Без своей студии ты платишь за каждую смену записи. Своя студия — запись бесплатно и стабильное качество. Обслуживание: 0,4% стоимости в месяц.</div>${S.assets.studio ? `<div class="chip green" style="margin-top:10px">У тебя: ${OWN_STUDIOS.find(x => x.id === S.assets.studio).name}</div>` : ''}</div><div class="grid auto">${OWN_STUDIOS.map(s => `<div class="card"><div style="aspect-ratio:1.8;border-radius:12px;overflow:hidden;margin-bottom:10px">${scene('studio', s.id)}</div><b>${s.name}</b><div class="small mute">${s.desc} · качество записи ${s.q}</div><div class="row" style="margin-top:10px"><b class="sp">${money(s.price)}</b>${S.assets.studio === s.id ? '<span class="chip green">Твоя</span>' : `<button class="btn sm pri" data-act="buy" data-k="studio" data-id="${s.id}">Купить</button>`}</div></div>`).join('')}</div><div class="card" style="margin-top:14px"><h3>Аренда студии</h3><div class="small mute">Аренда студий оплачивается за смену прямо при записи трека — выбирай студию в разделе «Студия → Запись вокала».</div></div>`;
  if (t === 'team') {
    const roles = [['manager', 'Менеджер'], ['producer', 'Продюсер'], ['security', 'Охрана'], ['smm', 'SMM'], ['pr', 'PR']];
    body = `<div class="small mute" style="margin-bottom:12px">Зарплата списывается 1-го числа каждого месяца. Месячный фонд оплаты: <b style="color:#fff">${money(sum(Object.keys(S.team).map(r => (teamItem(r) || {salary: 0}).salary)))}</b></div>${roles.map(([r, n]) => `<div class="card" style="margin-bottom:12px"><h3>${n}</h3><div class="grid auto">${TEAM[r].map(it => { const on = S.team[r] === it.id; const lock = it.minLvl && levelIdx() < it.minLvl; return `<div class="tile ${on ? 'glow' : ''}" style="${on ? 'border-color:var(--vio2)' : ''}"><b>${it.name}</b><div class="small mute">${it.desc}</div><div class="row" style="margin-top:8px"><b class="small sp">${money(it.salary)}/мес</b>${on ? `<button class="btn sm danger" data-act="fire" data-r="${r}">Уволить</button>` : `<button class="btn sm pri" data-act="hire" data-r="${r}" data-id="${it.id}" ${lock ? 'disabled' : ''}>${lock ? 'Со статуса «' + LEVELS[it.minLvl].name + '»' : 'Нанять'}</button>`}</div></div>`; }).join('')}</div></div>`).join('')}`;
  }
  if (t === 'love') {
    if (S.partner) body = `<div class="card glow"><div class="row"><span class="av" style="width:72px;height:72px">${avatarSvg(S.partner.av)}</span><div class="sp"><b style="font-size:20px">${esc(S.partner.n)}</b><div class="small mute">${esc(S.partner.job)} · вместе ${S.day - S.partner.since} дн.</div></div></div><div class="small" style="margin:12px 0">Отношения дают +настроение и энергию каждый день, а публичная пара — медийность.</div><div class="row"><button class="btn pri" data-act="partnerDate">Романтический вечер (${money(5000 + S.st.pop * 200)})</button><button class="btn" data-act="openPhoneFrom" data-id="msgs">Написать</button><button class="btn danger" data-act="breakUp">Расстаться</button></div></div>`;
    else body = `<div class="small mute" style="margin-bottom:12px">Знакомства обновляются каждый день. Два удачных свидания — и вы пара.</div><div class="grid auto">${datingPool().map(p => `<div class="card"><div class="row nw"><span class="av" style="width:64px;height:64px">${avatarSvg(p.av)}</span><div><b>${esc(p.n)}, ${p.age}</b><div class="small mute">${esc(p.job)}</div><div class="small">Совместимость: ${p.chem}%</div></div></div><div class="small" style="margin:8px 0">Прогресс: ${'●'.repeat(p.stage)}${'○'.repeat(2 - p.stage)}</div><button class="btn sm pri" data-act="date" data-id="${p.id}">Пригласить на свидание (${money(1500 + S.st.pop * 150)})</button></div>`).join('')}</div>`;
  }
  if (t === 'friends') {
    const fr = ARTISTS.filter(a => (S.rel[a.id] || 0) > 0).sort((a, b) => (S.rel[b.id] || 0) - (S.rel[a.id] || 0));
    body = fr.length ? `<div class="grid auto">${fr.map(a => `<div class="card"><div class="row nw"><span class="av" style="width:52px;height:52px">${npcAvatar(a.n)}</span><div class="sp"><b>${esc(a.n)}</b><div class="tiny mute">${esc(a.g)} · ${TIER_INFO[a.t].label}</div></div>${S.friends.includes(a.id) ? '<span class="chip green">друг</span>' : ''}</div><div class="small" style="margin:10px 0 4px">Отношения: ${Math.round(S.rel[a.id])}/100</div>${bar(S.rel[a.id], 'green')}<div class="row" style="margin-top:10px"><button class="btn sm" data-act="hang" data-id="${a.id}">Встретиться</button><button class="btn sm" data-act="tab" data-v="studio">Фит</button></div>${S.rel[a.id] >= 60 ? '<div class="tiny good" style="margin-top:6px">Можно записать совместный альбом</div>' : ''}</div>`).join('')}</div>` : '<div class="card"><div class="empty">Знакомься с артистами на вечеринках, отмечай их в соцсетях и записывай фиты.</div></div>';
  }
  if (t === 'party') body = `<div class="grid auto">${PARTIES.map(p => `<div class="card"><div style="aspect-ratio:1.8;border-radius:12px;overflow:hidden;margin-bottom:10px">${scene('party', p.id)}</div><b>${p.name}</b><div class="small mute">Знакомства с артистами · медийность +${p.media} · −${p.energy} энергии · риск скандала ${Math.round(p.risk * 100)}%</div><div class="row" style="margin-top:10px"><b class="sp">${money(p.price)}</b><button class="btn sm pri" data-act="party" data-id="${p.id}" ${levelIdx() < p.minLvl ? 'disabled' : ''}>${levelIdx() < p.minLvl ? 'Со статуса «' + LEVELS[p.minLvl].name + '»' : 'Пойти'}</button></div></div>`).join('')}</div>`;
  if (t === 'trips') body = `<div class="small mute" style="margin-bottom:12px">Поездки полностью восстанавливают энергию, поднимают настроение, дают бонус к контенту и немного фанатов в стране назначения.</div><div class="grid auto">${TRIPS.map(t2 => `<div class="card"><div style="aspect-ratio:1.8;border-radius:12px;overflow:hidden;margin-bottom:10px">${scene('travel', t2.id)}</div><b>${t2.name}</b><div class="small mute">${country(t2.c).n} · настроение +${t2.happy}</div><div class="row" style="margin-top:10px"><b class="sp">${money(t2.price)}</b><button class="btn sm pri" data-act="trip" data-id="${t2.id}">Поехать</button></div></div>`).join('')}</div>`;
  return head + body;
}
ACT.lifeTab = d => { UI.lifeTab = d.v; renderView(); };
ACT.buy = d => { if (buyItem(d.k, d.id)) { toast('Покупка совершена', 'good'); saveGame(); renderAll(); } };
ACT.hire = d => { if (hire(d.r, d.id)) { toast('Новый человек в команде', 'good'); saveGame(); renderAll(); } };
ACT.fire = d => { S.team[d.r] = null; toast('Сотрудник уволен'); saveGame(); renderAll(); };
ACT.date = d => { const r = dateAction(d.id); if (!r) return; toast(r.partner ? 'Теперь вы пара с ' + r.p.n + '!' : r.ok ? 'Отличное свидание!' : 'Свидание не задалось', r.ok || r.partner ? 'good' : 'bad'); saveGame(); renderAll(); };
ACT.partnerDate = () => { const c = 5000 + S.st.pop * 200; if (S.st.energy < 10) { toast('Мало энергии', 'bad'); return; } if (!pay(c, 'lifestyle', 'Вечер с ' + S.partner.n)) return; S.st.energy -= 10; S.st.happy = clamp(S.st.happy + 10, 0, 100); S.flags.contentBoost = 0.3; toast('Чудесный вечер', 'good'); saveGame(); renderAll(); };
ACT.breakUp = () => { breakUp(); saveGame(); renderAll(); };
ACT.hang = d => { if (hangWithFriend(d.id)) { toast('Отношения улучшились', 'good'); saveGame(); renderAll(); } };
ACT.party = d => { const r = goParty(d.id); if (!r) return; saveGame(); renderAll(); modal(`<h2>${r.scandal ? 'Вечеринка со скандалом' : 'Отличная вечеринка!'}</h2><p class="small mute">${r.scandal ? 'Видео с вечеринки разошлось по сети. Репутация пострадала, зато о тебе говорят.' : 'Ты завёл полезные знакомства.'}</p>${r.met.length ? `<div class="list">${r.met.map(a => `<div class="li"><span class="av">${npcAvatar(a.n)}</span><div class="tx"><div class="t1">${esc(a.n)}</div><div class="t2">отношения ${Math.round(S.rel[a.id])}/100</div></div></div>`).join('')}</div>` : ''}<div class="row" style="margin-top:12px"><button class="btn pri" data-act="closeModal">Ок</button><button class="btn" data-act="openPhoneFrom" data-id="ig">Выложить фото</button></div>`); };
ACT.trip = d => { if (goTrip(d.id)) { toast('Поездка удалась! Энергия восстановлена', 'good'); saveGame(); renderAll(); } };
ACT.restyle = () => { if (!canPay(2000)) { toast('Нужно ' + money(2000), 'bad'); return; } UI.av = Object.assign({}, S.player.av); restyleModal(); };
function restyleModal() {
  const row = (k, n, list, labels) => `<div style="margin-bottom:10px"><div class="small mute b" style="margin-bottom:6px">${n}</div><div class="seg">${list.map((x, i) => `<button class="${UI.av[k] === i ? 'on' : ''}" data-act="rsAv" data-k="${k}" data-v="${i}" ${labels ? '' : `style="width:34px;padding:0;background:${Array.isArray(x) ? 'linear-gradient(135deg,' + x[0] + ',' + x[1] + ')' : x}" aria-label="${n} ${i + 1}"`}>${labels ? x : ''}</button>`).join('')}</div></div>`;
  modal(`<h2>Новый образ</h2><div class="av-big" style="width:140px;height:140px;margin:10px auto">${avatarSvg(UI.av)}</div>${row('hair', 'Причёска', HAIR_STYLES, true)}${row('hc', 'Цвет волос', HAIR_COLORS)}${row('acc', 'Аксессуар', ACCS, true)}${row('out', 'Одежда', OUTFITS)}${row('bg', 'Фон', AV_BG)}<div class="row"><button class="btn pri" data-act="rsSave">Сохранить (${money(2000)})</button><button class="btn" data-act="closeModal">Отмена</button></div>`);
}
ACT.rsAv = d => { UI.av[d.k] = +d.v; restyleModal(); };
ACT.rsSave = () => { if (!pay(2000, 'lifestyle', 'Стилист: новый образ')) return; S.player.av = UI.av; S.st.media = clamp(S.st.media + 1, 0, 100); closeModal(); saveGame(); renderAll(); toast('Новый образ!', 'good'); };

/* ================= ФИНАНСЫ ================= */
function viewFinance() {
  const t = UI.finTab;
  const h = S.hist.slice(-30); const inc30 = sum(h.map(x => x.inc)), exp30 = sum(h.map(x => x.exp));
  const head = `<div class="vh"><h1 class="sp">Менеджмент и финансы</h1>${seg('cur', [['UAH', '₴ Гривна'], ['USD', '$ Доллар'], ['EUR', '€ Евро']], S.currency, 'cur')}</div>${tabsBar([['overview', 'Обзор'], ['tx', 'Транзакции'], ['contracts', 'Контракты']], t, 'finTab')}`;
  if (t === 'tx') {
    const f = UI.txF || 'all';
    const list = S.tx.filter(x => f === 'all' || (f === 'in' ? x.a > 0 : x.a < 0)).slice(0, 300);
    return head + `${tabsBar([['all', 'Все'], ['in', 'Доходы'], ['out', 'Расходы']], f, 'txF')}<div class="card scroll"><table><thead><tr><th>Дата</th><th>Описание</th><th>Категория</th><th class="num">Сумма</th></tr></thead><tbody>${list.map(x => `<tr><td style="white-space:nowrap">${fmtShort(x.d)} ${dateOf(x.d).getUTCFullYear()}</td><td>${esc(x.t)}</td><td class="mute small">${CAT_NAMES[x.c] || ''}</td><td class="num ${x.a > 0 ? 'good' : ''}">${x.a > 0 ? '+' : ''}${money(x.a)}</td></tr>`).join('')}</tbody></table>${list.length ? '' : '<div class="empty">Нет транзакций</div>'}</div>`;
  }
  if (t === 'contracts') {
    return head + `<div class="grid g2"><div class="card"><h3>Лейбл</h3>${S.label ? `<div class="row"><b class="sp" style="font-size:18px">${esc(S.label.name)}</b><span class="chip pink">активен</span></div><div class="list" style="margin-top:10px"><div class="li"><span class="tx small">Твоя доля роялти</span><b>${Math.round(S.label.share * 100)}%</b></div><div class="li"><span class="tx small">Буст прослушиваний</span><b>+${Math.round(S.label.boost * 100)}%</b></div><div class="li"><span class="tx small">Промо на каждый релиз</span><b>${fmtN(S.label.promo)} стримов</b></div><div class="li"><span class="tx small">До окончания</span><b>${S.label.until - S.day} дн.</b></div></div><button class="btn danger sm" style="margin-top:12px" data-act="labelBreak">Расторгнуть (неустойка ${money(Math.max(50000, S.totals.earned * 0.1))})</button>` : '<div class="small mute">Ты независимый артист и получаешь 100% роялти. Лейблы начнут писать, когда популярность превысит ~25. Предложения приходят в «Сообщения».</div>'}</div>
    <div class="card"><h3>Открытые предложения</h3>${(() => { const o = []; S.msgs.forEach(th => th.list.forEach((m, i) => { if (m.offer && m.offer.status === 'open') o.push({th, m, i}); })); return o.length ? `<div class="list">${o.map(x => `<div class="li"><div class="tx"><div class="t1">${esc(x.th.from)}</div><div class="t2">${({feat: 'Фит', label: 'Контракт с лейблом', brand: 'Рекламная интеграция', fest: 'Фестиваль', interview: 'Интервью', beef: 'Конфликт'})[x.m.offer.type]}</div></div><button class="btn sm" data-act="openThread" data-id="${x.th.id}">Открыть</button></div>`).join('')}</div>` : '<div class="empty">Нет предложений</div>'; })()}</div></div>`;
  }
  const incCats = ['spotify', 'apple', 'youtube', 'soundcloud', 'tiktok', 'concerts', 'ads', 'merch', 'contracts', 'awards'];
  const expCats = ['recording', 'producers', 'mixing', 'feats', 'clips', 'promo', 'rent', 'team', 'concert_cost', 'lifestyle', 'other'];
  const im = Math.max(1, ...incCats.map(c => S.fin[c] || 0)); const em = Math.max(1, ...expCats.map(c => -(S.fin[c] || 0)));
  const hh = S.hist.slice(-60);
  return head + `<div class="grid g4">${tile('Баланс', money(S.money))}${tile('Доход за 30 дн.', '<span class="good">+' + money(inc30) + '</span>')}${tile('Расходы за 30 дн.', '<span class="bad">−' + money(exp30) + '</span>')}${tile('Итог за 30 дн.', `<span class="${inc30 - exp30 >= 0 ? 'good' : 'bad'}">${money(inc30 - exp30)}</span>`)}</div>
  <div class="card" style="margin-top:14px"><div class="row"><h3 class="sp" style="margin:0">Доходы и расходы по дням</h3><span class="chip green">доход</span><span class="chip red">расход</span></div>${chartBox('chFin', [{v: hh.map(x => x.inc), c: '#34d399'}, {v: hh.map(x => x.exp), c: '#f43f5e'}], {labels: hh.map(x => fmtShort(x.d)), fmt: v => money(v)})}</div>
  <div class="grid g2" style="margin-top:14px"><div class="card"><h3>Источники дохода (всё время)</h3><div class="cbars">${incCats.map(c => `<div class="r"><span>${CAT_NAMES[c]}</span>${bar((S.fin[c] || 0) / im * 100, 'green')}<b class="num small">${money(S.fin[c] || 0)}</b></div>`).join('')}</div></div>
  <div class="card"><h3>Расходы (всё время)</h3><div class="cbars">${expCats.map(c => `<div class="r"><span>${CAT_NAMES[c]}</span>${bar(-(S.fin[c] || 0) / em * 100)}<b class="num small">${money(-(S.fin[c] || 0))}</b></div>`).join('')}</div></div></div>
  <div class="card" style="margin-top:14px"><h3>Ежемесячные обязательства</h3><div class="list"><div class="li"><span class="tx small">Жильё: ${homeEffects().name}</span><b class="small">${money(homeEffects().rent)}</b></div>${Object.keys(S.team).map(r => teamItem(r)).filter(Boolean).map(x => `<div class="li"><span class="tx small">${x.name}</span><b class="small">${money(x.salary)}</b></div>`).join('')}${S.assets.cars.length ? `<div class="li"><span class="tx small">Обслуживание авто</span><b class="small">${money(S.assets.cars.length * 3500)}</b></div>` : ''}${S.assets.studio ? `<div class="li"><span class="tx small">Обслуживание студии</span><b class="small">${money(OWN_STUDIOS.find(x => x.id === S.assets.studio).price * 0.004)}</b></div>` : ''}</div><div class="small mute" style="margin-top:8px">Списывается 1-го числа. Курс ${year()}: 1 $ = ${rate('USD').toFixed(2)} ₴, 1 € = ${rate('EUR').toFixed(2)} ₴.</div></div>`;
}
ACT.finTab = d => { UI.finTab = d.v; renderView(); };
ACT.txF = d => { UI.txF = d.v; renderView(); };
ACT.cur = d => { S.currency = d.v; saveGame(); renderAll(); };
ACT.openThread = d => { openPhone('msgs'); go('th', d.id); };
ACT.labelBreak = () => { const fee = Math.max(50000, S.totals.earned * 0.1); if (!pay(fee, 'contracts', 'Неустойка: расторжение с ' + S.label.name)) return; addNews('industry', S.player.alias + ' разорвал контракт с ' + S.label.name, 'Артист выплатил неустойку и снова независим.', 'studio', true); S.label = null; saveGame(); renderAll(); };

/* ================= КАРЬЕРА ================= */
function viewCareer() {
  const lvl = levelIdx(); const ml = monthlyListeners();
  const s = S.soc;
  const plats = [['Instagram', s.ig.f, 'ig'], ['TikTok', s.tt.f, 'tt'], ['YouTube', s.yt.f, 'yt'], ['Telegram', s.tg.f, 'tg'], ['X', s.x.f, 'x'], ['SoundCloud', s.sc.f, 'sc']];
  const pm = Math.max(1, ...plats.map(p => p[1]));
  const geo = Object.entries(S.geo).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const hh = S.hist.slice(-120);
  return `<div class="vh"><h1 class="sp">Карьера</h1><span class="chip">${LEVELS[lvl].name}</span></div>
  <div class="card"><h3>Путь к легенде</h3><div class="col" style="gap:8px">${LEVELS.map((l, i) => `<div class="row nw"><span class="chip ${i <= lvl ? '' : 'gray'}" style="width:28px;justify-content:center">${i + 1}</span><b class="sp ${i <= lvl ? '' : 'mute'}">${l.name}</b><span class="small mute">${fmtN(l.ml)} слушателей${l.awards ? ' + ' + l.awards + ' награды' : ''}</span>${i <= lvl ? IC.check.replace('<svg', '<svg width="18" style="color:#34d399"') : ''}</div>`).join('')}</div></div>
  <div class="grid g2" style="margin-top:14px"><div class="card"><h3>Подписчики по платформам</h3><div class="cbars">${plats.map(([n, v, id]) => `<div class="r"><span class="row nw" style="gap:8px"><span class="cov" style="width:22px;height:22px;border-radius:6px">${appIcon(id)}</span>${n}</span>${bar(v / pm * 100, 'blue')}<b class="num small">${fmtN(v)}</b></div>`).join('')}</div></div>
  <div class="card"><h3>География фанатов</h3><div class="cbars">${geo.map(([c]) => `<div class="r"><span>${country(c).n}</span>${bar(geoShare(c) * 100)}<b class="num small">${fmtN(S.st.fans * geoShare(c))}</b></div>`).join('')}</div><div class="tiny mute" style="margin-top:8px">Новые страны открываются через фиты с иностранными артистами, поездки, туры и рост статуса.</div></div></div>
  <div class="card" style="margin-top:14px"><div class="row"><h3 class="sp" style="margin:0">Фанаты и популярность</h3><span class="chip gray">120 дней</span></div>${chartBox('chFans', [{v: hh.map(x => x.fans), c: '#ec4899'}], {labels: hh.map(x => fmtShort(x.d))})}</div>
  <div class="grid g2" style="margin-top:14px"><div class="card"><h3>Награды</h3>${S.awards.length ? `<div class="list">${S.awards.slice().reverse().map(a => `<div class="li">${IC.trophy.replace('<svg', `<svg width="22" style="color:${a.win ? '#fbbf24' : '#6b6b80'}"`)}<div class="tx"><div class="t1">${esc(a.name)} ${a.y}</div><div class="t2">${esc(a.cat)} · «${esc(a.track)}» · ${a.win ? 'победа' : 'номинация'}</div></div></div>`).join('')}</div>` : '<div class="empty">Премии вручаются 12 декабря (национальная) и 8 февраля (международная). Нужны большие прослушивания за год.</div>'}</div>
  <div class="card"><h3>Хроника карьеры</h3><div class="list" style="max-height:420px;overflow:auto">${S.timeline.map(e => `<div class="li"><span class="chip gray">${fmtShort(e.d)} ${dateOf(e.d).getUTCFullYear()}</span><span class="tx small">${esc(e.t)}</span></div>`).join('')}</div></div></div>
  <div class="grid g4" style="margin-top:14px">${tile('Всего заработано', money(S.totals.earned))}${tile('Концертов', S.totals.concerts)}${tile('Продано билетов', fmtN(S.totals.tickets))}${tile('Просмотры TikTok', fmtN(S.totals.ttViews))}${tile('Просмотры YouTube', fmtN(S.totals.ytViews))}${tile('Треков записано', S.tracks.length)}${tile('Релизов', S.releases.length)}${tile('Слушатели в месяц', fmtN(ml))}</div>`;
}

