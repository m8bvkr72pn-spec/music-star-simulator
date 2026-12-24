/* MUSIC STAR SIMULATOR v2 — лейблы: предложения контрактов, торг, обязательства, досрочное расторжение */
'use strict';

IC.label = I('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="M12 3v3M21 12h-3"/>');
NAV.splice(NAV.findIndex(n => n[0] === 'finance'), 0, ['labels', 'Лейблы', IC.label]);

// вымышленные лейблы: уровень 1 — инди, 5 — мейджор
const LBL = [
  {id: 'pidval', n: 'Підвал Records', t: 1, from: 'Киев', c: '#f59e0b', d: 'Маленький инди-лейбл: свои люди, честные условия, но скромный бюджет.'},
  {id: 'nzvuk', n: 'Ночной Звук Records', t: 1, from: 'Харьков', c: '#6366f1', d: 'Андерграунд, рэп и фонк. Ищут сырые таланты.'},
  {id: 'bluehour', n: 'Blue Hour Label', t: 1, from: 'Львов', c: '#0ea5e9', d: 'Инди-поп и лоу-фай. Отличные дизайнеры обложек.'},
  {id: 'kyivug', n: 'Kyiv Underground', t: 2, from: 'Киев', c: '#22c55e', d: 'Сильнейший независимый лейбл страны: клубы, фестивали, своя тусовка.'},
  {id: 'neon', n: 'Neon Wave Music', t: 2, from: 'Одесса', c: '#ec4899', d: 'Танцевальная музыка и поп. Умеют делать хиты для TikTok.'},
  {id: 'orbit', n: 'Orbit Entertainment', t: 3, from: 'Варшава', c: '#a855f7', d: 'Крупный лейбл Восточной Европы: радио, ТВ и большие туры.'},
  {id: 'skyline', n: 'Skyline Music Group', t: 3, from: 'Берлин', c: '#14b8a6', d: 'Европейский лейбл с сильным отделом стриминга и плейлистов.'},
  {id: 'pulse', n: 'Global Pulse Records', t: 4, from: 'Лондон', c: '#ef4444', d: 'Международный дистрибьютор: релизы сразу в 60 странах.'},
  {id: 'atlas', n: 'Atlas Sound', t: 4, from: 'Лос-Анджелес', c: '#eab308', d: 'Американский лейбл с выходом на западные чарты.'},
  {id: 'titan', n: 'Titan Music Group', t: 5, from: 'Нью-Йорк', c: '#f97316', d: 'Мейджор: огромные бюджеты, мировые звёзды и жёсткие условия.'},
  {id: 'universe', n: 'Universe Records', t: 5, from: 'Лос-Анджелес', c: '#3b82f6', d: 'Мейджор №1 в мире. Подписывают единицы.'}
];
// уровень: минимальная популярность, аванс (₴), доля артиста, буст прослушиваний, промо на релиз, обязательные релизы
const LT = {
  1: {rel: 1, pop: 2, adv: 40e3, sh: [.55, .7], boost: .12, promo: 3e3, need: [2, 3], name: 'Инди'},
  2: {rel: 3, pop: 12, adv: 200e3, sh: [.45, .6], boost: .22, promo: 15e3, need: [3, 4], name: 'Крупный инди'},
  3: {rel: 6, pop: 28, adv: 1.2e6, sh: [.35, .5], boost: .35, promo: 80e3, need: [3, 5], name: 'Национальный'},
  4: {rel: 10, pop: 45, adv: 7e6, sh: [.28, .4], boost: .5, promo: 400e3, need: [4, 6], name: 'Международный'},
  5: {rel: 15, pop: 62, adv: 35e6, sh: [.2, .32], boost: .7, promo: 2e6, need: [5, 8], name: 'Мейджор'}
};
UI.lblTab = 'offers';
const lbl = id => LBL.find(l => l.id === id);
const lblSt = () => (S.lbl = S.lbl || {offers: [], hist: [], cool: {}, last: 0});
const lblRel = () => S.releases.filter(r => r.status === 'out' && S.label && r.day >= S.label.since).length;
const lblOk = T => S.st.pop + 4 >= T.pop && released().length >= T.rel;
const recentBoom = () => S.boom && S.boom.log && S.boom.log[0] && S.day - S.boom.log[0].d <= 3;

function lblMakeOffer(L) {
  const T = LT[L.t], k = 1 + Math.max(0, S.st.pop - T.pop) / 40 + (recentBoom() ? .25 : 0);
  return {
    id: uid(), lab: L.id, d: S.day, exp: S.day + 7, years: ri(1, 3) + (L.t >= 4 ? 1 : 0),
    adv: Math.round(T.adv * k * rand(.75, 1.3) / 1000) * 1000,
    share: +rand(T.sh[0], T.sh[1]).toFixed(2), boost: +(T.boost * rand(.85, 1.15)).toFixed(2),
    promo: Math.round(T.promo * rand(.8, 1.3) / 100) * 100, need: ri(T.need[0], T.need[1]), neg: 0
  };
}
// раз в день: шанс, что какой-то лейбл заинтересуется
function labelTick() {
  const L0 = lblSt();
  L0.offers.forEach(o => { if (o.exp < S.day && !o.done) { o.done = 'expired'; } });
  L0.offers = L0.offers.filter(o => !o.done || S.day - o.exp < 30);
  if (S.label || !released().length || L0.offers.filter(o => !o.done).length >= 3) return;
  const p = Math.min(.15, .015 + S.st.pop * .0015 + (recentBoom() ? .12 : 0) + (S.day - (L0.last || 0) > 45 ? .03 : 0));
  if (!chance(p)) return;
  const pool = LBL.filter(l => lblOk(LT[l.t]) && !(L0.cool[l.id] > S.day) && !L0.offers.some(o => o.lab === l.id && !o.done));
  if (!pool.length) return;
  const top = Math.max(...pool.map(l => l.t));
  const L = chance(.65) ? pick(pool.filter(l => l.t === top)) : pick(pool);
  const o = lblMakeOffer(L); L0.offers.unshift(o); L0.last = S.day;
  addMsg({from: L.n, kind: 'label'}, `Здравствуйте, ${S.player.alias}! Мы — ${L.n} (${L.from}). Слушаем ваши релизы и хотим подписать вас: аванс ${money(o.adv)}, ${Math.round(o.share * 100)}% роялти вам, контракт на ${o.years} ${o.years === 1 ? 'год' : o.years < 5 ? 'года' : 'лет'}. Все условия — в разделе «Лейблы». Предложение действует 7 дней.`);
  S._events.push({title: '📝 Лейбл предлагает контракт', text: L.n + ' (' + LT[L.t].name.toLowerCase() + ' лейбл) хочет подписать тебя. Аванс ' + money(o.adv) + '. Открой раздел «Лейблы».', big: L.t >= 3});
  notify('msgs', L.n, 'Предложение контракта: аванс ' + money(o.adv));
}

ACT.lblSign = d => {
  const L0 = lblSt(), o = L0.offers.find(x => x.id === d.id); if (!o || o.done) return;
  if (S.label) return toast('У тебя уже есть контракт', 'bad');
  const L = lbl(o.lab);
  modal(`<h2>Подписать контракт с ${esc(L.n)}?</h2><div class="list" style="margin:12px 0">${lblTerms(o)}</div><p class="small mute">Ты обязуешься выпустить ${o.need} ${o.need < 5 ? 'релиза' : 'релизов'} за ${o.years} ${o.years === 1 ? 'год' : 'года'}. Если не успеешь — неустойка 50% аванса. Досрочный разрыв — 150% аванса.</p><div class="row" style="margin-top:14px"><button class="btn pri" data-act="lblSignYes" data-id="${o.id}">Подписать</button><button class="btn" data-act="closeModal">Подумать</button></div>`);
};
ACT.lblSignYes = d => {
  const L0 = lblSt(), o = L0.offers.find(x => x.id === d.id), L = lbl(o.lab); closeModal();
  S.label = {id: L.id, name: L.n, tier: L.t, share: o.share, boost: o.boost, promo: o.promo, since: S.day, until: S.day + o.years * 365, need: o.need, adv: o.adv, years: o.years};
  addTx(o.adv, 'contracts', 'Аванс от ' + L.n);
  o.done = 'signed'; L0.offers.filter(x => !x.done).forEach(x => { x.done = 'declined'; });
  L0.hist.unshift({lab: L.id, n: L.n, d: S.day, adv: o.adv, res: 'Подписан'});
  S.st.media = clamp(S.st.media + L.t * 1.5, 0, 100); S.st.rep = clamp(S.st.rep + L.t, 0, 100);
  addNews('industry', S.player.alias + ' подписал контракт с ' + L.n, L.t >= 3 ? 'Источники называют сделку одной из крупнейших в этом году.' : 'Артист присоединился к ростеру лейбла.', 'studio', true);
  pushTimeline('Контракт с ' + L.n + ' (' + LT[L.t].name + ')');
  toast('Контракт подписан! Аванс +' + money(o.adv), 'good'); saveGame(); renderAll();
};
ACT.lblNeg = d => {
  const L0 = lblSt(), o = L0.offers.find(x => x.id === d.id); if (!o || o.done) return;
  if (o.neg) return toast('Лейбл уже сказал, что это финальные условия');
  o.neg = 1; const L = lbl(o.lab), r = Math.random(), good = .5 + S.st.rep / 300 + (recentBoom() ? .1 : 0);
  if (r < good) {
    const up = rand(.15, .4); o.adv = Math.round(o.adv * (1 + up) / 1000) * 1000; if (chance(.5)) o.share = +Math.min(.85, o.share + .05).toFixed(2);
    toast(L.n + ' согласился улучшить условия: аванс ' + money(o.adv), 'good');
  } else if (r < good + .22) {
    o.done = 'withdrawn'; L0.cool[L.id] = S.day + 90; L0.hist.unshift({lab: L.id, n: L.n, d: S.day, adv: o.adv, res: 'Отозвал предложение'});
    toast(L.n + ' отозвал предложение: «Не сошлись в ожиданиях»', 'bad');
  } else toast(L.n + ': «Это наши финальные условия»');
  saveGame(); renderView();
};
ACT.lblNo = d => {
  const L0 = lblSt(), o = L0.offers.find(x => x.id === d.id); if (!o) return;
  o.done = 'declined'; L0.cool[o.lab] = S.day + 60; L0.hist.unshift({lab: o.lab, n: lbl(o.lab).n, d: S.day, adv: o.adv, res: 'Ты отказал'});
  toast('Ты отказал ' + lbl(o.lab).n); saveGame(); renderView();
};
ACT.lblBreak = () => {
  const fee = Math.round((S.label.adv || 100000) * 1.5);
  modal(`<h2>Разорвать контракт?</h2><p class="mute" style="margin:10px 0">Неустойка ${esc(S.label.name)}: <b style="color:#fff">${money(fee)}</b>. Репутация немного упадёт.</p><div class="row"><button class="btn danger" data-act="lblBreakYes">Разорвать</button><button class="btn" data-act="closeModal">Отмена</button></div>`);
};
ACT.lblBreakYes = () => {
  const fee = Math.round((S.label.adv || 100000) * 1.5); closeModal();
  if (!pay(fee, 'contracts', 'Неустойка: разрыв с ' + S.label.name)) return;
  addNews('industry', S.player.alias + ' разорвал контракт с ' + S.label.name, 'Артист выплатил неустойку и снова стал независимым.', 'studio', true);
  lblSt().hist.unshift({lab: S.label.id, n: S.label.name, d: S.day, adv: S.label.adv, res: 'Контракт разорван'});
  pushTimeline('Разрыв контракта с ' + S.label.name); S.st.rep = clamp(S.st.rep - 4, 0, 100); S.label = null;
  saveGame(); renderAll();
};
ACT.lblTab = d => { UI.lblTab = d.v; renderView(); };

// окончание контракта: проверка обязательств (до штатного обработчика в sim.js)
const _lblNextDay = nextDay;
nextDay = function () {
  try {
    const l = S.label;
    if (l && l.need && S.day + 1 >= l.until) {
      const done = lblRel();
      if (done < l.need) { const fine = Math.round(l.adv * .5); addTx(-fine, 'contracts', 'Неустойка: не выполнен план релизов (' + l.name + ')'); S.st.rep = clamp(S.st.rep - 5, 0, 100); }
      lblSt().hist.unshift({lab: l.id, n: l.name, d: S.day + 1, adv: l.adv, res: done < l.need ? 'Завершён, план не выполнен' : 'Завершён успешно'});
    }
  } catch (e) { console.warn(e); }
  const ev = _lblNextDay.apply(this, arguments);
  try { labelTick(); } catch (e) { console.warn(e); }
  return ev;
};

/* ---------- экран ---------- */
function lblTerms(o) {
  const row = (k, v) => `<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)"><span class="sp small mute">${k}</span><b style="white-space:nowrap">${v}</b></div>`;
  return row('Аванс', money(o.adv)) + row('Твоя доля роялти', Math.round(o.share * 100) + '%') + row('Рост прослушиваний', '+' + Math.round(o.boost * 100) + '%') + row('Промо каждого релиза', money(o.promo)) + row('Срок', o.years + ' ' + (o.years === 1 ? 'год' : o.years < 5 ? 'года' : 'лет')) + row('План релизов', o.need + ' шт.');
}
const lblLogo = (L, s = 46) => `<span class="lbl-logo" style="width:${s}px;height:${s}px;background:${L.c}">${esc(L.n.replace(/[^A-Za-zА-Яа-яІіЇї]/g, '').slice(0, 2).toUpperCase())}</span>`;
const lblStars = t => '★'.repeat(t) + '<span style="opacity:.25">' + '★'.repeat(5 - t) + '</span>';
function viewLabels() {
  const L0 = lblSt(), t = UI.lblTab, open = L0.offers.filter(o => !o.done);
  const head = `<div class="vh"><h1 class="sp">Лейблы</h1><span class="chip gray">Популярность ${Math.round(S.st.pop)}</span>${S.label ? `<span class="chip pink">${esc(S.label.name)}</span>` : '<span class="chip gray">Независимый артист</span>'}</div>
    ${tabsBar([['offers', 'Предложения' + (open.length ? ' (' + open.length + ')' : '')], ['contract', 'Мой контракт'], ['list', 'Все лейблы'], ['hist', 'История']], t, 'lblTab')}`;
  let body = '';
  if (t === 'offers') {
    if (S.label) body += `<div class="card">Ты уже подписан на <b>${esc(S.label.name)}</b> до ${fmtDate(S.label.until)}. Новые предложения появятся после окончания контракта.</div>`;
    else if (!open.length) body += `<div class="card"><h3>Пока предложений нет</h3><p class="small mute" style="margin-top:6px">Лейблы следят за релизами, популярностью и вирусными выстрелами. ${released().length ? 'Выпускай треки и расти — предложения будут приходить чаще. После выстрела трека шанс заметно выше.' : 'Сначала выпусти хотя бы один трек.'}</p></div>`;
    body += `<div class="lbl-grid">${open.map(o => { const L = lbl(o.lab), left = o.exp - S.day;
      return `<div class="card lbl-card" style="--lc:${L.c}"><div class="row nw">${lblLogo(L)}<div class="sp"><b style="font-size:17px">${esc(L.n)}</b><div class="small mute">${LT[L.t].name} · ${esc(L.from)} · <span style="color:#facc15">${lblStars(L.t)}</span></div></div></div>
        <p class="small mute" style="margin:8px 0">${esc(L.d)}</p><div class="list">${lblTerms(o)}</div><div class="tiny mute" style="margin:8px 0">${left <= 0 ? 'Истекает сегодня' : 'Действует ещё ' + left + ' дн.'}${o.neg ? ' · торг уже был' : ''}</div>
        <div class="row" style="gap:8px"><button class="btn sm pri" data-act="lblSign" data-id="${o.id}">Подписать</button><button class="btn sm" data-act="lblNeg" data-id="${o.id}" ${o.neg ? 'disabled' : ''}>Торговаться</button><button class="btn sm ghost" data-act="lblNo" data-id="${o.id}">Отказать</button></div></div>`; }).join('')}</div>`;
  }
  if (t === 'contract') {
    const l = S.label;
    if (!l) body += `<div class="card"><h3>Ты независимый артист</h3><p class="small mute" style="margin-top:6px">100% роялти твои, но всё продвижение — за свой счёт. Лейбл даёт аванс, бюджет на промо и рост прослушиваний, но забирает часть дохода.</p></div>`;
    else {
      const L = lbl(l.id) || {c: '#ec4899', n: l.name, t: l.tier || 2, from: ''}, done = lblRel(), need = l.need || 0, total = l.until - l.since, pass = clamp((S.day - l.since) / total * 100, 0, 100);
      body += `<div class="card glow"><div class="row nw">${lblLogo(L, 56)}<div class="sp"><b style="font-size:20px">${esc(l.name)}</b><div class="small mute">${l.tier ? LT[l.tier].name + ' лейбл · ' : ''}с ${fmtDate(l.since)} по ${fmtDate(l.until)}</div></div></div>
        <div class="grid g2" style="gap:8px;margin:14px 0">${tile('Твоя доля роялти', Math.round(l.share * 100) + '%')}${tile('Буст прослушиваний', '+' + Math.round(l.boost * 100) + '%')}${tile('Промо на релиз', money(l.promo))}${tile('Аванс', l.adv ? money(l.adv) : '—')}</div>
        ${need ? `<div class="small b" style="margin-bottom:6px">План релизов: ${done} из ${need}</div>${bar(done / need * 100, done >= need ? 'good' : '')}<p class="tiny mute" style="margin:6px 0 12px">${done >= need ? 'План выполнен 👍' : 'Не выполнишь к концу контракта — неустойка ' + money(l.adv * .5) + '.'}</p>` : ''}
        <div class="small b" style="margin-bottom:6px">Срок контракта</div>${bar(pass)}<p class="tiny mute" style="margin:6px 0 12px">Осталось ${Math.max(0, l.until - S.day)} дн.</p>
        <button class="btn sm danger" data-act="lblBreak">Разорвать контракт (${money(Math.round((l.adv || 100000) * 1.5))})</button></div>`;
    }
  }
  if (t === 'list') body += `<p class="small mute" style="margin-bottom:12px">Чем выше уровень лейбла — тем больше аванс и продвижение, но меньше твоя доля. Лейбл может заинтересоваться, когда твоя популярность приближается к его порогу и в каталоге достаточно треков. Сейчас у тебя: <b style="color:#fff">${released().length}</b>.</p><div class="grid auto">${LBL.map(L => { const T = LT[L.t], ok = lblOk(T), cool = L0.cool[L.id] > S.day;
    return `<div class="card ${ok ? '' : 'job-lock'}"><div class="row nw">${lblLogo(L)}<div class="sp"><b>${esc(L.n)}</b><div class="small mute">${T.name} · ${esc(L.from)}</div><div style="color:#facc15;font-size:12px">${lblStars(L.t)}</div></div></div><p class="small mute" style="margin:8px 0">${esc(L.d)}</p>
      <div class="small">Аванс от <b>${money(T.adv * .75)}</b> · доля ${Math.round(T.sh[0] * 100)}–${Math.round(T.sh[1] * 100)}%</div><div style="margin-top:8px">${S.label && S.label.id === L.id ? '<span class="chip pink">Твой лейбл</span>' : cool ? `<span class="chip gray">Не интересуется до ${fmtShort(L0.cool[L.id])}</span>` : ok ? '<span class="chip">Следит за тобой</span>' : `<span class="chip gray">🔒 Популярность ${T.pop}+ и ${T.rel} ${T.rel === 1 ? 'трек' : T.rel < 5 ? 'трека' : 'треков'}</span>`}</div></div>`; }).join('')}</div>`;
  if (t === 'hist') body += `<div class="card">${L0.hist.length ? L0.hist.map(h => `<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)"><span class="small mute" style="width:90px">${fmtShort(h.d)}</span><b class="sp">${esc(h.n)}</b><span class="small">${h.res}</span><span class="small mute" style="width:110px;text-align:right">${money(h.adv)}</span></div>`).join('') : '<p class="small mute">История пуста.</p>'}</div>`;
  return head + body;
}
const _lblRenderView = renderView;
renderView = function () {
  if (S && UI.tab === 'labels') { $('#view').innerHTML = viewLabels(); return; }
  return _lblRenderView.apply(this, arguments);
};
