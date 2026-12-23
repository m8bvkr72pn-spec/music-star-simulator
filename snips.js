/* MUSIC STAR SIMULATOR — сниппеты, сборка трека из сниппетов, длительность и браузер Chrome (внутриигровая имитация) */
const DURS = [90, 105, 120, 135, 150, 165, 180, 195, 210, 225, 240, 270, 300, 330, 360, 420];
const SNIP_LEN = [15, 30, 45, 60];
function durNote(t) {
  return t < 120 ? 'короткий трек: больше повторных прослушиваний (+14%), но качество −' + (t < 105 ? 4 : 2)
    : t < 150 ? 'компактный: +8% к прослушиваниям' : t <= 210 ? 'стандарт для стриминга: +3%' : t <= 240 ? 'нормальная длина'
    : t <= 300 ? 'длинный: −8% к прослушиваниям' : 'очень длинный: −' + (t <= 360 ? 16 : 24) + '% к прослушиваниям, но +' + (t <= 360 ? 1 : 2) + ' к качеству';
}
const snip = id => S.snips.find(x => x.id === id);
const snipFree = () => S.snips.filter(x => !x.used);
const snipCover = (x, size) => coverSVG({ title: x.title, cs: x.cs, hue: x.hue, id: x.id }, size);
const SN_CM = ['Слей полностью!!!', 'Когда релиз?!', 'Это надо выпускать', 'На репите 20 раз', 'Жду полную версию', 'Куплет огонь', 'Бит качает', 'Сохранил, жду', 'Это хит, отвечаю', 'Мало! Дай ещё'];

/* ---------- студия: режимы ---------- */
function studioModes() {
  const m = UI.stMode || 'full';
  return `<div class="chips" style="margin-bottom:12px">${[['full', 'Полный трек'], ['snip', 'Сниппет'], ['asm', 'Собрать из сниппетов']].map(([k, n]) => `<button class="chip ${m === k ? 'on' : ''}" data-a="stMode" data-v="${k}">${n}${k === 'asm' && snipFree().length ? ` (${snipFree().length})` : ''}</button>`).join('')}</div>`;
}
ACT2.stMode = d => { UI.stMode = d.v; render(); };
function snDefaults() { return { title: '', g: S.p.genre, lang: isUA() ? 'ua' : 'en', beat: 'lease', rec: S.shop.ownstudio ? 'own' : S.shop.mic ? 'home' : 'rent', len: 30, cs: 0, hue: 200 }; }
function asmDefaults() { return { title: '', dur: 180, prod: 'none', mix: 'basic', cover: 'self', feat: '', ids: {} }; }
const snCost = o => Math.round((beatOf(o.beat).cost + D.RECS.find(r => r.id === o.rec).cost) * .35 / 50) * 50;
const snQ = o => clamp(calcQuality({ ...o, prod: 'none', mix: 'none', feat: '' }) + 6, 1, 99);
function asmPick() { const a = UI.asm || (UI.asm = asmDefaults()); return snipFree().filter(x => a.ids[x.id]); }
function asmCalc() {
  const a = UI.asm, ps = asmPick(); if (!ps.length) return null;
  const f = ps[0], o = { title: a.title, g: f.g, lang: f.lang, beat: f.beat, prod: a.prod, rec: f.rec, mix: a.mix, cover: a.cover, cs: f.cs, hue: f.hue, feat: a.feat, dur: +a.dur };
  const avg = ps.reduce((x, s) => x + s.q, 0) / ps.length;
  const fanB = ps.reduce((x, s) => x + (s.post ? Math.min(2, s.post.waits / (300 + S.fans * .02)) : 0), 0);
  const q = calcQuality(o) * .5 + avg * .5 + (ps.length - 1) * 1.5 + Math.min(4, fanB * 2);
  const v = S.vouchers.prod ? .5 : 1, own = f.beat.startsWith('own_');
  const cost = Math.round((own ? 0 : beatOf(f.beat).cost * .65) + D.PRODUCERS.find(p => p.id === a.prod).cost * v + D.MIXES.find(m => m.id === a.mix).cost + D.COVERS.find(c => c.id === a.cover).cost);
  const presave = ps.reduce((x, s) => x + (s.post ? Math.min(.6, s.post.waits / (500 + S.fans * .03)) : 0), 0);
  return { o, ps, q, cost, presave, fanB };
}
function studioAlt() {
  const m = UI.stMode;
  if (m === 'snip') {
    if (!UI.sn) UI.sn = snDefaults();
    const o = UI.sn, q = snQ(o), cost = snCost(o);
    return `<div class="card glow">${studioModes()}<h3>Новый сниппет</h3><p class="note" style="margin-bottom:10px">Сниппет — короткий кусок трека: быстро и дёшево. Выложи его в Chrome на SnipZone, посмотри реакцию фанатов, а потом собери из сниппетов полный трек.</p>
      <div class="fgrid">
        <label class="f">Рабочее название<input id="sn-title" data-f="sn.title" value="${esc(o.title)}" maxlength="40" placeholder="Например, Демка #1" autocomplete="off"></label>
        <label class="f">Длина сниппета${sel('sn', 'len', SNIP_LEN.map(t => [t, t + ' сек']), o.len)}</label>
        <label class="f">Жанр${sel('sn', 'g', D.GENRES.map(g => [g, g]), o.g)}</label>
        <label class="f">Язык${sel('sn', 'lang', Object.entries(D.LANGS), o.lang)}</label>
        <label class="f">Бит${sel('sn', 'beat', D.BEATS.map(b => [b.id, `${b.n}`]).concat(S.tw.beats.filter(b => !b.excl).map(b => ['own_' + b.id, `Свой бит «${b.n}» (качество ${b.q})`])), o.beat)}</label>
        <label class="f">Запись${sel('sn', 'rec', D.RECS.map(b => [b.id, b.n, (b.id === 'home' && !homeQ()) || (b.id === 'own' && !S.shop.ownstudio)]), o.rec)}</label>
        <label class="f">Стиль обложки${sel('sn', 'cs', D.COVER_STYLES.map((n, i) => [i, n]), o.cs)}</label>
        <label class="f">Цвет<input id="sn-hue" type="range" min="0" max="359" data-f="sn.hue" value="${o.hue}"></label>
      </div>
      <div class="row" id="sn-prev" style="margin-top:16px;gap:16px;align-items:flex-start">${snPrev(q, cost)}</div>
      <div class="row" style="margin-top:14px"><button class="btn pri" data-a="snRecord">Записать сниппет</button></div></div>`;
  }
  if (!UI.asm) UI.asm = asmDefaults();
  const a = UI.asm, free = snipFree(), c = asmCalc();
  const featOpts = [['', 'Без фита']].concat(Object.entries(S.feats).filter(([, n]) => n > 0).map(([id, n]) => [id, `${artist(id).n} (куплетов: ${n})`]));
  return `<div class="card glow">${studioModes()}<h3>Собрать трек из сниппетов</h3><p class="note" style="margin-bottom:10px">Выбери 1–4 сниппета: они станут куплетами, припевом и бриджем. Чем больше сниппетов и чем теплее их приняли фанаты на SnipZone, тем выше качество и пре-сейвы. Бит и запись уже частично оплачены.</p>
    ${free.length ? `<div class="list">${free.map(x => `<label class="song" style="cursor:pointer"><input type="checkbox" data-f="asm.x_${x.id}" ${a.ids[x.id] ? 'checked' : ''} style="width:20px;height:20px">${snipCover(x, 44)}<div style="flex:1"><div class="t">${esc(x.title)}</div><div class="row small" style="gap:6px;margin-top:3px">${qTag(x.q)}<span class="tag">${x.len} сек</span><span class="tag">${esc(x.g)}</span>${x.post ? `<span class="tag b">SnipZone: ${short(x.post.plays)} · ждут ${short(x.post.waits)}</span>` : ''}</div></div></label>`).join('')}</div>` : empty('Свободных сниппетов нет', 'Запиши сниппет во вкладке «Сниппет»')}
    <div class="fgrid" style="margin-top:12px">
      <label class="f">Название трека<input id="asm-title" data-f="asm.title" value="${esc(a.title)}" maxlength="40" placeholder="${c ? esc(c.ps[0].title) : 'Название'}" autocomplete="off"></label>
      <label class="f">Длительность трека${sel('asm', 'dur', DURS.map(t => [t, mmss(t)]), a.dur)}</label>
      <label class="f">Продюсер${sel('asm', 'prod', D.PRODUCERS.map(b => [b.id, `${b.n} — ${money(b.cost)}`]), a.prod)}</label>
      <label class="f">Сведение и мастеринг${sel('asm', 'mix', D.MIXES.map(b => [b.id, `${b.n} — ${money(b.cost)}`]), a.mix)}</label>
      <label class="f">Обложка${sel('asm', 'cover', D.COVERS.map(b => [b.id, `${b.n} — ${money(b.cost)}`]), a.cover)}</label>
      <label class="f">Приглашённый артист${sel('asm', 'feat', featOpts, a.feat)}</label>
    </div>
    <div id="asm-prev" style="margin-top:14px">${asmPrev()}</div>
    <div class="row" style="margin-top:14px"><button class="btn pri" data-a="asmGo" ${c ? '' : 'disabled'}>Собрать полный трек</button><span class="note">Энергия: 25. Готовый трек попадёт в черновики: выпусти синглом или добавь в альбом.</span></div></div>`;
}
function snPrev(q, cost) {
  const o = UI.sn;
  return `${coverSVG({ title: o.title || 'Сниппет', cs: o.cs, hue: o.hue, id: 'snprev' }, 110)}<div class="col" style="flex:1;min-width:160px"><div class="kpi" style="padding:0"><div class="l">Ожидаемое качество</div><div class="v">${Math.round(Math.max(1, q - 8))}–${Math.round(Math.min(99, q + 8))}</div>${bar(q)}</div><div class="kpi" style="padding:0"><div class="l">Стоимость</div><div class="v ${cost > S.money ? 'red' : ''}">${money(cost)}</div><div class="d mut">энергия: 15 · ${o.len} сек</div></div></div>`;
}
function asmPrev() {
  const c = asmCalc(); if (!c) return '<p class="note">Отметь хотя бы один сниппет.</p>';
  return `<div class="row" style="gap:16px;align-items:flex-start">${snipCover(c.ps[0], 110)}<div class="col" style="flex:1;min-width:160px"><div class="kpi" style="padding:0"><div class="l">Ожидаемое качество</div><div class="v">${Math.round(Math.max(1, c.q + durQ(+UI.asm.dur) - 5))}–${Math.round(Math.min(99, c.q + durQ(+UI.asm.dur) + 5))}</div>${bar(c.q)}</div>
    <div class="kpi" style="padding:0"><div class="l">Стоимость доработки</div><div class="v ${c.cost > S.money ? 'red' : ''}">${money(c.cost)}</div><div class="d mut">сниппетов: ${c.ps.length}${c.fanB ? ` · бонус фанатов +${Math.min(4, c.fanB * 2).toFixed(1)}` : ''}${c.presave ? ` · пре-сейвы ×${(1 + c.presave).toFixed(2)}` : ''}</div></div>
    <div class="note">Длительность ${mmss(+UI.asm.dur)}: ${durNote(+UI.asm.dur)}</div></div></div>`;
}
FORM_UPD.sn = k => { if (k === 'cs' || k === 'len') UI.sn[k] = +UI.sn[k]; const el = $('#sn-prev'); if (el) el.innerHTML = snPrev(snQ(UI.sn), snCost(UI.sn)); };
FORM_UPD.asm = k => {
  if (k.startsWith('x_')) { const id = k.slice(2), v = UI.asm[k]; delete UI.asm[k]; UI.asm.ids[id] = v; if (v && Object.values(UI.asm.ids).filter(Boolean).length > 4) { UI.asm.ids[id] = false; toast('Максимум 4 сниппета в одном треке', 'r'); } return render(); }
  const el = $('#asm-prev'); if (el) el.innerHTML = asmPrev();
};
ACT2.snRecord = () => {
  const o = { ...UI.sn, len: +UI.sn.len, cs: +UI.sn.cs, hue: +UI.sn.hue }, cost = snCost(o);
  if (!o.title.trim()) return toast('Придумай рабочее название', 'r');
  if (o.rec === 'home' && !homeQ()) return toast('Для домашней записи купи микрофон в Магазине', 'r');
  if (o.rec === 'own' && !S.shop.ownstudio) return toast('У тебя пока нет своей студии', 'r');
  if (S.vacation > 0) return toast('Ты в отпуске — отдыхай!', 'y');
  if (S.energy < 15) return toast('Сниппет отнимает 15 энергии — отдохни', 'r');
  if (!spend(cost, `Сниппет «${o.title.trim()}»`)) return;
  S.energy -= 15;
  const x = { id: uid(), title: o.title.trim().slice(0, 40), g: o.g, lang: o.lang, beat: o.beat, rec: o.rec, len: o.len, cs: o.cs, hue: o.hue, q: Math.round(clamp(snQ(o) + R(-8, 8), 1, 99)), made: S.day, post: null, used: null };
  S.snips.unshift(x); addSkill('lyrics', .3);
  UI.sn.title = '';
  toast(`Сниппет «${x.title}» записан! Качество: ${x.q}/100. Выложи его в Chrome → SnipZone`, 'g'); after();
};
ACT2.asmGo = () => {
  const c = asmCalc(); if (!c) return toast('Отметь хотя бы один сниппет', 'r');
  const o = { ...c.o, title: (UI.asm.title || '').trim() || c.ps[0].title };
  const s = createSong(o, { cost: c.cost, en: 25, q: clamp(c.q + R(-5, 5), 1, 99), snips: c.ps.map(x => x.id), presave: c.presave });
  if (!s) return;
  c.ps.forEach(x => x.used = s.id);
  UI.asm = asmDefaults();
  news(`${S.p.alias} собрал${S.p.gender === 'f' ? 'а' : ''} полный трек «${s.title}» из сниппетов.`, 'me');
  modal(`<h2>Трек «${esc(s.title)}» собран!</h2><div class="row" style="margin:12px 0">${coverSVG(s, 90)}<div>${qTag(s.q)}<p class="small mut" style="margin-top:6px">${esc(s.g)} · ${mmss(s.dur)} · из ${c.ps.length} сниппет${c.ps.length > 1 ? 'ов' : 'а'}${s.presave ? ` · пре-сейвы ×${(1 + s.presave).toFixed(2)}` : ''}</p></div></div><p>Что дальше?</p>
    <div class="choices"><button class="btn pri" data-a="relModal" data-id="${s.id}">Выпустить синглом</button><button class="btn" data-a="asmAlbum">Добавить в альбом / EP</button><button class="btn" data-a="mclose">Оставить в черновиках</button></div>`);
  save(); render();
};
ACT2.asmAlbum = () => { closeModal(); UI.tab.rel = 'mk'; go('releases'); };
function snipListCard() {
  const xs = S.snips.slice(0, 12);
  return `<div class="card"><div class="row between"><h3>Сниппеты</h3><button class="btn sm" data-a="appOpen" data-v="ch" data-site="snip">SnipZone в Chrome</button></div>${xs.length ? `<div class="list">${xs.map(x => `<div class="song">${snipCover(x, 44)}<div style="flex:1"><div class="t">${esc(x.title)}</div><div class="row small" style="gap:6px;margin-top:3px">${qTag(x.q)}<span class="tag">${x.len} сек</span>${x.used ? `<span class="tag g">в треке «${esc((song(x.used) || {}).title || '—')}»</span>` : x.post ? `<span class="tag b">${short(x.post.plays)} прослушиваний</span>` : '<span class="tag">не выложен</span>'}</div></div>
    <div class="col" style="gap:6px">${!x.post ? `<button class="btn sm pri" data-a="appOpen" data-v="ch" data-site="upload" data-id="${x.id}">Выложить</button>` : `<button class="btn sm" data-a="appOpen" data-v="ch" data-site="snipPage" data-id="${x.id}">Открыть</button>`}${x.used ? '' : `<button class="btn sm" data-a="asmWith" data-id="${x.id}">В трек</button>`}</div></div>`).join('')}</div>` : empty('Сниппетов нет', 'Запиши первый в режиме «Сниппет»')}</div>`;
}
ACT2.asmWith = d => { UI.ov = null; UI.asm = UI.asm || asmDefaults(); UI.asm.ids[d.id] = true; UI.stMode = 'asm'; go('studio'); };

/* ---------- SnipZone: выкладка и рост ---------- */
function uploadSnip(x, cap) {
  if (x.post) return toast('Этот сниппет уже выложен', 'r');
  if (!useEnergy(5)) return false;
  const qf = Math.pow(x.q / 60, 2), base = (30 + S.fans * .08 + S.foll.tt * .03 + S.foll.ig * .02 + Math.pow(S.pop, 1.6) * 8) * qf * R(.6, 1.4) * (S.lift || 1);
  let plays = base, viral = false;
  if (Math.random() < .02 * x.q / 60 + S.hype / 6000) { plays *= R(8, 30); viral = true; S.hype = clamp(S.hype + 12, 0, 100); news(`Сниппет «${x.title}» от ${S.p.alias} разлетелся по SnipZone — фанаты требуют полную версию!`, 'good'); }
  plays = Math.round(plays);
  x.post = { day: S.day, cap: (cap || '').trim().slice(0, 120) || `Новый сниппет «${x.title}» — выпускать?`, p0: plays, plays, likes: Math.round(plays * R(.08, .15) * x.q / 60), waits: plays * .03 * qf, cms: Array.from({ length: RI(1, 3) }, () => [0, pick(SN_CM)]), h: [plays], viral, dv: 0 };
  const g = Math.round(plays * .004); S.fans += g; S.hype = clamp(S.hype + Math.min(3, plays / (S.fans + 500)), 0, 100);
  return true;
}
function tickSnips() {
  S.snips.forEach(x => {
    const p = x.post; if (!p) return; p.dv = 0;
    const age = S.day - p.day; if (age < 1 || age > 20) return;
    const add = Math.round(p.p0 * .5 * Math.exp(-(age - 1) / 5) * R(.6, 1.4) * (1 + S.hype / 200) * (x.used ? .5 : 1));
    if (add <= 0) return;
    p.plays += add; p.dv = add; p.likes += Math.round(add * .11 * x.q / 60); p.waits += add * .03 * Math.pow(x.q / 60, 2);
    S.fans += Math.round(add * .003);
    p.h.push(p.plays); if (p.h.length > 21) p.h.shift();
    if (Math.random() < .15 && p.cms.length < 8) p.cms.push([0, pick(SN_CM)]);
    if (!p.ask && !x.used && p.waits > 200 + S.fans * .05) { p.ask = 1; news(`Фанаты завалили SnipZone просьбами выпустить «${x.title}» полностью.`, 'good'); }
  });
}
function npcSnips() {
  const seed = Math.floor(S.day / 3), out = [];
  for (let i = 0; i < 8; i++) {
    const r = j => (hashN(seed + ':' + i + ':' + j) % 10000) / 10000;
    const pool = [...D.NPC.UA, ...D.NPC.GL];
    out.push({ npc: 1, id: 'npc' + seed + i, a: pool[Math.floor(r(1) * pool.length)], title: D.WORDS[Math.floor(r(2) * D.WORDS.length)], plays: Math.round(2000 + r(3) * 90000), likes: Math.round(200 + r(4) * 9000), hue: Math.floor(r(5) * 360), len: SNIP_LEN[Math.floor(r(6) * 4)] });
  }
  return out;
}

/* ---------- Chrome ---------- */
const CH_SITES = {
  home: ['search.web', 'Поиск'], results: ['search.web/?q=', 'Результаты'], snip: ['snipzone.fm', 'SnipZone'], upload: ['snipzone.fm/upload', 'SnipZone — загрузка'], snipPage: ['snipzone.fm/s/', 'SnipZone'],
  tix: ['kvytok.online', 'Квиток'], txEvent: ['kvytok.online/event/', 'Квиток'], txNew: ['kvytok.online/organizer/new', 'Квиток'],
  site: [null, 'Официальный сайт'], news: ['muznews.ua', 'МузНовости'], wiki: ['muzwiki.org/wiki/', 'МузВики']
};
const chUrl = () => { const c = UI.ch, s = CH_SITES[c.site]; if (c.site === 'site') return handle() + '.music'; if (c.site === 'results') return s[0] + encodeURIComponent(c.q || ''); if (c.site === 'snipPage' || c.site === 'txEvent') return s[0] + (c.id || ''); if (c.site === 'wiki') return s[0] + encodeURIComponent(S.p.alias); return s[0]; };
const chLink = (site, label, extra = '') => `<button class="ch-a" data-a="chGo" data-v="${site}" ${extra}>${label}</button>`;
function chSearch(q) {
  q = (q || '').trim().toLowerCase(); if (!q) return [];
  const res = [], has = t => String(t).toLowerCase().includes(q);
  if (has(S.p.alias) || has(S.p.first + ' ' + S.p.last)) {
    res.push(['site', '', `${S.p.alias} — официальный сайт`, handle() + '.music', `Музыка, концерты и новости ${S.p.alias}. Новые релизы и туры.`]);
    if (S.pop >= 10) res.push(['wiki', '', `${S.p.alias} — МузВики`, 'muzwiki.org', `${S.p.alias} — ${S.p.genre}-исполнитель из города ${homeCity().n}.`]);
    res.push(['app', 'sp', `${S.p.alias} | Spotify`, 'spotify (в игре)', `Слушай ${S.p.alias} — ${short(saML('sp'))} слушателей в месяц.`]);
    res.push(['app', 'ig', `${S.p.alias} (@${handle()}) | Instagram`, 'instagram (в игре)', `${short(S.foll.ig)} подписчиков`]);
    res.push(['snip', '', `${S.p.alias} — сниппеты на SnipZone`, 'snipzone.fm', `${S.snips.filter(x => x.post).length} сниппетов`]);
  }
  released().filter(s => has(s.title)).forEach(s => res.push(['song', s.id, `${S.p.alias} — ${s.title}${saFeat(s)}`, 'spotify (в игре)', `Трек · ${dstr(s.rel)} · ${fmt(s.tot)} прослушиваний`]));
  S.snips.filter(x => x.post && has(x.title)).forEach(x => res.push(['snipPage', x.id, `«${x.title}» — сниппет ${S.p.alias}`, 'snipzone.fm', `${short(x.post.plays)} прослушиваний · ждут релиз: ${short(x.post.waits)}`]));
  if (has(S.p.alias) || has('концерт') || has('билет') || has('квиток') || has('афиш')) res.push(['tix', '', 'Квиток.online — концерты и билеты' + (has(S.p.alias) ? `: ${S.p.alias}` : ''), 'kvytok.online', `Афиша концертов, продажа билетов. Концертов ${S.p.alias} в продаже: ${S.concerts.filter(c => c.st === 'sched').length}`]);
  S.news.filter(n => has(n.text)).slice(0, 8).forEach(n => res.push(['news', '', n.text.slice(0, 70) + (n.text.length > 70 ? '…' : ''), 'muznews.ua', dstr(n.day)]));
  D.ARTISTS.filter(a => has(a.n)).slice(0, 5).forEach(a => res.push(['artist', a.id, `${a.n} — артист`, 'search.web', `${a.g} · популярность в игре ${Math.round(a.pop)} · фит в разделе «Артисты»`]));
  if (has('snip') || has('сниппет')) res.push(['snip', '', 'SnipZone — сниппеты и демки', 'snipzone.fm', 'Выкладывай сниппеты, узнавай реакцию фанатов до релиза.']);
  if (has('новост') || has('news')) res.push(['news', '', 'МузНовости — главные новости музыки', 'muznews.ua', 'Релизы, чарты, скандалы']);
  return res;
}
const CH_PAGES = {
  home() {
    return `<div class="ch-home"><div class="ch-logo">Поиск</div><div class="ch-sbox"><input id="ch-q" data-f="ch.q" value="${esc(UI.ch.q || '')}" placeholder="Найди себя, свой трек или новости" autocomplete="off"><button class="btn pri sm" data-a="chFind">Найти</button></div>
      <div class="ch-tiles">${[['snip', 'SnipZone', '#ff5f6d', 'Sz'], ['tix', 'Квиток', '#7c3aed', '🎫'], ['site', 'Мой сайт', '#a855f7', avatarSVG(S.p.av, 40)], ['news', 'МузНовости', '#3b82f6', 'Н'], ['wiki', 'МузВики', '#e5e7eb', 'W']].map(([k, n, c, t]) => `<button class="ch-tile" data-a="chGo" data-v="${k}"><i style="background:${c}">${t}</i>${n}</button>`).join('')}</div>
      <p class="small mut" style="text-align:center">Попробуй найти «${esc(S.p.alias)}»</p></div>`;
  },
  results() {
    const r = chSearch(UI.ch.q);
    return `<div class="ch-pg"><div class="ch-sbox" style="margin:0 0 14px"><input id="ch-q" data-f="ch.q" value="${esc(UI.ch.q || '')}" autocomplete="off"><button class="btn pri sm" data-a="chFind">Найти</button></div><p class="small mut">Результатов: ${r.length}</p>
      ${r.length ? r.map(([k, id, t, u, d]) => `<div class="ch-res"><small>${esc(u)}</small><button class="ch-a" data-a="chRes" data-k="${k}" data-id="${id}">${esc(t)}</button><p class="small mut">${esc(d)}</p></div>`).join('') : `<p>По запросу «${esc(UI.ch.q)}» ничего не найдено.</p>`}</div>`;
  },
  snip() {
    const mine = S.snips.filter(x => x.post).sort((a, b) => b.post.day - a.post.day), tr = npcSnips().concat(mine.slice(0, 3).map(x => ({ id: x.id, a: S.p.alias, title: x.title, plays: x.post.plays, likes: x.post.likes, hue: x.hue, len: x.len, me: 1 }))).sort((a, b) => b.plays - a.plays);
    return `<div class="sz"><div class="sz-hd"><b>SnipZone</b><span class="small">сниппеты до релиза</span>${chLink('upload', '⬆ Загрузить', 'style="margin-left:auto"')}</div>
      <div class="ch-pg"><h3 class="sa-h3">Мои сниппеты</h3>${mine.length ? mine.map(x => `<button class="sz-row" data-a="chSnip" data-id="${x.id}">${snipCover(x, 48)}<span class="sa-t"><b>${esc(x.title)}</b><small>${x.len} сек · ${ago(x.post.day)}${x.used ? ' · уже в треке' : ''}</small></span><span class="sz-n">▶ ${short(x.post.plays)}<small>♥ ${short(x.post.likes)} · ждут ${short(x.post.waits)}</small></span></button>`).join('') : saEmpty('Ты ещё ничего не выложил', 'Нажми «Загрузить»')}
      <h3 class="sa-h3">В тренде</h3>${tr.map((x, i) => `<${x.me ? 'button' : 'div'} class="sz-row ${x.me ? 'me' : ''}" ${x.me ? `data-a="chSnip" data-id="${x.id}"` : ''}><span class="sa-n">${i + 1}</span>${x.me ? snipCover(snip(x.id), 40) : npcCover({ a: x.a, t: x.title }, 40)}<span class="sa-t"><b>${esc(x.title)}</b><small>${esc(x.a)} · ${x.len} сек</small></span><span class="sz-n">▶ ${short(x.plays)}<small>♥ ${short(x.likes)}</small></span></${x.me ? 'button' : 'div'}>`).join('')}
      <p class="note">Другие исполнители — вымышленные.</p></div></div>`;
  },
  upload() {
    const free = S.snips.filter(x => !x.post), c = UI.ch;
    if (c.id && !free.some(x => x.id === c.id)) c.id = '';
    if (!c.id && free[0]) c.id = free[0].id;
    const x = c.id ? snip(c.id) : null;
    return `<div class="sz"><div class="sz-hd"><b>SnipZone</b><span class="small">загрузка</span></div><div class="ch-pg">
      ${free.length ? `<label class="so-form" style="margin:0"><span class="small mut">Сниппет</span><select id="chu-id" data-f="ch.id">${free.map(s => `<option value="${s.id}" ${s.id === c.id ? 'selected' : ''}>${esc(s.title)} · ${s.len} сек · качество ${s.q}</option>`).join('')}</select></label>
      <div class="row" style="gap:14px;margin:14px 0">${snipCover(x, 96)}<div style="flex:1">${saWave(x.id, 0, '#ff5f6d', 48)}<p class="small mut">${esc(x.g)} · ${x.len} сек</p></div></div>
      <label class="so-form"><span class="small mut">Описание</span><textarea id="chu-cap" data-f="ch.cap" maxlength="120" rows="2" placeholder="Новый сниппет «${esc(x.title)}» — выпускать?">${esc(c.cap || '')}</textarea></label>
      <button class="btn pri" style="margin-top:12px;width:100%" data-a="chUpload">Загрузить · 5 энергии</button>
      <p class="note" style="margin-top:8px">Прослушивания растут ещё ~3 недели. «Ждут релиз» — сколько фанатов хотят полную версию: это даёт пре-сейвы и бонус к качеству, когда соберёшь трек.</p>`
      : `${saEmpty('Нет невыложенных сниппетов', 'Запиши сниппет в Студии → «Сниппет»')}<button class="btn" style="margin-top:10px" data-a="chToStudio">Открыть Студию</button>`}</div></div>`;
  },
  snipPage() {
    const x = snip(UI.ch.id); if (!x || !x.post) return CH_PAGES.snip();
    const p = x.post, np = UI.np && UI.np.t === x.title && UI.np.a === S.p.alias;
    return `<div class="sz"><div class="sz-hd"><b>SnipZone</b>${chLink('snip', '← все сниппеты', 'style="margin-left:auto"')}</div><div class="ch-pg">
      <div class="row" style="gap:14px;align-items:flex-start">${snipCover(x, 110)}<div style="flex:1"><h2 style="margin:0">${esc(x.title)}</h2><p class="small mut">${esc(S.p.alias)} · ${x.len} сек · ${dstr(p.day)}${p.viral ? ' · <b style="color:#ff5f6d">в топе</b>' : ''}</p>
        <button class="sa-play" data-a="chPlay" data-id="${x.id}" style="background:#ff5f6d;color:#fff;margin-top:6px" aria-label="Слушать">${np && !UI.np.paused ? '❚❚' : '▶'}</button></div></div>
      ${saWave(x.id, np ? .5 : 0, '#ff5f6d', 70)}<p style="margin:10px 0">${esc(p.cap)}</p>
      <div class="sa-grid"><div><small>Прослушивания</small><b>${fmt(p.plays)}</b></div><div><small>За сегодня</small><b style="color:#34d399">+${fmt(p.dv || 0)}</b></div><div><small>Лайки</small><b>${short(p.likes)}</b></div><div><small>Ждут релиз</small><b style="color:#ff5f6d">${short(p.waits)}</b></div></div>
      <h3 class="sa-h3">Прослушивания</h3>${lineChart(p.h, '#ff5f6d', 90)}
      ${x.used ? `<p class="small" style="margin-top:10px">✔ Уже стал частью трека «${esc((song(x.used) || {}).title || '')}»</p>` : `<button class="btn pri" style="width:100%;margin-top:12px" data-a="asmWith" data-id="${x.id}">Собрать из него полный трек</button>`}
      <h3 class="sa-h3">Комментарии</h3>${p.cms.map(([, t], i) => `<div class="sa-cm"><b>${esc(TW_NICKS[(hashN(x.id) + i * 5) % TW_NICKS.length])}</b> ${esc(t)}</div>`).join('')}</div></div>`;
  },
  site() {
    const rs = released().slice().sort((a, b) => b.rel - a.rel), up = upcoming().filter(u => /концерт|тур|фест|шоу/i.test(u[1] + u[2])).slice(0, 6), al = S.albums.filter(a => a.st === 'rel');
    return `<div class="os"><div class="os-hero" style="background:linear-gradient(135deg,${S.p.av.top || '#a855f7'}88,#000)">${avatarSVG(S.p.av, 110)}<h1>${esc(S.p.alias)}</h1><p>${esc(S.p.genre)} · ${esc(homeCity().n)}</p></div><div class="ch-pg">
      ${rs[0] ? `<h3 class="sa-h3">Новый релиз</h3><div class="row" style="gap:14px">${coverSVG(rs[0], 100)}<div><b style="font-size:18px">${esc(rs[0].title)}</b><p class="small mut">${dstr(rs[0].rel)} · ${mmss(rs[0].dur || saDur(rs[0].id))}</p><div class="row" style="gap:6px;margin-top:6px">${['sp', 'am', 'sc', 'ytm'].map(k => `<button class="btn sm" data-a="appOpen" data-v="${k}" data-id="${rs[0].id}">${SA[k].n}</button>`).join('')}</div></div></div>` : '<p class="mut">Скоро здесь появится первый релиз.</p>'}
      ${al.length ? `<h3 class="sa-h3">Альбомы</h3><div class="sa-hs">${al.map(a => `<div class="sa-tile">${coverSVG(a, 110)}<b>${esc(a.title)}</b><small>${typeName(a.type)} · ${dateOf(a.rel).getFullYear()}</small></div>`).join('')}</div>` : ''}
      <h3 class="sa-h3">Концерты</h3>${up.length ? up.map(u => `<div class="sa-cm"><b>${dshort(u[0])}</b> ${esc(u[2])}</div>`).join('') : '<p class="small mut">Новые даты скоро.</p>'}
      <h3 class="sa-h3">Соцсети</h3><div class="row" style="gap:6px;flex-wrap:wrap">${['ig', 'tt', 'yt', 'tg'].map(k => `<button class="btn sm" data-a="appOpen" data-v="${k}">${SO[k].n} · ${short(S.foll[k])}</button>`).join('')}</div>
      <p class="note" style="margin-top:14px">© ${dateOf(S.day).getFullYear()} ${esc(S.p.alias)}. Сайт артиста в игре.</p></div></div>`;
  },
  news() {
    return `<div class="nw"><div class="nw-hd">МузНовости</div><div class="ch-pg">${S.news.slice(0, 30).map((n, i) => `<article class="nw-a ${i === 0 ? 'big' : ''}"><small>${dstr(n.day)} · ${n.type === 'me' ? 'Артисты' : n.type === 'good' ? 'Успех' : 'Индустрия'}</small><h3>${esc(n.text)}</h3></article>`).join('') || '<p>Новостей пока нет.</p>'}</div></div>`;
  },
  wiki() {
    if (S.pop < 10) return `<div class="wk"><div class="ch-pg"><h1>${esc(S.p.alias)}</h1><p>Статья не найдена. Значимость исполнителя пока не подтверждена: наберись популярности (нужно 10+), и о тебе напишут.</p></div></div>`;
    const rs = released(), al = S.albums.filter(a => a.st === 'rel'), top = rs.slice().sort((a, b) => b.tot - a.tot)[0], y0 = dateOf(0).getFullYear();
    return `<div class="wk"><div class="ch-pg"><h1>${esc(S.p.alias)}</h1><p class="small mut">Материал из МузВики — свободной музыкальной энциклопедии</p>
      <table class="wk-box"><tr><th colspan="2">${esc(S.p.alias)}</th></tr><tr><td colspan="2" style="text-align:center">${avatarSVG(S.p.av, 100)}</td></tr><tr><td>Имя</td><td>${esc(S.p.first)} ${esc(S.p.last)}</td></tr><tr><td>Возраст</td><td>${S.p.age}</td></tr><tr><td>Город</td><td>${esc(homeCity().n)}</td></tr><tr><td>Жанр</td><td>${esc(S.p.genre)}</td></tr><tr><td>Годы активности</td><td>${y0} — н. в.</td></tr><tr><td>Лейбл</td><td>${S.contract ? esc(labelOf(S.contract.label).n) : S.label ? esc(S.label.name) + ' (собственный)' : 'независимый'}</td></tr></table>
      <p><b>${esc(S.p.alias)}</b> (настоящее имя — ${esc(S.p.first)} ${esc(S.p.last)}) — ${esc(S.p.genre)}-исполнитель из города ${esc(homeCity().n)}. Начал${S.p.gender === 'f' ? 'а' : ''} карьеру в ${y0} году. У артиста ${fmt(S.fans)} фанатов и ${short(S.ml)} слушателей в месяц.</p>
      <h2>Карьера</h2><p>За карьеру выпущено ${rs.length} треков${al.length ? ` и ${al.length} проектов` : ''}.${top ? ` Самый популярный трек — «${esc(top.title)}» (${short(top.tot)} прослушиваний).` : ''} Проведено концертов: ${S.stats.concerts}${S.stats.soldouts ? `, из них солд-аутов: ${S.stats.soldouts}` : ''}.${S.breakouts ? ` Прорывов в карьере: ${S.breakouts}.` : ''}</p>
      <h2>Дискография</h2>${al.length ? `<h3>Альбомы и EP</h3><ul>${al.map(a => `<li>${dateOf(a.rel).getFullYear()} — «${esc(a.title)}» (${typeName(a.type)})</li>`).join('')}</ul>` : ''}<h3>Синглы</h3><ul>${rs.filter(s => !s.alb).map(s => `<li>${dateOf(s.rel).getFullYear()} — «${esc(s.title)}»${s.feat ? ' (при участии ' + esc(artist(s.feat).n) + ')' : ''}</li>`).join('') || '<li>—</li>'}</ul>
      ${(S.wins || []).length ? `<h2>Награды</h2><ul>${S.wins.map(a => `<li>${dateOf(a.day).getFullYear()} — ${esc((D.AWARDS.find(x => x.id === a.a) || { n: 'Премия' }).n)} за «${esc(a.song)}»</li>`).join('')}</ul>` : ''}</div></div>`;
  }
};
function chromeApp(full) {
  if (!UI.ch) UI.ch = { site: 'home', q: '', hist: [] };
  const c = UI.ch, pg = CH_PAGES[c.site] ? c.site : 'home';
  return `<div class="ch"><div class="ch-bar"><button data-a="${full ? 'appClose' : 'phoneapp'}" data-v="home" aria-label="Закрыть браузер">✕</button><button data-a="chBack" ${c.hist.length ? '' : 'disabled'} aria-label="Назад">‹</button><button data-a="chGo" data-v="home" aria-label="Домой">⌂</button><div class="ch-url">🔒 ${esc(chUrl())}</div></div>
    <div class="ch-bm">${[['home', 'Поиск'], ['snip', 'SnipZone'], ['tix', 'Билеты'], ['site', 'Мой сайт'], ['news', 'Новости'], ['wiki', 'МузВики']].map(([k, n]) => `<button class="${pg === k ? 'on' : ''}" data-a="chGo" data-v="${k}">${n}</button>`).join('')}</div>
    <div class="ch-body">${CH_PAGES[pg]()}</div>${UI.np ? streamMini({ ac: '#ff5f6d' }) : ''}</div>`;
}
const chNav = (site, extra = {}) => { const c = UI.ch; c.hist.push([c.site, c.id, c.q]); if (c.hist.length > 30) c.hist.shift(); c.site = site; Object.assign(c, extra); render(); };
ACT2.chGo = d => chNav(d.v);
ACT2.chBack = () => { const c = UI.ch, b = c.hist.pop(); if (b) { c.site = b[0]; c.id = b[1]; c.q = b[2]; } render(); };
FORM_UPD.ch = k => { if (k === 'id') render(); };
ACT2.chFind = () => { const q = ($('#ch-q') || {}).value || UI.ch.q; if (!q.trim()) return toast('Введи запрос', 'r'); chNav('results', { q }); };
ACT2.chRes = d => {
  if (d.k === 'song') return ACT2.appOpen({ v: 'sp', id: d.id });
  if (d.k === 'app') return ACT2.appOpen({ v: d.id });
  if (d.k === 'artist') { UI.ov = null; return go('artists'); }
  chNav(d.k, d.id ? { id: d.id } : {});
};
ACT2.chSnip = d => chNav('snipPage', { id: d.id });
ACT2.chUpload = () => {
  const x = snip(UI.ch.id); if (!x) return toast('Выбери сниппет', 'r');
  if (!uploadSnip(x, UI.ch.cap)) return;
  UI.ch.cap = ''; toast(`Сниппет загружен: ${short(x.post.plays)} прослушиваний в первый день`, 'g');
  checkAch(); save(); chNav('snipPage', { id: x.id });
};
ACT2.chPlay = d => { const x = snip(d.id); if (UI.np && UI.np.t === x.title && UI.np.a === S.p.alias && !UI.np.paused) return ACT2.saPause(); UI.np = { a: S.p.alias, t: x.title, t0: Date.now(), el: 0, paused: false }; render(); };
ACT2.chToStudio = () => { UI.ov = null; UI.stMode = 'snip'; go('studio'); };
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target && e.target.id === 'ch-q') { e.preventDefault(); ACT2.chFind(); } });
ACH.splice(ACH.length - 1, 0,
  ['snip1', 'Первый сниппет', 'Выложи сниппет на SnipZone', () => S.snips.some(x => x.post)],
  ['asm1', 'Из кусочков — в хит', 'Собери полный трек из сниппетов', () => S.songs.some(s => s.snips)]
);
