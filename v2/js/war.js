/* MUSIC STAR SIMULATOR v2 — Telegram-канал «Київ, тривога»: оповіщення про повітряні тривоги з 24 лютого 2022 року.
   Повідомлення генеруються для кожного ігрового дня; тексти — українською, як у реальних каналах оповіщень. */
const WAR_CH = 'Київ, тривога';
const WAR_CITIES = [
  ['Київ', 'Київській', 'Київщині', 3, 0], ['Харків', 'Харківській', 'Харківщині', 5, 1], ['Одеса', 'Одеській', 'Одещині', 3, 0],
  ['Дніпро', 'Дніпропетровській', 'Дніпропетровщині', 3, 0], ['Запоріжжя', 'Запорізькій', 'Запоріжжі', 4, 1], ['Суми', 'Сумській', 'Сумщині', 4, 1],
  ['Миколаїв', 'Миколаївській', 'Миколаївщині', 3, 1], ['Херсон', 'Херсонській', 'Херсонщині', 4, 1], ['Краматорськ', 'Донецькій', 'Донеччині', 3, 1],
  ['Чернігів', 'Чернігівській', 'Чернігівщині', 2, 0], ['Полтава', 'Полтавській', 'Полтавщині', 2, 0], ['Кривий Ріг', 'Дніпропетровській', 'Дніпропетровщині', 2, 0],
  ['Житомир', 'Житомирській', 'Житомирщині', 1, 0], ['Вінниця', 'Вінницькій', 'Вінниччині', 1, 0], ['Черкаси', 'Черкаській', 'Черкащині', 1, 0],
  ['Кропивницький', 'Кіровоградській', 'Кіровоградщині', 1, 0], ['Хмельницький', 'Хмельницькій', 'Хмельниччині', 1, 0], ['Львів', 'Львівській', 'Львівщині', 1, 0],
  ['Рівне', 'Рівненській', 'Рівненщині', .8, 0], ['Луцьк', 'Волинській', 'Волині', .6, 0], ['Тернопіль', 'Тернопільській', 'Тернопільщині', .6, 0],
  ['Івано-Франківськ', 'Івано-Франківській', 'Прикарпатті', .6, 0], ['Чернівці', 'Чернівецькій', 'Буковині', .4, 0], ['Ужгород', 'Закарпатській', 'Закарпатті', .2, 0]
];
const warAbs = (y, m, d) => dayOf(y, m, d);
const warDay = () => warAbs(2022, 1, 24);
const warOn = d => (d ?? S.day) >= warDay();
const warKey = d => { const x = dateOf(d); return x.getUTCFullYear() * 10000 + (x.getUTCMonth() + 1) * 100 + x.getUTCDate(); };
const warRng = seed => { let a = (seed * 2654435761) >>> 0 || 1; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const hm = m => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');

const WAR_FIXED = {
  20220224: [[295, 'Росія розпочала повномасштабне вторгнення в Україну. Вибухи лунають у Києві, Харкові, Одесі, Дніпрі, Маріуполі, Краматорську.'], [307, '🔴 Повітряна тривога в м. Київ! Негайно прямуйте до найближчого укриття.'], [340, 'В Україні запроваджено воєнний стан. Зберігайте спокій, за можливості залишайтеся вдома.'], [390, '💥 Київ: чути вибухи. Не підходьте до вікон, перебувайте в укриттях.'], [435, '🔴 Повітряна тривога: Львів, Івано-Франківськ, Луцьк, Житомир, Вінниця. Прямуйте в укриття.'], [540, 'Метро Києва працює як укриття. Проїзд безкоштовний.'], [720, 'Колони російської техніки з боку Білорусі рухаються на Київщину. Тривають бої в районі аеропорту Гостомель.'], [990, 'Бої за аеропорт Гостомель тривають. Не виходьте на вулицю без потреби.'], [1260, '🔴 Повітряна тривога в м. Київ. Усі в укриття!'], [1320, 'У Києві з 22:00 до 07:00 діє комендантська година.']],
  20220402: [[600, '🇺🇦 Уся Київська область звільнена від окупантів — Міноборони.']],
  20221010: [[480, '✈️ Масований ракетний удар по всій Україні! Повітряна тривога в усіх областях.'], [495, '💥 Київ: вибухи в центрі міста. Негайно в укриття!'], [530, '💥 Вибухи у Львові, Дніпрі, Запоріжжі, Житомирі. Працює ППО.'], [840, '💡 Через удари по енергетиці можливі відключення світла. Економте електроенергію.']],
  20221111: [[690, '🇺🇦 Херсон — це Україна! Сили оборони заходять у місто.']]
};

function warMsgs(d) {
  const key = warKey(d), r = warRng(key), out = [];
  const D0 = warDay(), age = d - D0;
  if (age < 0) return out;
  (WAR_FIXED[key] || []).forEach(([m, t]) => out.push({ m, t }));
  if (age === 0) return out;
  const x = dateOf(d), mon = x.getUTCMonth();
  const early = d < warAbs(2022, 3, 2), shahed = d >= warAbs(2022, 8, 13), kab = d >= warAbs(2023, 0, 1), energy = d >= warAbs(2022, 9, 10) && (mon >= 9 || mon <= 2);
  const khersonOcc = d >= warAbs(2022, 2, 1) && d < warAbs(2022, 10, 11);
  const cities = WAR_CITIES.filter(c => !(khersonOcc && c[0] === 'Херсон'));
  const pickC = (front) => { const pool = front ? cities.filter(c => c[4]) : cities; const tot = pool.reduce((a, c) => a + c[3] * (early && c[0] === 'Київ' ? 3 : 1), 0); let v = r() * tot; for (const c of pool) { v -= c[3] * (early && c[0] === 'Київ' ? 3 : 1); if (v <= 0) return c; } return pool[0]; };
  const pick = a => a[Math.floor(r() * a.length)];
  const massive = !early && d >= warAbs(2022, 9, 10) && r() < (mon >= 9 || mon <= 2 ? .09 : .05);
  // ранок
  out.push({ m: 420 + Math.floor(r() * 50), t: pick(['☕ Доброго ранку. Слідкуйте за повідомленнями та не ігноруйте тривоги.', '☕ Ранок. Нагадуємо: почули сирену — йдіть в укриття.', '☕ Доброго ранку, Україно. Тримаймося разом.']) });
  if (massive) {
    const s = 120 + Math.floor(r() * 300);
    out.push({ m: s, t: pick(['✈️ Зафіксовано зліт стратегічної авіації. Можлива масована ракетна атака!', '✈️ Зліт МіГ-31К — повітряна тривога по всій Україні!']) });
    out.push({ m: s + 8, t: '🔴 Повітряна тривога по всій Україні. Негайно прямуйте в укриття!' });
    const tg = [pickC(), pickC(), pickC()].filter((c, i, a) => a.indexOf(c) === i);
    tg.forEach((c, i) => out.push({ m: s + 30 + i * 12, t: pick([`🚀 Крилаті ракети на ${c[2]}, курс — ${c[0]}.`, `🚀 Балістика на ${c[0]}!`, `⚠️ ${c[0]}: загроза балістики! Негайно в укриття.`]) }));
    out.push({ m: s + 80, t: `💥 Вибухи: ${tg.map(c => c[0]).join(', ')}. Працює ППО.` });
    out.push({ m: s + 150 + Math.floor(r() * 60), t: '🟢 Відбій повітряної тривоги по всій Україні. Будьте обережні: можливі уламки.' });
    if (energy) out.push({ m: s + 240, t: '💡 Після атаки на енергетику в більшості областей застосовуються графіки відключень світла.' });
  }
  const n = early ? 5 + Math.floor(r() * 5) : 1 + Math.floor(r() * 5);
  for (let i = 0; i < n; i++) {
    const c = pickC(kab && r() < .3), m = Math.floor(r() * 1380), types = ['gen', 'bal'];
    if (shahed) types.push('sh', 'sh');
    if (kab && c[4]) types.push('kab');
    if (early) types.push('early');
    const tp = pick(types), alarm = `🔴 Повітряна тривога в м. ${c[0]} та ${c[1]} області. Прямуйте в укриття!`;
    out.push({ m, t: alarm });
    if (tp === 'bal') out.push({ m: m + 1, t: pick([`⚠️ ${c[0]}: загроза застосування балістичного озброєння! Негайно в укриття.`, `🚀 Балістика на ${c[0]}!`, `🚀 Швидкісна ціль на ${c[0]}. В укриття!`]) });
    if (tp === 'sh') { out.push({ m: m + 2, t: pick([`🛵 Ударні БпЛА на ${c[2]}. Курс — ${c[0]}.`, `🛵 Група шахедів на ${c[2]}, рухаються в бік міста ${c[0]}.`, `🛵 ${c[0]}: шахеди в межах міста! Працює ППО.`]) }); if (r() < .4) out.push({ m: m + 20 + Math.floor(r() * 30), t: `💥 ${c[0]}: чути вибухи. Працює ППО, не підходьте до вікон.` }); }
    if (tp === 'kab') out.push({ m: m + 3, t: `✈️ Пуски КАБів на ${c[2]}! Перебувайте в укриттях.` });
    if (tp === 'early') out.push({ m: m + 5, t: pick([`💥 ${c[0]}: вибухи. Залишайтеся в укриттях.`, 'Бої на околицях Києва — в районі Ірпеня, Бучі та Гостомеля.', 'Харків: обстріли житлових кварталів тривають. Не виходьте з укриттів.', 'Чернігів: місто під постійними обстрілами.', `Ворожа авіація в небі над ${c[2]}. Будьте в укриттях.`]) });
    if (tp === 'bal' && r() < .45) out.push({ m: m + 4, t: `💥 ${c[0]}: вибухи. Працює ППО.` });
    out.push({ m: m + (tp === 'bal' ? 12 + Math.floor(r() * 25) : 30 + Math.floor(r() * 140)), t: `🟢 Відбій тривоги в м. ${c[0]} та ${c[1]} області.` });
  }
  if (energy && !massive && r() < .35) out.push({ m: 600 + Math.floor(r() * 300), t: '💡 Укренерго: у частині областей діють графіки погодинних відключень світла. Перевірте свою чергу.' });
  return out.filter(o => o.m < 1440).sort((a, b) => a.m - b.m);
}
const warNow = d => warMsgs(d).filter(m => d < S.day || m.m <= (S.clock ?? 1440));
const warSubs = d => Math.round(380000 + Math.min(d - warDay(), 900) * 1400 + hash('wch') % 9000);
const warViews = (d, i) => Math.round(warSubs(d) * (.35 + warRng(warKey(d) + i * 31)() * .4));
function warUnread() { if (!warOn()) return 0; const w = S.war || {}; return Math.max(0, warNow(S.day).length - (w.seen === S.day ? w.seenN || 0 : 0)); }

// новость и уведомление в день начала войны
const _warNextDay = nextDay;
nextDay = function (q) {
  const r = _warNextDay.apply(this, arguments);
  try {
    S.war = S.war || {};
    if (!S.war.started && warOn()) {
      S.war.started = true;
      if (S.day - warDay() <= 1) {
        addNews('industry', 'Россия начала полномасштабное вторжение в Украину', '24 февраля 2022 года Россия начала полномасштабное вторжение в Украину. В стране введено военное положение, по всей Украине звучат сирены воздушной тревоги.', 'city');
        notify('tg', WAR_CH, '🔴 Повітряна тривога в м. Київ! Негайно прямуйте до найближчого укриття.');
      }
    } else if (warOn() && !S.war.mute) {
      const ms = warNow(S.day).filter(m => /^🔴|^🚀|^⚠️/.test(m.t));
      if (ms.length) notify('tg', WAR_CH, ms[0].t);
    }
  } catch (e) { console.warn(e); }
  return r;
};

const _warTg = tgApp;
tgApp = function () {
  if (P.view === 'war') {
    if (!warOn()) { P.view = 'main'; return _warTg(); }
    S.war = S.war || {}; S.war.seen = S.day; S.war.seenN = warNow(S.day).length;
    const days = [S.day - 2, S.day - 1, S.day].filter(d => d >= warDay());
    const msgs = days.map(d => `<div class="war-date">${fmtDate(d)}</div>` + warNow(d).map((m, i) => `<div class="tg-msg"><div class="tx"><b style="color:#f87171">${WAR_CH}</b>\n${esc(m.t)}</div><div class="ft">${IC.eye.replace('<svg', '<svg width="14"')} ${fmtK(warViews(d, i))} · ${hm(m.m)}</div></div>`).join('')).join('');
    return `${head(`<div style="line-height:1.15"><div style="font-size:16px">${WAR_CH}</div><div class="tiny" style="color:#7f91a4;font-weight:500">${fmtN(warSubs(S.day))} подписчиков</div></div>`, {cls: 'tg-head'})}
      <div class="war-pin"><b>Закреплённое сообщение</b><span>Почули сирену — негайно йдіть в укриття. Не ігноруйте повітряну тривогу!</span></div>
      <div class="ab tg-bg war-body" style="display:flex;flex-direction:column;padding:8px 0">${msgs}</div>
      <button class="war-mute" data-act="warMute">${S.war.mute ? 'Включить уведомления' : 'Выключить уведомления'}</button>`;
  }
  let html = _warTg();
  if (P.view === 'main' && warOn()) {
    const ms = warNow(S.day).length ? warNow(S.day) : warMsgs(S.day - 1), last = ms[ms.length - 1], un = warUnread();
    const row = `<button class="row nw" style="padding:9px 14px;width:100%;text-align:left" data-act="tgWar"><span class="av war-av">🚨</span><div class="sp" style="border-bottom:1px solid #1c2733;padding-bottom:9px;min-width:0"><div class="row nw" style="gap:6px"><b class="sp" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${WAR_CH} <span style="color:#2aabee">✓</span></b><span class="tiny" style="color:#7f91a4">${last ? hm(last.m) : ''}</span></div><div class="row nw" style="gap:6px"><div class="small sp" style="color:#7f91a4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(last ? last.t : '')}</div>${un ? `<span class="war-badge${S.war && S.war.mute ? ' mut' : ''}">${un}</span>` : ''}</div></div></button>`;
    html = html.replace('<div class="ab">', '<div class="ab">' + row);
  }
  return html;
};
ACT.tgWar = () => { go('war'); const b = document.querySelector('#phone .war-body'); if (b) b.scrollTop = b.scrollHeight; };
ACT.warMute = () => { S.war = S.war || {}; S.war.mute = !S.war.mute; toast(S.war.mute ? 'Уведомления канала выключены' : 'Уведомления канала включены'); saveGame(); renderPhone(); };
APP_RENDER.tg = tgApp;
