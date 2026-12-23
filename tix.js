/* MUSIC STAR SIMULATOR — билетный сайт в Chrome: афиша, продажа билетов, организация концертов (внутриигровая имитация) */
const TX_AC = '#7c3aed';
const txRev = c => Math.round(c.sold * c.price * .85);
function txNpc() {
  const wk = Math.floor(S.day / 7), out = [], pool = [...D.NPC.UA, ...D.NPC.GL, ...D.NPC.RU], vs = D.VENUES.filter(v => ['club', 'hall', 'arena', 'stadium'].includes(v.tier));
  for (let i = 0; i < 12; i++) {
    const r = j => (hashN('tx' + wk + ':' + i + ':' + j) % 10000) / 10000, v = vs[Math.floor(r(1) * vs.length)];
    const day = wk * 7 + 3 + Math.floor(r(2) * 50), price = Math.max(200, Math.round(v.maxPrice * (.25 + r(3) * .35) / 50) * 50);
    out.push({ npc: 1, id: 'n' + wk + '_' + i, a: pool[Math.floor(r(4) * pool.length)], v: v.id, day, price, fill: Math.min(1, .2 + r(5) * .9 * Math.min(1, (S.day - wk * 7 + 10) / 30)) });
  }
  return out.filter(e => e.day > S.day).sort((a, b) => a.day - b.day);
}
function txForecast(c) { return Math.min(venue(c.v).cap, Math.round(demand(c.v, c.price, c.ad, c.tour, c.day, c.id) * c.luck)); }
function txSeats(sold, cap, n = 120) {
  const k = Math.round(sold / cap * n);
  return `<div class="tx-seats">${Array.from({ length: n }, (_, i) => `<i class="${(i * 37) % n < k ? 'on' : ''}"></i>`).join('')}</div>`;
}
const txCard = (e, mine) => { const v = venue(e.v), x = dateOf(e.day);
  return `<button class="tx-card ${mine ? 'me' : ''}" data-a="txOpen" data-id="${e.id}"><div class="tx-date"><b>${x.getDate()}</b><small>${MON[x.getMonth()]}</small><small>${WD[x.getDay()]}</small></div><div class="tx-poster" style="background:linear-gradient(135deg,hsl(${hashN(mine ? S.p.alias : e.a) % 360} 70% 45%),#1e1b4b)">${mine ? avatarSVG(S.p.av, 46) : `<b>${esc(e.a[0])}</b>`}</div>
    <div style="flex:1;text-align:left"><b>${esc(mine ? S.p.alias : e.a)}</b><div class="small" style="color:#6b7280">${esc(v.n)} · ${esc(city(v.city).n)}</div>${mine ? `<div class="tx-bar"><i style="width:${Math.min(100, e.sold / v.cap * 100)}%"></i></div><div class="small" style="color:#6b7280">продано ${fmt(e.sold)} из ${fmt(v.cap)}</div>` : `<div class="small" style="color:${e.fill > .9 ? '#dc2626' : '#16a34a'}">${e.fill > .97 ? 'Sold out' : e.fill > .85 ? 'Осталось мало билетов' : 'Билеты в продаже'}</div>`}</div>
    <div class="tx-price">от ${money(e.price)}</div></button>`; };

CH_PAGES.tix = () => {
  const c = UI.ch, mine = S.concerts.filter(x => x.st === 'sched'), npc = txNpc(), past = S.concerts.filter(x => x.st === 'done').slice(-6).reverse();
  const cities = ['all', ...new Set(npc.map(e => venue(e.v).city).concat(mine.map(e => venue(e.v).city)))];
  const cf = c.tc && cities.includes(c.tc) ? c.tc : 'all', inC = e => cf === 'all' || venue(e.v).city === cf;
  return `<div class="tx"><div class="tx-hd"><b>Квиток<span>.online</span></b><span class="small">концерты и билеты</span><button class="tx-btn" data-a="chGo" data-v="txNew" style="margin-left:auto">＋ Организовать концерт</button></div><div class="ch-pg">
    <h3 class="tx-h">Мои концерты</h3>${mine.length ? mine.map(e => txCard(e, 1)).join('') : `<div class="tx-empty">У тебя нет запланированных концертов. <button class="ch-a" data-a="chGo" data-v="txNew" style="font-size:14px">Организовать первый →</button></div>`}
    <h3 class="tx-h">Афиша</h3><div class="sa-chips tx-chips">${cities.slice(0, 9).map(k => `<button class="${cf === k ? 'on' : ''}" data-a="txCity" data-v="${k}">${k === 'all' ? 'Все города' : esc(city(k).n)}</button>`).join('')}</div>
    ${npc.filter(inC).map(e => txCard(e, 0)).join('') || '<p class="small">В этом городе пока нет событий.</p>'}
    ${(S.tix || []).filter(t => t.day >= S.day).length ? `<h3 class="tx-h">Мои купленные билеты</h3>${S.tix.filter(t => t.day >= S.day).map(t => `<div class="tx-tk"><b>${esc(t.a)}</b><span>${esc(t.vn)} · ${dstr(t.day)}</span><small>электронный билет · ${money(t.price)}</small></div>`).join('')}` : ''}
    ${past.length ? `<h3 class="tx-h">Прошедшие концерты</h3>${past.map(e => { const v = venue(e.v); return `<div class="tx-row"><span>${dshort(e.day)}</span><b>${esc(v.n)}</b><span>${fmt(e.sold)}/${fmt(v.cap)}</span><span>${e.res ? '★ ' + e.res.rating : ''}</span></div>`; }).join('')}` : ''}
    <p class="note" style="margin-top:14px">Другие исполнители и их концерты — вымышленные. Площадки — из базы игры.</p></div></div>`;
};
CH_PAGES.txEvent = () => {
  const id = UI.ch.id, c = S.concerts.find(x => x.id === id);
  if (!c) {
    const e = txNpc().find(x => x.id === id); if (!e) return CH_PAGES.tix();
    const v = venue(e.v), have = (S.tix || []).some(t => t.id === e.id), so = e.fill > .97;
    return `<div class="tx"><div class="tx-hd"><b>Квиток<span>.online</span></b>${chLink('tix', '← афиша', 'style="margin-left:auto;color:#fff"')}</div>
      <div class="tx-hero" style="background:linear-gradient(135deg,hsl(${hashN(e.a) % 360} 70% 45%),#1e1b4b)"><h1>${esc(e.a)}</h1><p>${esc(v.n)} · ${esc(city(v.city).n)} · ${dstr(e.day)}</p></div><div class="ch-pg">
      <div class="tx-info"><div><small>Вместимость</small><b>${fmt(v.cap)}</b></div><div><small>Билет</small><b>${money(e.price)}</b></div><div><small>Продано</small><b>${Math.round(e.fill * 100)}%</b></div></div>
      ${txSeats(e.fill * v.cap, v.cap)}
      <p class="small" style="margin:10px 0">Сходи на чужой концерт: посмотришь, как работает большая сцена (+навык «Сцена»), и, возможно, познакомишься с командой артиста. В день концерта уйдёт 10 энергии.</p>
      <button class="tx-btn big" data-a="txBuy" data-id="${e.id}" ${have || so ? 'disabled' : ''}>${have ? '✔ Билет куплен' : so ? 'Sold out' : `Купить билет · ${money(e.price)}`}</button></div></div>`;
  }
  const v = venue(c.v), left = v.cap - c.sold, fc = txForecast(c), days = c.day - S.day, sh = c.sh || [];
  return `<div class="tx"><div class="tx-hd"><b>Квиток<span>.online</span></b>${chLink('tix', '← афиша', 'style="margin-left:auto;color:#fff"')}</div>
    <div class="tx-hero" style="background:linear-gradient(135deg,${S.p.av.top || '#a855f7'},#1e1b4b)">${avatarSVG(S.p.av, 80)}<h1>${esc(S.p.alias)}</h1><p>${esc(v.n)} · ${esc(city(v.city).n)} · ${dstr(c.day)}${c.tour ? ' · ' + esc((S.tours.find(t => t.id === c.tour) || {}).name || 'тур') : ''}</p></div><div class="ch-pg">
    <div class="tx-org">Кабинет организатора · до концерта ${days} дн.</div>
    <div class="tx-info"><div><small>Продано</small><b>${fmt(c.sold)}</b></div><div><small>Осталось</small><b style="color:${left ? '#16a34a' : '#dc2626'}">${left ? fmt(left) : 'SOLD OUT'}</b></div><div><small>Цена</small><b>${money(c.price)}</b></div><div><small>Выручка сейчас</small><b>${money(txRev(c))}</b></div></div>
    <div class="tx-bar big"><i style="width:${Math.min(100, c.sold / v.cap * 100)}%"></i></div>
    <p class="small" style="color:#6b7280;margin:6px 0 10px">Прогноз к дню концерта: ~${fmt(fc)} зрителей (${Math.round(fc / v.cap * 100)}% зала) · после комиссии сервиса 15% · реклама: ${money(c.ad)}</p>
    ${txSeats(c.sold, v.cap)}
    <h3 class="tx-h">Продажи по дням</h3>${sh.length > 1 ? lineChart(sh, TX_AC, 90) : '<p class="small" style="color:#6b7280">График появится после первых дней продаж.</p>'}
    <h3 class="tx-h">Управление продажами</h3>
    <div class="tx-form"><label>Новая цена билета, ₴ (50–${fmt(v.maxPrice)})<input id="tx-price" type="number" min="50" max="${v.maxPrice}" step="10" data-f="ch.price" value="${esc(UI.ch.price ?? c.price)}"></label><button class="tx-btn" data-a="txPrice" data-id="${c.id}">Изменить цену</button></div>
    <div class="tx-form"><label>Дополнительная реклама, ₴<select id="tx-ad" data-f="ch.ad">${[5000, 20000, 80000, 300000].map(x => `<option value="${x}" ${+UI.ch.ad === x ? 'selected' : ''}>${money(x)}</option>`).join('')}</select></label><button class="tx-btn" data-a="txAd" data-id="${c.id}">Запустить рекламу</button></div>
    <p class="note">Дешевле билет — больше зрителей, дороже — больше выручки с каждого. Уже проданные билеты не возвращаются. Совет: если продажи идут медленно, снизь цену или добавь рекламу.</p>
    <button class="ch-a" data-a="txCancel" data-id="${c.id}" style="color:#dc2626;font-size:13px;margin-top:10px">Отменить концерт</button></div></div>`;
};
CH_PAGES.txNew = () => {
  const o = UI.txf || (UI.txf = cfDefaults()), v = venue(o.v) || D.VENUES.find(x => x.city === o.city);
  const vs = D.VENUES.filter(x => x.city === o.city).sort((a, b) => a.cap - b.cap);
  if (+o.price > v.maxPrice) o.price = v.maxPrice;
  const e = Math.min(v.cap, Math.round(demand(v.id, +o.price || 50, +o.ad || 0, null, S.day + (+o.days || 14), null))), dep = Math.round(v.rent * .3);
  return `<div class="tx"><div class="tx-hd"><b>Квиток<span>.online</span></b><span class="small">новое событие</span>${chLink('tix', '← афиша', 'style="margin-left:auto;color:#fff"')}</div><div class="ch-pg">
    <h2 style="margin-top:0">Организовать концерт</h2>
    <div class="tx-form col"><label>Город<select id="txf-city" data-f="txf.city">${D.CITIES.map(x => `<option value="${x.id}" ${x.id === o.city ? 'selected' : ''}>${esc(x.n)} (${esc(x.c)})</option>`).join('')}</select></label>
      <label>Площадка<select id="txf-v" data-f="txf.v">${vs.map(x => `<option value="${x.id}" ${x.id === v.id ? 'selected' : ''} ${x.req > S.pop ? 'disabled' : ''}>${esc(x.n)} · ${fmt(x.cap)} мест${x.req > S.pop ? ` · нужна популярность ${x.req}` : ''}</option>`).join('')}</select></label>
      <label>Через сколько дней (3–120)<input id="txf-days" type="number" min="3" max="120" data-f="txf.days" value="${esc(o.days)}"></label>
      <label>Цена билета, ₴ (до ${fmt(v.maxPrice)})<input id="txf-price" type="number" min="50" max="${v.maxPrice}" step="10" data-f="txf.price" value="${esc(o.price)}"></label>
      <label>Рекламный бюджет<select id="txf-ad" data-f="txf.ad">${[0, 5000, 20000, 80000, 300000].map(x => `<option value="${x}" ${+o.ad === x ? 'selected' : ''}>${x ? money(x) : 'Без рекламы'}</option>`).join('')}</select></label></div>
    <div class="tx-info" style="margin-top:12px"><div><small>Дата</small><b>${dshort(S.day + (+o.days || 0))}</b></div><div><small>Прогноз зрителей</small><b>${fmt(e)} / ${fmt(v.cap)}</b></div><div><small>Депозит + реклама</small><b>${money(dep + (+o.ad || 0))}</b></div><div><small>Выручка по прогнозу</small><b>${money(e * (+o.price || 0) * .85)}</b></div></div>
    <p class="note">Аренда площадки ${money(v.rent)}: 30% депозит сейчас, остальное и продакшн — в день концерта. Рекомендуемая цена: ~${money(Math.round(refPrice(v) / 10) * 10)}.</p>
    <button class="tx-btn big" data-a="txBook">Открыть продажу билетов</button></div></div>`;
};
FORM_UPD.txf = k => { const o = UI.txf; if (k === 'city') { const vs = D.VENUES.filter(x => x.city === o.city).sort((a, b) => a.cap - b.cap); o.v = vs[0].id; o.price = Math.round(refPrice(vs[0]) / 10) * 10; } if (k === 'v') o.price = Math.min(venue(o.v).maxPrice, Math.round(refPrice(venue(o.v)) / 10) * 10); if (['city', 'v', 'ad'].includes(k)) render(); else { clearTimeout(UI._txt); UI._txt = setTimeout(() => { const f = document.activeElement && document.activeElement.id; render(); const el = f && $('#' + f); if (el) el.focus(); }, 600); } };
ACT2.txCity = d => { UI.ch.tc = d.v; render(); };
ACT2.txOpen = d => { UI.ch.price = undefined; chNav('txEvent', { id: d.id }); };
ACT2.txBook = () => {
  const o = UI.txf, c = bookConcert({ v: o.v, price: Math.round(+o.price), ad: +o.ad, day: S.day + Math.round(+o.days) });
  if (!c) return;
  UI.txf = null; checkAch(); save(); chNav('txEvent', { id: c.id });
};
ACT2.txPrice = d => {
  const c = S.concerts.find(x => x.id === d.id), v = venue(c.v), p = Math.round(+UI.ch.price || 0);
  if (!c || c.st !== 'sched') return;
  if (p < 50 || p > v.maxPrice) return toast(`Цена билета: от 50 до ${money(v.maxPrice)}`, 'r');
  if (p === c.price) return toast('Цена не изменилась', 'y');
  const old = c.price; c.price = p;
  if (p < old * .8) S.rep = clamp(S.rep - .5, 0, 100);
  toast(`Новая цена: ${money(p)}. ${p < old ? 'Продажи ускорятся' : 'Каждый билет принесёт больше'}`, 'g'); save(); render();
};
ACT2.txAd = d => {
  const c = S.concerts.find(x => x.id === d.id), a = +UI.ch.ad || 5000;
  if (!c || c.st !== 'sched') return;
  if (!spend(a, `Реклама концерта: ${venue(c.v).n}`)) return;
  c.ad += a; toast(`Реклама запущена: +${money(a)} к бюджету концерта`, 'g'); save(); render();
};
ACT2.txCancel = d => { UI.ov = null; ACT2.cancelC(d); };
ACT2.txBuy = d => {
  const e = txNpc().find(x => x.id === d.id); if (!e) return;
  S.tix = S.tix || [];
  if (S.tix.some(t => t.id === e.id)) return;
  if (!spend(e.price, `Билет: ${e.a}, ${venue(e.v).n}`)) return;
  S.tix.push({ id: e.id, a: e.a, vn: venue(e.v).n, day: e.day, price: e.price });
  toast(`Билет на ${e.a} куплен! ${dstr(e.day)}`, 'g'); save(); render();
};
function tickTix() {
  S.concerts.forEach(c => { if (c.st === 'sched') { c.sh = c.sh || []; c.sh.push(c.sold); if (c.sh.length > 120) c.sh.shift(); } });
  (S.tix || []).filter(t => t.day === S.day && !t.went).forEach(t => {
    t.went = 1; S.energy = Math.max(0, S.energy - 10); addSkill('stage', 1.2); S.hype = clamp(S.hype + 2, 0, 100);
    const meet = Math.random() < .25;
    if (meet) { S.rep = clamp(S.rep + 2, 0, 100); S.auth = clamp(S.auth + 2, 0, 100); }
    news(`${S.p.alias} сходил${S.p.gender === 'f' ? 'а' : ''} на концерт ${t.a} (${t.vn})${meet ? ' и познакомил' + (S.p.gender === 'f' ? 'ась' : 'ся') + ' с командой артиста за кулисами' : ' — вдохновение и пара идей для своего шоу'}.`, 'me');
  });
  if (S.tix && S.tix.length > 40) S.tix = S.tix.filter(t => t.day >= S.day - 30);
}
