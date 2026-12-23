/* MUSIC STAR SIMULATOR — разделы игры */
var VIEWS = {}, FORM_UPD = {}, ACT2 = {};
const REQLANG = { alyona: 'ua', jerry: 'ua', cench: 'en', billie: 'en', dua: 'en', drake: 'en', kendrick: 'en', weeknd: 'en', travis: 'en', posty: 'en', yeat: 'en', carti: 'en', savage: 'en', ye: 'en' };
const SC_N = { FR: 'Друзья', UA: 'Украина', RU: 'Российская и русскоязычная сцена', INT: 'Международные' };
function careerStage() { const p = S.pop; return p < 5 ? 'Начинающий артист' : p < 20 ? 'Локальная известность' : p < 40 ? 'Восходящая звезда' : p < 60 ? 'Звезда страны' : p < 80 ? 'Международный артист' : p < 95 ? 'Мировая звезда' : 'Глобальная суперзвезда'; }
function after() { checkAch(); save(); render(); showPending(); }
const sel = (f, k, opts, cur) => `<select id="${f}-${k}" data-f="${f}.${k}">${opts.map(([v, n, dis]) => `<option value="${esc(v)}" ${String(v) === String(cur) ? 'selected' : ''} ${dis ? 'disabled' : ''}>${n}</option>`).join('')}</select>`;

/* ======================= ГЛАВНАЯ ======================= */
function upcoming() {
  const it = [];
  S.concerts.filter(c => c.st === 'sched').forEach(c => { const v = venue(c.v); it.push([c.day, 'Концерт', `${v.n}, ${city(v.city).n}`, `${fmt(c.sold)}/${fmt(v.cap)} билетов`]); });
  S.gigs.filter(g => g.st === 'sched').forEach(g => it.push([g.day, g.fest ? 'Фестиваль' : 'Шоу', g.fest ? D.FESTIVALS.find(f => f.id === g.fest).n : venue(g.v).n, 'гонорар ' + smoney(g.fee)]));
  S.songs.filter(s => s.st === 'sched').forEach(s => it.push([s.rel, 'Релиз', '«' + s.title + '»', 'сингл']));
  S.albums.filter(a => a.st === 'sched').forEach(a => it.push([a.rel, 'Релиз', '«' + a.title + '»', typeName(a.type)]));
  (S.awards || []).filter(a => a.st === 'nom').forEach(a => it.push([a.day, 'Премия', D.AWARDS.find(x => x.id === a.a).n, 'церемония']));
  return it.sort((a, b) => a[0] - b[0]);
}
VIEWS.home = () => {
  const p = S.p, con = S.contract ? labelOf(S.contract.label).n : 'Независимый артист';
  const up = upcoming().slice(0, 6);
  const hk = curTab('hc', 'f');
  const series = S.hist.slice(-90).map(h => hk === 'f' ? h.f : hk === 'm' ? h.m : hk === 's' ? h.s : h.p);
  const revT = S.rev.str + S.rev.con + S.rev.other || 1;
  const achN = Object.keys(S.ach).length;
  return `<div class="card hero glow">${avatarSVG(p.av, 128)}<div class="col">
    <div class="row"><span class="tag v">${esc(p.genre)}</span><span class="tag">${esc(homeCity().n)}, ${esc(p.country)}</span><span class="tag">${p.age} лет</span><span class="tag b">${esc(con)}</span>${S.breakouts ? `<span class="tag p" title="Каждый прорыв навсегда усиливает старт релизов, охват и спрос на билеты">Прорывов: ${S.breakouts} · бонус ×${(S.lift || 1).toFixed(1)}</span>` : ''}${S.vacation ? '<span class="tag y">в отпуске</span>' : ''}</div>
    <h1>${esc(p.alias)}</h1><p class="mut">${esc(p.first)} ${esc(p.last)} · ${careerStage()}</p>
    <div class="row" style="margin-top:4px"><button class="btn pri" data-a="go" data-v="studio">Записать трек</button><button class="btn" data-a="go" data-v="social">Снять сниппет</button><button class="btn" data-a="go" data-v="concerts">Концерт</button>${S.offers.length ? `<button class="btn blu" data-a="phoneapp" data-v="msg">Предложения: ${S.offers.length}</button>` : ''}</div>
  </div></div>
  <div class="grid k4" style="margin-top:14px">
    ${kpi('Баланс', smoney(S.money), 'заработано всего ' + smoney(S.rev.str + S.rev.con + S.rev.other), S.money < 0 ? 'red' : 'grn')}
    ${kpi('Фан-база', short(S.fans), 'подписчиков в соцсетях: ' + short(totalFoll()))}
    ${kpi('Слушатели в месяц', short(S.ml), 'прослушиваний всего: ' + short(totalStreams()))}
    ${kpi('Популярность', S.pop.toFixed(1), bar(S.pop))}
    ${kpi('Репутация', Math.round(S.rep), bar(S.rep, 'linear-gradient(90deg,#34d399,#38bdf8)'))}
    ${kpi('Авторитет в индустрии', Math.round(S.auth), bar(S.auth, 'linear-gradient(90deg,#fbbf24,#ec4899)'))}
    ${kpi('Хиты', S.hits, 'треков в топ-10 чартов')}
    ${kpi('Хайп', Math.round(S.hype), bar(S.hype, 'linear-gradient(90deg,#ec4899,#f43f5e)'))}
  </div>
  <div class="grid g2" style="margin-top:14px">
    <div class="card"><div class="row between"><h3>Динамика карьеры</h3><span class="note">последние 90 дней</span></div>
      <div class="chips" style="margin-bottom:10px">${[['f', 'Фанаты'], ['m', 'Деньги'], ['s', 'Прослушивания/день'], ['p', 'Популярность']].map(([k, n]) => `<button class="chip ${hk === k ? 'on' : ''}" data-a="tab" data-k="hc" data-v="${k}">${n}</button>`).join('')}</div>
      ${lineChart(series, hk === 'm' ? '#34d399' : hk === 's' ? '#38bdf8' : hk === 'p' ? '#fbbf24' : '#a855f7')}
      <div class="row between small mut" style="margin-top:6px"><span>${series.length ? dshort(S.hist.slice(-90)[0].d) : ''}</span><b class="disp" style="color:var(--ink)">${hk === 'm' ? smoney(series[series.length - 1] || 0) : short(series[series.length - 1] || 0)}</b><span>сегодня</span></div>
    </div>
    <div class="card"><h3>Чем займёшься сегодня?</h3><p class="note" style="margin-bottom:10px">Энергия: ${Math.round(S.energy)} из ${maxEnergy()}. Каждый новый день восстанавливает 35.</p>
      <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr))">
        <button class="btn" data-a="openmic">Опен-майк · 25</button>
        <button class="btn" data-a="go" data-v="work">Работа${S.work.job ? ' · ' + esc(jobOf(S.work.job).n) : ''}</button>
        <button class="btn" data-a="train" data-k="vocal">Вокал · 20</button>
        <button class="btn" data-a="train" data-k="lyrics">Тексты · 20</button>
        <button class="btn" data-a="train" data-k="stage">Сцена · 20</button>
        <button class="btn" data-a="go" data-v="shop">Магазин</button>
      </div>
      <div style="margin-top:14px">${hbar('Вокал', S.skills.vocal, Math.round(S.skills.vocal))}${hbar('Тексты', S.skills.lyrics, Math.round(S.skills.lyrics))}${hbar('Сцена', S.skills.stage, Math.round(S.skills.stage))}${hbar('Битмейкинг', S.skills.beat, Math.round(S.skills.beat))}</div>
    </div>
  </div>
  <div class="grid g2" style="margin-top:14px">
    <div class="card"><h3>Ближайшие события</h3>${up.length ? `<div class="list">${up.map(u => `<div class="row between" style="padding:9px 0"><div><b>${esc(u[2])}</b><div class="small mut">${u[1]} · ${u[3]}</div></div><span class="tag v">${dshort(u[0])}</span></div>`).join('')}</div>` : empty('Пока пусто', 'Назначь концерт или запланируй релиз')}</div>
    <div class="card"><h3>География фанатов</h3>${Object.entries(D.REG).map(([k, n]) => hbar(n, S.fanGeo[k] * 100, Math.round(S.fanGeo[k] * 100) + '%')).join('')}
      <h3 style="margin-top:16px">Источники дохода</h3>${hbar('Стриминг и продажи', S.rev.str / revT * 100, smoney(S.rev.str), 'var(--cy)')}${hbar('Концерты', S.rev.con / revT * 100, smoney(S.rev.con), 'var(--pink)')}${hbar('Спонсоры, реклама, прочее', S.rev.other / revT * 100, smoney(S.rev.other), 'var(--yel)')}</div>
  </div>
  <div class="card" style="margin-top:14px"><div class="row between"><h3>Достижения</h3><span class="tag y">${achN}/${ACH.length}</span></div>
    <div class="grid g3">${ACH.map(([id, n, d]) => `<div class="ach ${S.ach[id] != null ? 'ok' : ''}"><div class="ic">${icon('star', 18)}</div><div><b class="small">${n}</b><div class="note">${S.ach[id] != null ? 'получено ' + dshort(S.ach[id]) : d}</div></div></div>`).join('')}</div></div>
  <div class="card" style="margin-top:14px"><div class="row between"><h3>Последние новости</h3><button class="btn sm" data-a="go" data-v="news">Все новости</button></div>${newsList(S.news.slice(0, 6))}</div>`;
};
ACT2.train = d => { if (!useEnergy(20)) return; const b = S.skills[d.k]; addSkill(d.k, 2.4); toast(`${{ vocal: 'Вокал', lyrics: 'Тексты', stage: 'Сцена' }[d.k]}: +${(S.skills[d.k] - b).toFixed(1)}`, 'g'); after(); };
ACT2.openmic = () => {
  if (!useEnergy(25)) return;
  const sc = S.skills.stage + R(-15, 25), nf = Math.round(R(4, 18) * (1 + sc / 40) * (1 + S.pop / 15));
  addFans(nf, homeCity().r); S.foll.ig += nf * R(.5, 1.2); addSkill('stage', 1.2);
  if (sc > 60 && Math.random() < .25) { S.hype = clamp(S.hype + 5, 0, 100); toast(`Ты разорвал опен-майк! +${nf} фанатов, о тебе заговорили`, 'g'); }
  else toast(`Опен-майк: +${nf} фанатов`, 'g');
  after();
};

/* ======================= СТУДИЯ ======================= */
function stDefaults() { return { title: '', g: S.p.genre, lang: isUA() ? 'ua' : 'en', beat: 'lease', prod: 'none', rec: S.shop.ownstudio ? 'own' : S.shop.mic ? 'home' : 'rent', mix: 'basic', cover: 'self', cs: 0, hue: 270, feat: '', dur: 180 }; }
function stPreview() {
  const o = UI.st, q = calcQuality(o) + durQ(+o.dur || 180), cost = studioCost(o);
  return `${coverSVG({ title: o.title || 'Новый трек', cs: o.cs, hue: o.hue, id: 'prev' }, 150)}
  <div class="col" style="flex:1;min-width:180px"><div class="kpi" style="padding:0"><div class="l">Ожидаемое качество</div><div class="v">${Math.round(Math.max(1, q - 7))}–${Math.round(Math.min(99, q + 7))}</div>${bar(q)}</div>
  <div class="kpi" style="padding:0"><div class="l">Стоимость записи</div><div class="v ${cost > S.money ? 'red' : ''}">${money(cost)}</div><div class="d mut">энергия: 30${S.vouchers.prod ? ' · скидка 50% на продюсера' : ''}</div></div>
  <div class="note">Длительность ${mmss(+o.dur || 180)}: ${durNote(+o.dur || 180)}</div><div class="note">Тренд жанра ${esc(o.g)}: ×${(S.trends[o.g] || 1).toFixed(2)}${o.feat ? ` · фит: ${esc(artist(o.feat).n)}` : ''}</div></div>`;
}
FORM_UPD.st = k => { if (k === 'cs') UI.st.cs = +UI.st.cs; const el = $('#st-prev'); if (el) el.innerHTML = stPreview(); };
VIEWS.studio = () => {
  if (!UI.st) UI.st = stDefaults();
  const o = UI.st;
  const featOpts = [['', 'Без фита']].concat(Object.entries(S.feats).filter(([, n]) => n > 0).map(([id, n]) => [id, `${artist(id).n} (готовых куплетов: ${n})`]));
  const drafts = S.songs.filter(s => s.st === 'draft' || s.st === 'sched');
  const tr = Object.entries(S.trends).sort((a, b) => b[1] - a[1]);
  return `<div class="sec-h"><div><h1>Студия</h1><p>Собери трек: бит, продюсер, запись, сведение и обложка. Качество зависит от вложений и твоих навыков.</p></div></div>
  <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr))">
  ${UI.stMode && UI.stMode !== 'full' ? studioAlt() : `<div class="card glow">${studioModes()}<h3>Новый трек</h3>
    <div class="fgrid">
      <label class="f">Название песни<input id="st-title" data-f="st.title" value="${esc(o.title)}" maxlength="40" placeholder="Например, Ночной Конотоп" autocomplete="off"></label>
      <label class="f">Длительность трека${sel('st', 'dur', DURS.map(t => [t, mmss(t)]), o.dur)}</label>
      <label class="f">Жанр${sel('st', 'g', D.GENRES.map(g => [g, g]), o.g)}</label>
      <label class="f">Язык${sel('st', 'lang', Object.entries(D.LANGS), o.lang)}</label>
      <label class="f">Бит${sel('st', 'beat', D.BEATS.map(b => [b.id, `${b.n} — ${money(b.cost)}`]).concat(S.tw.beats.filter(b => !b.excl).map(b => ['own_' + b.id, `Свой бит «${b.n}» (качество ${b.q}) — бесплатно`])), o.beat)}</label>
      <label class="f">Продюсер${sel('st', 'prod', D.PRODUCERS.map(b => [b.id, `${b.n} — ${money(b.cost)}`]), o.prod)}</label>
      <label class="f">Качество записи${sel('st', 'rec', D.RECS.map(b => [b.id, `${b.n} — ${b.id === 'home' ? (homeQ() ? 'уровень ' + homeQ() : 'нужен микрофон') : b.id === 'own' ? (S.shop.ownstudio ? 'бесплатно' : 'нет студии') : money(b.cost)}`, (b.id === 'home' && !homeQ()) || (b.id === 'own' && !S.shop.ownstudio)]), o.rec)}</label>
      <label class="f">Сведение и мастеринг${sel('st', 'mix', D.MIXES.map(b => [b.id, `${b.n} — ${money(b.cost)}`]), o.mix)}</label>
      <label class="f">Обложка${sel('st', 'cover', D.COVERS.map(b => [b.id, `${b.n} — ${money(b.cost)}`]), o.cover)}</label>
      <label class="f">Стиль обложки${sel('st', 'cs', D.COVER_STYLES.map((n, i) => [i, n]), o.cs)}</label>
      <label class="f">Цвет обложки<input id="st-hue" type="range" min="0" max="359" data-f="st.hue" value="${o.hue}"></label>
      <label class="f">Приглашённый артист${sel('st', 'feat', featOpts, o.feat)}</label>
    </div>
    ${featOpts.length === 1 ? `<p class="note" style="margin-top:8px">Чтобы добавить фит, договорись с артистом в разделе <a href="#" data-a="go" data-v="artists">Артисты</a>.</p>` : ''}
    <div class="row" id="st-prev" style="margin-top:16px;align-items:flex-start;gap:16px">${stPreview()}</div>
    <div class="row" style="margin-top:14px"><button class="btn pri" data-a="record">Записать трек</button><span class="note">После записи трек попадёт в черновики — выпусти сразу или назначь дату релиза.</span></div>
  </div>`}
  <div class="col">${snipListCard()}
    <div class="card"><h3>Черновики и запланированные</h3>${drafts.length ? `<div class="list">${drafts.map(s => `<div class="song">${coverSVG(s, 52)}<div style="flex:1"><div class="t">${esc(s.title)}${featName(s)}</div><div class="row small" style="gap:6px;margin-top:3px">${qTag(s.q)}<span class="tag">${esc(s.g)}</span>${s.st === 'sched' ? `<span class="tag p">релиз ${dshort(s.rel)}</span>` : ''}${s.presave ? `<span class="tag b">пре-сейвы ×${(1 + s.presave).toFixed(1)}</span>` : ''}</div></div>
      <div class="col" style="gap:6px">${s.st === 'draft' ? `<button class="btn sm pri" data-a="relModal" data-id="${s.id}">Выпустить</button>` : `<button class="btn sm" data-a="relNow" data-id="${s.id}">Выпустить сейчас</button>`}<button class="btn sm ghost red" data-a="delSong" data-id="${s.id}">Удалить</button></div></div>`).join('')}</div>` : empty('Черновиков нет', 'Запиши первый трек слева')}</div>
    <div class="card"><h3>Тренды жанров</h3><p class="note" style="margin-bottom:8px">Трендовые жанры получают больше прослушиваний. Тренды меняются каждый день.</p>${tr.map(([g, v]) => hbar(g, (v - .6) * 100, '×' + v.toFixed(2), v > 1.1 ? 'linear-gradient(90deg,#ec4899,#f43f5e)' : '')).join('')}</div>
  </div></div>`;
};
ACT2.record = () => {
  const o = { ...UI.st, dur: +UI.st.dur || 180 };
  if (o.feat && REQLANG[o.feat] && REQLANG[o.feat] !== o.lang && o.lang !== 'mix') return toast(`${artist(o.feat).n} записывается только на языке: ${D.LANGS[REQLANG[o.feat]]}`, 'r');
  const s = createSong(o);
  if (!s) return;
  UI.st.title = ''; UI.st.feat = '';
  toast(`Трек «${s.title}» записан! Качество: ${s.q}/100`, 'g');
  after();
};
ACT2.relModal = d => {
  const s = song(d.id);
  modal(`<h2>Релиз «${esc(s.title)}»</h2><div class="row" style="margin:12px 0">${coverSVG(s, 90)}<div>${qTag(s.q)}<p class="mut small" style="margin-top:6px">${esc(s.g)} · ${D.LANGS[s.lang]}${s.feat ? ' · feat. ' + esc(artist(s.feat).n) : ''}</p>${S.contract ? `<p class="note">Лейбл ${esc(labelOf(S.contract.label).n)} усилит продвижение ×${labelOf(S.contract.label).promo}</p>` : ''}</div></div>
  <div class="fgrid"><label class="f">Продвижение<select id="rel-promo">${D.PROMOS.map(p => `<option value="${p.id}">${p.n} — ${money(p.cost)}</option>`).join('')}</select></label>
  <label class="f">Дата релиза<select id="rel-when">${[[0, 'Сегодня'], [3, 'Через 3 дня'], [7, 'Через неделю'], [14, 'Через 2 недели'], [30, 'Через месяц']].map(([v, n]) => `<option value="${v}">${n}${v ? ' — ' + dstr(S.day + v) : ''}</option>`).join('')}</select></label></div>
  <p class="note" style="margin-top:8px">Отложенный релиз даёт время на тизеры в соцсетях: каждый тизер добавляет пре-сейвы и усиливает старт.</p>
  <div class="choices"><button class="btn pri" data-a="doRelease" data-id="${s.id}">Подтвердить</button><button class="btn" data-a="mclose">Отмена</button></div>`);
};
ACT2.doRelease = d => {
  const s = song(d.id), pr = +$('#rel-promo').value, w = +$('#rel-when').value;
  const P = D.PROMOS[pr];
  if (!spend(P.cost, `Продвижение «${s.title}»`)) return;
  closeModal();
  if (w === 0) { releaseSong(s, pr); toast(`«${s.title}» вышел на всех платформах!`, 'g'); }
  else { s.st = 'sched'; s.rel = S.day + w; s.promoId = pr; news(`${S.p.alias} анонсирует сингл «${s.title}» — релиз ${dstr(s.rel)}.`, 'me'); toast('Релиз запланирован', 'g'); }
  after();
};
ACT2.relNow = d => { const s = song(d.id); s.st = 'draft'; releaseSong(s, s.promoId || 0); toast(`«${s.title}» вышел!`, 'g'); after(); };
ACT2.delSong = d => modal(`<h2>Удалить трек?</h2><p>«${esc(song(d.id).title)}» будет удалён без возврата денег.</p><div class="choices"><button class="btn red" data-a="delYes" data-id="${d.id}">Удалить</button><button class="btn" data-a="mclose">Отмена</button></div>`);
ACT2.delYes = d => { S.songs = S.songs.filter(s => s.id !== d.id); S.albums.forEach(a => { if (a.st !== 'rel') a.tracks = a.tracks.filter(t => t !== d.id); }); closeModal(); after(); };

/* ======================= АРТИСТЫ ======================= */
function featChance(A) {
  if (A.friend) return 1;
  let ch = A.base * (1 + (S.pop - A.reqPop) / 40) * (.6 + S.rep / 100) * (.9 + S.auth / 200);
  if (A.g === S.p.genre) ch *= 1.15;
  return clamp(ch, .03, .95);
}
VIEWS.artists = () => {
  const sc = curTab('art', 'FR');
  const list = D.ARTISTS.filter(a => a.sc === sc);
  return `<div class="sec-h"><div><h1>Артисты</h1><p>Приглашай исполнителей на фит. Популярность гостя усиливает трек, но топ-артисты соглашаются только на сильных и известных.</p></div><span class="tag">готовых куплетов: ${Object.values(S.feats).reduce((a, b) => a + b, 0)}</span></div>
  ${tabs('art', [['FR', 'Друзья'], ['UA', 'Украина'], ['RU', 'Русскоязычная сцена'], ['INT', 'Международные']])}
  ${sc === 'RU' && isUA() ? `<div class="card" style="margin-bottom:14px;border-color:#fbbf2455"><p class="small">Фит с артистом российской сцены вызовет негативную реакцию украинской аудитории: −репутация и часть фанатов. Скриптонит — казахстанский артист русскоязычной сцены.</p></div>` : ''}
  <div class="grid g3">${list.map(A => {
    const lock = S.pop < A.reqPop ? `Нужна популярность ${A.reqPop}` : S.rep < A.reqRep ? `Нужна репутация ${A.reqRep}` : '';
    const cd = S.featCd[A.id] > S.day;
    const ch = featChance(A);
    return `<div class="card acard"><div class="row">${artistPh(A)}<div style="flex:1"><h3 style="margin:0">${esc(A.n)}</h3><div class="row small" style="gap:6px;margin-top:6px"><span class="tag v">${esc(A.g)}</span><span class="tag">${SC_N[A.sc]}</span></div></div></div>
    ${hbar('Популярность', A.pop, A.pop)}
    <div class="row between small"><span class="mut">Стоимость фита</span><b class="${A.fee ? '' : 'grn'}">${A.fee ? money(A.fee) : 'Бесплатно'}</b></div>
    <div class="row between small"><span class="mut">Шанс согласия</span><b class="${ch > .5 ? 'grn' : ch > .25 ? 'yel' : 'red'}">${lock ? '—' : Math.round(ch * 100) + '%'}</b></div>
    <div class="small mut">${A.friend ? esc(A.req) + '. Бонус дружеской химии: +3 к качеству трека.' : `Требования: популярность ${A.reqPop}+, репутация ${A.reqRep}+. ${esc(A.req)}.`}</div>
    ${S.feats[A.id] > 0 ? `<span class="tag g">Куплет готов: ${S.feats[A.id]}</span>` : ''}
    <button class="btn ${lock || cd ? '' : 'pri'}" data-a="invite" data-id="${A.id}" ${lock || cd ? 'disabled' : ''}>${lock ? lock : cd ? (A.friend ? 'Пишет новый куплет: ' : 'Ответ через ') + (S.featCd[A.id] - S.day) + ' дн.' : A.friend ? 'Записать фит с другом бесплатно' : 'Пригласить на фит'}</button></div>`;
  }).join('')}</div>
  <p class="note" style="margin-top:14px">${sc === 'FR' ? 'Lil Morty — вымышленный персонаж игры, твой друг детства. ' : ''}Фото артистов — нейтральные заглушки. Популярность, стоимость фитов и шансы — игровые оценки, а не реальные данные.</p>`;
};
ACT2.invite = d => {
  const A = artist(d.id);
  if (S.money < A.fee) return toast(`Нужно ${money(A.fee)} на гонорар`, 'r');
  if (!useEnergy(10)) return;
  if (A.friend) S.featCd[A.id] = S.day + 5;
  let ch = featChance(A); if (A.id === 'ye') ch *= R(0, 2);
  if (Math.random() < ch) {
    spend(A.fee, `Гонорар за фит: ${A.n}`);
    S.feats[A.id] = (S.feats[A.id] || 0) + 1;
    S.auth = clamp(S.auth + A.pop / 40, 0, 100);
    news(`${A.n} согласился записать куплет для ${S.p.alias}.`, 'good');
    modal(`<h2>${esc(A.n)} согласен!</h2><div class="row" style="margin:12px 0">${artistPh(A, 72)}<p>${A.friend ? 'Друг записал куплет бесплатно — «для своих денег не берём». Следующий куплет будет готов через 5 дней.' : `Куплет записан и ждёт тебя в Студии. Гонорар ${money(A.fee)} оплачен.`}</p></div><div class="choices"><button class="btn pri" data-a="goStudioFeat" data-id="${A.id}">Записать трек с фитом</button><button class="btn" data-a="mclose">Позже</button></div>`);
  } else {
    S.featCd[A.id] = S.day + 14;
    const why = pick(['Менеджер ответил: «Сейчас график забит»', 'Артист не услышал в тебе потенциала', 'Ответ: «Пока не тот уровень»', 'Команда артиста не ответила на письмо', 'Артист сосредоточен на своём альбоме']);
    toast(`${A.n} отказал. ${why}. Попробуй через 14 дней.`, 'r');
  }
  after();
};
ACT2.goStudioFeat = d => { closeModal(); if (!UI.st) UI.st = stDefaults(); UI.st.feat = d.id; if (REQLANG[d.id]) UI.st.lang = REQLANG[d.id]; go('studio'); };

/* ======================= РЕЛИЗЫ ======================= */
function songRow(s) {
  return `<div class="song" data-a="song" data-id="${s.id}" style="cursor:pointer">${coverSVG(s, 52)}<div style="flex:1"><div class="t">${esc(s.title)}${featName(s)}</div><div class="row small" style="gap:6px;margin-top:3px"><span class="mut">${dshort(s.rel)}</span>${qTag(s.q)}${certTag(s)}${s.hit ? '<span class="tag p">ХИТ</span>' : ''}${s.viral > 1.5 ? '<span class="tag r">вирусится</span>' : ''}${s.rank.GL ? `<span class="tag b">Global #${s.rank.GL}</span>` : s.rank.UA ? `<span class="tag b">UA #${s.rank.UA}</span>` : s.rank.RU ? `<span class="tag b">RU #${s.rank.RU}</span>` : ''}</div></div><div style="text-align:right"><b>${short(s.tot)}</b><div class="small mut">+${short(s.daily)}/день</div></div></div>`;
}
VIEWS.releases = () => {
  const t = curTab('rel', 'tr');
  const rs = released();
  let body = '';
  if (t === 'tr') body = rs.length ? `<div class="card list">${rs.map(songRow).join('')}</div>` : empty('Дискография пуста', 'Запиши и выпусти трек в Студии');
  if (t === 'pr') body = S.albums.length ? `<div class="grid g2">${S.albums.map(albumCard).join('')}</div>` : empty('Проектов пока нет', 'Собери EP или альбом во вкладке «Создать проект»');
  if (t === 'new') body = albumForm();
  return `<div class="sec-h"><div><h1>Релизы</h1><p>Синглы, EP, альбомы, делюкс-версии и совместные проекты. Нажми на трек, чтобы открыть статистику.</p></div><div class="row"><span class="tag">треков: ${rs.length}</span><span class="tag">проектов: ${S.albums.filter(a => a.st === 'rel').length}</span></div></div>
  ${tabs('rel', [['tr', 'Треки'], ['pr', 'Альбомы и EP'], ['new', 'Создать проект']])}${body}`;
};
function albumCard(a) {
  const tr = a.tracks.map(song).filter(Boolean), str = tr.reduce((x, s) => x + s.tot, 0);
  return `<div class="card"><div class="row" style="align-items:flex-start">${coverSVG(a, 110)}<div style="flex:1"><span class="tag v">${typeName(a.type)}</span>${a.partner ? ` <span class="tag p">с ${esc(artist(a.partner).n)}</span>` : ''}<h3 style="margin:8px 0 4px">${esc(a.title)}</h3><p class="small mut">${a.st === 'rel' ? 'вышел ' + dstr(a.rel) : 'релиз ' + dstr(a.rel)} · оценка ${Math.round(albumQ(a))}/100</p>
  <div class="row small" style="margin-top:6px;gap:6px"><span class="tag">продажи: ${short(a.sales)}</span><span class="tag">стримы: ${short(str)}</span>${a.rank ? `<span class="tag b">чарт #${a.rank}</span>` : ''}${a.peak ? `<span class="tag">пик #${a.peak}</span>` : ''}<span class="tag g">${smoney(a.rev)}</span></div></div></div>
  <ol class="small" style="margin:12px 0 0;padding-left:20px">${tr.map(s => `<li><a href="#" data-a="song" data-id="${s.id}" style="color:var(--ink)">${esc(s.title)}</a>${s.feat ? ` <span class="mut">feat. ${esc(artist(s.feat).n)}</span>` : ''} <span class="mut">· ${s.st === 'rel' ? short(s.tot) : 'не вышел'}</span></li>`).join('')}</ol></div>`;
}
function albumForm() {
  if (!UI.af) UI.af = { type: 'EP', title: '', cs: 1, hue: 200, promo: 0, when: 7, parent: '', partner: '' };
  const a = UI.af;
  const avail = S.songs.filter(s => !s.alb && !S.albums.some(x => x.st !== 'rel' && x.tracks.includes(s.id)));
  const parents = S.albums.filter(x => x.st === 'rel' && x.type !== 'DLX');
  const partners = Object.entries(S.feats).filter(([, n]) => n > 0).map(([id]) => artist(id));
  const rule = { EP: '3–6 треков', LP: '7–20 треков', DLX: 'выпущенный альбом + минимум 3 новых трека', COL: '5–14 треков; нужен готовый куплет партнёра, гонорар ×2' }[a.type];
  return `<div class="card glow"><h3>Новый проект</h3><div class="fgrid">
    <label class="f">Формат${sel('af', 'type', [['EP', 'EP'], ['LP', 'Альбом'], ['DLX', 'Deluxe-альбом'], ['COL', 'Совместный альбом']], a.type)}</label>
    ${a.type === 'DLX' ? `<label class="f">Исходный альбом${sel('af', 'parent', [['', 'Выбери альбом']].concat(parents.map(x => [x.id, x.title])), a.parent)}</label>` : `<label class="f">Название<input id="af-title" data-f="af.title" value="${esc(a.title)}" maxlength="40" autocomplete="off" placeholder="Название проекта"></label>`}
    ${a.type === 'COL' ? `<label class="f">Партнёр${sel('af', 'partner', [['', partners.length ? 'Выбери артиста' : 'Нет готовых куплетов']].concat(partners.map(x => [x.id, x.n])), a.partner)}</label>` : ''}
    <label class="f">Стиль обложки${sel('af', 'cs', D.COVER_STYLES.map((n, i) => [i, n]), a.cs)}</label>
    <label class="f">Цвет обложки<input id="af-hue" type="range" min="0" max="359" data-f="af.hue" value="${a.hue}"></label>
    <label class="f">Продвижение${sel('af', 'promo', D.PROMOS.map(p => [p.id, `${p.n} — ${money(p.cost)}`]), a.promo)}</label>
    <label class="f">Дата релиза${sel('af', 'when', [[0, 'Сегодня'], [7, 'Через неделю'], [14, 'Через 2 недели'], [30, 'Через месяц']], a.when)}</label>
  </div><p class="note" style="margin:10px 0">Правило формата: ${rule}. Невыпущенные треки выйдут вместе с проектом.</p>
  <h3 style="margin-top:12px">Треклист</h3>${avail.length ? `<div class="list">${avail.map(s => `<label class="song" style="cursor:pointer"><input type="checkbox" id="af-t_${s.id}" data-f="af.t_${s.id}" ${a['t_' + s.id] ? 'checked' : ''}>${coverSVG(s, 40)}<div style="flex:1"><div class="t">${esc(s.title)}${featName(s)}</div><div class="small mut">${s.st === 'rel' ? 'вышел как сингл' : 'не выпущен'} · качество ${s.q}</div></div></label>`).join('')}</div>` : empty('Нет свободных треков', 'Запиши треки в Студии')}
  <div class="row" style="margin-top:14px"><button class="btn pri" data-a="makeAlbum">Создать проект</button></div></div>`;
}
FORM_UPD.af = k => { if (['type'].includes(k)) render(); };
ACT2.makeAlbum = () => {
  const a = UI.af;
  let ids = S.songs.filter(s => a['t_' + s.id]).map(s => s.id).filter(id => { const s = song(id); return s && !s.alb; });
  const newN = ids.filter(id => song(id).st !== 'rel').length;
  let title = (a.title || '').trim(), parent = null, extra = 0;
  if (a.type === 'EP' && (ids.length < 3 || ids.length > 6)) return toast('EP: от 3 до 6 треков', 'r');
  if (a.type === 'LP' && (ids.length < 7 || ids.length > 20)) return toast('Альбом: от 7 до 20 треков', 'r');
  if (a.type === 'COL') { if (ids.length < 5 || ids.length > 14) return toast('Совместный альбом: 5–14 треков', 'r'); if (!a.partner) return toast('Выбери партнёра', 'r'); extra = artist(a.partner).fee * 2; }
  if (a.type === 'DLX') { parent = album(a.parent); if (!parent) return toast('Выбери исходный альбом', 'r'); if (ids.length < 3) return toast('Добавь минимум 3 новых трека', 'r'); title = parent.title + ' (Deluxe)'; ids = parent.tracks.concat(ids); }
  if (!title) return toast('Введи название проекта', 'r');
  const P = D.PROMOS[+a.promo];
  if (!spend(P.cost + extra, `Проект «${title}»: промо${extra ? ' и гонорар партнёру' : ''}`)) return;
  if (a.type === 'COL') { S.feats[a.partner]--; ids.forEach(id => { const s = song(id); if (s.st !== 'rel' && !s.feat) { s.feat = a.partner; s.q = clamp(s.q + 3, 1, 99); } }); }
  const A = { id: uid(), type: a.type, title: title.slice(0, 48), tracks: ids, cs: +a.cs, hue: +a.hue, st: 'sched', rel: S.day + (+a.when), sales: 0, sh: [], rev: 0, peak: null, rank: null, promo: +a.promo, partner: a.type === 'COL' ? a.partner : null, parent: parent ? parent.id : null };
  ids.forEach(id => { const s = song(id); if (s.st === 'sched') s.st = 'draft'; });
  S.albums.unshift(A);
  if (+a.when === 0) releaseAlbum(A);
  else news(`${S.p.alias} анонсирует ${typeName(A.type)} «${A.title}» — релиз ${dstr(A.rel)}.`, 'me');
  UI.af = null; UI.tab.rel = 'pr';
  toast(`Проект «${A.title}» ${+a.when === 0 ? 'вышел' : 'запланирован'}! Новых треков: ${newN}`, 'g');
  after();
};
ACT2.song = d => {
  const s = song(d.id); if (!s) return;
  if (s.st !== 'rel') { closeModal(); UI.tab.rel = 'tr'; go('studio'); return; }
  const likes = s.tot * .035, pl = s.tot * .004 * (s.q / 60), com = s.tot * .0007;
  modal(`<div class="row" style="align-items:flex-start;gap:18px">${coverSVG(s, 130)}<div style="flex:1"><span class="tag v">${esc(s.g)}</span> ${certTag(s)} ${s.hit ? '<span class="tag p">ХИТ</span>' : ''}<h2 style="margin-top:8px">${esc(s.title)}</h2><p class="mut">${esc(S.p.alias)}${s.feat ? ' feat. ' + esc(artist(s.feat).n) : ''} · ${dstr(s.rel)} · ${D.LANGS[s.lang]}</p>${qTag(s.q)}</div></div>
  <div class="grid g4" style="margin-top:14px">${kpi('Прослушивания', short(s.tot))}${kpi('За сегодня', short(s.daily), 'пик ' + short(s.best) + '/день')}${kpi('Лайки', short(likes))}${kpi('В плейлистах', short(pl))}${kpi('Комментарии', short(com))}${kpi('Доход', smoney(s.rev), '', 'grn')}</div>
  <h3 style="margin-top:16px">Прослушивания за 60 дней</h3>${lineChart(s.hist, '#ec4899', 120)}
  <div class="grid g2" style="margin-top:14px"><div><h3>Платформы</h3>${Object.entries(D.PLATFORMS).map(([k, P]) => hbar(P.n, s.str[k] / (s.tot || 1) * 100, short(s.str[k]), P.col)).join('')}</div>
  <div><h3>География слушателей</h3>${Object.entries(D.REG).map(([k, n]) => hbar(n, s.geo[k] * 100, Math.round(s.geo[k] * 100) + '%')).join('')}
  <h3 style="margin-top:12px">Чарты</h3><div class="row">${['UA', 'RU', 'GL', 'VI'].map(k => `<span class="tag ${s.rank[k] ? 'b' : ''}">${CHART_N[k]}: ${s.rank[k] ? '#' + s.rank[k] : '—'}${s.peak[k] ? ' (пик #' + s.peak[k] + ')' : ''}</span>`).join('')}</div></div></div>
  <h3 style="margin-top:16px">Продвижение</h3><div class="row">${s.video ? `<span class="tag g">Клип: ${D.VIDEOS[s.video - 1].n}</span>` : D.VIDEOS.map(v => `<button class="btn sm" data-a="video" data-id="${s.id}" data-t="${v.id}">${v.n} · ${smoney(v.cost)}</button>`).join('')}</div>
  <div class="row" style="margin-top:8px">${[10000, 50000, 250000, 1000000].map(b => `<button class="btn sm" data-a="promoSong" data-id="${s.id}" data-b="${b}">Реклама ${smoney(b)}</button>`).join('')}</div>
  <div class="choices"><button class="btn" data-a="mclose">Закрыть</button></div>`, true);
};
ACT2.video = d => {
  const s = song(d.id), V = D.VIDEOS[+d.t - 1];
  if (!useEnergy(20)) return;
  if (!spend(V.cost, `Клип на «${s.title}»`)) { S.energy += 20; return; }
  s.video = V.id; s.vday = S.day; s.ps.yt *= 1 + V.id * .2; const sum = Object.values(s.ps).reduce((a, b) => a + b, 0); for (const k in s.ps) s.ps[k] /= sum;
  s.boost = Math.max(s.boost, 1 + V.id * .3); S.foll.yt += 50 + s.tot * .001 * V.id; S.hype = clamp(S.hype + V.id * 3, 0, 100);
  news(`Вышел клип на «${s.title}» (${V.n.toLowerCase()}).`, 'me');
  closeModal(); toast('Клип снят и опубликован на YouTube', 'g'); after(); ACT2.song({ id: s.id });
};
ACT2.promoSong = d => {
  const s = song(d.id), b = +d.b;
  if (!spend(b, `Реклама трека «${s.title}»`)) return;
  s.mom += b / 25 * (s.q / 60); s.boost = Math.max(s.boost, 1.2);
  closeModal(); toast(`Кампания запущена: «${s.title}» получит больше слушателей`, 'g'); after();
};

/* ======================= ПЛАТФОРМЫ ======================= */
VIEWS.platforms = () => {
  const t = curTab('plat', 'sp');
  const items = Object.entries(D.PLATFORMS).map(([k, P]) => [k, P.n]).concat([['charts', 'Чарты']]);
  let body;
  if (t === 'charts') body = chartsView();
  else {
    const P = D.PLATFORMS[t], rs = released().slice().sort((a, b) => b.str[t] - a.str[t]);
    const tot = rs.reduce((a, s) => a + s.str[t], 0), today = rs.reduce((a, s) => a + s.daily * s.ps[t], 0);
    const rev = tot * P.rate * cuts();
    const label = t === 'yt' ? 'Просмотры' : t === 'tt' ? 'Прослушивания в видео' : 'Прослушивания';
    body = `<div class="card" style="border-color:${P.col}55;background:linear-gradient(135deg,${P.col}1f,#111119 60%)"><div class="row between"><div class="row"><div class="ph" style="background:${P.col};color:#000;width:52px;height:52px;border-radius:14px;font-size:16px">${P.n.slice(0, 2)}</div><div><h2>${P.n}</h2><p class="small mut">Внутриигровая имитация сервиса · ${t === 'sp' ? 'Spotify for Artists' : 'кабинет артиста'}</p></div></div><div class="row"><span class="tag">ставка ≈ ${P.rate.toFixed(3).replace('.', ',')} ₴ за прослушивание</span>${SA[t] ? `<button class="btn sm pri" data-a="appOpen" data-v="${t}">Открыть приложение</button>` : ''}</div></div>
    <div class="grid g4" style="margin-top:14px">${kpi(label, short(tot))}${kpi('Сегодня', short(today))}${kpi('Слушатели в месяц', short(S.ml * P.share * 1.1))}${kpi('Доход (после комиссий)', smoney(rev), '', 'grn')}</div></div>
    <div class="card" style="margin-top:14px"><h3>Твои треки на ${P.n}</h3>${rs.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Трек</th><th>${label}</th><th>Сегодня</th><th>${t === 'yt' || t === 'tt' ? 'Лайки' : 'Плейлисты'}</th><th>Комментарии</th><th>Доход</th></tr></thead><tbody>${rs.map(s => `<tr><td><a href="#" data-a="song" data-id="${s.id}" style="color:var(--ink);font-weight:700">${esc(s.title)}</a></td><td>${short(s.str[t])}</td><td>+${short(s.daily * s.ps[t])}</td><td>${short(s.str[t] * (t === 'yt' || t === 'tt' ? .04 : .004 * s.q / 60))}</td><td>${short(s.str[t] * .0007)}</td><td>${smoney(s.str[t] * P.rate * cuts())}</td></tr>`).join('')}</tbody></table></div>` : empty('Нет релизов', 'Выпусти трек, чтобы увидеть статистику')}</div>
    <div class="card" style="margin-top:14px"><h3>География слушателей</h3>${Object.entries(D.REG).map(([k, n]) => hbar(n, S.fanGeo[k] * 100, Math.round(S.fanGeo[k] * 100) + '%', P.col)).join('')}<p class="note" style="margin-top:8px">${S.contract ? `Лейбл забирает ${Math.round(S.contract.share * 100)}% роялти.` : 'Дистрибьютор забирает 10% роялти.'}</p></div>`;
  }
  return `<div class="sec-h"><div><h1>Платформы</h1><p>Стриминг, роялти и чарты. Чарты — симуляция игры: остальные участники — вымышленные артисты.</p></div></div>${tabs('plat', items)}${body}`;
};
function chartsView() {
  const k = UI.chart;
  let rows;
  if (k === 'AL') rows = S.charts.AL.map(e => ({ a: e.a, t: e.t, v: e.v })).concat(S.albums.filter(a => a.st === 'rel').map(a => ({ a: S.p.alias, t: a.title, v: albumUnits(a), me: 1 })));
  else rows = S.charts[k].map(e => ({ a: e.a, t: e.t, v: e.v })).concat(released().map(s => ({ a: S.p.alias + (s.feat ? ' feat. ' + artist(s.feat).n : ''), t: s.title, v: chartVals(s)[k], me: 1, id: s.id })).filter(x => x.v > (k === 'VI' ? 1 : 0)));
  rows.sort((a, b) => b.v - a.v); rows = rows.slice(0, 100);
  const unit = k === 'VI' ? 'индекс' : k === 'AL' ? 'единиц/нед.' : 'прослушиваний/день';
  const mine = rows.filter(r => r.me).length;
  return `<div class="chips" style="margin-bottom:12px">${Object.entries(CHART_N).map(([c, n]) => `<button class="chip ${k === c ? 'on' : ''}" data-a="chart" data-v="${c}">${n}</button>`).join('')}</div>
  <div class="card"><div class="row between"><h3>${CHART_N[k]}</h3><span class="tag ${mine ? 'p' : ''}">твоих позиций: ${mine}</span></div>
  <div class="scroll"><table><thead><tr><th>#</th><th>Трек</th><th>Артист</th><th style="text-align:right">${unit}</th></tr></thead><tbody>${rows.map((r, i) => `<tr class="${r.me ? 'me' : ''}"><td><b>${i + 1}</b></td><td>${r.id ? `<a href="#" data-a="song" data-id="${r.id}" style="color:var(--ink);font-weight:700">${esc(r.t)}</a>` : esc(r.t)}</td><td class="${r.me ? 'pnk' : 'mut'}">${esc(r.a)}</td><td style="text-align:right">${k === 'VI' ? r.v.toFixed(1) : short(r.v)}</td></tr>`).join('')}</tbody></table></div></div>`;
}
ACT2.chart = d => { UI.chart = d.v; render(); };

/* ======================= СОЦСЕТИ ======================= */
const SOC = { ig: 'Instagram', tt: 'TikTok', tg: 'Telegram', yt: 'YouTube' };
const SOC_COL = { ig: '#e1306c', tt: '#25f4ee', tg: '#2aabee', yt: '#ff0033' };
const POSTS = {
  ig: [['photo', 'Опубликовать фото', 5], ['snippet', 'Сниппет в Reels', 10], ['teaser', 'Тизер релиза в сторис', 5], ['live', 'Прямой эфир', 15], ['reply', 'Ответить фанатам', 5]],
  tt: [['snippet', 'Сниппет трека', 10], ['challenge', 'Челлендж (3 000 ₴)', 15], ['teaser', 'Тизер релиза', 5], ['live', 'Прямой эфир', 15]],
  tg: [['tgpost', 'Пост в канал', 3], ['teaser', 'Анонс релиза', 3], ['reply', 'Чат с фанатами', 5]],
  yt: [['vlog', 'Видео-влог', 20], ['snippet', 'Сниппет в Shorts', 10], ['teaser', 'Тизер релиза', 5], ['live', 'Прямой эфир', 15]]
};
const CM_POS = ['Это разнос! Жду релиз', 'На репите весь день', 'Ты недооценён, бро', 'Лучший артист из Украины прямо сейчас', 'Когда концерт в моём городе?', 'Мурашки с первых секунд', 'Это будет хит, запомните', 'Вайб на миллион', 'Фит с кем-то топовым — и всё, взлёт'];
const CM_NEU = ['Неплохо, но прошлый трек лучше', 'А полностью когда?', 'Кто продюсер?', 'Норм, но ничего нового', 'Скинь бит', 'Звук бы погромче'];
const CM_HATE = ['Очередной пустой рэпер', 'Купленные просмотры, всё понятно', 'Автотюн спасает, как обычно', 'Кринж', 'Иди работать нормально', 'Спиз… бит у кого-то', 'Выглядит как реклама самого себя'];
function genComments(n, hateK) {
  return Array.from({ length: n }, () => { const r = Math.random(); return r < hateK ? [1, pick(CM_HATE)] : r < hateK + .25 ? [0, pick(CM_NEU)] : [0, pick(CM_POS)]; });
}
VIEWS.social = () => {
  const t = curTab('soc', 'ig');
  const songs = S.songs.filter(s => s.st !== 'deleted');
  if (UI.sf.song && !song(UI.sf.song)) UI.sf.song = '';
  const posts = S.posts.filter(p => p.plat === t).slice(0, 25);
  return `<div class="sec-h"><div><h1>Соцсети</h1><p>Публикуй контент, выпускай тизеры и сниппеты, общайся с фанатами. Вирусное видео может внезапно взорвать трек.</p></div><div class="row">${Object.entries(SOC).map(([k, n]) => `<span class="tag">${n}: ${short(S.foll[k])}</span>`).join('')}</div></div>
  ${tabs('soc', Object.entries(SOC))}
  <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,380px),1fr))">
  <div class="card glow" style="border-color:${SOC_COL[t]}55"><div class="row between"><div class="row"><h2>${SOC[t]}</h2><button class="btn sm pri" data-a="appOpen" data-v="${t}">Открыть приложение</button></div><b class="disp">${short(S.foll[t])} <span class="small mut">подписчиков</span></b></div>
    <div class="fgrid" style="margin-top:12px"><label class="f">Трек для сниппета, тизера или рекламы${sel('sf', 'song', [['', 'Без трека']].concat(songs.map(s => [s.id, `${s.title} (${s.st === 'rel' ? 'вышел' : s.st === 'sched' ? 'запланирован' : 'черновик'})`])), UI.sf.song)}</label>
    <label class="f">Бюджет рекламы, ₴<input id="sf-budget" type="number" min="500" step="500" data-f="sf.budget" value="${UI.sf.budget}"></label></div>
    <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,170px),1fr));margin-top:12px">${POSTS[t].map(([k, n, e]) => `<button class="btn" data-a="post" data-t="${k}">${n} · ${e}</button>`).join('')}<button class="btn blu" data-a="post" data-t="ad">Рекламная кампания</button></div>
    <p class="note" style="margin-top:10px">Цифры после названия — затраты энергии. Сниппеты в TikTok вирусятся чаще всего. Тизеры к черновикам и запланированным трекам добавляют пре-сейвы.</p>
  </div>
  <div class="card"><div class="row between"><h3>Просмотры по дням</h3><span class="tag g">сегодня +${short((S.vh && S.vh[t] && S.vh[t].slice(-1)[0]) || 0)}</span></div>${lineChart(((S.vh && S.vh[t]) || []).slice(-30), SOC_COL[t], 110)}<p class="note" style="margin:6px 0 14px">Публикации продолжают набирать просмотры несколько дней: ${{ tt: 'в TikTok — до 3 недель, ролик может выстрелить позже', yt: 'на YouTube — дольше всех, до месяца', ig: 'в Instagram — около недели', tg: 'в Telegram — 2–3 дня' }[t]}.</p>
  <h3>Лента ${SOC[t]}</h3>${posts.length ? `<div class="feed list">${posts.map(postHTML).join('')}</div>` : empty('Публикаций нет', 'Сделай первый пост')}</div></div>`;
};
function postHTML(p) {
  return `<div class="post"><div class="row between"><div class="row">${avatarSVG(S.p.av, 36)}<div><b>${esc(S.p.alias)}</b><div class="note">${dstr(p.day)}${p.viral ? ' · <span class="pnk">ВИРУСНОЕ</span>' : ''}${p.grow && S.day - p.day < POST_LIFE[p.plat] ? ' · <span class="cy">набирает просмотры</span>' : ''}</div></div></div><span class="tag">${p.kind}</span></div>
  <p style="margin:8px 0">${esc(p.text)}</p><div class="row small mut" style="gap:14px"><span>${short(p.views)} просмотров</span>${p.dv > 0 ? `<span class="grn">+${short(p.dv)} за день</span>` : ''}<span>${short(p.likes)} лайков</span><span>${short(p.com)} комментариев</span>${p.gain ? `<span class="grn">+${short(p.gain)} подписчиков</span>` : ''}${p.money ? `<span class="grn">+${money(p.money)}</span>` : ''}</div>
  ${p.h && p.h.length > 2 ? `<div style="max-width:260px;margin-top:6px">${lineChart(p.h, SOC_COL[p.plat], 40)}</div>` : ''}
  ${p.cms.map(([h, c]) => `<div class="cm ${h ? 'hate' : ''}">${esc(c)}</div>`).join('')}</div>`;
}
ACT2.post = d => {
  const plat = d.plat || curTab('soc', 'ig'), type = d.t, m = mods();
  const s = UI.sf.song ? song(UI.sf.song) : null;
  const def = (POSTS[plat].find(x => x[0] === type) || [type, 'Реклама', 0]);
  const need = ['snippet', 'teaser', 'challenge'].includes(type);
  if (need && !s) return toast('Выбери трек для публикации', 'r');
  if (type === 'teaser' && s.st === 'rel') return toast('Тизер нужен для невыпущенного трека', 'r');
  if (type === 'ad') {
    const b = Math.round(+UI.sf.budget || 0); if (b < 500) return toast('Минимальный бюджет 500 ₴', 'r');
    if (!spend(b, `Реклама в ${SOC[plat]}`)) return;
    const gain = b / R(4, 9) * m.social; S.foll[plat] += gain;
    if (s) { if (s.st === 'rel') s.mom += b / 25 * (s.q / 60); else s.presave = Math.min(2, s.presave + b / 100000); }
    pushPost(plat, 'Реклама', s ? `Промо «${s.title}» — слушай по ссылке в профиле` : 'Промо-кампания аккаунта', gain * R(8, 15), gain, false, 0);
    toast(`Реклама: +${fmt(gain)} подписчиков`, 'g'); S.lastPost = S.day; return after();
  }
  if (type === 'challenge' && !spend(3000, 'Челлендж: оплата креаторам')) return;
  if (!useEnergy(def[2])) return;
  const rate = { ig: .25, tt: .45, tg: .5, yt: .2 }[plat], disc = { ig: 30, tt: 400, tg: 0, yt: 80 }[plat] * (1 + S.pop / 20) * (S.lift || 1);
  const qf = s ? s.q / 60 : 1;
  const mul = m.social * (type === 'challenge' ? 2.5 : 1) * (type === 'vlog' ? 1.5 : 1) * (type === 'reply' ? .4 : 1) * qf;
  const fv = S.foll[plat] * rate * R(.5, 1.3) * mul, dv = disc * R(.3, 1.7) * mul;
  let views = fv + dv, extra = 0;
  let viral = false;
  if (['snippet', 'challenge', 'photo', 'vlog'].includes(type)) {
    const k = { tt: 1, ig: .6, yt: .5, tg: .1 }[plat] * (type === 'photo' || type === 'vlog' ? .3 : 1) * (type === 'challenge' ? 1.8 : 1);
    const ch = (.006 + Math.pow(qf * .6, 3) * .03 + S.hype / 4000) * k * (s && s.viral > 1.5 ? .2 : 1);
    if (Math.random() < ch) { viral = true; extra = R(60000, 1500000) * (1 + S.pop / 40) * qf; views += extra; S.flags.viral = true; }
  }
  views = Math.round(views);
  const sat = 1 / (1 + S.foll[plat] / 3e7);
  let gain = (dv * .03 + fv * .0015 + extra * .01) * R(.6, 1.2) * (type === 'live' ? 1.4 : 1) * sat;
  let txt = '', kind = def[1], earned = 0;
  if (type === 'photo') txt = pick(['Новый день — новые биты', 'Студия до утра', `${homeCity().n}, я помню, откуда я`, 'Скоро кое-что выйдет…', 'Фото с последнего шоу']);
  if (type === 'snippet') txt = `Кусочек «${s.title}» — ${s.st === 'rel' ? 'уже на всех площадках' : 'выпускать?'}`;
  if (type === 'teaser') { txt = `«${s.title}» — ${s.st === 'sched' ? 'релиз ' + dstr(s.rel) : 'скоро'}. Сохраняй заранее!`; s.presave = Math.min(2, s.presave + .25 * qf); }
  if (type === 'challenge') txt = `Челлендж под «${s.title}»: снимай видео со звуком и отмечай меня`;
  if (type === 'live') { const viewers = Math.round(S.foll[plat] * .03 + R(3, 20)); views = viewers; earned = Math.round(viewers * R(.3, 2.5) * (1 + S.pop / 50)); earn(earned, `Донаты в прямом эфире ${SOC[plat]}`); txt = `Прямой эфир: ${fmt(viewers)} зрителей`; S.rep = clamp(S.rep + .5, 0, 100); }
  if (type === 'reply') { txt = 'Отвечаю на ваши вопросы и сообщения'; S.rep = clamp(S.rep + .6, 0, 100); }
  if (type === 'tgpost') txt = pick(['Пишу новый альбом. Каким он должен быть?', 'Спасибо за поддержку — без вас ничего бы не было', 'Закулисье студии: как рождается трек']);
  if (type === 'vlog') { txt = pick(['Влог: неделя из жизни артиста', 'Как я записал трек за 24 часа', 'Еду на концерт: закулисье']); earned = Math.round(views * .04); if (earned) earn(earned, 'Монетизация YouTube'); }
  S.foll[plat] += gain;
  if (viral) {
    S.hype = clamp(S.hype + 20, 0, 100);
    if (s) { if (s.st === 'rel') { s.viral = Math.max(s.viral, clamp(extra / 300000, 1.5, 8)); s.mom += extra * .001; } else s.presave = Math.min(2, s.presave + 1); }
    news(`Видео ${S.p.alias} в ${SOC[plat]} завирусилось: ${short(views)} просмотров!`, 'good');
  } else S.hype = clamp(S.hype + Math.min(3, views / (S.foll[plat] + 1000)), 0, 100);
  if (s && s.st === 'rel' && ['snippet', 'challenge'].includes(type)) s.mom += views * .0008;
  const hateK = .12 + (S.rep < 30 ? .1 : 0) + (S.hype > 50 ? .08 : 0);
  pushPost(plat, kind, txt, views, gain, viral, earned, genComments(viral ? 4 : RI(1, 3), hateK));
  S.posts[0].grow = !['live', 'reply'].includes(type); S.posts[0].song = s ? s.id : null; S.posts[0].t = type;
  S.lastPost = S.day; S.stats.posts++;
  toast(viral ? `ВИРУСНОЕ ВИДЕО! ${short(views)} просмотров, +${short(gain)} подписчиков` : `Опубликовано: ${short(views)} просмотров, +${fmt(gain)} подписчиков`, viral ? 'y' : 'g');
  after();
};
const POST_LIFE = { tt: 21, yt: 30, ig: 8, tg: 4 };
const POST_TAU = { tt: 4, yt: 7, ig: 2.5, tg: 1.5 }, POST_MULT = { tt: 3, yt: 4, ig: 1.8, tg: 1.3 };
function tickPosts() {
  S.vh = S.vh || { ig: [], tt: [], tg: [], yt: [] };
  const today = { ig: 0, tt: 0, tg: 0, yt: 0 }, m = mods();
  S.posts.forEach(p => {
    if (p.v0 == null) { p.v0 = p.views; p.grow = !['Прямой эфир', 'Реклама', 'Ответить фанатам', 'Чат с фанатами'].includes(p.kind); p.h = [p.views]; }
    p.dv = 0;
    const age = S.day - p.day;
    if (!p.grow || age < 1 || age > POST_LIFE[p.plat]) return;
    let add = p.v0 * (POST_MULT[p.plat] - 1) / POST_TAU[p.plat] * Math.exp(-(age - 1) / POST_TAU[p.plat]) * R(.6, 1.4) * (1 + S.hype / 200);
    if (!p.viral && ['tt', 'ig', 'yt'].includes(p.plat) && age <= 6 && ['snippet', 'challenge'].includes(p.t) && Math.random() < .012) {
      const s = p.song ? song(p.song) : null, qf = s ? s.q / 60 : 1;
      const ex = R(50000, 800000) * (1 + S.pop / 40) * qf;
      add += ex; p.viral = true; p.v0 += ex / 3; S.flags.viral = true; S.hype = clamp(S.hype + 15, 0, 100);
      if (s && s.st === 'rel') { s.viral = Math.max(s.viral, clamp(ex / 300000, 1.5, 6)); s.mom += ex * .001; }
      news(`Пост ${S.p.alias} в ${SOC[p.plat]} от ${dshort(p.day)} внезапно завирусился: +${short(ex)} просмотров!`, 'good');
    }
    add = Math.round(add);
    const k = add / Math.max(1, p.views);
    p.views += add; p.likes = Math.round(p.likes * (1 + k)); p.com = Math.round(p.com * (1 + k)); p.dv = add;
    const g = add * .002 * m.social / (1 + S.foll[p.plat] / 3e7);
    S.foll[p.plat] += g; p.gain = Math.round((p.gain || 0) + g);
    p.h = p.h || [p.views - add]; p.h.push(p.views); if (p.h.length > 31) p.h.shift();
    today[p.plat] += add;
    if (add > 0 && Math.random() < .15 && p.cms.length < 6) p.cms.push(...genComments(1, .15));
  });
  for (const k in today) { S.vh[k].push(today[k]); if (S.vh[k].length > 60) S.vh[k].shift(); }
}
function pushPost(plat, kind, text, views, gain, viral, earned, cms = []) {
  if (S.vh && S.vh[plat]) S.vh[plat][S.vh[plat].length - 1] = (S.vh[plat][S.vh[plat].length - 1] || 0) + Math.round(views);
  S.posts.unshift({ id: uid(), v0: Math.round(views), dv: 0, grow: false, h: [Math.round(views)], plat, kind, text, views: Math.round(views), likes: Math.round(views * R(.05, .12)), com: Math.round(views * R(.003, .01)), gain: Math.round(gain), viral, money: earned, cms, day: S.day });
  if (S.posts.length > 80) S.posts.length = 80;
}

/* ======================= КОНЦЕРТЫ ======================= */
function cfDefaults() { const h = homeCity(); return { reg: h.r, city: h.id, v: h.id + '_bar', days: 14, price: Math.round(refPrice(venue(h.id + '_bar')) / 10) * 10, ad: 0 }; }
function forecast(vid, price, ad, days) {
  const v = venue(vid), E = Math.min(v.cap, demand(vid, price, ad, false, S.day + (+days || 0)));
  const ticket = E * price * .85, prod = prodCost(v), sec = E * 20 * city(v.city).m, trav = travelCost(v.city);
  const costs = v.rent + prod + sec + trav + ad;
  return { sold: E, fill: E / v.cap, ticket, costs, profit: ticket - costs, trav, prod };
}
function cfPreview() {
  const o = UI.cf, v = venue(o.v); if (!v) return '';
  const f = forecast(o.v, +o.price, +o.ad, +o.days);
  return `<div class="grid g4">${kpi('Прогноз продаж', fmt(f.sold), Math.round(f.fill * 100) + '% зала')}${kpi('Выручка с билетов', smoney(f.ticket), 'после 15% сборов и налогов')}${kpi('Расходы', smoney(f.costs), `аренда ${smoney(v.rent)} · продакшн ${smoney(f.prod)}${f.trav ? ' · дорога ' + smoney(f.trav) : ''}`)}${kpi('Прибыль', smoney(f.profit), 'оценка, без мерча', f.profit >= 0 ? 'grn' : 'red')}</div>
  <p class="note" style="margin-top:8px">Сейчас оплачивается депозит 30% аренды (${money(v.rent * .3)}) и реклама. Рекомендуемая цена для твоей популярности: ~${money(Math.round(refPrice(v) / 10) * 10)}. Чем дороже билет, тем меньше покупателей.</p>`;
}
FORM_UPD.cf = k => {
  const o = UI.cf;
  if (k === 'reg') { o.city = D.CITIES.find(c => c.r === o.reg).id; o.v = o.city + '_bar'; return render(); }
  if (k === 'city') { o.v = o.city + '_bar'; return render(); }
  if (k === 'price') { const n = $('#cf-pn'); if (n && document.activeElement !== n) n.value = o.price; const r = $('#cf-price'); if (r && document.activeElement !== r) r.value = o.price; }
  if (k === 'days') { const el = $('#cf-dl'); if (el) el.textContent = dstr(S.day + (+o.days || 0)); }
  const el = $('#cf-prev'); if (el) el.innerHTML = cfPreview();
};
VIEWS.concerts = () => {
  if (!UI.cf) UI.cf = cfDefaults();
  const o = UI.cf, vs = D.VENUES.filter(v => v.city === o.city).sort((a, b) => a.cap - b.cap);
  const v = venue(o.v) || vs[0];
  if (+o.price > v.maxPrice) o.price = v.maxPrice;
  const up = S.concerts.filter(c => c.st === 'sched'), done = S.concerts.filter(c => c.st !== 'sched').slice().reverse();
  const gigs = S.gigs.slice().reverse();
  return `<div class="sec-h"><div><h1>Концерты</h1><p>Начинай с баров и клубов на 100–500 человек, расти до концертных залов, арен и стадионов.</p></div><div class="row"><span class="tag">шоу: ${S.stats.concerts}</span><span class="tag">билетов продано: ${short(S.stats.tickets)}</span><span class="tag y">солд-аутов: ${S.stats.soldouts}</span></div></div>
  <div class="card glow"><div class="row between"><h3>Организовать концерт</h3><button class="btn sm" data-a="appOpen" data-v="ch" data-site="tix">Билеты в Chrome</button></div><div class="fgrid">
    <label class="f">Регион${sel('cf', 'reg', Object.entries(D.REG), o.reg)}</label>
    <label class="f">Город${sel('cf', 'city', D.CITIES.filter(c => c.r === o.reg).map(c => [c.id, `${c.n} (${c.c})`]), o.city)}</label>
    <label class="f">Через сколько дней (3–120)<input id="cf-days" type="number" min="3" max="120" data-f="cf.days" value="${o.days}"><span class="note" id="cf-dl">${dstr(S.day + (+o.days || 0))}</span></label>
    <label class="f">Рекламный бюджет${sel('cf', 'ad', [0, 5000, 20000, 80000, 300000, 1500000].map(x => [x, x ? money(x) : 'Без рекламы']), o.ad)}</label>
  </div>
  <h3 style="margin-top:16px">Площадка</h3><div class="grid g3">${vs.map(x => { const lock = x.req > S.pop; return `<button class="card" style="text-align:left;cursor:pointer;${x.id === v.id ? 'border-color:var(--vio);box-shadow:0 0 0 1px var(--vio)' : ''};${lock ? 'opacity:.5' : ''}" data-a="cfv" data-id="${x.id}" ${lock ? 'disabled' : ''}><div class="row between"><b>${esc(x.n)}</b><span class="tag ${x.real ? 'v' : ''}">${D.TIER[x.tier].t}</span></div><div class="small mut" style="margin-top:6px">Вместимость ${fmt(x.cap)} · аренда ${smoney(x.rent)}<br>макс. цена билета ${money(x.maxPrice)} · нужна популярность ${x.req}${lock ? ' <span class="red">(закрыто)</span>' : ''}</div></button>`; }).join('')}</div>
  <div class="fgrid" style="margin-top:14px"><label class="f">Цена билета<input id="cf-price" type="range" min="50" max="${v.maxPrice}" step="10" data-f="cf.price" value="${o.price}"></label><label class="f">Точная цена, ₴<input id="cf-pn" type="number" min="50" max="${v.maxPrice}" data-f="cf.price" value="${o.price}"></label></div>
  <div id="cf-prev" style="margin-top:14px">${cfPreview()}</div>
  <div class="row" style="margin-top:14px"><button class="btn pri" data-a="book">Забронировать площадку</button></div></div>
  <div class="card" style="margin-top:14px"><h3>Предстоящие концерты</h3>${up.length ? `<div class="list">${up.map(c => { const x = venue(c.v); return `<div style="padding:12px 0"><div class="row between"><div><b>${esc(x.n)}</b> <span class="mut">· ${esc(city(x.city).n)}</span>${c.tour ? ` <span class="tag p">${esc(S.tours.find(t => t.id === c.tour).name)}</span>` : ''}<div class="small mut">${dstr(c.day)} · через ${c.day - S.day} дн. · билет ${money(c.price)}</div></div><button class="btn sm ghost red" data-a="cancelC" data-id="${c.id}">Отменить</button></div><div class="row" style="margin-top:8px"><div style="flex:1">${bar(c.sold / x.cap * 100)}</div><span class="small"><b>${fmt(c.sold)}</b> / ${fmt(x.cap)}</span></div></div>`; }).join('')}</div>` : empty('Концертов не запланировано')}</div>
  <div class="grid g2" style="margin-top:14px"><div class="card"><h3>История концертов</h3>${done.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Дата</th><th>Площадка</th><th>Зрители</th><th>Рейтинг</th><th>Прибыль</th></tr></thead><tbody>${done.slice(0, 30).map(c => { const x = venue(c.v); return c.st === 'cancel' ? `<tr><td>${dshort(c.day)}</td><td>${esc(x.n)}, ${esc(city(x.city).n)}</td><td colspan="3" class="red">Отменён</td></tr>` : `<tr><td>${dshort(c.day)}</td><td>${esc(x.n)}, ${esc(city(x.city).n)}</td><td>${fmt(c.sold)} (${Math.round(c.res.fill * 100)}%)</td><td>${c.res.rating}</td><td class="${c.res.profit >= 0 ? 'grn' : 'red'}">${smoney(c.res.profit - c.dep - c.ad)}</td></tr>`; }).join('')}</tbody></table></div>` : empty('Ещё не было концертов')}</div>
  <div class="card"><h3>Фестивали и гарантированные шоу</h3>${gigs.length ? `<div class="list">${gigs.map(g => `<div class="row between" style="padding:9px 0"><div><b>${esc(g.fest ? D.FESTIVALS.find(f => f.id === g.fest).n : venue(g.v).n)}</b><div class="small mut">${dstr(g.day)} · гонорар ${money(g.fee)}</div></div><span class="tag ${g.st === 'done' ? 'g' : 'v'}">${g.st === 'done' ? 'оценка ' + g.res.rating : 'запланировано'}</span></div>`).join('')}</div>` : empty('Приглашений пока нет', 'Фестивали приглашают артистов с высокой популярностью')}</div></div>`;
};
ACT2.cfv = d => { UI.cf.v = d.id; const v = venue(d.id); UI.cf.price = Math.min(v.maxPrice, Math.round(refPrice(v) / 10) * 10); render(); };
ACT2.book = () => { const o = UI.cf; const c = bookConcert({ v: o.v, price: Math.round(+o.price), ad: +o.ad, day: S.day + Math.round(+o.days) }); if (c) after(); };
ACT2.cancelC = d => modal(`<h2>Отменить концерт?</h2><p>Билеты вернут зрителям, депозит и реклама сгорят, репутация упадёт.</p><div class="choices"><button class="btn red" data-a="cancelYes" data-id="${d.id}">Отменить концерт</button><button class="btn" data-a="mclose">Оставить</button></div>`);
ACT2.cancelYes = d => { cancelConcert(d.id); closeModal(); after(); };

/* ======================= ТУРЫ ======================= */
const TOUR_PRE = [['UKRAINE TOUR', 'UA'], ['EUROPE TOUR', 'EU'], ['USA TOUR', 'US'], ['WORLD TOUR', 'ALL']];
function tfDefaults() { return { name: 'UKRAINE TOUR', reg: 'UA', start: 21, legs: [], lc: 'kyiv', lv: '', gap: 3, price: 300, ad: 20000 }; }
FORM_UPD.tf = k => { if (['lc', 'reg'].includes(k)) { if (k === 'reg') UI.tf.lc = (UI.tf.reg === 'ALL' ? D.CITIES[0] : D.CITIES.find(c => c.r === UI.tf.reg)).id; UI.tf.lv = ''; render(); } };
function tourDays(t) { let d = S.day + (+t.start); return t.legs.map((l, i) => (d += i ? +l.gap : 0)); }
VIEWS.tours = () => {
  if (!UI.tf) UI.tf = tfDefaults();
  const t = UI.tf, cities = D.CITIES.filter(c => t.reg === 'ALL' || c.r === t.reg);
  const vs = D.VENUES.filter(v => v.city === t.lc && v.req <= S.pop).sort((a, b) => a.cap - b.cap);
  const days = tourDays(t);
  const legs = t.legs.map((l, i) => { const v = venue(l.v), f = forecast(l.v, l.price, t.ad / Math.max(1, t.legs.length), 0); return { l, v, f, day: days[i] }; });
  const tot = legs.reduce((a, x) => ({ sold: a.sold + x.f.sold, prof: a.prof + x.f.profit, dep: a.dep + x.v.rent * .3 }), { sold: 0, prof: 0, dep: 0 });
  return `<div class="sec-h"><div><h1>Туры</h1><p>Собери собственный тур: города, площадки, даты и цены. Туры дают +10% к спросу и укрепляют авторитет.</p></div></div>
  <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr))">
  <div class="card glow"><h3>Конструктор тура</h3>
    <div class="chips" style="margin-bottom:12px">${TOUR_PRE.map(([n, r]) => `<button class="chip ${t.name === n ? 'on' : ''}" data-a="tpre" data-n="${n}" data-r="${r}">${n}</button>`).join('')}</div>
    <div class="fgrid"><label class="f">Название тура<input id="tf-name" data-f="tf.name" value="${esc(t.name)}" maxlength="30" autocomplete="off"></label>
    <label class="f">Старт через, дней<input id="tf-start" type="number" min="5" max="120" data-f="tf.start" value="${t.start}"></label>
    <label class="f">Рекламный бюджет тура${sel('tf', 'ad', [0, 20000, 100000, 500000, 3000000].map(x => [x, x ? money(x) : 'Без рекламы']), t.ad)}</label></div>
    <h3 style="margin-top:14px">Добавить город</h3><div class="fgrid">
    <label class="f">Город${sel('tf', 'lc', cities.map(c => [c.id, `${c.n} (${c.c})`]), t.lc)}</label>
    <label class="f">Площадка${sel('tf', 'lv', vs.map(v => [v.id, `${v.n} · ${fmt(v.cap)} мест`]), t.lv || (vs[vs.length - 1] || {}).id)}</label>
    <label class="f">Дней после предыдущего шоу<input id="tf-gap" type="number" min="1" max="14" data-f="tf.gap" value="${t.gap}"></label>
    <label class="f">Цена билета, ₴<input id="tf-price" type="number" min="50" data-f="tf.price" value="${t.price}"></label></div>
    <div class="row" style="margin-top:10px"><button class="btn" data-a="addLeg">Добавить в тур</button></div>
    <h3 style="margin-top:16px">Маршрут: ${legs.length} шоу</h3>${legs.length ? `<div class="list">${legs.map((x, i) => `<div class="row between" style="padding:9px 0"><div><b>${i + 1}. ${esc(city(x.v.city).n)}</b> <span class="mut">· ${esc(x.v.n)}</span><div class="small mut">${dstr(x.day)} · ${money(x.l.price)} · прогноз ${Math.round(x.f.fill * 100)}% (${fmt(x.f.sold)})</div></div><button class="btn sm ghost red" data-a="delLeg" data-i="${i}">Убрать</button></div>`).join('')}</div>
    <div class="grid g3s" style="margin-top:10px">${kpi('Прогноз зрителей', fmt(tot.sold))}${kpi('Прогноз прибыли', smoney(tot.prof), '', tot.prof >= 0 ? 'grn' : 'red')}${kpi('Оплатить сейчас', smoney(tot.dep + +t.ad), 'депозиты + реклама')}</div>
    <div class="row" style="margin-top:12px"><button class="btn pri" data-a="launchTour">Объявить тур</button></div>` : empty('Добавь первый город')}
  </div>
  <div class="card"><div class="row between"><h3>Календарь</h3><div class="row"><button class="btn sm" data-a="calm" data-d="-1" aria-label="Предыдущий месяц">‹</button><button class="btn sm" data-a="calm" data-d="1" aria-label="Следующий месяц">›</button></div></div>${calendarHTML()}</div></div>
  <h2 style="margin:22px 0 12px">Мои туры</h2>${S.tours.length ? `<div class="grid g2">${S.tours.slice().reverse().map(tourCard).join('')}</div>` : empty('Туров пока нет', 'Собери маршрут в конструкторе')}`;
};
function tourCard(t) {
  const cs = S.concerts.filter(c => c.tour === t.id), sold = cs.reduce((a, c) => a + (c.st !== 'cancel' ? c.sold : 0), 0), cap = cs.reduce((a, c) => a + venue(c.v).cap, 0);
  const prof = cs.reduce((a, c) => a + (c.res ? c.res.profit - c.dep - c.ad : c.st === 'cancel' ? -c.dep - c.ad : 0), 0);
  const regs = new Set(cs.map(c => D.REG[city(c.city).r]));
  return `<div class="card"><div class="row between"><h3 style="margin:0">${esc(t.name)}</h3><span class="tag ${t.done ? 'g' : 'p'}">${t.done ? 'завершён' : 'идёт'}</span></div><p class="small mut" style="margin:6px 0 10px">${dshort(cs[0].day)} — ${dshort(cs[cs.length - 1].day)} · ${[...regs].join(', ')}</p>
  <div class="grid g3s">${kpi('Шоу', cs.length)}${kpi('Билеты', short(sold), Math.round(sold / cap * 100) + '% мест')}${kpi('Итог', smoney(prof), t.done ? '' : 'на текущий момент', prof >= 0 ? 'grn' : 'red')}</div>
  <div style="margin-top:10px">${cs.map(c => { const v = venue(c.v); return hbar(`${dshort(c.day)} ${esc(city(v.city).n)}`, c.sold / v.cap * 100, c.st === 'cancel' ? 'отменён' : c.st === 'done' ? c.res.rating + '★' : fmt(c.sold)); }).join('')}</div></div>`;
}
ACT2.tpre = d => { UI.tf.name = d.n; UI.tf.reg = d.r; UI.tf.lc = (d.r === 'ALL' ? D.CITIES[0] : D.CITIES.find(c => c.r === d.r)).id; UI.tf.lv = ''; render(); };
ACT2.addLeg = () => {
  const t = UI.tf, vs = D.VENUES.filter(v => v.city === t.lc && v.req <= S.pop).sort((a, b) => a.cap - b.cap);
  const vid = t.lv && vs.some(v => v.id === t.lv) ? t.lv : (vs[vs.length - 1] || {}).id;
  if (!vid) return toast('Нет доступных площадок', 'r');
  const v = venue(vid), price = clamp(Math.round(+t.price || 0), 50, v.maxPrice);
  if (+t.price > v.maxPrice) toast(`Цена снижена до максимума площадки: ${money(v.maxPrice)}`, 'y');
  if (t.legs.length >= 30) return toast('Максимум 30 шоу в туре', 'r');
  t.legs.push({ v: vid, gap: clamp(+t.gap || 1, 1, 14), price }); render();
};
ACT2.delLeg = d => { UI.tf.legs.splice(+d.i, 1); render(); };
ACT2.launchTour = () => {
  const t = UI.tf; if (!t.legs.length) return;
  const days = tourDays(t);
  if (+t.start < 5) return toast('Тур можно начать минимум через 5 дней', 'r');
  if (days.some(d => busyDay(d))) return toast('Одна из дат тура уже занята другим событием', 'r');
  const dep = t.legs.reduce((a, l) => a + venue(l.v).rent * .3, 0);
  if (S.money < dep + +t.ad) return toast(`Нужно ${money(dep + +t.ad)} на депозиты и рекламу`, 'r');
  const id = uid(), adPer = Math.round(+t.ad / t.legs.length);
  S.tours.push({ id, name: (t.name || 'TOUR').trim().slice(0, 30), ads: 0, done: false, made: S.day });
  t.legs.forEach((l, i) => bookConcert({ v: l.v, price: l.price, ad: adPer, day: days[i], tour: id, silent: true }));
  news(`${S.p.alias} объявляет тур ${t.name}: ${t.legs.length} городов, старт ${dstr(days[0])}.`, 'good');
  S.hype = clamp(S.hype + 5, 0, 100);
  UI.tf = tfDefaults(); toast('Тур объявлен! Билеты поступили в продажу', 'g'); after();
};
ACT2.calm = d => { UI.calM += +d.d; render(); };
function calendarHTML() {
  const base = dateOf(S.day), y = base.getFullYear(), mo = base.getMonth() + UI.calM;
  const first = new Date(y, mo, 1), last = new Date(y, mo + 1, 0).getDate();
  const off = (first.getDay() + 6) % 7, d0 = Math.round((first - dateOf(0)) / 864e5);
  const ev = {};
  const add = (d, t, c) => { (ev[d] = ev[d] || []).push([t, c]); };
  S.concerts.filter(c => c.st !== 'cancel').forEach(c => add(c.day, city(c.city).n, 'ev'));
  S.gigs.forEach(g => add(g.day, g.fest ? D.FESTIVALS.find(f => f.id === g.fest).n : 'Шоу', 'ev2'));
  S.songs.filter(s => s.rel != null).forEach(s => add(s.rel, s.title, 'ev3'));
  let cells = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'].map(w => `<div class="h">${w}</div>`).join('') + '<div style="background:none"></div>'.repeat(off);
  for (let i = 1; i <= last; i++) { const d = d0 + i - 1, e = ev[d]; cells += `<div class="${d === S.day ? 'td' : ''} ${e ? e[0][1] : ''}" title="${e ? esc(e.map(x => x[0]).join(', ')) : ''}">${i}${e ? `<span>${esc(e[0][0])}</span>` : ''}</div>`; }
  return `<p class="small" style="margin-bottom:8px"><b>${MONF[(mo % 12 + 12) % 12]} ${new Date(y, mo, 1).getFullYear()}</b> <span class="note">· фиолетовый — концерты, розовый — фестивали, зелёный — релизы</span></p><div class="cal">${cells}</div>`;
}

/* ======================= ЛЕЙБЛ ======================= */
VIEWS.label = () => {
  const t = curTab('lab', 'contract');
  let body = '';
  if (t === 'contract') {
    const c = S.contract;
    body = c ? `<div class="card glow"><div class="row between"><h2>${esc(labelOf(c.label).n)}</h2><span class="tag v">действующий контракт</span></div>
      <div class="grid g4" style="margin-top:14px">${kpi('Доля лейбла', Math.round(c.share * 100) + '%', 'с роялти и продаж')}${kpi('Аванс', smoney(c.adv))}${kpi('План релизов', `${c.delivered}/${c.owe}`, bar(c.delivered / c.owe * 100))}${kpi('До конца', (c.end - S.day) + ' дн.', dstr(c.end))}</div>
      <p class="small mut" style="margin-top:12px">Лейбл усиливает продвижение релизов ×${labelOf(c.label).promo}. Если не выпустишь план релизов к концу срока — штраф до 50% аванса.</p>
      <div class="row" style="margin-top:12px"><button class="btn red" data-a="buyout">Выкупить контракт</button></div></div>`
      : `<div class="card"><h2>Независимый артист</h2><p class="mut" style="margin-top:8px">Ты выпускаешься через цифрового дистрибьютора: он берёт 10% роялти. Права на музыку — твои, но продвижение — за твой счёт.</p><p class="note" style="margin-top:8px">Предложения от лейблов приходят по мере роста популярности. Можно отправить демо самому — вкладка «Лейблы».</p></div>`;
    const lo = S.offers.filter(o => o.type === 'label');
    body += `<h3 style="margin:18px 0 10px">Предложения контрактов</h3>${lo.length ? `<div class="grid g2">${lo.map(labelOfferCard).join('')}</div>` : empty('Нет предложений')}`;
  }
  if (t === 'labels') body = `<div class="grid g3">${D.LABELS.map(L => { const cd = S.demoCd && S.demoCd[L.id] > S.day; return `<div class="card"><div class="row between"><h3 style="margin:0">${esc(L.n)}</h3><span class="tag">${L.sc === 'INT' ? 'мейджор' : L.sc === 'UA' ? 'Украина' : 'СНГ'}</span></div>${L.fic ? '<p class="note">вымышленный лейбл</p>' : ''}
    <div class="small mut" style="margin-top:8px">Типичный аванс: ~${smoney(L.adv)}<br>Доля лейбла: ~${Math.round(L.share * 100)}% · продвижение ×${L.promo}<br>Нужна популярность: ${L.req}+</div>
    <button class="btn sm" style="margin-top:10px" data-a="demo" data-id="${L.id}" ${cd || S.contract ? 'disabled' : ''}>${S.contract ? 'Ты под контрактом' : cd ? 'Ответ ждём' : 'Отправить демо · 5 энергии'}</button></div>`; }).join('')}</div><p class="note" style="margin-top:12px">Условия контрактов — игровые оценки. Названия реальных лейблов используются только как место действия игры.</p>`;
  if (t === 'team') body = `<div class="grid g3">${D.ROLES.map(r => { const h = S.team.find(x => x.role === r.id); const sal = Math.round(r.sal * (1 + S.pop / 50) / 100) * 100; return `<div class="card"><div class="row between"><h3 style="margin:0">${r.n}</h3>${h ? '<span class="tag g">в команде</span>' : ''}</div><p class="small mut" style="margin:8px 0">${r.d}</p>${h ? `<p class="small"><b>${esc(h.name)}</b> · ${money(h.sal)}/мес</p><button class="btn sm red" style="margin-top:8px" data-a="fire" data-id="${r.id}">Уволить</button>` : `<p class="small">Зарплата: <b>${money(sal)}</b>/мес</p><button class="btn sm pri" style="margin-top:8px" data-a="hire" data-id="${r.id}">Нанять</button>`}</div>`; }).join('')}</div><p class="note" style="margin-top:12px">Зарплаты списываются раз в 30 дней. Сотрудники — вымышленные персонажи.</p>`;
  if (t === 'own') body = ownLabelView();
  return `<div class="sec-h"><div><h1>Лейбл</h1><p>Контракты, переговоры, команда и собственный лейбл.</p></div></div>${tabs('lab', [['contract', 'Контракт'], ['labels', 'Лейблы'], ['team', 'Команда'], ['own', 'Мой лейбл']])}${body}`;
};
function labelOfferCard(o) {
  const L = labelOf(o.d.label), d = o.d;
  return `<div class="card glow"><div class="row between"><h3 style="margin:0">${esc(L.n)}</h3><span class="tag y">ответить до ${dshort(o.exp)}</span></div>
  <div class="grid g4" style="margin-top:12px">${kpi('Аванс', smoney(d.adv))}${kpi('Доля лейбла', Math.round(d.share * 100) + '%')}${kpi('Срок', d.months + ' мес.')}${kpi('Релизов', d.owe)}</div>
  <p class="small mut" style="margin-top:8px">Продвижение релизов ×${L.promo}. Попыток переговоров: ${d.tries}. Шанс успеха: ${Math.round(negoChance(d) * 100)}%.</p>
  <div class="row" style="margin-top:10px"><button class="btn pri" data-a="signL" data-id="${o.id}">Подписать</button><button class="btn" data-a="nego" data-id="${o.id}" data-k="adv">Просить +25% аванса</button><button class="btn" data-a="nego" data-id="${o.id}" data-k="share">Снизить долю на 7%</button><button class="btn ghost red" data-a="odec" data-id="${o.id}">Отказать</button></div></div>`;
}
const negoChance = d => clamp(.45 + mods().nego + S.auth / 250 - d.tries * .12, .05, .9);
ACT2.nego = d => {
  const o = S.offers.find(x => x.id === d.id); if (!o) return;
  const L = labelOf(o.d.label);
  if (Math.random() < negoChance(o.d)) {
    if (d.k === 'adv') o.d.adv = Math.round(o.d.adv * 1.25 / 1000) * 1000; else o.d.share = Math.max(.35, +(o.d.share - .07).toFixed(2));
    o.d.tries++; toast(`${L.n} согласился на новые условия`, 'g');
  } else if (Math.random() < .35) { S.offers = S.offers.filter(x => x !== o); news(`${L.n} прервал переговоры с ${S.p.alias}.`, 'bad'); toast(`${L.n} отозвал предложение`, 'r'); }
  else { o.d.tries++; toast(`${L.n}: «Это наши финальные условия»`, 'y'); }
  after();
};
ACT2.signL = d => { const o = S.offers.find(x => x.id === d.id); if (!o) return; if (S.contract) return toast('У тебя уже есть контракт', 'r'); S.offers = S.offers.filter(x => x.type !== 'label'); signContract(o.d); toast('Контракт подписан!', 'g'); after(); };
ACT2.buyout = () => { const c = S.contract, left = (c.end - S.day) / (c.end - c.start); modal(`<h2>Выкуп контракта</h2><p>Стоимость выкупа у ${esc(labelOf(c.label).n)}: <b>${money(Math.round(c.adv * (1 + left)))}</b>.</p><div class="choices"><button class="btn red" data-a="buyYes">Выкупить</button><button class="btn" data-a="mclose">Отмена</button></div>`); };
ACT2.buyYes = () => { closeModal(); buyout(); after(); };
ACT2.demo = d => {
  const L = labelOf(d.id); if (!released().length) return toast('Сначала выпусти хотя бы один трек', 'r');
  if (!useEnergy(5)) return;
  S.demoCd = S.demoCd || {}; S.demoCd[L.id] = S.day + 30;
  const best = Math.max(...released().map(s => s.q));
  const ch = S.pop >= L.req - 8 ? clamp(.25 + (S.pop - L.req) / 30 + (best - 60) / 100, .03, .85) : .01;
  if (Math.random() < ch) { offer('label', { label: L.id, adv: Math.round(L.adv * R(.6, 1) / 1000) * 1000, share: +clamp(L.share + R(0, .06), .4, .85).toFixed(2), owe: RI(3, 8), months: pick([12, 18, 24]), tries: 0 }, 10); toast(`${L.n} ответил! Предложение во вкладке «Контракт»`, 'g'); UI.tab.lab = 'contract'; }
  else toast(`${L.n} не ответил на демо. Можно попробовать через 30 дней.`, 'y');
  after();
};
ACT2.hire = d => {
  const r = D.ROLES.find(x => x.id === d.id), sal = Math.round(r.sal * (1 + S.pop / 50) / 100) * 100;
  if (!spend(sal, `Найм: ${r.n} (первая зарплата)`)) return;
  const f = Math.random() < .5;
  S.team.push({ role: r.id, name: pick(f ? D.NAMES_F : D.NAMES_M) + ' ' + pick(D.SURN), sal });
  toast(`${r.n} в команде!`, 'g'); after();
};
ACT2.fire = d => { S.team = S.team.filter(t => t.role !== d.id); toast('Сотрудник уволен', 'y'); after(); };
function ownLabelView() {
  const L = S.label;
  if (!L) return `<div class="card glow"><h2>Основать свой лейбл</h2><p class="mut" style="margin:8px 0">Подписывай молодых артистов, вкладывай в их продвижение и получай 50% их доходов. Стоимость регистрации, офиса и команды — ${money(300000)}. Нужна популярность 35+.</p>
    <div class="fgrid"><label class="f">Название лейбла<input id="lb-name" maxlength="28" placeholder="Например, KONOTOP RECORDS" autocomplete="off"></label></div><button class="btn pri" style="margin-top:12px" data-a="mkLabel" ${S.pop < 35 ? 'disabled' : ''}>${S.pop < 35 ? 'Нужна популярность 35' : 'Основать лейбл'}</button></div>`;
  const inc = L.artists.reduce((a, x) => a + x.rev, 0);
  return `<div class="card glow"><div class="row between"><h2>${esc(L.name)}</h2><span class="tag v">основан ${dshort(L.made)}</span></div>
  <div class="grid g4" style="margin-top:12px">${kpi('Артистов', L.artists.length)}${kpi('Доход лейбла', smoney(inc), '', 'grn')}${kpi('Промо в месяц', smoney(L.promo))}${kpi('Прослушиваний', short(L.artists.reduce((a, x) => a + x.str, 0)))}</div>
  <div class="row" style="margin-top:12px"><label class="f" style="min-width:220px">Промо-бюджет в месяц<select id="lb-promo" data-a2="promo">${[0, 50000, 200000, 1000000].map(x => `<option value="${x}" ${L.promo === x ? 'selected' : ''}>${x ? money(x) : 'Без промо'}</option>`).join('')}</select></label><button class="btn" data-a="lbPromo" style="align-self:flex-end">Сохранить бюджет</button><button class="btn blu" data-a="scout" style="align-self:flex-end">Искать таланты · 3 000 ₴</button></div></div>
  ${L.scout && L.scout.length ? `<h3 style="margin:16px 0 10px">Найденные таланты</h3><div class="grid g4">${L.scout.map(p => `<div class="card"><h3 style="margin:0 0 6px">${esc(p.n)}</h3><span class="tag v">${esc(p.g)}</span>${hbar('Талант', p.tal, p.tal)}${hbar('Популярность', p.pop, p.pop)}<p class="small">Аванс: <b>${money(p.adv)}</b></p><button class="btn sm pri" style="margin-top:8px" data-a="signArt" data-id="${p.id}">Подписать</button></div>`).join('')}</div><p class="note" style="margin-top:6px">Артисты лейбла — вымышленные.</p>` : ''}
  <div class="card" style="margin-top:14px"><h3>Ростер</h3>${L.artists.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Артист</th><th>Жанр</th><th>Популярность</th><th>Прослушивания</th><th>Доход тебе</th><th></th></tr></thead><tbody>${L.artists.map(a => `<tr><td><b>${esc(a.n)}</b></td><td>${esc(a.g)}</td><td>${a.pop.toFixed(1)}</td><td>${short(a.str)}</td><td class="grn">${smoney(a.rev)}</td><td><button class="btn sm ghost red" data-a="dropArt" data-id="${a.id}">Расторгнуть</button></td></tr>`).join('')}</tbody></table></div>` : empty('Ростер пуст', 'Найди таланты и подпиши первого артиста')}</div>`;
}
ACT2.mkLabel = () => { const n = ($('#lb-name').value || '').trim(); if (!n) return toast('Введи название', 'r'); if (!spend(300000, `Основание лейбла ${n}`)) return; S.label = { name: n.slice(0, 28), made: S.day, artists: [], promo: 0, scout: [] }; news(`${S.p.alias} основал собственный лейбл ${n}!`, 'good'); S.auth = clamp(S.auth + 5, 0, 100); after(); };
ACT2.lbPromo = () => { S.label.promo = +$('#lb-promo').value; toast('Бюджет сохранён', 'g'); after(); };
ACT2.scout = () => { if (!useEnergy(10)) return; if (!spend(3000, 'Поиск талантов')) { S.energy += 10; return; } S.label.scout = prospects(); after(); };
ACT2.signArt = d => { const L = S.label, p = L.scout.find(x => x.id === d.id); if (!spend(p.adv, `Аванс артисту ${p.n}`)) return; L.artists.push(p); L.scout = L.scout.filter(x => x !== p); news(`Лейбл ${L.name} подписал артиста ${p.n}.`, 'me'); after(); };
ACT2.dropArt = d => { S.label.artists = S.label.artists.filter(a => a.id !== d.id); toast('Контракт расторгнут', 'y'); after(); };

/* ======================= МАГАЗИН ======================= */
VIEWS.shop = () => {
  const cats = [...new Set(D.SHOP.map(i => i.cat))];
  return `<div class="sec-h"><div><h1>Магазин</h1><p>Оборудование, обучение, мерч и статусные покупки. Каждое улучшение влияет на игру.</p></div><span class="pill money">${money(S.money)}</span></div>
  ${cats.map(c => `<h3 style="margin:18px 0 10px">${c}</h3><div class="grid g3">${D.SHOP.filter(i => i.cat === c).map(i => { const own = S.shop[i.id] && !i.rep, lock = i.need && !S.shop[i.need]; return `<div class="card"><div class="row between"><b>${i.n}</b>${own ? '<span class="tag g">куплено</span>' : i.rep && S.shop[i.id] ? `<span class="tag">×${S.shop[i.id]}</span>` : ''}</div><p class="small mut" style="margin:6px 0 10px">${i.d}</p><div class="row between"><b class="disp">${smoney(i.cost)}</b><button class="btn sm ${own ? '' : 'pri'}" data-a="buy" data-id="${i.id}" ${own || lock ? 'disabled' : ''}>${own ? 'Есть' : lock ? 'Нужен ' + D.SHOP.find(x => x.id === i.need).n.toLowerCase() : 'Купить'}</button></div></div>`; }).join('')}</div>`).join('')}`;
};
ACT2.buy = d => {
  const i = D.SHOP.find(x => x.id === d.id);
  if (S.shop[i.id] && !i.rep) return;
  if (!spend(i.cost, `Покупка: ${i.n}`)) return;
  S.shop[i.id] = (S.shop[i.id] || 0) + 1;
  const k = S.shop[i.id];
  if (i.id === 'vocal') addSkill('vocal', 8 / Math.sqrt(k));
  if (i.id === 'lyrics') addSkill('lyrics', 8 / Math.sqrt(k));
  if (i.id === 'stage') addSkill('stage', 8 / Math.sqrt(k));
  if (i.id === 'drink') S.energy = Math.min(maxEnergy(), S.energy + 25);
  if (i.id === 'chain') S.rep = clamp(S.rep + 3, 0, 100);
  if (i.id === 'car') S.rep = clamp(S.rep + 5, 0, 100);
  if (i.id === 'house') S.rep = clamp(S.rep + 5, 0, 100);
  if (i.id === 'merch') news(`${S.p.alias} запускает собственную линию мерча.`, 'me');
  toast(`Куплено: ${i.n}`, 'g');
  if (i.id === 'vacation') { S.energy = maxEnergy(); S.rep = clamp(S.rep + 3, 0, 100); save(); toast('Ты улетел в отпуск на неделю', 'y'); advance(7); S.energy = maxEnergy(); return after(); }
  after();
};

/* ======================= ТЕЛЕФОН ======================= */
const APPS = [['msg', 'Сообщения', '#34d399', 'Сб'], ['bank', 'Банк', '#10b981', '₴'], ['cal', 'Календарь', '#f43f5e', String(dateOf(0).getDate())], ['sp', 'Spotify', '#1ed760', 'Sp'], ['am', 'Apple Music', '#fa2d48', 'Am'], ['sc', 'SoundCloud', '#ff5500', 'Sc'], ['ytm', 'YouTube Music', '#ff0033', 'Ym'], ['ig', 'Instagram', 'linear-gradient(135deg,#f9ce34,#ee2a7b,#6228d7)', 'Ig'], ['tt', 'TikTok', '#111', 'Tt'], ['tg', 'Telegram', '#2aabee', 'Tg'], ['yt', 'YouTube', '#ff0033', 'Yt'], ['tw', 'Twitch', '#9146ff', 'Tw'], ['charts', 'Чарты', '#a855f7', '#1'], ['newsapp', 'Новости', '#3b82f6', 'Н'], ['ch', 'Chrome', '#fff', '<b style="color:#1a73e8">Ch</b>'], ['set', 'Настройки', '#6b7280', '⚙']];
VIEWS.phone = () => {
  const a = UI.phone, x = dateOf(S.day);
  let scr;
  if (a === 'home') scr = `<div style="text-align:center;padding-top:10px"><div class="disp" style="font-size:44px">${String(9 + S.day % 12).padStart(2, '0')}:${String(S.day * 7 % 60).padStart(2, '0')}</div><div class="small mut">${WD[x.getDay()]}, ${dshort(S.day)}</div></div><div class="apps">${APPS.map(([k, n, c, t]) => `<button class="app" data-a="phoneapp" data-v="${k}"><i style="background:${c}">${k === 'cal' ? x.getDate() : t}${k === 'msg' && S.offers.length ? `<b>${S.offers.length}</b>` : ''}</i>${n}</button>`).join('')}</div>`;
  else if (SA[a]) scr = streamApp(a);
  else if (SO[a]) scr = socialApp(a);
  else if (a === 'ch') scr = chromeApp(false);
  else scr = `<div class="papp"><div class="hd"><button class="btn sm" data-a="phoneapp" data-v="home" aria-label="Назад">‹</button><b>${APPS.find(z => z[0] === a)[1]}</b></div>${PHONE_APPS[a]()}</div>`;
  return `<div class="sec-h"><div><h1>Телефон</h1><p>Сообщения с предложениями, банк, календарь и все музыкальные приложения в одном месте.</p></div></div>
  <div class="phone"><div class="notch"></div><div class="sb"><span>${String(9 + S.day % 12).padStart(2, '0')}:${String(S.day * 7 % 60).padStart(2, '0')}</span><span>5G · ${Math.round(S.energy)}%</span></div><div class="scr">${scr}</div></div>`;
};
ACT2.phoneapp = d => {
  const map = { charts: ['platforms', 'plat', 'charts'], newsapp: ['news'], tw: ['twitch'] };
  if (map[d.v]) { const [v, k, t] = map[d.v]; if (k) UI.tab[k] = t; return go(v); }
  UI.phone = d.v; if (VIEW !== 'phone') go('phone'); else render();
};
function offerCard(o) {
  const d = o.d;
  const T = {
    label: () => [`${labelOf(d.label).n}`, `Предлагают контракт: аванс ${money(d.adv)}, доля лейбла ${Math.round(d.share * 100)}%.`, 'Открыть переговоры'],
    sponsor: () => [d.brand, `Спонсорский контракт: ${money(d.pay)} в месяц на ${d.months} мес. Условие: публикуй контент хотя бы раз в 10 дней.`, 'Принять'],
    ad: () => [d.brand, `Рекламная интеграция в ${SOC[d.plat]}: разовая оплата ${money(d.pay)}.`, 'Принять'],
    paidfeat: () => [d.who, `Хочет твой куплет на свой трек. Гонорар: ${money(d.pay)}. Нужно 20 энергии.`, 'Записать куплет'],
    collab: () => [artist(d.a).n, d.disc ? `Предлагает фит со скидкой 50%: ${money(artist(d.a).fee * d.disc)}.` : 'Хочет записать совместный трек бесплатно!', 'Согласиться'],
    fest: () => { const F = D.FESTIVALS.find(f => f.id === d.fest); return [F.n, `Приглашение выступить: ${F.city}, ${dstr(d.day)}. Гонорар ${money(d.fee)}, ~${short(d.crowd)} зрителей.`, 'Принять']; },
    promoter: () => { const v = venue(d.v); return ['Промоутер', `Гарантированный гонорар ${money(d.fee)} за шоу в ${v.n} (${city(v.city).n}), ${dstr(d.day)}. Без риска.`, 'Принять']; },
    voucher: () => [d.who, 'Предлагает скидку 50% на работу продюсера для следующего трека.', 'Принять'],
    beatbuy: () => { const b = S.tw.beats.find(x => x.id === d.beat); return [d.who, `Хочет выкупить эксклюзив на твой бит «${b ? b.n : '—'}» за ${money(d.price)}.`, 'Продать']; }
  }[o.type]();
  return `<div class="card" style="padding:14px;margin-bottom:10px"><div class="row between"><b>${esc(T[0])}</b><span class="note">до ${dshort(o.exp)}</span></div><p class="small" style="margin:6px 0 10px">${esc(T[1])}</p><div class="row"><button class="btn sm pri" data-a="oacc" data-id="${o.id}">${T[2]}</button><button class="btn sm ghost" data-a="odec" data-id="${o.id}">Отказать</button></div></div>`;
}
const PHONE_APPS = {
  msg: () => S.offers.length ? S.offers.map(offerCard).join('') + '<p class="note">Отправители — вымышленные, кроме лейблов, фестивалей и артистов из базы игры.</p>' : empty('Нет новых сообщений', 'Предложения приходят по мере роста популярности'),
  bank: () => `<div class="kpi" style="padding:0 0 12px"><div class="l">Баланс</div><div class="v ${S.money < 0 ? 'red' : 'grn'}">${money(S.money)}</div></div><div class="list">${S.tx.slice(0, 60).map(t => `<div class="row between" style="padding:7px 0;font-size:13px"><div style="flex:1"><div>${esc(t.label)}</div><div class="note">${dshort(t.day)}</div></div><b class="${t.amt >= 0 ? 'grn' : 'red'}">${t.amt >= 0 ? '+' : ''}${smoney(t.amt)}</b></div>`).join('')}</div>`,
  cal: () => `<div class="row" style="margin-bottom:8px"><button class="btn sm" data-a="calm" data-d="-1">‹</button><button class="btn sm" data-a="calm" data-d="1">›</button></div>${calendarHTML()}<div style="margin-top:10px">${upcoming().slice(0, 8).map(u => `<div class="small" style="padding:4px 0"><b>${dshort(u[0])}</b> · ${esc(u[1])}: ${esc(u[2])}</div>`).join('')}</div>`,
  set: () => `<div class="col"><button class="btn" data-a="saveNow">Сохранить сейчас</button><button class="btn" data-a="export">Экспорт сохранения</button><button class="btn" data-a="import">Импорт сохранения</button><button class="btn red" data-a="reset">Новая игра</button><p class="note">Прогресс автоматически сохраняется в этом браузере после каждого действия.</p></div>`
};
ACT2.oacc = d => {
  const o = S.offers.find(x => x.id === d.id); if (!o) return;
  const x = o.d;
  if (o.type === 'label') { UI.tab.lab = 'contract'; return go('label'); }
  if (o.type === 'sponsor') { S.sponsors.push({ brand: x.brand, pay: x.pay, left: x.months }); earn(x.pay, `Спонсор: ${x.brand} (первый месяц)`); S.lastPost = Math.max(S.lastPost, S.day - 3); news(`${S.p.alias} становится лицом бренда ${x.brand}.`, 'good'); }
  if (o.type === 'ad') { earn(x.pay, `Реклама: ${x.brand}`); S.rep = clamp(S.rep - .5, 0, 100); pushPost(x.plat, 'Реклама', `Партнёрский пост: ${x.brand}`, S.foll[x.plat] * .2 + 50, 0, false, x.pay, genComments(2, .4)); S.lastPost = S.day; }
  if (o.type === 'paidfeat') { if (!useEnergy(20)) return; earn(x.pay, `Платный куплет для ${x.who}`); S.auth = clamp(S.auth + 1, 0, 100); addFans(20 + S.pop * 8, homeCity().r); news(`${S.p.alias} записал куплет для ${x.who}.`, 'me'); }
  if (o.type === 'collab') { const A = artist(x.a), fee = A.fee * x.disc; if (!spend(fee, `Фит: ${A.n}`)) return; S.feats[A.id] = (S.feats[A.id] || 0) + 1; news(`${A.n} и ${S.p.alias} договорились о совместном треке.`, 'good'); }
  if (o.type === 'fest' || o.type === 'promoter') { if (busyDay(x.day)) return toast(`${dstr(x.day)} уже занят`, 'r'); S.gigs.push({ id: uid(), fest: o.type === 'fest' ? x.fest : null, v: x.v || null, fee: x.fee, day: x.day, crowd: o.type === 'fest' ? x.crowd : venue(x.v).cap * .8, st: 'sched' }); }
  if (o.type === 'voucher') S.vouchers.prod = 1;
  if (o.type === 'beatbuy') { const b = S.tw.beats.find(z => z.id === x.beat); if (!b || b.excl || b.used) { S.offers = S.offers.filter(z => z !== o); toast('Бит уже недоступен для эксклюзива', 'r'); return after(); } b.excl = true; b.listed = false; b.earned += x.price; S.tw.sold++; earn(x.price, `Эксклюзив бита «${b.n}» для ${x.who}`, 'other'); news(`${x.who} выкупил эксклюзивный бит у ${S.p.alias}.`, 'me'); }
  S.offers = S.offers.filter(z => z !== o);
  toast('Предложение принято', 'g'); after();
};
ACT2.odec = d => { S.offers = S.offers.filter(x => x.id !== d.id); after(); };
ACT2.saveNow = () => { save(); toast('Игра сохранена', 'g'); };
ACT2.export = () => { const t = JSON.stringify(S); modal(`<h2>Экспорт сохранения</h2><p class="small mut">Скопируй текст и сохрани его. Позже его можно вставить через «Импорт».</p><textarea id="exp" rows="8" readonly style="margin-top:10px;font-size:12px">${esc(t)}</textarea><div class="choices"><button class="btn pri" data-a="copyExp">Копировать</button><button class="btn" data-a="mclose">Закрыть</button></div>`); };
ACT2.copyExp = () => { const t = $('#exp').value; navigator.clipboard.writeText(t).then(() => toast('Скопировано', 'g'), () => { $('#exp').select(); toast('Выдели текст и скопируй вручную', 'y'); }); };
ACT2.import = () => modal(`<h2>Импорт сохранения</h2><textarea id="imp" rows="8" style="font-size:12px" placeholder="Вставь сюда текст сохранения"></textarea><div class="choices"><button class="btn pri" data-a="doImport">Загрузить</button><button class="btn" data-a="mclose">Отмена</button></div>`);
ACT2.doImport = () => { try { const x = JSON.parse($('#imp').value); if (!x || x.v !== 1 || !x.p) throw 0; migrate(x); S = x; closeModal(); save(); VIEW = 'home'; render(); toast('Сохранение загружено', 'g'); } catch (e) { toast('Не удалось прочитать сохранение', 'r'); } };
ACT2.reset = () => modal(`<h2>Начать новую игру?</h2><p>Текущий прогресс будет удалён без возможности восстановления.</p><div class="choices"><button class="btn red" data-a="resetYes">Да, начать заново</button><button class="btn" data-a="mclose">Отмена</button></div>`);
ACT2.resetYes = () => { try { localStorage.removeItem(SAVE_KEY); } catch (e) { } S = null; UI.st = UI.cf = UI.tf = UI.af = null; UI.phone = 'home'; closeModal(); render(); };

/* ======================= НОВОСТИ ======================= */
function newsList(arr) {
  const col = { me: 'v', good: 'g', bad: 'r', ach: 'y', ind: 'b' }, nm = { me: 'Обо мне', good: 'Успех', bad: 'Проблема', ach: 'Достижение', ind: 'Индустрия' };
  return arr.length ? `<div class="list">${arr.map(n => `<div style="padding:10px 0"><div class="row" style="gap:8px;margin-bottom:3px"><span class="tag ${col[n.type]}">${nm[n.type]}</span><span class="note">${dstr(n.day)}</span></div><p class="small">${esc(n.text)}</p></div>`).join('')}</div>` : empty('Новостей нет');
}
VIEWS.news = () => {
  const f = UI.newsF;
  const arr = S.news.filter(n => f === 'all' || (f === 'me' ? ['me', 'good', 'bad'].includes(n.type) : n.type === f));
  return `<div class="sec-h"><div><h1>Новости</h1><p>Лента музыкальной индустрии: твои релизы, концерты, скандалы, чарты и тренды.</p></div></div>
  <div class="chips" style="margin-bottom:14px">${[['all', 'Все'], ['me', 'Обо мне'], ['ind', 'Индустрия'], ['ach', 'Достижения']].map(([k, n]) => `<button class="chip ${f === k ? 'on' : ''}" data-a="newsF" data-v="${k}">${n}</button>`).join('')}</div>
  <div class="card">${newsList(arr.slice(0, 120))}</div>`;
};
ACT2.newsF = d => { UI.newsF = d.v; render(); };
