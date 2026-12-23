/* MUSIC STAR SIMULATOR — сниппеты, бит-маркет и браузер Chrome */
'use strict';

/* ================= СНИППЕТЫ: ЛОГИКА ================= */
const SNIP_CH = {
  web: {n: 'Snipz', rate: .04}, forum: {n: 'Форум', rate: .05}, tt: {n: 'TikTok', rate: .006},
  ig: {n: 'Instagram', rate: .01}, tg: {n: 'Telegram', rate: .03}, x: {n: 'X', rate: .008}
};
const SNIP_COMMENTS = {
  pos: ['Сливай полную!', 'Это будет хит, отвечаю', 'Дропай уже, сколько ждать', 'Сниппет на репите третий день', 'Бит качает', 'Когда релиз??', 'Выпускай в пятницу', 'Лучший сниппет месяца', 'Пресейв уже готов', 'Кто-нибудь нашёл полную версию?'],
  neu: ['Посмотрим, что в полной', 'Звучит интересно', 'Вокал бы погромче', 'Похоже на прошлый трек', 'Нормально, но надо послушать целиком'],
  neg: ['Опять тизеры, выпускай уже', 'Середина', 'Звучит сыро', 'Бит какой-то пустой', 'Не зашло']
};
const BEAT_W1 = ['Midnight', 'Ghost', 'Neon', 'Cold', 'Drift', 'Velvet', 'Toxic', 'Gold', 'Rain', 'Phantom', 'Lunar', 'Smoke', 'Glass', 'Static', 'Ice', 'Ruby'];
const BEAT_W2 = ['Run', 'Dreams', 'Season', 'Code', 'Waves', 'City', 'Blade', 'Rush', 'Mood', 'Tape', 'Motion', 'Signal', 'Garden', 'Heat'];

function beatQOf(o) {
  const tp = teamItem('producer');
  if (o.beat === 'team' && tp) return tp.q;
  if (String(o.beat).startsWith('bm:')) { const b = S.beats.find(x => 'bm:' + x.id === o.beat); return b ? b.q : 30; }
  return (BEAT_TIERS.find(b => b.id === o.beat) || BEAT_TIERS[0]).q;
}
function snipCost(o) {
  const beat = o.beat === 'team' || String(o.beat).startsWith('bm:') ? 0 : (BEAT_TIERS.find(b => b.id === o.beat) || {price: 0}).price;
  const rec = S.assets.studio ? 0 : 400;
  return {beat, rec, total: beat + rec};
}
function snipQuality(o) {
  return studioQuality(Object.assign({}, o, {producer: teamItem('producer') ? 'team' : 'self', rec: S.assets.studio ? 'own' : 'home', mix: 'fr', takes: 2, dur: 180, fromSnips: [], feat: ''})) - 3;
}
function recordSnip(o) {
  const c = snipCost(o);
  if (!o.title.trim()) { toast('Введи рабочее название сниппета', 'bad'); return null; }
  if (!canPay(c.total)) { toast('Не хватает денег: нужно ' + money(c.total), 'bad'); return null; }
  if (!useEnergy(10, 90)) return null;
  if (c.beat) addTx(-c.beat, 'producers', 'Бит для сниппета «' + o.title.trim() + '»');
  if (c.rec) addTx(-c.rec, 'recording', 'Студия: сниппет «' + o.title.trim() + '»');
  const beatQ = beatQOf(o);
  if (String(o.beat).startsWith('bm:')) S.beats = S.beats.filter(x => 'bm:' + x.id !== o.beat);
  const s = {id: uid(), title: o.title.trim(), genre: o.genre, mood: o.mood, beatStyle: o.beatStyle, beat: o.beat, beatQ,
    q: Math.round(clamp(snipQuality(o) + rand(-8, 8), 5, 99)), len: +o.len || 30, created: S.day, status: 'snip',
    req: 0, views: 0, likes: 0, posts: {}, log: [], last: null, leaked: false, snd: 'snd' + uid(),
    cover: {style: pick(COVER_STYLES).id, c: ri(0, COVER_COLORS.length - 1), seed: uid()}};
  S.snips.unshift(s);
  S.st.skill = clamp(S.st.skill + 0.2, 0, 100);
  if (!S.flags.firstSnip) { S.flags.firstSnip = 1; pushTimeline('Первый сниппет: «' + s.title + '»'); }
  return s;
}
function postSnippet(id, ch) {
  const s = S.snips.find(x => x.id === id);
  if (!s || s.status !== 'snip') { toast('Этот сниппет уже стал полным треком', 'bad'); return null; }
  const k = s.posts[ch] || 0; const rep = Math.pow(0.55, k);
  const qf = Math.pow(clamp(s.q / 60, .3, 1.7), 1.5); const tr = trend(s.genre);
  const cap = 'Сниппет «' + s.title + '». Выпускать полную?';
  let views = 0;
  if (ch === 'tt') { const r = postTikTok({type: 'snippet', cap}); if (!r) return null; r.v.snip = s.id; views = r.v.tv; }
  else if (ch === 'ig') { const r = postInstagram({type: 'reel', scene: 'studio', cap}); if (!r) return null; views = r.p.tv || 0; }
  else if (ch === 'tg') { const r = postTelegram({type: 'voice', text: 'Голосовое: сниппет нового трека «' + s.title + '» (' + fmtDur(s.len) + '). Ставьте огонь, если сливать полную версию.'}); if (!r) return null; views = r.p.tv; }
  else if (ch === 'x') { const r = postX({tone: 'announce', text: 'Сниппет «' + s.title + '» уже в сети. Наберём лайков — выпущу полную версию.'}); if (!r) return null; views = r.p.views; }
  else if (ch === 'web') { if (!useEnergy(3, 15)) return null; views = (S.st.fans * rand(.03, .1) + rand(60, 400) * (1 + S.st.pop / 15)) * reachMul() * qf * tr * rep; }
  else if (ch === 'forum') {
    if (!useEnergy(2, 10)) return null;
    views = rand(40, 260) * (1 + S.st.pop / 18) * qf * rep;
    S.web.forum.unshift({id: uid(), snip: s.id, title: '[Сниппет] ' + S.player.alias + ' — ' + s.title, d: S.day, seed: uid()});
    if (S.web.forum.length > 20) S.web.forum.length = 20;
  } else return null;
  views = Math.round(views);
  const social = ['tt', 'ig', 'tg', 'x'].includes(ch);
  const req = Math.round(views * SNIP_CH[ch].rate * qf * (social ? tr * rep : 1) * rand(.7, 1.3));
  s.views += views; s.req += req; s.likes += Math.round(views * rand(.05, .12)); s.posts[ch] = k + 1; s.last = S.day;
  s.log.unshift({ch, d: S.day, views, req}); if (s.log.length > 30) s.log.length = 30;
  if (ch === 'web') S.flags.snipzF = (S.flags.snipzF || 0) + Math.max(1, Math.round(views * .02));
  return {views, req};
}
function snipTick() {
  S.snips.forEach(s => {
    if (s.status !== 'snip' || !s.last) return;
    const idle = S.day - s.last;
    s.req = Math.round(s.req * (idle > 14 ? 0.985 : 1) + s.req * 0.004 * Math.min(1, s.q / 70));
    s.views += Math.round(s.req * rand(.2, .6));
    const forumN = s.posts.forum || 0;
    if (!s.leaked && s.req > 300 && chance(0.0015 * (1 + forumN))) {
      s.leaked = true; s.req = Math.round(s.req * 0.65); S.st.happy = clamp(S.st.happy - 5, 0, 100);
      addNews('scandal', 'В сеть слили недописанный трек ' + S.player.alias, 'Сниппет «' + s.title + '» утёк целиком: черновую версию уже обсуждают на форумах. Часть фанатов успела послушать её до релиза.', 'studio', true);
      S._events && S._events.push({t: 'Слив: черновик «' + s.title + '» утёк в сеть', bad: true});
    }
    if (s.req > 250 && chance(.04)) addMsg({from: '@' + pick(USERNAMES_A) + '_' + pick(USERNAMES_B) + ri(1, 99), kind: 'fan'}, pick(['Когда полная версия «' + s.title + '»?! Сниппет на репите', 'Слей полную «' + s.title + '», умоляю', 'Уже неделю слушаю сниппет «' + s.title + '». Когда релиз?']));
  });
  const used = S.snips.filter(s => s.status === 'used');
  if (used.length > 25) { const drop = new Set(used.slice(25).map(s => s.id)); S.snips = S.snips.filter(s => !drop.has(s.id)); }
}
function beatMarket() {
  const wk = Math.floor(S.day / 7); const r = srng(S.beatsSeed + 'w' + wk); const out = [];
  const sold = S.flags.bmSold || [];
  for (let i = 0; i < 9; i++) {
    const g = i < 4 ? S.player.genre : GENRES[Math.floor(r() * GENRES.length)];
    const styles = BEAT_STYLES[g]; const style = styles[Math.floor(r() * styles.length)];
    const q = Math.round(34 + Math.pow(r(), 1.4) * 56);
    const id = 'w' + wk + '_' + i;
    out.push({id, name: BEAT_W1[Math.floor(r() * BEAT_W1.length)] + ' ' + BEAT_W2[Math.floor(r() * BEAT_W2.length)], by: fakeUser('bm' + id), genre: g, style,
      bpm: GENRE_INFO[g].bpm + Math.floor(r() * 9) - 4, q, price: Math.round(300 * Math.exp(q * 0.067) / 100) * 100, minPop: q > 80 ? 25 : 0, sold: sold.includes(id)});
  }
  return out;
}
function buyBeat(id) {
  const b = beatMarket().find(x => x.id === id); if (!b || b.sold) { toast('Бит уже продан', 'bad'); return false; }
  if (b.minPop && S.st.pop < b.minPop) { toast('Продюсер продаёт эксклюзив только артистам с популярностью ' + b.minPop + '+', 'bad'); return false; }
  if (!canPay(b.price)) { toast('Не хватает денег: нужно ' + money(b.price), 'bad'); return false; }
  addTx(-b.price, 'producers', 'Эксклюзивный бит «' + b.name + '» (BeatMarket)');
  S.beats.push({id: b.id, name: b.name, genre: b.genre, style: b.style, q: b.q, by: b.by});
  S.flags.bmSold = (S.flags.bmSold || []).concat(b.id).slice(-60);
  return true;
}

/* ================= СТУДИЯ: ВКЛАДКА «СНИППЕТЫ» ================= */
let SN = null; let SNSEL = [];
function resetSN() { SN = {title: '', genre: S.player.genre, mood: MOODS[0], beatStyle: BEAT_STYLES[S.player.genre][0], beat: teamItem('producer') ? 'team' : 'mp3', len: 30}; }
FORMS.SN = () => SN;
RR.SN = () => { if (!BEAT_STYLES[SN.genre].includes(SN.beatStyle)) SN.beatStyle = BEAT_STYLES[SN.genre][0]; const y = window.scrollY; renderView(); window.scrollTo(0, y); };
LIVE.snip = () => { const e = $('#snLenV'); if (e) e.textContent = fmtDur(SN.len); };

function beatExtras() {
  const tp = teamItem('producer'); const out = [];
  if (ST && ST.fromSnips && ST.fromSnips.length) { const ss = snipsOf(ST); if (ss.length) out.push({id: 'snip', name: 'Бит из сниппета', price: 0, q: Math.max(...ss.map(s => s.beatQ || 40)), note: 'уже оплачен'}); }
  if (tp) out.push({id: 'team', name: 'От продюсера команды', price: 0, q: tp.q, note: tp.name});
  S.beats.forEach(b => out.push({id: 'bm:' + b.id, name: b.name, price: 0, q: b.q, note: 'эксклюзив с BeatMarket · ' + b.genre}));
  return out;
}
function snipBanner() {
  const ss = ST && ST.fromSnips ? snipsOf(ST) : [];
  if (!ss.length) return '';
  const req = sum(ss.map(s => s.req)); const bonus = sum(ss.map(s => s.q)) / ss.length * 0.06 + (ss.length - 1) * 1.5;
  return `<div class="card glow" style="margin-bottom:14px"><div class="row"><div class="sp"><b>Собираем полный трек из сниппетов</b><div class="small mute">${ss.map(s => '«' + esc(s.title) + '» (' + fmtDur(s.len) + ')').join(' + ')}</div></div><span class="chip green">+${bonus.toFixed(1)} к качеству</span><span class="chip pink">${fmtN(req)} ждут релиз</span><button class="btn sm" data-act="snCancel">Отменить</button></div><div class="tiny mute" style="margin-top:8px">Бит из сниппета уже оплачен. Выбери длительность полной версии, продюсера, студию и сведение. После записи трек появится в черновиках: выпусти его синглом или добавь в альбом.</div></div>`;
}
function snipOpt(key, list, cur) {
  return `<div class="opt">${list.map(o => `<button type="button" class="optc ${cur === o.id ? 'on' : ''}" data-act="set" data-k="${key}" data-v="${o.id}"><span><span class="n">${esc(o.name)}</span><div class="s">Качество ${o.q}${o.note ? ' · ' + esc(o.note) : ''}</div></span><span class="p">${o.price ? money(o.price) : 'бесплатно'}</span></button>`).join('')}</div>`;
}
function snipCard(s) {
  const sel = SNSEL.includes(s.id); const used = s.status === 'used'; const t = used ? trackById(s.trackId) : null;
  const chs = ['tt', 'ig', 'tg', 'x', 'web', 'forum'];
  return `<div class="card ${sel ? 'glow' : ''}"><div class="rel-card"><span class="cov">${coverSvg(s.cover, '')}</span><div class="sp"><b>${esc(s.title)}</b><div class="small mute">${esc(s.genre)} · ${esc(s.mood)} · ${fmtDur(s.len)}</div>
  <div class="row" style="margin-top:6px"><span class="chip">Качество ${s.q}</span><span class="chip gray">${fmtK(s.views)} просмотров</span><span class="chip pink">${fmtK(s.req)} просят полную</span>${s.leaked ? '<span class="chip red">слит</span>' : ''}${used ? '<span class="chip green">стал треком' + (t ? ' «' + esc(t.title) + '»' : '') + '</span>' : ''}</div></div></div>
  ${used ? '' : `<div class="tiny mute" style="margin:10px 0 6px">Выложить сниппет:</div><div class="row">${chs.map(ch => `<button class="btn sm" data-act="snPost" data-id="${s.id}" data-ch="${ch}">${SNIP_CH[ch].n}${s.posts[ch] ? ' · ' + s.posts[ch] : ''}</button>`).join('')}</div>
  <div class="row" style="margin-top:10px"><button class="btn sm ${sel ? 'pri' : ''}" data-act="snSel" data-id="${s.id}">${sel ? IC.check + ' Выбран' : 'Выбрать для сборки'}</button><button class="btn sm" data-act="snBuild" data-id="${s.id}">Собрать трек</button><button class="btn sm" data-act="snPlay" data-id="${s.id}">${IC.play}</button><button class="btn sm danger" data-act="snDel" data-id="${s.id}">Удалить</button></div>`}</div>`;
}
function studioSnips() {
  if (!SN) resetSN();
  const c = snipCost(SN); const q = snipQuality(SN);
  const tp = teamItem('producer');
  const beats = BEAT_TIERS.filter(b => !b.minPop || S.st.pop >= b.minPop).concat(tp ? [{id: 'team', name: 'От продюсера команды', price: 0, q: tp.q}] : [], S.beats.map(b => ({id: 'bm:' + b.id, name: b.name, price: 0, q: b.q, note: 'с BeatMarket'})));
  const live = S.snips.filter(s => s.status === 'snip'); const used = S.snips.filter(s => s.status === 'used');
  SNSEL = SNSEL.filter(id => live.some(s => s.id === id));
  const sel = SNSEL.map(id => S.snips.find(s => s.id === id));
  return `<div class="studio-grid"><div class="col" style="gap:14px">
  <div class="card"><h3>Записать сниппет</h3><div class="small mute" style="margin-bottom:12px">Сниппет — короткий кусок будущего трека (10–60 секунд). Он дешёвый, а реакция в соцсетях и на Snipz покажет, что выпускать. Из 1–3 сниппетов потом собирается полный трек.</div>
  <div class="grid g2"><label class="f">Рабочее название<input id="sn_title" data-bind="SN.title" value="${esc(SN.title)}" maxlength="40" placeholder="Например: ${esc(pick(TITLE_IDEAS))}"></label><label class="f">Жанр<select data-bind="SN.genre" data-rr="SN" id="sn_genre">${GENRES.map(g => `<option ${g === SN.genre ? 'selected' : ''}>${g}</option>`).join('')}</select></label></div>
  <div class="row" style="margin-top:8px"><button class="btn sm" data-act="snIdea">Придумать название</button></div>
  <div class="small mute b" style="margin:14px 0 8px">Настроение</div>${seg('SN.mood', MOODS.map(m => [m, m]), SN.mood)}
  <div class="small mute b" style="margin:14px 0 8px">Стиль бита</div>${seg('SN.beatStyle', BEAT_STYLES[SN.genre].map(b => [b, b]), SN.beatStyle)}
  <div class="small mute b" style="margin:14px 0 8px">Бит</div>${snipOpt('SN.beat', beats, SN.beat)}
  <label class="f" style="margin-top:14px">Длина сниппета: <b id="snLenV" style="color:#fff">${fmtDur(SN.len)}</b><input type="range" min="10" max="60" step="5" value="${SN.len}" data-bind="SN.len" data-live="snip" id="sn_len"></label>
  <div class="row" style="margin-top:12px"><span class="chip">Качество ~${Math.round(q)}</span><span class="chip gray">Стоимость ${c.total ? money(c.total) : 'бесплатно'}</span><span class="chip gray">Энергия 10</span><span class="sp"></span><button class="btn pri" data-act="snRec">${IC.mic} Записать сниппет</button></div></div>
  <h3 style="margin:6px 0 0">Мои сниппеты (${live.length})</h3>
  ${live.length ? `<div class="grid auto">${live.map(snipCard).join('')}</div>` : '<div class="card"><div class="empty">Сниппетов пока нет. Запиши первый — и выложи его в TikTok, Telegram или на Snipz через Chrome в телефоне.</div></div>'}
  ${used.length ? `<h3 style="margin:6px 0 0">Уже стали треками</h3><div class="grid auto">${used.slice(0, 9).map(snipCard).join('')}</div>` : ''}
  </div><div class="card glow" style="position:sticky;top:80px"><h3>Собрать полный трек</h3>
  ${sel.length ? `<div class="list">${sel.map((s, i) => `<div class="li"><span class="tx small">${i + 1}. ${esc(s.title)} · ${fmtDur(s.len)}</span><b class="small">${fmtK(s.req)}</b></div>`).join('')}</div><div class="small mute" style="margin-top:8px">Ждут релиз: <b style="color:#fff">${fmtN(sum(sel.map(s => s.req)))}</b> · бонус качества: <b style="color:#fff">+${(sum(sel.map(s => s.q)) / sel.length * 0.06 + (sel.length - 1) * 1.5).toFixed(1)}</b></div>` : '<div class="small mute">Выбери 1–3 сниппета: куплет, хук и бридж можно склеить в один трек. Чем больше людей просят полную версию, тем сильнее старт релиза.</div>'}
  <button class="btn pri" id="snBuildBtn" style="width:100%;margin-top:14px" data-act="snBuild" ${sel.length ? '' : 'disabled'}>Собрать трек (${sel.length}/3)</button>
  <div class="tiny mute" style="margin-top:10px">Дальше откроется форма записи: выберешь длительность полной версии, продюсера и сведение. Готовый трек можно выпустить синглом или добавить в альбом в разделе «Релизы».</div></div></div>`;
}
ACT.snIdea = () => { SN.title = pick(TITLE_IDEAS); RR.SN(); };
ACT.snRec = () => {
  const s = recordSnip(Object.assign({}, SN, {len: +SN.len}));
  if (!s) return;
  saveGame(); resetSN(); renderAll();
  toast('Сниппет «' + s.title + '» записан · качество ' + s.q, 'good');
};
ACT.snPost = d => {
  const r = postSnippet(d.id, d.ch); if (!r) return;
  toast(SNIP_CH[d.ch].n + ': ' + fmtN(r.views) + ' просмотров, +' + fmtN(r.req) + ' просят полную', 'good');
  saveGame(); refreshTop(); if (P.open) renderPhone(); else renderView();
};
ACT.snSel = d => { const i = SNSEL.indexOf(d.id); if (i >= 0) SNSEL.splice(i, 1); else if (SNSEL.length >= 3) toast('Максимум 3 сниппета в одном треке', 'bad'); else SNSEL.push(d.id); RR.SN(); };
ACT.snPlay = d => { const s = S.snips.find(x => x.id === d.id); if (s) Player.play(s); if (P.open) renderPhone(); };
ACT.snDel = d => { S.snips = S.snips.filter(s => s.id !== d.id); SNSEL = SNSEL.filter(x => x !== d.id); saveGame(); if (P.open) renderPhone(); else renderView(); };
ACT.snBuild = d => {
  const ids = d.id ? [d.id] : SNSEL.slice();
  const ss = ids.map(id => S.snips.find(s => s.id === id)).filter(s => s && s.status === 'snip');
  if (!ss.length) { toast('Выбери хотя бы один сниппет', 'bad'); return; }
  resetST();
  Object.assign(ST, {title: ss[0].title, genre: ss[0].genre, mood: ss[0].mood, beatStyle: ss[0].beatStyle, beat: 'snip', fromSnips: ss.map(s => s.id),
    dur: clamp(Math.round((140 + ss.length * 25) / 5) * 5, 60, 420), cover: Object.assign({}, ss[0].cover)});
  if (!BEAT_STYLES[ST.genre].includes(ST.beatStyle)) ST.beatStyle = BEAT_STYLES[ST.genre][0];
  SNSEL = [];
  if (P.open) closePhone();
  UI.studioTab = 'new'; setTab('studio');
  toast('Сниппеты загружены в форму записи', 'good');
};
ACT.snCancel = () => { ST.fromSnips = []; if (ST.beat === 'snip') ST.beat = 'mp3'; RR.ST(); };
ACT.goStudioSnips = () => { closePhone(); UI.studioTab = 'snips'; setTab('studio'); };

/* ================= CHROME ================= */
IC.lock = I('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/>');
IC.tabsq = I('<rect x="4" y="4" width="16" height="16" rx="3"/>');
APP_ICONS.chrome = `<svg viewBox="0 0 60 60"><rect width="60" height="60" fill="#fff"/><g fill="none" stroke-width="8.5"><path d="M30 15A15 15 0 0 1 42.99 37.5" stroke="#ea4335"/><path d="M42.99 37.5A15 15 0 0 1 17.01 37.5" stroke="#fbbc04"/><path d="M17.01 37.5A15 15 0 0 1 30 15" stroke="#34a853"/></g><circle cx="30" cy="30" r="7" fill="#1a73e8" stroke="#fff" stroke-width="3"/></svg>`;
APPS.splice(APPS.findIndex(a => a.id === 'shazam') + 1, 0, {id: 'chrome', n: 'Chrome'});

const SITES = {
  snipz: {url: 'snipz.fm', n: 'Snipz', d: 'Сниппеты и тизеры треков', c: ['#f97316', '#db2777']},
  beats: {url: 'beatmarket.io', n: 'BeatMarket', d: 'Эксклюзивные биты от продюсеров', c: ['#22c55e', '#0ea5e9']},
  forum: {url: 'podval.forum', n: 'Подвал', d: 'Музыкальный форум', c: ['#a3a3a3', '#525252']},
  wiki: {url: 'muzwiki.org', n: 'МузВики', d: 'Свободная музыкальная энциклопедия', c: ['#e5e7eb', '#9ca3af']},
  news: {url: 'muznews.media', n: 'МузНовости', d: 'Новости индустрии', c: ['#f43f5e', '#a855f7']}
};
function crBar(url) {
  return `<div class="cr-bar"><button data-act="back" aria-label="Назад">${IC.back}</button><button class="cr-url" data-act="crFocus">${url ? IC.lock : IC.search}<span>${url ? esc(url) : 'Найти или ввести адрес'}</span></button><button class="cr-tabs" data-act="crHome" aria-label="Новая вкладка">${(S.web.hist || []).length ? Math.min(9, 1 + Math.floor(S.web.hist.length / 4)) : 1}</button><button data-act="crMenu" aria-label="Меню">${IC.more}</button></div>`;
}
function crVisit(url) { S.web.hist = S.web.hist || []; if (S.web.hist[0] && S.web.hist[0].u === url) return; S.web.hist.unshift({u: url, d: S.day, t: clockStr()}); if (S.web.hist.length > 30) S.web.hist.length = 30; }
function siteTile(id) { const s = SITES[id]; return `<button class="cr-tile" data-act="crSite" data-id="${id}"><span class="cr-fav" style="background:linear-gradient(135deg,${s.c[0]},${s.c[1]})">${s.n[0]}</span><span>${s.n}</span></button>`; }

function chromeApp() {
  const v = P.view;
  if (v === 'snipz') return snipzSite(P.arg || 'feed');
  if (v === 'snipzItem') return snipzItem(P.arg);
  if (v === 'beats') return beatsSite();
  if (v === 'forum') return forumSite();
  if (v === 'thread') return forumThread(P.arg);
  if (v === 'wiki') return wikiSite();
  if (v === 'wikiA') return wikiArtist(P.arg);
  if (v === 'news') return newsSite();
  if (v === 'search') return searchPage(P.arg || '');
  // новая вкладка
  const disc = S.news.slice(0, 5);
  return `${crBar('')}<div class="ab cr-ntp"><div class="cr-logo"><span style="color:#8ab4f8">П</span><span style="color:#f28b82">о</span><span style="color:#fdd663">и</span><span style="color:#8ab4f8">с</span><span style="color:#81c995">к</span></div>
  <div class="cr-search">${IC.search}<input name="crq" id="crq" placeholder="Найти или ввести адрес" autocomplete="off" value="${esc(P.crq || '')}"><button data-act="crGo" aria-label="Найти">${IC.send}</button></div>
  <div class="cr-tiles">${Object.keys(SITES).map(siteTile).join('')}</div>
  <div class="cr-disc"><div class="tiny" style="color:#9aa0a6;margin:0 2px 8px">Рекомендации для вас</div>${disc.map(n => `<button class="cr-card" data-act="crNews" data-id="${n.id}"><span class="cov">${art(n.id, 'orbs')}</span><span class="sp"><b>${esc(n.title)}</b><span class="tiny">muznews.media · ${ago(n.d)}</span></span></button>`).join('') || '<div class="small" style="color:#9aa0a6">Пока нет новостей.</div>'}</div></div>`;
}
ACT.crHome = () => { P.view = 'main'; P.arg = null; P.stack = []; P.sheet = null; renderPhone(); };
ACT.crFocus = () => { if (P.view !== 'main') ACT.crHome(); setTimeout(() => { const e = $('#crq'); if (e) e.focus(); }, 30); };
ACT.crSite = d => { crVisit(SITES[d.id].url); go(d.id, d.tab || null); };
ACT.crNews = d => openApp('news', 'art', d.id);
ACT.crGo = () => {
  const q = (fv('crq') || '').trim(); P.crq = q;
  if (!q) return;
  const ql = q.toLowerCase();
  const site = Object.keys(SITES).find(id => ql.includes(SITES[id].url.split('.')[0]) || ql === SITES[id].url || ql === SITES[id].n.toLowerCase());
  if (site) { ACT.crSite({id: site}); return; }
  crVisit('поиск: ' + q); go('search', q);
};
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target && e.target.name === 'crq') { e.preventDefault(); ACT.crGo(); } });
ACT.crMenu = () => {
  const h = (S.web.hist || []).slice(0, 10);
  sheet(`<b style="font-size:18px">Меню</b><div class="set-g" style="margin:12px 0 0"><button data-act="crHome"><span class="sp">Новая вкладка</span></button>${Object.keys(SITES).map(id => `<button data-act="crSite" data-id="${id}"><span class="sp">Закладка: ${SITES[id].n}</span><span class="tiny dim">${SITES[id].url}</span></button>`).join('')}</div>
  <div class="tiny dim" style="margin:14px 0 6px">ИСТОРИЯ</div>${h.length ? h.map(x => `<div class="row nw small" style="padding:6px 0;border-bottom:1px solid #2a2a33"><span class="sp">${esc(x.u)}</span><span class="tiny dim">${fmtShort(x.d)} ${x.t}</span></div>`).join('') + '<button class="btn sm" style="margin-top:10px" data-act="crClear">Очистить историю</button>' : '<div class="small dim">История пуста</div>'}`, '#28292c');
};
ACT.crClear = () => { S.web.hist = []; P.sheet = null; renderPhone(); };

/* ---- Snipz ---- */
function npcSnips() {
  const r = srng('snz' + S.day);
  return S.npc.slice().sort((a, b) => b.sc - a.sc).slice(0, 30).filter(() => r() > .55).slice(0, 8).map((s, i) => ({id: 'n' + s.id, title: s.t + ' (snippet)', a: s.a, genre: s.g, len: 15 + Math.floor(r() * 10) * 5, views: Math.round(800 + r() * r() * 400000 * s.sc), req: Math.round(50 + r() * 9000 * s.sc), d: S.day - Math.floor(r() * 6)}));
}
function snipzSite(tab) {
  const mine = S.snips.filter(s => s.status === 'snip');
  const posted = S.snips.filter(s => s.posts.web);
  let body;
  if (tab === 'mine') {
    body = mine.length ? mine.map(s => snzRow(s, true)).join('') : `<div class="empty">Нет неопубликованных сниппетов.<br><br><button class="btn sm pri" data-act="goStudioSnips">Записать в студии</button></div>`;
  } else if (tab === 'up') {
    body = `<div class="snz-up"><b>Загрузить сниппет</b><div class="tiny" style="opacity:.75;margin-top:4px">Слушатели Snipz охотнее всех просят полные версии. Повторная загрузка того же сниппета работает слабее.</div></div>` + (mine.length ? mine.map(s => `<div class="snz-row"><span class="cov">${coverSvg(s.cover, '')}</span><div class="sp"><b class="small">${esc(s.title)}</b><div class="tiny" style="opacity:.7">${fmtDur(s.len)} · качество ${s.q}${s.posts.web ? ' · уже загружен ×' + s.posts.web : ''}</div></div><button class="btn sm pri" data-act="snPost" data-id="${s.id}" data-ch="web">Загрузить</button></div>`).join('') : `<div class="empty">Сначала запиши сниппет в студии.<br><br><button class="btn sm pri" data-act="goStudioSnips">Открыть студию</button></div>`);
  } else {
    const list = posted.map(s => ({mine: true, s, d: s.last})).concat(npcSnips().map(s => ({mine: false, s, d: s.d}))).sort((a, b) => b.d - a.d);
    body = `<div class="tiny" style="opacity:.6;margin:4px 2px 10px">Свежие сниппеты · сегодня</div>` + list.map(x => x.mine ? snzRow(x.s, false) : `<div class="snz-row"><span class="cov">${art(x.s.id, 'orbs')}</span><div class="sp"><b class="small">${esc(x.s.title)}</b><div class="tiny" style="opacity:.7">${esc(x.s.a)} · ${esc(x.s.genre)} · ${fmtDur(x.s.len)}</div><div class="tiny" style="color:#fb923c">${fmtK(x.s.views)} прослушиваний · ${fmtK(x.s.req)} ждут полную</div></div><button class="btn sm" data-act="snzNpc" data-id="${x.s.id}" data-g="${esc(x.s.genre)}" data-t="${esc(x.s.title)}" aria-label="Слушать">${IC.play}</button></div>`).join('');
  }
  return `${crBar('snipz.fm' + (tab === 'feed' ? '' : '/' + tab))}<div class="ab site-snipz"><div class="snz-top"><b class="snz-logo">snipz</b><span class="sp"></span><span class="tiny" style="opacity:.8">${fmtN(S.flags.snipzF || 0)} подписчиков</span></div>
  <div class="snz-tabs">${[['feed', 'Лента'], ['mine', 'Мои'], ['up', 'Загрузить']].map(([id, n]) => `<button class="${tab === id ? 'on' : ''}" data-act="snzTab" data-v="${id}">${n}</button>`).join('')}</div><div class="pad">${body}</div></div>`;
}
function snzRow(s, actions) {
  return `<div class="snz-row" style="flex-wrap:wrap"><span class="cov">${coverSvg(s.cover, '')}</span><button class="sp" style="text-align:left;color:inherit;min-width:0" data-act="snzItem" data-id="${s.id}"><b class="small">${esc(s.title)}</b><div class="tiny" style="opacity:.7">${esc(S.player.alias)} · ${esc(s.genre)} · ${fmtDur(s.len)}</div><div class="tiny" style="color:#fb923c">${fmtK(s.views)} прослушиваний · ${fmtK(s.req)} ждут полную</div></button><button class="btn sm" data-act="snPlay" data-id="${s.id}" aria-label="Слушать">${IC.play}</button>
  ${actions ? `<div class="row" style="width:100%;margin-top:8px">${['web', 'tt', 'ig', 'tg', 'x', 'forum'].map(ch => `<button class="btn sm" data-act="snPost" data-id="${s.id}" data-ch="${ch}">${SNIP_CH[ch].n}</button>`).join('')}<button class="btn sm pri" data-act="snBuild" data-id="${s.id}">Собрать трек</button></div>` : ''}</div>`;
}
function snipzItem(id) {
  const s = S.snips.find(x => x.id === id);
  if (!s) return `${crBar('snipz.fm')}<div class="ab site-snipz"><div class="empty">Сниппет удалён</div></div>`;
  const cm = genComments(s.id + (s.log.length), Math.min(8, 2 + s.log.length), s.q).map((c, i) => ({u: c.u, l: c.l, t: (srng(s.id + i)() * 100 < s.q + 15 ? SNIP_COMMENTS.pos : srng(s.id + 'n' + i)() > .5 ? SNIP_COMMENTS.neu : SNIP_COMMENTS.neg)[Math.floor(srng(s.id + 'c' + i)() * 5)]}));
  return `${crBar('snipz.fm/s/' + s.id.slice(0, 6))}<div class="ab site-snipz"><div class="pad"><div style="width:180px;margin:6px auto 12px" class="cov-big">${coverSvg(s.cover, s.title)}</div><div style="text-align:center"><b style="font-size:20px">${esc(s.title)}</b><div class="small" style="opacity:.7">${esc(S.player.alias)} · ${esc(s.genre)} · ${fmtDur(s.len)}</div></div>
  <div class="row" style="justify-content:center;margin:12px 0"><button class="btn sm pri" data-act="snPlay" data-id="${s.id}">${IC.play} Слушать</button>${s.status === 'snip' ? `<button class="btn sm" data-act="snBuild" data-id="${s.id}">Собрать полный трек</button>` : '<span class="chip green">Уже вышел полным треком</span>'}</div>
  <div class="snz-stats"><div><b>${fmtK(s.views)}</b><span>прослушиваний</span></div><div><b>${fmtK(s.likes)}</b><span>лайков</span></div><div><b>${fmtK(s.req)}</b><span>ждут полную</span></div></div>
  <h3 style="margin:16px 0 8px">Где выложен</h3>${s.log.length ? s.log.slice(0, 8).map(l => `<div class="row nw small" style="padding:6px 0;border-bottom:1px solid #ffffff14"><span class="sp">${SNIP_CH[l.ch].n}</span><span class="tiny" style="opacity:.7">${fmtShort(l.d)}</span><b class="small">${fmtK(l.views)} · +${fmtK(l.req)}</b></div>`).join('') : '<div class="small" style="opacity:.7">Ещё нигде. Выложи сниппет, чтобы собрать реакцию.</div>'}
  ${s.log.length ? `<h3 style="margin:16px 0 8px">Комментарии</h3>${cm.map(c => `<div class="small" style="padding:6px 0"><b>${esc(c.u)}</b> ${esc(c.t)}</div>`).join('')}` : ''}</div></div>`;
}
ACT.snzTab = d => { P.view = 'snipz'; P.arg = d.v; renderPhone(); };
ACT.snzItem = d => go('snipzItem', d.id);
ACT.snzNpc = d => { Player.play({id: d.id, title: d.t, genre: d.g, len: 30}); renderPhone(); };

/* ---- BeatMarket ---- */
function beatsSite() {
  const list = beatMarket();
  const left = 7 - (S.day % 7);
  return `${crBar('beatmarket.io')}<div class="ab site-beats"><div class="bm-top"><b>BeatMarket</b><span class="tiny">Эксклюзивы недели · обновление через ${left} дн.</span></div><div class="pad">
  ${list.map(b => { const locked = b.minPop && S.st.pop < b.minPop; return `<div class="bm-row"><span class="cov">${art(b.id + b.name, 'lines', [GENRE_INFO[b.genre].color, '#0f172a'])}</span><div class="sp"><b class="small">${esc(b.name)}</b><div class="tiny" style="opacity:.7">prod. ${esc(b.by)} · ${esc(b.genre)} · ${esc(b.style)} · ${b.bpm} BPM</div><div class="tiny"><span style="color:#4ade80">Качество ${b.q}</span>${locked ? ' · только для артистов с популярностью ' + b.minPop + '+' : ''}</div></div><button class="btn sm" data-act="bmPlay" data-id="${b.id}" data-g="${esc(b.genre)}" data-t="${esc(b.name)}" aria-label="Слушать">${IC.play}</button>${b.sold ? '<span class="chip gray">продан</span>' : `<button class="btn sm pri" data-act="bmBuy" data-id="${b.id}" ${locked ? 'disabled' : ''}>${money(b.price)}</button>`}</div>`; }).join('')}
  <h3 style="margin:18px 0 8px">Мои биты (${S.beats.length})</h3>${S.beats.length ? S.beats.map(b => `<div class="small" style="padding:6px 0;border-bottom:1px solid #ffffff14"><b>${esc(b.name)}</b> · ${esc(b.genre)} · качество ${b.q}</div>`).join('') + '<div class="tiny" style="opacity:.7;margin-top:8px">Купленные биты появляются в студии в блоке «Бит» — для трека или сниппета. Эксклюзив используется один раз.</div>' : '<div class="small" style="opacity:.7">Пока пусто. Эксклюзивный бит даёт качество выше обычного лизинга.</div>'}</div></div>`;
}
ACT.bmBuy = d => { if (buyBeat(d.id)) { toast('Бит куплен — он ждёт тебя в студии', 'good'); saveGame(); refreshTop(); renderPhone(); } };
ACT.bmPlay = d => { Player.play({id: 'bm' + d.id, title: d.t, genre: d.g, len: 45}); renderPhone(); };

/* ---- Форум ---- */
function forumThreads() {
  const wk = Math.floor(S.day / 7); const r = srng('frm' + wk + S.beatsSeed); const y = year();
  const top = S.npc.slice().sort((a, b) => b.sc - a.sc);
  const out = S.web.forum.map(t => ({id: t.id, title: t.title, d: t.d, mine: true, snip: t.snip}));
  if (S.st.pop > 3 || S.st.fans > 800) out.push({id: 'me' + wk, title: 'Обсуждение: ' + S.player.alias + ' — новый ' + (S.st.pop > 40 ? 'король сцены?' : 'андеграунд или будущая звезда?'), d: S.day - 1, about: true});
  out.push({id: 'b' + wk, title: 'Кто лучший новичок ' + y + ' года?', d: S.day - Math.floor(r() * 5)});
  out.push({id: 'c' + wk, title: 'Слив: новый альбом ' + top[0].a + ' выйдет весной?', d: S.day - Math.floor(r() * 5)});
  out.push({id: 'd' + wk, title: 'Тренд ' + y + ': ' + GENRES.slice().sort((a, b) => trend(b) - trend(a))[0] + ' везде. Надолго?', d: S.day - Math.floor(r() * 6)});
  out.push({id: 'e' + wk, title: 'Ищу битмейкера под ' + pick(GENRES) + ', бюджет есть', d: S.day - Math.floor(r() * 6)});
  out.push({id: 'f' + wk, title: '«' + top[1].t + '» — ' + top[1].a + ': ваше мнение', d: S.day - Math.floor(r() * 6)});
  return out;
}
function forumSite() {
  const th = forumThreads();
  return `${crBar('podval.forum')}<div class="ab site-forum"><div class="fr-top"><b>ПОДВАЛ</b><span class="tiny">музыкальный форум · ${fmtN(48211 + S.day % 997)} участников</span></div>
  <div class="pad"><button class="btn sm" data-act="frNew" style="margin-bottom:10px">Создать тему со сниппетом</button>
  ${th.map(t => `<button class="fr-row" data-act="frOpen" data-id="${t.id}"><b>${esc(t.title)}</b><span class="tiny">${t.mine ? 'автор: ' + esc(S.player.alias) : 'автор: ' + esc(fakeUser(t.id))} · ${fmtShort(t.d)} · ответов: ${10 + hash(t.id) % 240}</span></button>`).join('')}
  <div class="tiny" style="opacity:.6;margin-top:10px">Форумы дают самый преданный отклик на сниппеты, но отсюда чаще всего сливают черновики.</div></div></div>`;
}
function forumThread(id) {
  const t = forumThreads().find(x => x.id === id);
  if (!t) return `${crBar('podval.forum')}<div class="ab site-forum"><div class="empty">Тема удалена модератором</div></div>`;
  const s = t.snip ? S.snips.find(x => x.id === t.snip) : null;
  const q = s ? s.q : t.about ? 40 + S.st.rep / 2 : 55;
  const posts = genComments(t.id, 7, q).map((c, i) => s ? Object.assign(c, {t: pick(SNIP_COMMENTS[c.l % 3 === 0 && q < 50 ? 'neg' : q + c.l % 40 > 70 ? 'pos' : 'neu'])}) : c);
  return `${crBar('podval.forum/t/' + id.slice(0, 6))}<div class="ab site-forum"><div class="pad"><h3 style="margin:4px 0 12px">${esc(t.title)}</h3>
  ${s ? `<div class="fr-post"><b>${esc(S.player.alias)}</b> <span class="tiny">(автор)</span><div class="small">Залил сниппет «${esc(s.title)}», ${fmtDur(s.len)}. Пишите, что думаете.</div><button class="btn sm" style="margin-top:8px" data-act="snPlay" data-id="${s.id}">${IC.play} Слушать</button></div>` : ''}
  ${posts.map(p => `<div class="fr-post"><b>${esc(p.u)}</b><div class="small">${esc(p.t)}</div><div class="tiny" style="opacity:.6">+${p.l % 120}</div></div>`).join('')}
  ${t.about || t.mine ? `<button class="btn sm pri" data-act="frReply" data-id="${t.id}">Ответить фанатам</button>` : ''}</div></div>`;
}
ACT.frOpen = d => go('thread', d.id);
ACT.frNew = () => {
  const mine = S.snips.filter(s => s.status === 'snip');
  sheet(`<b style="font-size:18px">Новая тема на форуме</b><div class="small dim" style="margin:6px 0 12px">Выбери сниппет, который выложишь в теме.</div>${mine.length ? '<div class="set-g" style="margin:0">' + mine.map(s => `<button data-act="frPost" data-id="${s.id}"><span class="sp">${esc(s.title)} · ${fmtDur(s.len)}</span><span class="tiny dim">качество ${s.q}</span></button>`).join('') + '</div>' : '<div class="small dim">Нет сниппетов. Запиши их в студии.</div><button class="btn sm pri" style="margin-top:10px" data-act="goStudioSnips">Открыть студию</button>'}`, '#262626');
};
ACT.frPost = d => { const r = postSnippet(d.id, 'forum'); P.sheet = null; if (r) { toast('Тема создана: ' + fmtN(r.views) + ' просмотров, +' + fmtN(r.req) + ' просят полную', 'good'); saveGame(); } renderPhone(); };
ACT.frReply = d => {
  if (S.flags['fr_' + d.id] === S.day) { toast('Ты уже отвечал сегодня', 'bad'); return; }
  if (!useEnergy(2, 15)) return;
  S.flags['fr_' + d.id] = S.day; S.st.rep = clamp(S.st.rep + 0.3, 0, 100); S.st.fans += ri(3, 20) + Math.round(S.st.fans * 0.0005);
  toast('Фанаты оценили, что ты на связи: репутация +0.3', 'good'); saveGame(); renderPhone();
};

/* ---- МузВики ---- */
function wikiSite() {
  const p = S.player; const notable = S.st.pop >= 12 || S.st.fans >= 3000;
  if (!notable) return `${crBar('muzwiki.org/wiki/' + p.alias)}<div class="ab site-wiki"><div class="wk-top"><b>МузВики</b></div><div class="pad"><h2 class="wk-h">${esc(p.alias)}</h2><p>В МузВики <b>нет статьи</b> с таким названием.</p><p class="small" style="color:#54595d">Статья о музыканте появляется, когда значимость подтверждена: нужна популярность от 12 (сейчас ${S.st.pop.toFixed(1)}) или 3 000 фанатов (сейчас ${fmtN(S.st.fans)}).</p></div></div>`;
  const startY = dateOf(S.startDay).getUTCFullYear();
  const by = startY - p.age;
  const rels = S.releases.filter(r => r.status === 'out');
  const wins = S.awards.filter(a => a.win);
  const tl = S.timeline.slice(0, 8).reverse();
  return `${crBar('muzwiki.org/wiki/' + p.alias)}<div class="ab site-wiki"><div class="wk-top"><b>МузВики</b></div><div class="pad"><h2 class="wk-h">${esc(p.alias)}</h2><div class="tiny" style="color:#54595d;margin-bottom:10px">Материал из МузВики — свободной музыкальной энциклопедии</div>
  <table class="wk-box"><tr><td colspan="2" style="text-align:center"><span class="av" style="width:110px;height:110px;margin:6px auto">${avatarSvg(p.av)}</span></td></tr>
  <tr><th>Имя при рождении</th><td>${esc(p.first)} ${esc(p.last)}</td></tr><tr><th>Год рождения</th><td>${by}</td></tr><tr><th>Происхождение</th><td>${esc(p.city)}, ${esc(country(p.country).n)}</td></tr><tr><th>Жанр</th><td>${esc(p.genre)}</td></tr><tr><th>Годы активности</th><td>${startY} — наст. время</td></tr><tr><th>Лейбл</th><td>${S.label ? esc(S.label.name) : 'независимый артист'}</td></tr><tr><th>Статус</th><td>${LEVELS[levelIdx()].name}</td></tr></table>
  <p><b>${esc(p.alias)}</b> (настоящее имя — ${esc(p.first)} ${esc(p.last)}) — исполнитель в жанре ${esc(p.genre)} из города ${esc(p.city)}. Ежемесячная аудитория на стриминговых платформах — ${fmtN(monthlyListeners())} слушателей, суммарно — ${fmtN(S.totals.streams)} прослушиваний.</p>
  <h3 class="wk-s">Карьера</h3>${tl.length ? '<ul>' + tl.map(x => `<li>${fmtDate(x.d)} — ${esc(x.t)}</li>`).join('') + '</ul>' : '<p>Раздел не написан.</p>'}
  <h3 class="wk-s">Дискография</h3>${rels.length ? '<ul>' + rels.map(r => `<li>${dateOf(r.day).getUTCFullYear()} — «${esc(r.title)}» (${r.type.toLowerCase()})</li>`).join('') + '</ul>' : '<p>Релизов пока нет.</p>'}
  <h3 class="wk-s">Награды</h3>${wins.length ? '<ul>' + wins.map(a => `<li>${a.y} — ${esc(a.name)}: ${esc(a.cat)}</li>`).join('') + '</ul>' : '<p>Наград пока нет.</p>'}
  <h3 class="wk-s">Концертная деятельность</h3><p>Сыграно концертов: ${fmtN(S.totals.concerts)}, продано билетов: ${fmtN(S.totals.tickets)}.</p></div></div>`;
}
function wikiArtist(id) {
  const a = artistById(id); if (!a) return wikiSite();
  const ti = TIER_INFO[a.t]; const rel = Math.round(S.rel[a.id] || 0);
  return `${crBar('muzwiki.org/wiki/' + a.n)}<div class="ab site-wiki"><div class="wk-top"><b>МузВики</b></div><div class="pad"><h2 class="wk-h">${esc(a.n)}</h2>
  <table class="wk-box"><tr><td colspan="2" style="text-align:center"><span class="av" style="width:100px;height:100px;margin:6px auto">${npcAvatar(a.n)}</span></td></tr><tr><th>Страна</th><td>${esc(country(a.c).n || a.c)}</td></tr><tr><th>Жанр</th><td>${esc(a.g)}</td></tr><tr><th>Уровень</th><td>${ti.label}</td></tr></table>
  <p><b>${esc(a.n)}</b> — артист в жанре ${esc(a.g)}. В этой игре — персонаж, все события с ним вымышлены.</p><p>Твои отношения: <b>${rel}/100</b>. Фит обычно стоит от ${money(ti.fee)} и доступен с популярности ${ti.minPop}.</p>
  <button class="btn sm" data-act="goStudioFeats">Предложить фит в студии</button></div></div>`;
}
ACT.wkA = d => go('wikiA', d.id);

/* ---- новости и поиск ---- */
function newsSite() {
  return `${crBar('muznews.media')}<div class="ab site-news"><div class="nw-top"><b>МузНовости</b></div><div class="pad">${S.news.slice(0, 25).map(n => `<button class="cr-card" data-act="crNews" data-id="${n.id}" style="background:#fff;color:#111"><span class="cov">${art(n.id, 'orbs')}</span><span class="sp"><b>${esc(n.title)}</b><span class="tiny" style="color:#666">${ago(n.d)}</span></span></button>`).join('') || '<div class="empty">Новостей пока нет</div>'}</div></div>`;
}
function searchPage(q) {
  const ql = q.toLowerCase(); const res = [];
  const p = S.player;
  if ((p.alias + ' ' + p.first + ' ' + p.last).toLowerCase().includes(ql)) {
    res.push({t: p.alias + ' — МузВики', u: 'muzwiki.org/wiki/' + p.alias, d: 'Исполнитель в жанре ' + p.genre + ' из города ' + p.city + '.', act: 'crSite', id: 'wiki'});
    if (S.snips.some(s => s.posts.web)) res.push({t: p.alias + ' — сниппеты на Snipz', u: 'snipz.fm/' + p.alias, d: 'Свежие сниппеты и тизеры.', act: 'crSite', id: 'snipz'});
  }
  ARTISTS.filter(a => a.n.toLowerCase().includes(ql)).slice(0, 5).forEach(a => res.push({t: a.n + ' — МузВики', u: 'muzwiki.org/wiki/' + a.n, d: a.g + ' · ' + country(a.c).n, act: 'wkA', id: a.id}));
  S.tracks.filter(t => t.status === 'released' && t.title.toLowerCase().includes(ql)).slice(0, 4).forEach(t => res.push({t: p.alias + ' — ' + t.title, u: 'open.spotify.com/track', d: fmtN(t.streams) + ' прослушиваний · ' + fmtDur(trackDur(t)), act: 'crTrack', id: t.id}));
  S.snips.filter(s => s.title.toLowerCase().includes(ql)).slice(0, 3).forEach(s => res.push({t: s.title + ' (сниппет) — Snipz', u: 'snipz.fm/s/' + s.id.slice(0, 6), d: fmtK(s.views) + ' прослушиваний · ' + fmtK(s.req) + ' ждут полную', act: 'snzItem', id: s.id}));
  S.news.filter(n => n.title.toLowerCase().includes(ql)).slice(0, 6).forEach(n => res.push({t: n.title, u: 'muznews.media', d: ago(n.d), act: 'crNews', id: n.id}));
  Object.keys(SITES).filter(id => (SITES[id].n + ' ' + SITES[id].d).toLowerCase().includes(ql)).forEach(id => res.push({t: SITES[id].n + ' — ' + SITES[id].d, u: SITES[id].url, d: '', act: 'crSite', id}));
  return `${crBar('поиск: ' + q)}<div class="ab cr-res"><div class="pad"><div class="tiny" style="color:#9aa0a6;margin-bottom:10px">Результатов: ${res.length}</div>
  ${res.length ? res.map(r => `<button class="cr-r" data-act="${r.act}" data-id="${r.id}"><span class="tiny" style="color:#bdc1c6">${esc(r.u)}</span><b>${esc(r.t)}</b><span class="small">${esc(r.d)}</span></button>`).join('') : `<div class="small" style="color:#bdc1c6">По запросу «${esc(q)}» ничего не найдено. Попробуй своё имя, артиста или название трека.</div>`}</div></div>`;
}
ACT.crTrack = d => { const t = trackById(d.id); const r = t && releaseOf(t); if (r) openApp('spotify', 'release', r.id); else openApp('spotify'); };

APP_RENDER.chrome = chromeApp;

/* ================= ЗАПУСК ================= */
function boot(data) {
  if (data && data.S && data.S.player) { S = migrate(data.S); UI.tab = data.tab || 'home'; enterGame(); return; }
  showMenu();
}
window.claude?.hot?.snapshot?.(() => (S ? {S, tab: UI.tab} : {}));
if (window.claude?.hot?.ready) window.claude.hot.ready(boot); else boot(window.claude?.hot?.data ?? {});
window.addEventListener('beforeunload', () => { if (S) saveGame(); });
setInterval(() => { if (S && !$('#game').classList.contains('hidden')) saveGame(); }, 30000);
