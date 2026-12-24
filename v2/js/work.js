/* MUSIC STAR SIMULATOR v2 — раздел «Работа»: подработки по сменам, постоянная работа с графиком, музыкальные заработки, волонтёрство */
'use strict';

CAT_NAMES.job = 'Работа';
IC.work = I('<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>');
NAV.splice(NAV.findIndex(n => n[0] === 'finance'), 0, ['work', 'Работа', IC.work]);
UI.workTab = 'shift';

// разовые смены: часы, энергия, оплата (₴ за смену, Украина), требования, эффекты
const SHIFTS = [
  {id: 'courier', n: 'Курьер доставки еды', em: '🛵', h: 6, en: 30, pay: 900, tips: 400, d: 'Развозишь заказы по городу. Чем больше заказов — тем больше чаевых.'},
  {id: 'barista', n: 'Бариста в кофейне', em: '☕', h: 8, en: 28, pay: 800, tips: 250, happy: 1, d: 'Спокойная смена. Иногда тебя узнают посетители.', fans: 2},
  {id: 'waiter', n: 'Официант', em: '🍽️', h: 8, en: 35, pay: 950, tips: 700, d: 'Тяжёлые ноги к вечеру, зато хорошие чаевые.'},
  {id: 'loader', n: 'Грузчик на складе', em: '📦', h: 6, en: 42, pay: 1200, d: 'Самая тяжёлая, но и самая честная работа.'},
  {id: 'flyers', n: 'Промоутер: раздача флаеров', em: '📄', h: 4, en: 18, pay: 500, fans: 6, d: 'Раздаёшь листовки у метро — заодно рассказываешь про свою музыку.'},
  {id: 'call', n: 'Оператор кол-центра', em: '🎧', h: 8, en: 24, pay: 850, happy: -2, d: 'Сидячая работа, но выматывает морально.'},
  {id: 'taxi', n: 'Водитель такси', em: '🚕', h: 8, en: 30, pay: 1700, tips: 300, req: () => S.assets.cars.length > 0, reqT: 'Нужна своя машина', d: 'Возишь пассажиров на своей машине.'},
  // музыкальные
  {id: 'engineer', mus: 1, n: 'Звукорежиссёр на студии', em: '🎚️', h: 8, en: 28, pay: 1800, skill: .6, req: () => S.st.skill >= 35, reqT: 'Навык 35+', d: 'Пишешь и сводишь чужие треки. Прокачивает навык.'},
  {id: 'beats', mus: 1, n: 'Битмейкер на заказ', em: '🥁', h: 5, en: 24, pay: 1500, skill: .5, req: () => S.st.skill >= 30, reqT: 'Навык 30+', d: 'Делаешь биты для начинающих рэперов.'},
  {id: 'lessons', mus: 1, n: 'Уроки музыки', em: '🎹', h: 3, en: 15, pay: 1100, rep: .5, req: () => S.st.skill >= 45, reqT: 'Навык 45+', d: 'Учишь подростков играть и петь.'},
  {id: 'dj', mus: 1, n: 'Диджей в клубе', em: '🎛️', h: 6, en: 35, pay: 2600, tips: 800, fans: 25, media: .3, req: () => S.st.skill >= 40 || S.st.pop >= 8, reqT: 'Навык 40+ или популярность 8+', d: 'Ночной сет. Можно поставить пару своих треков.', night: 1},
  {id: 'wedding', mus: 1, n: 'Вокалист на свадьбах и корпоративах', em: '🎤', h: 6, en: 32, pay: 4500, tips: 1500, fans: 15, req: () => S.st.skill >= 50, reqT: 'Навык 50+', d: 'Каверы, тосты и «Ой, у лузі червона калина» по просьбе гостей.'},
  {id: 'ghost', mus: 1, n: 'Гострайтер (текст для другого артиста)', em: '✍️', h: 6, en: 26, pay: 7000, skill: .4, req: () => S.st.skill >= 60, reqT: 'Навык 60+', d: 'Пишешь текст, который споёт кто-то другой. Без упоминания имени.'}
];
// постоянная работа
const CAREERS = [
  {id: 'shop', n: 'Музыкальный магазин', em: '🎸', sal: 17000, sch: '5/2', h: 8, en: 32, ranks: ['Продавец-консультант', 'Старший продавец', 'Администратор магазина'], skill: .15, d: 'Продаёшь гитары и синтезаторы. Скидка сотрудника и полезные знакомства.'},
  {id: 'office', n: 'Офис логистической компании', em: '🗂️', sal: 22000, sch: '5/2', h: 9, en: 36, ranks: ['Офис-менеджер', 'Менеджер по логистике', 'Руководитель отдела'], happy: -.3, d: 'Стабильно, скучно, зато зарплата каждый месяц.'},
  {id: 'it', n: 'IT-компания', em: '💻', sal: 30000, sch: '5/2', h: 8, en: 38, ranks: ['QA-стажёр', 'Junior QA', 'Middle QA'], chance: .45, d: 'Тестируешь приложения. Сложное собеседование, но хорошие деньги.'},
  {id: 'studioj', n: 'Студия звукозаписи', em: '🎚️', sal: 26000, sch: '2/2', h: 10, en: 34, ranks: ['Ассистент звукорежиссёра', 'Звукорежиссёр', 'Главный звукорежиссёр'], skill: .45, req: () => S.st.skill >= 35, reqT: 'Навык 35+', d: 'Работа в индустрии: навык растёт с каждой сменой.'},
  {id: 'radio', n: 'Радиостанция', em: '📻', sal: 34000, sch: '5/2', h: 4, en: 20, ranks: ['Ведущий ночного эфира', 'Ведущий дневного шоу', 'Музыкальный редактор'], media: .1, fans: 8, req: () => S.st.media >= 12 || S.st.pop >= 10, reqT: 'Медийность 12+ или популярность 10+', d: 'Свой эфир — а иногда и свои треки в ротации.'}
];
const VOLUNTEER = {id: 'vol', n: 'Волонтёрство', em: '🤝', h: 5, en: 25, pay: 0, d: 'Плетение маскировочных сетей, развоз гуманитарки, помощь переселенцам. Без оплаты — но это важно.'};

const wageK = () => country(S.player.country).cost || 1;
const jobStats = () => (S.jobs = S.jobs || {shifts: 0, earned: 0, byId: {}, cool: {}});
const isWorkday = (j, d) => j.sch === '2/2' ? ((d - j.since) % 4 + 4) % 4 < 2 : [1, 2, 3, 4, 5].includes(dateOf(d).getUTCDay());
const curRank = j => j.ranks[Math.min(j.rank, j.ranks.length - 1)];
const salaryOf = j => Math.round(j.sal * (1 + j.rank * .25) * wageK());
const volOn = () => S.player.country === 'UA' && typeof warOn === 'function' && warOn();

function doShift(sh) {
  if (sh.req && !sh.req()) return toast('Пока недоступно: ' + sh.reqT, 'bad');
  if (S.job && isWorkday(S.job, S.day) && !S.job.offToday) return toast('Сегодня рабочий день на основной работе', 'bad');
  if (S.clock + sh.h * 60 > 24 * 60) return toast('Уже слишком поздно для такой смены. Приходи завтра.', 'bad');
  if (!useEnergy(sh.en, sh.h * 60)) return;
  const js = jobStats(), k = wageK();
  const pay = Math.round((sh.pay + (sh.tips ? rand(0, sh.tips) : 0)) * k * (S.st.happy < 30 ? .85 : 1));
  if (pay) addTx(pay, 'job', sh.n + ' — смена');
  const st = S.st;
  if (sh.skill) st.skill = clamp(st.skill + sh.skill, 0, 100);
  if (sh.fans) st.fans += Math.round(sh.fans * rand(.5, 1.5));
  if (sh.media) st.media = clamp(st.media + sh.media, 0, 100);
  if (sh.rep) st.rep = clamp(st.rep + sh.rep, 0, 100);
  st.happy = clamp(st.happy + (sh.happy || 0) - .5, 0, 100);
  js.shifts++; js.earned += pay; js.byId[sh.id] = (js.byId[sh.id] || 0) + 1;
  let extra = '';
  if (sh.id === 'vol') { st.happy = clamp(st.happy + 4, 0, 100); st.rep = clamp(st.rep + 1.5, 0, 100); st.media = clamp(st.media + .4, 0, 100); extra = ' Спасибо за помощь! Настроение и репутация выросли.'; if (js.byId.vol === 5) addNews('fans', S.player.alias + ' помогает волонтёрам', 'Музыкант регулярно помогает волонтёрскому штабу: плетёт сетки и развозит гуманитарную помощь.', 'city', true); }
  if (sh.id === 'barista' && st.pop >= 5 && chance(.25)) { st.fans += 15; extra = ' Посетитель узнал тебя и попросил селфи!'; }
  if (sh.id === 'dj' && released().length && chance(.5)) { st.fans += 20; extra = ' Ты поставил свой трек — танцпол взорвался.'; }
  toast((pay ? 'Смена окончена: +' + money(pay) + '.' : 'Смена окончена.') + extra, 'good');
  saveGame(); renderAll();
}
ACT.shift = d => doShift(d.id === 'vol' ? VOLUNTEER : SHIFTS.find(s => s.id === d.id));

ACT.jobApply = d => {
  const c = CAREERS.find(x => x.id === d.id), js = jobStats();
  if (S.job) return toast('Сначала уволься с текущей работы', 'bad');
  if (c.req && !c.req()) return toast('Не подходишь: ' + c.reqT, 'bad');
  if ((js.cool[c.id] || 0) > S.day) return toast('Тебе уже отказали. Попробуй снова ' + fmtDate(js.cool[c.id]), 'bad');
  if (!useEnergy(10, 90)) return;
  const ch = clamp((c.chance || .7) + S.st.rep / 400 + S.st.skill / 500 - (S.st.happy < 30 ? .15 : 0), .1, .95);
  if (!chance(ch)) { js.cool[c.id] = S.day + 7; toast('Собеседование провалено. Можно попробовать через неделю.', 'bad'); saveGame(); return renderAll(); }
  S.job = {id: c.id, n: c.n, em: c.em, sal: c.sal, sch: c.sch, h: c.h, en: c.en, ranks: c.ranks, rank: 0, since: S.day + 1, worked: 0, acc: 0, miss: 0, offs: 0, offMonth: dateOf(S.day).getUTCMonth()};
  pushTimeline('Устроился на работу: ' + c.ranks[0] + ' (' + c.n + ')');
  modal(`<h2>Тебя взяли! ${c.em}</h2><p class="mute" style="margin:10px 0">Должность: <b style="color:#fff">${c.ranks[0]}</b> · ${c.n}<br>График ${c.sch}, ${c.h} ч в день · зарплата ${money(salaryOf(S.job))} в месяц (выплата 1-го числа).</p><p class="small mute">В рабочие дни смена забирает ${c.en} энергии и ${c.h} часов — на музыку остаётся вечер. Каждые 60 отработанных дней — шанс на повышение.</p><div class="row" style="margin-top:14px"><button class="btn pri" data-act="closeModal">Выйти завтра на работу</button></div>`);
  saveGame(); renderAll();
};
ACT.jobQuit = () => modal(`<h2>Уволиться?</h2><p class="mute" style="margin:10px 0">Заработанное за этот месяц выплатят сразу.</p><div class="row"><button class="btn danger" data-act="jobQuitYes">Уволиться</button><button class="btn" data-act="closeModal">Остаться</button></div>`);
ACT.jobQuitYes = () => {
  const j = S.job; if (!j) return closeModal();
  if (j.acc) addTx(Math.round(j.acc), 'job', 'Расчёт при увольнении: ' + j.n);
  pushTimeline('Уволился: ' + curRank(j) + ' (' + j.n + ')');
  if (S.st.pop >= 10) addNews('career', S.player.alias + ' бросил работу ради музыки', 'Артист ушёл с должности «' + curRank(j) + '», чтобы полностью сосредоточиться на карьере.', 'studio', true);
  S.job = null; closeModal(); toast('Ты уволился. Теперь всё время — музыке!', 'good'); saveGame(); renderAll();
};
ACT.jobOff = () => {
  const j = S.job; if (!j) return;
  if (!isWorkday(j, S.day + 1)) return toast('Завтра и так выходной');
  if (j.offs >= 2) return toast('Лимит отгулов в этом месяце исчерпан (2)', 'bad');
  j.offNext = S.day + 1; j.offs++; toast('Отгул на завтра оформлен (без оплаты)', 'good'); saveGame(); renderAll();
};

// рабочие дни постоянной работы
const _jobNextDay = nextDay;
nextDay = function () {
  const ev = _jobNextDay.apply(this, arguments);
  try {
    const j = S.job; if (!j) return ev;
    const dt = dateOf(S.day);
    if (dt.getUTCMonth() !== j.offMonth) { j.offMonth = dt.getUTCMonth(); j.offs = 0; }
    if (dt.getUTCDate() === 1 && j.acc > 0) { addTx(Math.round(j.acc), 'job', 'Зарплата: ' + curRank(j) + ' (' + j.n + ')'); notify('bank', 'Зачисление зарплаты', '+' + money(j.acc) + ' — ' + j.n); j.acc = 0; }
    j.offToday = j.offNext === S.day;
    if (S.day < j.since || !isWorkday(j, S.day) || j.offToday) return ev;
    const c = CAREERS.find(x => x.id === j.id) || {};
    if (S.st.energy < j.en * .6) {
      j.miss++;
      if (j.miss >= 3) { S.job = null; ev.push({title: 'Тебя уволили', text: 'Три прогула — и ты больше не работаешь в «' + j.n + '». Следи за энергией.'}); pushTimeline('Уволен за прогулы: ' + j.n); }
      else ev.push({title: 'Прогул на работе', text: 'Не было сил выйти на смену. Предупреждение ' + j.miss + ' из 3.'});
      return ev;
    }
    S.st.energy = clamp(S.st.energy - j.en, 0, 100); S.clock = Math.max(S.clock, 9 * 60) + j.h * 60;
    const days = j.sch === '2/2' ? 15 : 21.7;
    j.acc += salaryOf(j) / days; j.worked++;
    if (c.skill) S.st.skill = clamp(S.st.skill + c.skill, 0, 100);
    if (c.media) S.st.media = clamp(S.st.media + c.media, 0, 100);
    if (c.fans) S.st.fans += Math.round(c.fans * rand(.5, 1.5));
    if (c.happy) S.st.happy = clamp(S.st.happy + c.happy, 0, 100);
    if (j.worked % 60 === 0 && j.rank < j.ranks.length - 1 && chance(.7)) { j.rank++; ev.push({title: 'Повышение!', text: 'Теперь ты — ' + curRank(j) + '. Зарплата: ' + money(salaryOf(j)) + ' в месяц.'}); pushTimeline('Повышение: ' + curRank(j)); }
  } catch (e) { console.warn(e); }
  return ev;
};

/* ---------- экран ---------- */
function shiftCard(sh) {
  const ok = !sh.req || sh.req(), pay = Math.round(sh.pay * wageK()), tips = sh.tips ? Math.round(sh.tips * wageK()) : 0;
  const perks = [sh.skill && 'навык ↑', sh.fans && 'фанаты ↑', sh.media && 'медийность ↑', sh.rep && 'репутация ↑', sh.happy > 0 && 'настроение ↑', sh.happy < 0 && 'настроение ↓'].filter(Boolean);
  return `<div class="card job-card ${ok ? '' : 'job-lock'}"><div class="row nw"><span class="job-em">${sh.em}</span><div class="sp"><b>${sh.n}</b><div class="small mute">${sh.h} ч · −${sh.en} энергии${sh.night ? ' · ночь' : ''}</div></div></div>
    <p class="small mute" style="margin:8px 0">${sh.d}</p>${perks.length ? `<div class="row" style="gap:6px;margin-bottom:8px">${perks.map(p => `<span class="chip gray">${p}</span>`).join('')}</div>` : ''}
    <div class="row"><div class="sp"><b style="font-size:17px">${pay ? money(pay) : 'Без оплаты'}</b>${tips ? `<div class="tiny mute">+ до ${money(tips)} чаевых</div>` : ''}</div>${ok ? `<button class="btn sm pri" data-act="shift" data-id="${sh.id}">Выйти на смену</button>` : `<span class="chip gray">🔒 ${sh.reqT}</span>`}</div></div>`;
}
function viewWork() {
  const t = UI.workTab, js = jobStats(), j = S.job;
  const todayWork = j && S.day >= j.since && isWorkday(j, S.day) && !j.offToday;
  const head = `<div class="vh"><h1 class="sp">Работа</h1><span class="chip gray">${clockStr()}</span><span class="chip gray">Энергия ${Math.round(S.st.energy)}%</span></div>
    <p class="small mute" style="margin:-4px 0 14px">Пока музыка не кормит — подрабатывай. Смена тратит энергию и часы игрового дня, деньги приходят сразу.</p>
    ${tabsBar([['shift', 'Подработка'], ['music', 'Музыкальные заработки'], ['career', 'Постоянная работа' + (j ? ' •' : '')], ['stats', 'Статистика']], t, 'workTab')}`;
  let body = '';
  if (todayWork && t !== 'career') body += `<div class="card" style="margin-bottom:14px;border-color:rgba(250,204,21,.35)">💼 Сегодня рабочий день: <b>${curRank(j)}</b> (${j.n}). Подработки доступны в выходные и в дни отгула.</div>`;
  if (t === 'shift') {
    if (volOn()) body += `<div class="card job-vol" style="margin-bottom:14px"><div class="row nw"><span class="job-em">${VOLUNTEER.em}</span><div class="sp"><b>${VOLUNTEER.n}</b><div class="small mute">${VOLUNTEER.h} ч · −${VOLUNTEER.en} энергии</div></div><button class="btn sm blue" data-act="shift" data-id="vol">Помочь</button></div><p class="small mute" style="margin-top:8px">${VOLUNTEER.d}</p></div>`;
    body += `<div class="grid auto">${SHIFTS.filter(s => !s.mus).map(shiftCard).join('')}</div>`;
  }
  if (t === 'music') body += `<p class="small mute" style="margin-bottom:12px">Работа в индустрии: платят больше, прокачивают навык и приводят фанатов. Твой навык: <b style="color:#fff">${Math.round(S.st.skill)}</b>.</p><div class="grid auto">${SHIFTS.filter(s => s.mus).map(shiftCard).join('')}</div>`;
  if (t === 'career') {
    if (j) {
      const next = 60 - j.worked % 60;
      body += `<div class="card glow" style="margin-bottom:16px"><div class="row nw"><span class="job-em">${j.em}</span><div class="sp"><b style="font-size:18px">${curRank(j)}</b><div class="small mute">${j.n} · график ${j.sch}, ${j.h} ч</div></div></div>
        <div class="grid g2" style="gap:8px;margin:14px 0">${tile('Зарплата', money(salaryOf(j)), 'в месяц')}${tile('Начислено', money(j.acc), 'выплата 1-го числа')}${tile('Отработано', j.worked + ' дн.', j.rank < j.ranks.length - 1 ? 'до повышения ~' + next + ' дн.' : 'максимальная должность')}${tile('Прогулы', j.miss + ' / 3', 'отгулов в месяце: ' + j.offs + ' / 2')}</div>
        <p class="small mute">${S.day < j.since ? 'Первый рабочий день — завтра.' : todayWork ? 'Сегодня ты отработал смену: −' + j.en + ' энергии.' : j.offToday ? 'Сегодня у тебя отгул.' : 'Сегодня выходной.'} Если энергии не хватит на смену — будет прогул, после трёх тебя уволят.</p>
        <div class="row" style="margin-top:12px"><button class="btn sm" data-act="jobOff">Взять отгул на завтра</button><button class="btn sm danger" data-act="jobQuit">Уволиться</button></div></div>`;
    } else body += `<p class="small mute" style="margin-bottom:12px">Постоянная работа — стабильная зарплата каждый месяц, но в рабочие дни остаётся меньше сил на музыку. Собеседование: −10 энергии и полтора часа.</p>`;
    body += `<div class="grid auto">${CAREERS.map(c => { const ok = !c.req || c.req(), cur = j && j.id === c.id, cool = (js.cool[c.id] || 0) > S.day;
      return `<div class="card job-card ${ok ? '' : 'job-lock'}"><div class="row nw"><span class="job-em">${c.em}</span><div class="sp"><b>${c.n}</b><div class="small mute">${c.ranks[0]} · ${c.sch}, ${c.h} ч · −${c.en} энергии</div></div></div><p class="small mute" style="margin:8px 0">${c.d}</p>
      <div class="row"><div class="sp"><b style="font-size:17px">${money(Math.round(c.sal * wageK()))}</b><div class="tiny mute">в месяц</div></div>${cur ? '<span class="chip">Ты здесь работаешь</span>' : !ok ? `<span class="chip gray">🔒 ${c.reqT}</span>` : cool ? `<span class="chip gray">Снова с ${fmtShort(js.cool[c.id])}</span>` : j ? '' : `<button class="btn sm pri" data-act="jobApply" data-id="${c.id}">Собеседование</button>`}</div></div>`; }).join('')}</div>`;
  }
  if (t === 'stats') {
    const all = SHIFTS.concat([VOLUNTEER]).filter(s => js.byId[s.id]).sort((a, b) => js.byId[b.id] - js.byId[a.id]);
    const salary = sum(S.tx.filter(x => x.c === 'job' && x.a > 0).map(x => x.a));
    body += `<div class="grid g2" style="gap:8px;margin-bottom:16px">${tile('Заработано на работе', money(salary))}${tile('Смен отработано', fmtN(js.shifts))}${tile('Основная работа', j ? curRank(j) : '—')}${tile('Волонтёрских смен', fmtN(js.byId.vol || 0))}</div>
      <div class="card"><h3>Смены по типам</h3>${all.length ? all.map(s => `<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)"><span>${s.em}</span><span class="sp">${s.n}</span><b>${js.byId[s.id]}</b></div>`).join('') : '<p class="small mute">Пока ни одной смены.</p>'}</div>
      <div class="card" style="margin-top:14px"><h3>Последние выплаты</h3>${S.tx.filter(x => x.c === 'job').slice(0, 12).map(x => `<div class="row" style="padding:6px 0"><span class="small mute" style="width:60px">${fmtShort(x.d)}</span><span class="sp small">${esc(x.t)}</span><b class="good">+${money(x.a)}</b></div>`).join('') || '<p class="small mute">Выплат пока не было.</p>'}</div>`;
  }
  return head + body;
}
ACT.workTab = d => { UI.workTab = d.v; renderView(); };

const _workRenderView = renderView;
renderView = function () {
  if (S && UI.tab === 'work') { $('#view').innerHTML = viewWork(); return; }
  return _workRenderView.apply(this, arguments);
};
