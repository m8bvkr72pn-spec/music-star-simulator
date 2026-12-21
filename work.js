/* MUSIC STAR SIMULATOR — Работа: смены, постоянная работа, стаж */
const JOBS = [
  { id: 'courier', n: 'Курьер доставки', pay: 550, en: 35, d: 'Развозишь заказы по городу. Без требований, можно выйти в любой день.', tips: [0, 250] },
  { id: 'barista', n: 'Бариста в кофейне', pay: 500, en: 25, d: 'Лёгкая смена: варишь кофе и общаешься с людьми. Немного прокачивает сцену.', sk: ['stage', .25], tips: [50, 300] },
  { id: 'loader', n: 'Грузчик на складе', pay: 950, en: 45, d: 'Тяжело, но платят больше среди работ без опыта.' },
  { id: 'store', n: 'Продавец в музыкальном магазине', pay: 650, en: 25, d: 'Продаёшь гитары и контроллеры, разбираешься в железе. Прокачивает битмейкинг.', sk: ['beat', .35] },
  { id: 'waiter', n: 'Официант в ночном клубе', pay: 700, en: 35, d: 'Ночные смены и хорошие чаевые. Иногда туда заходят промоутеры.', tips: [150, 900], promo: .06 },
  { id: 'studio', n: 'Ассистент звукорежиссёра', pay: 1150, en: 30, d: 'Помогаешь на чужих сессиях в студии. Растёт битмейкинг.', req: [() => S.skills.beat >= 30, 'битмейкинг 30+'], sk: ['beat', .6] },
  { id: 'teacher', n: 'Репетитор по вокалу', pay: 1400, en: 25, d: 'Учишь петь новичков. Сам тоже прокачиваешь голос.', req: [() => S.skills.vocal >= 40, 'вокал 40+'], sk: ['vocal', .3] },
  { id: 'dj', n: 'Диджей на вечеринках', pay: 1800, en: 35, d: 'Ставишь музыку на тусовках и иногда включаешь свои треки. Приходят новые фанаты.', req: [() => S.skills.stage >= 35 || S.pop >= 8, 'сцена 35+ или популярность 8+'], sk: ['stage', .3], fans: [3, 25], tips: [0, 600] },
  { id: 'ghost', n: 'Гострайтер', pay: 3500, en: 35, d: 'Пишешь тексты для других артистов без указания авторства. Прокачивает тексты.', req: [() => S.skills.lyrics >= 50, 'тексты 50+'], sk: ['lyrics', .4] },
  { id: 'corp', n: 'Корпоративы и свадьбы', pay: 6000, en: 40, d: 'Исполняешь свои и чужие хиты на частных праздниках. Платят хорошо, но слегка бьёт по репутации.', req: [() => S.pop >= 15, 'популярность 15+'], sk: ['stage', .3], rep: -1, popPay: 220 }
];
const JOB_LV = [0, 10, 30, 60, 120];
const JOB_LVN = ['Стажёр', 'Сотрудник', 'Опытный', 'Старший', 'Ветеран'];
const jobOf = id => JOBS.find(j => j.id === id);
const jobLv = id => { const n = S.work.shifts[id] || 0; let l = 0; JOB_LV.forEach((t, i) => { if (n >= t) l = i; }); return l; };
const jobOk = j => !j.req || j.req[0]();
const jobPay = (j, perm) => Math.round((j.pay + (j.popPay || 0) * Math.max(0, S.pop - 15)) * (1 + jobLv(j.id) * .12) * (perm ? 1.1 : 1));
const isWorkday = d => { const w = dateOf(d).getDay(); return w >= 1 && w <= 5; };

ACH.splice(ACH.length - 1, 0,
  ['job1', 'Первая зарплата', 'Отработай первую смену', () => S.work.total >= 1],
  ['job50', 'Работяга', 'Отработай 50 смен', () => S.work.total >= 50]
);

/* ---------- смена ---------- */
function doShift(j, auto) {
  const W = S.work, perm = W.job === j.id;
  S.energy = Math.max(0, S.energy - j.en);
  const base = jobPay(j, perm), tips = j.tips ? RI(j.tips[0], j.tips[1]) : 0, pay = base + tips;
  earn(pay, `Работа: ${j.n}${tips ? ' (с чаевыми)' : ''}`, 'other');
  const lv0 = jobLv(j.id);
  W.shifts[j.id] = (W.shifts[j.id] || 0) + 1; W.total++; W.earned += pay; W.last = S.day; W.miss = 0;
  const notes = [];
  if (j.sk) addSkill(j.sk[0], j.sk[1]);
  if (j.rep) S.rep = clamp(S.rep + j.rep * (Math.random() < .5 ? 1 : 0), 0, 100);
  if (j.fans) { const f = RI(j.fans[0], j.fans[1]); S.fans += f; S.foll.ig += Math.round(f * .6); notes.push(`+${f} фанатов`); }
  if (j.promo && Math.random() < j.promo) { S.rep = clamp(S.rep + 2, 0, 100); S.hype = clamp(S.hype + 4, 0, 100); notes.push('промоутер взял твой контакт'); news(`На смене в клубе ${S.p.alias} познакомился с промоутером — тот обещал позвать на выступление.`, 'me'); }
  if (S.pop >= 30 && ['courier', 'barista', 'loader', 'store', 'waiter'].includes(j.id) && Math.random() < .2) {
    const f = Math.round(50 + S.pop * 20); S.foll.ig += f; S.foll.tt += f; S.hype = clamp(S.hype + 5, 0, 100);
    notes.push('фанат узнал тебя и выложил видео');
    news(`Фанат узнал ${S.p.alias} на работе (${j.n.toLowerCase()}) и выложил видео — «звезда, а до сих пор работает».`, 'me');
  }
  const lv = jobLv(j.id);
  if (lv > lv0) { notes.push(`повышение до «${JOB_LVN[lv]}»`); news(`${S.p.alias}: повышение на работе — теперь «${JOB_LVN[lv]}» (${j.n}).`, 'me'); }
  W.log.unshift({ day: S.day, id: j.id, pay, tips, auto: !!auto, note: notes.join(', ') });
  if (W.log.length > 40) W.log.length = 40;
  return { pay, tips, notes };
}
function tickWork() {
  const W = S.work; if (!W.job) return;
  const j = jobOf(W.job); if (!j) { W.job = null; return; }
  if (S.vacation > 0 || !isWorkday(S.day)) return;
  if (S.energy >= j.en) doShift(j, true);
  else {
    W.miss++;
    news(`${S.p.alias} пропустил смену (${j.n}): не хватило сил.`, 'me');
    if (W.miss >= 3) { news(`${S.p.alias} уволили с работы «${j.n}» за три прогула подряд.`, 'me'); W.job = null; W.miss = 0; }
  }
}

/* ---------- раздел ---------- */
VIEWS.work = () => {
  const W = S.work, cur = W.job ? jobOf(W.job) : null, done = W.last === S.day;
  const wk = W.log.filter(l => l.day > S.day - 30).reduce((a, l) => a + l.pay, 0);
  return `<div class="sec-h"><div><h1>Работа</h1><p>Пока музыка не кормит — работай. Смена стоит энергии, которую можно было потратить на студию и концерты. Чем больше стаж, тем выше ставка.</p></div></div>
  <div class="card glow"><div class="row between"><div><h2>${cur ? esc(cur.n) : 'Ты нигде не работаешь'}</h2><p class="small mut" style="margin-top:4px">${cur ? `Постоянная работа: смены в будни (пн–пт) отрабатываются автоматически при смене дня, если хватает энергии (нужно ${cur.en}). Ставка +10% за постоянство. Три пропуска подряд — увольнение.${W.miss ? ` <b class="red">Пропусков подряд: ${W.miss}</b>` : ''}` : 'Выходи на разовые смены или устройся на постоянку — тогда смены в будни идут сами, даже когда ты пропускаешь дни.'}</p></div>${cur ? `<button class="btn" data-a="jobQuit">Уволиться</button>` : ''}</div>
    <div class="grid k4" style="margin-top:14px">${kpi('Смен отработано', fmt(W.total))}${kpi('Заработано за 30 дней', smoney(wk), '', 'grn')}${kpi('Заработано всего', smoney(W.earned), '', 'grn')}${kpi('Сегодня', done ? 'смена была' : 'свободен', `энергия ${Math.round(S.energy)}/${maxEnergy()}`)}</div></div>
  <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));margin-top:14px">${JOBS.map(j => {
    const ok = jobOk(j), lv = jobLv(j.id), n = W.shifts[j.id] || 0, nx = JOB_LV[lv + 1], perm = W.job === j.id;
    return `<div class="card" style="${perm ? 'border-color:var(--vio)' : ''}${ok ? '' : 'opacity:.6'}"><div class="row between"><h3>${j.n}</h3>${perm ? '<span class="tag p">твоя работа</span>' : `<span class="tag">${JOB_LVN[lv]}</span>`}</div>
      <p class="small mut" style="margin:6px 0 10px">${j.d}</p>
      <div class="row between small"><span class="mut">Ставка за смену</span><b class="grn">${money(jobPay(j, perm))}${j.tips ? ` + чаевые до ${money(j.tips[1])}` : ''}</b></div>
      <div class="row between small" style="margin-top:4px"><span class="mut">Энергия</span><b>${j.en}</b></div>
      <div class="row between small" style="margin-top:4px"><span class="mut">Стаж</span><b>${n} смен${nx ? ` · до повышения ${nx - n}` : ' · максимум'}</b></div>
      ${j.req ? `<div class="row between small" style="margin-top:4px"><span class="mut">Требование</span><b class="${ok ? 'grn' : 'red'}">${j.req[1]}</b></div>` : ''}
      <div class="row" style="margin-top:12px;gap:8px"><button class="btn pri sm" data-a="jobShift" data-id="${j.id}" ${!ok || done ? 'disabled' : ''}>${done ? 'Смена завтра' : 'Выйти на смену'}</button>${perm ? '' : `<button class="btn sm" data-a="jobHire" data-id="${j.id}" ${ok ? '' : 'disabled'}>Устроиться на постоянку</button>`}</div></div>`;
  }).join('')}</div>
  <div class="card" style="margin-top:14px"><h3>История смен</h3>${W.log.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Дата</th><th>Работа</th><th>Доход</th><th>Заметки</th></tr></thead><tbody>${W.log.slice(0, 15).map(l => `<tr><td>${dshort(l.day)}</td><td>${esc(jobOf(l.id)?.n || '')}<div class="note">${l.auto ? 'постоянная смена' : 'разовая смена'}</div></td><td class="grn">${smoney(l.pay)}${l.tips ? `<div class="note">чаевые ${money(l.tips)}</div>` : ''}</td><td class="small">${esc(l.note || '—')}</td></tr>`).join('')}</tbody></table></div>` : empty('Смен ещё не было', 'Выбери работу выше и выйди на первую смену')}</div>
  <p class="note" style="margin-top:10px">Работодатели вымышленные. Ставки — игровые оценки в гривнах.</p>`;
};
ACT2.jobShift = d => {
  const j = jobOf(d.id); if (!j || !jobOk(j)) return;
  if (S.work.last === S.day) return toast('Сегодня ты уже отработал смену', 'r');
  if (S.vacation > 0) return toast('Ты в отпуске — отдыхай!', 'y');
  if (S.energy < j.en) return toast(`Не хватает энергии (нужно ${j.en}). Пропусти день или купи энергетик.`, 'r');
  const r = doShift(j, false);
  toast(`Смена отработана: +${money(r.pay)}${r.notes.length ? ' · ' + r.notes.join(', ') : ''}`, 'g'); after();
};
ACT2.jobHire = d => {
  const j = jobOf(d.id); if (!j || !jobOk(j)) return;
  const prev = S.work.job; S.work.job = j.id; S.work.miss = 0;
  news(`${S.p.alias} устроился на постоянную работу: ${j.n}.`, 'me');
  toast(prev ? `Сменил работу: теперь ${j.n}` : `Ты устроился: ${j.n}. Смены в будни пойдут автоматически.`, 'g'); after();
};
ACT2.jobQuit = () => { const j = jobOf(S.work.job); S.work.job = null; S.work.miss = 0; if (j) news(`${S.p.alias} уволился с работы «${j.n}», чтобы заниматься музыкой.`, 'me'); toast('Ты уволился. Теперь всё время — на музыку!', 'y'); after(); };
