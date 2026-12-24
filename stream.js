/* MUSIC STAR SIMULATOR — приложения стриминга в телефоне: Spotify, Apple Music, SoundCloud, YouTube Music (внутриигровая имитация) */
const SA = {
  sp: { n: 'Spotify', bg: '#121212', ac: '#1ed760', on: '#000', unit: 'прослушиваний', tabs: [['home', 'Главная'], ['charts', 'Чарты'], ['artist', 'Профиль'], ['stats', 'Для артистов']], studio: 'Spotify for Artists', save: 'Сохранений', pl: 'Добавлений в плейлисты', charts: [['UA', 'Топ-50: Украина'], ['GL', 'Топ-50: Мир'], ['VI', 'Вирусные 50']] },
  am: { n: 'Apple Music', bg: '#1c1c1e', ac: '#fa2d48', on: '#fff', unit: 'прослушиваний', tabs: [['home', 'Слушать'], ['charts', 'Чарты'], ['artist', 'Артист'], ['stats', 'Для артистов']], studio: 'Apple Music for Artists', save: 'Добавлений в медиатеку', pl: 'Шазамов', charts: [['UA', 'Топ-100: Украина'], ['GL', 'Топ-100: Мир']] },
  sc: { n: 'SoundCloud', bg: '#111', ac: '#ff5500', on: '#fff', unit: 'прослушиваний', tabs: [['home', 'Лента'], ['charts', 'Топ-50'], ['artist', 'Профиль'], ['stats', 'Статистика']], studio: 'SoundCloud Insights', save: 'Лайков', pl: 'Репостов', charts: [['GL', 'Top 50: Новое и популярное'], ['UA', 'Top 50: Украина']] },
  ytm: { n: 'YouTube Music', bg: '#030303', ac: '#ff0033', on: '#fff', unit: 'прослушиваний', tabs: [['home', 'Главная'], ['charts', 'Чарты'], ['artist', 'Исполнитель'], ['stats', 'Студия']], studio: 'YouTube Studio · музыка', save: 'Лайков', pl: 'Добавлений в плейлисты', charts: [['UA', 'Топ песен: Украина'], ['GL', 'Топ песен: мир']] }
};
const SA_GREET = h => h < 12 ? 'Доброе утро' : h < 18 ? 'Добрый день' : 'Добрый вечер';
const frac = (id, i) => ((hashN(id + ':' + i) % 10000) / 10000);
const saDur = id => { const so = S && S.songs.find(x => x.id === id); return so && so.dur ? so.dur : 120 + Math.round(frac(id, 'd') * 110); };
const mmss = s => Math.floor(s / 60) + ':' + String(Math.round(s % 60)).padStart(2, '0');
const saFeat = s => s.feat ? ' feat. ' + artist(s.feat).n : '';
const saPlays = (s, k) => s.str[k] || 0;
const saToday = (s, k) => s.st === 'rel' ? s.daily * (s.ps[k] || 0) : 0;
const saML = k => S.ml * D.PLATFORMS[k].share * 1.1;
const saFoll = k => Math.round(S.fans * D.PLATFORMS[k].share * .9 + S.ml * D.PLATFORMS[k].share * .03);
const saSave = (s, k) => Math.round(saPlays(s, k) * (k === 'sc' ? .035 : k === 'ytm' ? .03 : .015 + s.q / 4000) * (.8 + frac(s.id, 's') * .4));
const saPl = (s, k) => Math.round(saPlays(s, k) * (k === 'sc' ? .005 : k === 'am' ? .002 : .004 * s.q / 60) * (.8 + frac(s.id, 'p') * .4));
const saCm = (s, k) => Math.round(saPlays(s, k) * .0007 * (.7 + frac(s.id, 'c') * .6));
const npcCover = (e, size) => { const h = hashN(e.a + e.t) % 360; return `<div class="sa-npc" style="width:${size}px;height:${size}px;background:linear-gradient(135deg,hsl(${h} 65% 45%),hsl(${(h + 80) % 360} 70% 22%))">${esc((e.t || '?')[0].toUpperCase())}</div>`; };
function saWave(id, pct, ac, n = 64) {
  return `<div class="sa-wave">${Array.from({ length: n }, (_, i) => { const v = .25 + .75 * Math.abs(Math.sin(i * .37 + frac(id, 'w') * 9) * Math.cos(i * .11 + frac(id, 'x') * 5)); return `<i style="height:${Math.round(v * 100)}%;background:${i / n < pct ? ac : '#ffffff40'}"></i>`; }).join('')}</div>`;
}
function saChart(k, plat) {
  const P = D.PLATFORMS[plat], vi = k === 'VI', n = plat === 'am' ? 100 : 50;
  let rows = S.charts[k].map(e => ({ a: e.a, t: e.t, v: vi ? e.v : e.v * P.share * 2.4 }));
  rows = rows.concat(released().map(s => ({ a: S.p.alias + saFeat(s), t: s.title, v: vi ? chartVals(s).VI : chartVals(s)[k] * (s.ps[plat] || 0) * 2.4, id: s.id })).filter(r => r.v > (vi ? 1 : 0)));
  return rows.sort((a, b) => b.v - a.v).slice(0, n);
}
function saAlbums() { return S.albums.filter(a => a.st === 'rel'); }

/* ---------- экраны ---------- */
function saTrackRow(s, k, i, T) {
  const np = UI.np && UI.np.id === s.id;
  return `<button class="sa-row" data-a="saOpen" data-k="${k}" data-id="${s.id}">${i != null ? `<span class="sa-n">${i + 1}</span>` : ''}${coverSVG(s, 44)}<span class="sa-t"><b style="${np ? `color:${T.ac}` : ''}">${esc(s.title)}</b><small>${esc(S.p.alias + saFeat(s))}</small></span><span class="sa-v">${fmt(saPlays(s, k))}</span></button>`;
}
const SA_SCR = {
  home(k, T) {
    const rs = released().slice().sort((a, b) => b.rel - a.rel), top = released().slice().sort((a, b) => saPlays(b, k) - saPlays(a, k));
    const ch = saChart(T.charts[0][0], k).slice(0, 5), hr = 9 + S.day % 12;
    const today = released().reduce((a, s) => a + saToday(s, k), 0);
    let feed = '';
    if (k === 'sc') feed = rs.length ? rs.slice(0, 6).map(s => `<div class="sa-card"><div class="row" style="gap:10px">${avatarSVG(S.p.av, 30)}<span class="small"><b>${esc(S.p.alias)}</b> <span class="mut">выложил трек · ${dshort(s.rel)}</span></span></div>
      <button class="sa-row" style="padding:8px 0 0" data-a="saOpen" data-k="${k}" data-id="${s.id}">${coverSVG(s, 64)}<span class="sa-t"><small>${esc(S.p.alias)}</small><b>${esc(s.title + saFeat(s))}</b>${saWave(s.id, UI.np && UI.np.id === s.id ? .4 : 0, T.ac, 40)}</span></button>
      <div class="sa-meta"><span>▶ ${short(saPlays(s, k))}</span><span>♥ ${short(saSave(s, k))}</span><span>⟲ ${short(saPl(s, k))}</span><span>💬 ${short(saCm(s, k))}</span></div></div>`).join('') : saEmpty('Лента пуста', 'Выпусти трек — он появится здесь');
    return `<div class="sa-pad"><h1 class="sa-h1">${k === 'am' ? 'Слушать' : k === 'sc' ? 'Лента' : SA_GREET(hr)}</h1>
      <div class="sa-hero" style="background:linear-gradient(135deg,${T.ac}55,transparent)"><div class="small mut">Сегодня твои треки на ${T.n}</div><div class="disp" style="font-size:26px">${fmt(today)}</div><div class="small mut">${T.unit} · ${short(saML(k))} слушателей в месяц</div></div>
      ${k === 'sc' ? feed : `
      <h3 class="sa-h3">Новые релизы: ${esc(S.p.alias)}</h3>${rs.length ? `<div class="sa-hs">${rs.slice(0, 10).map(s => `<button class="sa-tile" data-a="saOpen" data-k="${k}" data-id="${s.id}">${coverSVG(s, 120)}<b>${esc(s.title)}</b><small>${s.alb ? 'Трек из проекта' : 'Сингл'} · ${dshort(s.rel)}</small></button>`).join('')}</div>` : saEmpty('Релизов пока нет', 'Выпусти первый трек в разделе «Релизы»')}
      ${top.length ? `<h3 class="sa-h3">${k === 'am' ? 'Топ-песни' : 'Популярное у тебя'}</h3>${top.slice(0, 4).map((s, i) => saTrackRow(s, k, null, T)).join('')}` : ''}
      <h3 class="sa-h3">${esc(T.charts[0][1])}</h3><button class="sa-chartcard" data-a="saTab" data-k="${k}" data-v="charts" style="background:linear-gradient(135deg,${T.ac},#000)"><b>${esc(T.charts[0][1])}</b><small>${ch.map(r => esc(r.a)).slice(0, 3).join(', ')} и другие</small></button>`}</div>`;
  },
  charts(k, T) {
    const c = UI.saChart && T.charts.some(x => x[0] === UI.saChart) ? UI.saChart : T.charts[0][0];
    const rows = saChart(c, k), mine = rows.filter(r => r.id).length;
    return `<div class="sa-pad"><h1 class="sa-h1">Чарты</h1><div class="sa-chips">${T.charts.map(([ck, n]) => `<button class="${ck === c ? 'on' : ''}" data-a="saChart" data-k="${k}" data-v="${ck}" style="${ck === c ? `background:${T.ac};color:${T.on}` : ''}">${esc(n)}</button>`).join('')}</div>
      <p class="small mut" style="margin:8px 0">Твоих треков в чарте: <b style="color:${mine ? T.ac : 'inherit'}">${mine}</b>. Остальные исполнители — вымышленные.</p>
      ${rows.map((r, i) => r.id ? saTrackRow(song(r.id), k, i, T).replace('class="sa-row"', `class="sa-row me" style="--ac:${T.ac}"`) : `<button class="sa-row" data-a="saPlayNpc" data-k="${k}" data-v="${esc(r.a)}|${esc(r.t)}"><span class="sa-n">${i + 1}</span>${npcCover(r, 44)}<span class="sa-t"><b>${esc(r.t)}</b><small>${esc(r.a)}</small></span><span class="sa-v">${c === 'VI' ? '' : short(r.v) + '/день'}</span></button>`).join('')}</div>`;
  },
  artist(k, T) {
    const top = released().slice().sort((a, b) => saPlays(b, k) - saPlays(a, k)), als = saAlbums(), feats = [...new Set(released().filter(s => s.feat).map(s => s.feat))];
    return `<div class="sa-art" style="background:linear-gradient(180deg,${T.ac}66,${T.bg})">${avatarSVG(S.p.av, 120)}<h1>${esc(S.p.alias)}</h1>${S.pop >= 40 ? `<span class="sa-ver" style="color:${T.ac}">✔ Подтверждённый артист</span>` : ''}</div>
      <div class="sa-pad"><p class="small mut">${fmt(saML(k))} слушателей в месяц · ${fmt(saFoll(k))} подписчиков</p>
      <div class="row" style="margin:10px 0;gap:10px">${top[0] ? `<button class="sa-play" data-a="saPlay" data-k="${k}" data-id="${top[0].id}" style="background:${T.ac};color:${T.on}" aria-label="Слушать">▶</button>` : ''}<span class="sa-pill">Твой профиль</span></div>
      <h3 class="sa-h3">Популярные треки</h3>${top.length ? top.slice(0, UI.saAll ? 50 : 5).map((s, i) => saTrackRow(s, k, i, T)).join('') + (top.length > 5 ? `<button class="sa-more" data-a="saAll" data-k="${k}">${UI.saAll ? 'Свернуть' : 'Ещё ' + (top.length - 5)}</button>` : '') : saEmpty('Треков нет', 'Выпусти первый трек')}
      ${als.length ? `<h3 class="sa-h3">Альбомы и EP</h3><div class="sa-hs">${als.map(a => `<button class="sa-tile" data-a="saAlb" data-k="${k}" data-id="${a.id}">${coverSVG(a, 120)}<b>${esc(a.title)}</b><small>${typeName(a.type)} · ${dateOf(a.rel).getFullYear()}</small></button>`).join('')}</div>` : ''}
      ${feats.length ? `<h3 class="sa-h3">Совместно с</h3><div class="sa-hs">${feats.map(id => { const A = artist(id); return `<div class="sa-tile">${artistPh(A, 96)}<b>${esc(A.n)}</b></div>`; }).join('')}</div>` : ''}
      <h3 class="sa-h3">Об артисте</h3><p class="small mut">${esc(S.p.alias)} — ${esc(S.p.genre)}-артист из города ${esc(city(S.p.city).n)}. В профиле ${released().length} треков, всего ${fmt(released().reduce((a, s) => a + saPlays(s, k), 0))} ${T.unit} на ${T.n}.</p></div>`;
  },
  stats(k, T) {
    const P = D.PLATFORMS[k], rs = released(), tot = rs.reduce((a, s) => a + saPlays(s, k), 0);
    const daily = S.d28.map((v, i) => v * P.share), rev = tot * P.rate * cuts();
    return `<div class="sa-pad"><h1 class="sa-h1" style="font-size:20px">${T.studio}</h1>
      <div class="sa-grid"><div><small>Слушатели (28 дн.)</small><b>${short(saML(k))}</b></div><div><small>${T.unit[0].toUpperCase() + T.unit.slice(1)} всего</small><b>${short(tot)}</b></div><div><small>Подписчики</small><b>${short(saFoll(k))}</b></div><div><small>Доход</small><b style="color:#34d399">${smoney(rev)}</b></div></div>
      <h3 class="sa-h3">Прослушивания по дням</h3>${lineChart(daily, T.ac, 110)}
      <h3 class="sa-h3">Где слушают</h3>${Object.entries(D.REG).map(([r, n]) => hbar(n, S.fanGeo[r] * 100, Math.round(S.fanGeo[r] * 100) + '%', T.ac)).join('')}
      <h3 class="sa-h3">Треки</h3>${rs.length ? rs.slice().sort((a, b) => saPlays(b, k) - saPlays(a, k)).map(s => `<button class="sa-row" data-a="saOpen" data-k="${k}" data-id="${s.id}">${coverSVG(s, 40)}<span class="sa-t"><b>${esc(s.title)}</b><small>+${fmt(saToday(s, k))} сегодня · ${T.save.toLowerCase()}: ${short(saSave(s, k))}</small></span><span class="sa-v">${short(saPlays(s, k))}</span></button>`).join('') : saEmpty('Нет данных', 'Статистика появится после первого релиза')}
      <p class="note" style="margin-top:10px">${S.contract ? `Лейбл забирает ${Math.round(S.contract.share * 100)}% роялти.` : 'Дистрибьютор забирает 10% роялти.'} Ставка ${T.n}: ~${P.rate} ₴ за прослушивание (игровая оценка).</p></div>`;
  },
  track(k, T) {
    const s = song(UI.saSong); if (!s) return SA_SCR.home(k, T);
    const np = UI.np && UI.np.id === s.id, h = (s.hist || []).slice(-30).map(v => v * (s.ps[k] || 0));
    const rk = s.rank || {}, ranks = Object.entries(rk).filter(([c, v]) => v && T.charts.some(x => x[0] === c)).map(([c, v]) => `#${v} · ${T.charts.find(x => x[0] === c)[1]}`);
    const cms = Array.from({ length: Math.min(5, 1 + Math.floor(saCm(s, k) / 50)) }, (_, i) => { const r = frac(s.id, 'cm' + i), arr = r < .12 ? CM_HATE : r < .3 ? CM_NEU : CM_POS; return [TW_NICKS[Math.floor(frac(s.id, 'nk' + i) * TW_NICKS.length)], arr[Math.floor(frac(s.id, 'ct' + i) * arr.length)]]; });
    return `<div class="sa-pad" style="text-align:center"><div style="display:flex;justify-content:center;margin:6px 0 14px">${coverSVG(s, 220)}</div>
      <h2 style="margin:0">${esc(s.title)}</h2><p class="small" style="color:${T.ac};margin:2px 0 0">${esc(S.p.alias + saFeat(s))}</p>
      <p class="small mut">${s.g} · ${dstr(s.rel)} · ${mmss(saDur(s.id))}</p>
      ${k === 'sc' ? saWave(s.id, np ? .45 : 0, T.ac, 70) : ''}
      <div class="row" style="justify-content:center;margin:12px 0"><button class="sa-play big" data-a="${np && !UI.np.paused ? 'saPause' : 'saPlay'}" data-k="${k}" data-id="${s.id}" style="background:${T.ac};color:${T.on}" aria-label="Слушать">${np && !UI.np.paused ? '❚❚' : '▶'}</button></div>
      <div class="sa-grid" style="text-align:left"><div><small>${T.unit[0].toUpperCase() + T.unit.slice(1)}</small><b>${fmt(saPlays(s, k))}</b></div><div><small>Сегодня</small><b>+${fmt(saToday(s, k))}</b></div><div><small>${T.save}</small><b>${short(saSave(s, k))}</b></div><div><small>${T.pl}</small><b>${short(saPl(s, k))}</b></div></div>
      ${ranks.length ? `<div class="sa-chips" style="justify-content:center;margin-top:10px">${ranks.map(r => `<span style="background:${T.ac}33">${esc(r)}</span>`).join('')}</div>` : ''}
      <h3 class="sa-h3" style="text-align:left">${T.unit[0].toUpperCase() + T.unit.slice(1)} за 30 дней</h3>${lineChart(h, T.ac, 100)}
      ${k === 'sc' || k === 'ytm' ? `<h3 class="sa-h3" style="text-align:left">Комментарии · ${short(saCm(s, k))}</h3><div style="text-align:left">${saCm(s, k) ? cms.map(([n, t]) => `<div class="sa-cm"><b>${esc(n)}</b> ${esc(t)}</div>`).join('') : '<p class="small mut">Комментариев пока нет</p>'}</div>` : ''}
      <button class="sa-more" data-a="song" data-id="${s.id}">Полная статистика трека</button></div>`;
  },
  album(k, T) {
    const a = S.albums.find(x => x.id === UI.saAlb); if (!a) return SA_SCR.artist(k, T);
    const ts = a.tracks.map(song).filter(s => s && s.st === 'rel'), tot = ts.reduce((x, s) => x + saPlays(s, k), 0), dur = ts.reduce((x, s) => x + saDur(s.id), 0);
    return `<div class="sa-pad"><div style="display:flex;justify-content:center;margin:6px 0 12px">${coverSVG(a, 200)}</div><h2 style="margin:0">${esc(a.title)}</h2>
      <p class="small mut">${esc(S.p.alias)}${a.partner ? ' & ' + esc(artist(a.partner).n) : ''} · ${typeName(a.type)} · ${dateOf(a.rel).getFullYear()} · ${ts.length} треков, ${Math.round(dur / 60)} мин</p>
      <div class="row" style="margin:10px 0;gap:10px">${ts[0] ? `<button class="sa-play" data-a="saPlay" data-k="${k}" data-id="${ts[0].id}" style="background:${T.ac};color:${T.on}" aria-label="Слушать">▶</button>` : ''}<span class="small mut">${fmt(tot)} ${T.unit}</span></div>
      ${ts.map((s, i) => saTrackRow(s, k, i, T)).join('')}</div>`;
  }
};
function saEmpty(t, s) { return `<div class="sa-empty"><b>${t}</b><span>${s}</span></div>`; }
function streamMini(T) {
  const np = UI.np;
  {
    const s = np.id ? song(np.id) : null, title = s ? s.title : np.t, who = s ? S.p.alias + saFeat(s) : np.a, dur = s ? saDur(s.id) : 150 + (hashN(np.t) % 80);
    const el = np.paused ? np.el : np.el + (Date.now() - np.t0) / 1000, pos = el % dur;
    return `<div class="sa-mini" style="--ac:${T.ac}">${s ? coverSVG(s, 36) : npcCover(np, 36)}<span class="sa-t"><b>${esc(title)}</b><small>${esc(who)}</small></span><button data-a="${np.paused ? 'saResume' : 'saPause'}" aria-label="${np.paused ? 'Продолжить' : 'Пауза'}">${np.paused ? '▶' : '❚❚'}</button><button data-a="saStop" aria-label="Закрыть плеер">✕</button><i style="animation-duration:${dur}s;animation-delay:-${pos.toFixed(1)}s;animation-play-state:${np.paused ? 'paused' : 'running'}"></i></div>`;
  }
}
function streamApp(k, full) {
  if (k === 'sp' && typeof spotifyApp === 'function') return spotifyApp(full);
  const T = SA[k];
  if (!UI.sa || UI.sa.app !== k) UI.sa = { app: k, tab: 'home', back: [] };
  const scr = UI.sa.tab;
  const mini = UI.np ? streamMini(T) : '';
  return `<div class="sa sa-${k}" style="background:${T.bg};--ac:${T.ac}"><div class="sa-top"><button data-a="${UI.sa.back.length ? 'saBack' : full ? 'appClose' : 'phoneapp'}" data-v="home" aria-label="Назад">‹</button><b style="color:${T.ac}">${T.n}</b><span class="note">имитация</span></div>
    <div class="sa-body">${SA_SCR[scr](k, T)}</div>${mini}
    <nav class="sa-nav">${T.tabs.map(([t, n]) => `<button class="${scr === t || (t === 'artist' && scr === 'album') ? 'on' : ''}" data-a="saTab" data-k="${k}" data-v="${t}" style="${scr === t ? `color:${T.ac}` : ''}">${n}</button>`).join('')}</nav></div>`;
}
const saGo = (tab, extra = {}) => { const u = UI.sa; u.back.push([u.tab, UI.saSong, UI.saAlb]); if (u.back.length > 20) u.back.shift(); u.tab = tab; Object.assign(UI, extra); render(); };
ACT2.saTab = d => { UI.sa.tab = d.v; UI.sa.back = []; UI.saAll = false; render(); };
ACT2.saOpen = d => saGo('track', { saSong: d.id });
ACT2.saAlb = d => saGo('album', { saAlb: d.id });
ACT2.saBack = () => { const b = UI.sa.back.pop(); if (b) { UI.sa.tab = b[0]; UI.saSong = b[1]; UI.saAlb = b[2]; } render(); };
ACT2.saChart = d => { UI.saChart = d.v; render(); };
ACT2.saAll = () => { UI.saAll = !UI.saAll; render(); };
ACT2.saPlay = d => { UI.np = { id: d.id, t0: Date.now(), el: 0, paused: false }; render(); };
ACT2.saPlayNpc = d => { const [a, t] = d.v.split('|'); UI.np = { a, t, t0: Date.now(), el: 0, paused: false }; render(); };
ACT2.saPause = () => { const n = UI.np; if (!n || n.paused) return; n.el += (Date.now() - n.t0) / 1000; n.paused = true; render(); };
ACT2.saResume = () => { const n = UI.np; if (!n) return; n.t0 = Date.now(); n.paused = false; render(); };
ACT2.saStop = () => { UI.np = null; render(); };
