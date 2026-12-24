/* MUSIC STAR SIMULATOR — Telegram-канал «Київ, тривога»: оповіщення о воздушных тревогах с 24 февраля 2022 года.
   Сообщения генерируются для каждой игровой даты; тексты — на украинском, как в реальных каналах оповещений. */
const WAR_CH = 'Київ, тривога';
// [місто, область у місцевому відмінку, регіон у місцевому відмінку, вага (ближче до фронту — частіше), прифронтове]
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
const warAbs = (y, m, d) => Math.round((new Date(y, m, d) - new Date(startYear(), 0, 1)) / 864e5);
const warDay = () => warAbs(2022, 1, 24);
const warOn = d => (d ?? S.day) >= warDay();
const warKey = d => { const x = dateOf(d); return x.getFullYear() * 10000 + (x.getMonth() + 1) * 100 + x.getDate(); };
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
  const x = dateOf(d), mon = x.getMonth(), y = x.getFullYear();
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
const warSubs = d => Math.round(380000 + Math.min(d - warDay(), 900) * 1400 + (hashN('wch') % 9000));
const warViews = (d, i) => Math.round(warSubs(d) * (.35 + (warRng(warKey(d) + i * 31)() * .4)));
const warUnread = () => warOn() && S.flags.warSeen !== S.day ? warMsgs(S.day).length : 0;

function tickWar() {
  if (S.flags.war || !warOn()) return;
  S.flags.war = true;
  if (S.day - warDay() > 1) return; // карьера началась уже во время войны
  news('24 февраля 2022 года Россия начала полномасштабное вторжение в Украину. В стране введено военное положение, по всей Украине звучат сирены воздушной тревоги.', 'bad');
  toast('В Telegram появился канал «' + WAR_CH + '»', 'r');
}

/* ---------- экраны Telegram ---------- */
SO.tg.tabs = [['chats', 'Чаты'], ['home', 'Мой канал'], ['stats', 'Статистика']];
SO_SCR.chats = (k, T) => {
  const ps = soPosts('tg'), last = ps[0], war = warOn(), wm = war ? warMsgs(S.day) : [], wl = wm[wm.length - 1], un = warUnread();
  const row = (av, name, text, time, badge, act, muted) => `<button class="tg-chat so-raw" ${act}>${av}<span class="tg-ct"><span class="tg-cn"><b>${name}</b><small>${time}</small></span><span class="tg-cn"><small>${text}</small>${badge ? `<i class="${muted ? 'mut' : ''}">${badge}</i>` : ''}</span></span></button>`;
  return `<div class="tg-search">🔍 Поиск</div>${war ? row('<span class="tg-war">🚨</span>', esc(WAR_CH) + ' <em class="tg-ver">✓</em>', esc(wl ? wl.t : 'Канал оповіщень'), wl ? hm(wl.m) : '', un, 'data-a="tgWar"', S.flags.warMute) : ''}
    ${row(avatarSVG(S.p.av, 48), esc(S.p.alias) + ' | official', last ? esc(last.text) : 'Канал создан. Напиши первый пост', last ? ago(last.day) : '', 0, 'data-a="soTab" data-v="home"')}
    ${row('<span class="tg-war" style="background:#2aabee">✈</span>', 'Telegram', 'Каналы помогают общаться с фанатами: публикуй анонсы и тизеры в «Мой канал».', '', 0, 'data-a="soTab" data-v="home"')}
    ${!war ? `<p class="note" style="padding:12px">${dstr(S.day)}. Каналы и чаты обновляются каждый игровой день.</p>` : ''}`;
};
SO_SCR.war = (k, T) => {
  if (!warOn()) return SO_SCR.chats(k, T);
  S.flags.warSeen = S.day;
  const days = [S.day - 2, S.day - 1, S.day].filter(d => d >= warDay());
  const body = days.map(d => { const ms = warMsgs(d); return `<div class="so-date">${dstr(d)}</div>` + ms.map((m, i) => `<div class="so-msg tg-wm"><b style="color:#ef4444">${esc(WAR_CH)}</b><span>${esc(m.t)}</span><div class="so-react"><span class="note">👁 ${short(warViews(d, i))} · ${hm(m.m)}</span></div></div>`).join(''); }).join('');
  return `<div class="so-tghd"><span class="tg-war" style="width:40px;height:40px;font-size:20px">🚨</span><div><b>${esc(WAR_CH)}</b><small>${fmt(warSubs(S.day))} подписчиков</small></div></div>
    <div class="tg-pin"><b>Закреплённое сообщение</b><span>Почули сирену — негайно йдіть в укриття. Не ігноруйте повітряну тривогу!</span></div>
    <div class="so-tgbody">${body}</div><button class="tg-mute" data-a="warMute">${S.flags.warMute ? 'Включить звук' : 'Выключить звук'}</button>`;
};
ACT2.tgWar = () => { UI.so.back.push([UI.so.tab, UI.soPost]); UI.so.tab = 'war'; render(); const sc = $('#ov') || $('.phone .scr'); if (sc) sc.scrollTop = sc.scrollHeight; };
ACT2.warMute = () => { S.flags.warMute = !S.flags.warMute; toast(S.flags.warMute ? 'Уведомления канала выключены' : 'Уведомления канала включены', 'g'); save(); render(); };
