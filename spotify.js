/* MUSIC STAR SIMULATOR — Spotify: отдельное приложение по мотивам настоящего (внутриигровая имитация, без логотипов) */
const SPI = (d, f) => `<svg viewBox="0 0 24 24" width="22" height="22" ${f ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'}>${d}</svg>`;
const SPIC = {
  home: SPI('<path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z"/>'), homeF: SPI('<path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z"/>', 1),
  search: SPI('<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>'), lib: SPI('<path d="M4 3v18M9 3v18M14 4l6 16"/>'),
  heart: SPI('<path d="M12 20s-7-4.4-9.3-8.7A5 5 0 0 1 12 6a5 5 0 0 1 9.3 5.3C19 15.6 12 20 12 20z"/>'), heartF: SPI('<path d="M12 20s-7-4.4-9.3-8.7A5 5 0 0 1 12 6a5 5 0 0 1 9.3 5.3C19 15.6 12 20 12 20z"/>', 1),
  play: SPI('<path d="M7 4.5v15a1 1 0 0 0 1.5.9l12-7.5a1 1 0 0 0 0-1.8l-12-7.5A1 1 0 0 0 7 4.5z"/>', 1), pause: SPI('<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>', 1),
  next: SPI('<path d="M5 4.5v15l11-7.5zM18 4h2v16h-2z"/>', 1), prev: SPI('<path d="M19 4.5v15L8 12zM4 4h2v16H4z"/>', 1),
  shuf: SPI('<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>'), rep: SPI('<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>'),
  back: SPI('<path d="m15 18-6-6 6-6"/>'), down: SPI('<path d="m6 9 6 6 6-6"/>'), more: SPI('<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>', 1),
  plus: SPI('<path d="M12 5v14M5 12h14"/>'), dl: SPI('<circle cx="12" cy="12" r="9"/><path d="M12 7v9m-4-4 4 4 4-4"/>'), check: SPI('<path d="M20 6 9 17l-5-5"/>'), close: SPI('<path d="M18 6 6 18M6 6l12 12"/>')
};
const spRng = seed => { let a = hashN(String(seed)) || 1; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const spUI = () => { if (!UI.spx) UI.spx = { v: 'home', a: null, st: [], q: '', lib: 'all', chip: 'all', recent: [] }; return UI.spx; };
const spLiked = () => (S.spLiked = S.spLiked || []);
const spFol = () => (S.spFol = S.spFol || []);

/* ---------- элементы: свой трек {id} или трек другого исполнителя {a,t,v} ---------- */
const spKey = x => x.id ? x.id : 'n:' + x.a + '|' + x.t;
const spTitle = x => x.id ? song(x.id).title : x.t;
const spArtist = x => x.id ? S.p.alias + saFeat(song(x.id)) : x.a;
const spDur = x => x.id ? saDur(x.id) : 135 + (hashN(x.a + x.t) % 95);
const spCov = (x, size) => x.id ? coverSVG(song(x.id), size) : npcCover(x, size);
const spCapT = s => s ? s[0].toUpperCase() + s.slice(1) : s;
function spNpcTracks(seed, n, pool) {
  const r = spRng(seed), out = [], src = pool || S.charts.UA.concat(S.charts.GL || []);
  for (let i = 0; i < n && src.length; i++) { const e = src[Math.floor(r() * src.length)]; if (!out.some(o => o.a === e.a && o.t === e.t)) out.push({ a: e.a, t: spCapT(e.t), v: e.v }); }
  return out;
}

/* ---------- плейлисты ---------- */
function spPlaylists() {
  const wk = Math.floor(S.day / 7), rs = released(), g = S.p.genre;
  const ch = (k, plat) => saChart(k, plat).map(r => r.id ? { id: r.id } : { a: r.a, t: spCapT(r.t), v: r.v });
  const mine = f => rs.filter(f).map(s => ({ id: s.id }));
  const mix = (n, seed, extra) => { const a = spNpcTracks(seed + ':' + wk, n); extra.forEach((x, i) => a.splice(Math.min(a.length, 2 + i * 3), 0, x)); return a; };
  const rapG = ['Рэп', 'Hip-Hop', 'Trap', 'Drill'].includes(g);
  return [
    { id: 'liked', n: 'Любимые треки', by: 'Плейлист', d: 'Треки, которые ты отметил сердечком', items: spLiked().map(k => k.startsWith('n:') ? (([a, t]) => ({ a, t }))(k.slice(2).split('|')) : song(k) && song(k).st === 'rel' ? { id: k } : null).filter(Boolean), c: ['#450af5', '#8e8ee5'], liked: true },
    { id: 'top-ua', n: 'Топ-50: Украина', by: 'Spotify', d: 'Ежедневное обновление самых популярных треков в Украине', items: ch('UA', 'sp'), c: ['#1e3264', '#0d1f44'], chart: 'UA' },
    { id: 'top-gl', n: 'Топ-50: Мир', by: 'Spotify', d: 'Самые популярные треки в мире прямо сейчас', items: ch('GL', 'sp'), c: ['#8d67ab', '#2d1b4e'], chart: 'GL' },
    { id: 'viral', n: 'Вирусные 50', by: 'Spotify', d: 'Треки, которые разлетаются по сети', items: ch('VI', 'sp'), c: ['#27856a', '#0b3b2e'], chart: 'VI' },
    { id: 'fri', n: 'Новая музыка пятницы', by: 'Spotify', d: 'Лучшие новинки недели. Обновляется по пятницам', items: mix(24, 'fri', mine(s => S.day - s.rel <= 7 && s.q >= 50)), c: ['#e8115b', '#5a0a2a'] },
    { id: 'radar', n: 'Радар новинок', by: 'Сделано для тебя', d: 'Свежие треки от исполнителей, которых ты слушаешь', items: mix(20, 'radar', []), c: ['#477d95', '#14303d'], made: true },
    { id: 'weekly', n: 'Открытия недели', by: 'Сделано для тебя', d: 'Музыка, которая тебе понравится. Каждый понедельник', items: mix(25, 'weekly', []), c: ['#7358ff', '#271a66'], made: true },
    { id: 'mix1', n: 'Микс дня 1', by: 'Сделано для тебя', d: g + ' и похожие исполнители', items: mix(30, 'mix1', mine(s => s.g === g).slice(0, 3)), c: ['#dc148c', '#3d0a28'], made: true },
    { id: 'mix2', n: 'Микс дня 2', by: 'Сделано для тебя', d: 'Хиты, которые ты давно не слушал', items: mix(30, 'mix2', []), c: ['#1e8a3e', '#0a2f16'], made: true },
    { id: 'mix3', n: 'Микс дня 3', by: 'Сделано для тебя', d: 'Спокойное настроение', items: mix(30, 'mix3', []), c: ['#e1118b', '#4d0d33'], made: true },
    { id: 'genre', n: rapG ? 'Хип-хоп Украины' : 'Хиты: ' + g, by: 'Spotify', d: 'Главные треки жанра. Попасть сюда помогают качество и популярность', items: mix(40, 'genre', mine(s => s.g === g && s.q >= 60 && s.tot > 5000)), c: ['#ba5d07', '#3d1f02'] }
  ];
}
const spPl = id => spPlaylists().find(p => p.id === id);
function spPlCover(p, size) {
  const [a, b] = p.c;
  return `<div class="spx-plc" style="width:${size}px;height:${size}px;background:linear-gradient(135deg,${a},${b})">${p.liked ? `<span style="font-size:${size * .4}px">${SPIC.heartF.replace(/width="22" height="22"/, `width="${size * .4}" height="${size * .4}"`)}</span>` : (size < 80 ? `<b style="font-size:${size * .4}px;margin:auto">${esc(p.n.replace(/[^A-Za-zА-Яа-яЁёІіЇїЄє0-9]/g, '').slice(0, 1))}</b>` : `<b style="font-size:${size * .14}px">${esc(p.n)}</b>`)}</div>`;
}

/* ---------- контексты воспроизведения ---------- */
function spCtx(key) {
  const [type, id] = key.split('::');
  if (type === 'pl') { const p = spPl(id); return p ? { n: p.n, items: p.items } : null; }
  if (type === 'alb') { const a = S.albums.find(x => x.id === id); return a ? { n: a.title, items: a.tracks.map(song).filter(s => s && s.st === 'rel').map(s => ({ id: s.id })) } : null; }
  if (type === 'sgl') return { n: song(id) ? song(id).title : '', items: [{ id }] };
  if (type === 'me') return { n: S.p.alias, items: released().slice().sort((a, b) => saPlays(b, 'sp') - saPlays(a, 'sp')).map(s => ({ id: s.id })) };
  if (type === 'npc') return { n: id, items: spNpcArtistTracks(id) };
  if (type === 'res') return { n: 'Поиск', items: spSearch(spUI().q).tracks };
  return null;
}
function spPlayCtx(key, i, shuffle) {
  const c = spCtx(key); if (!c || !c.items.length) return toast('Здесь пока нечего слушать', 'y');
  let q = c.items.slice(), idx = +i || 0;
  if (shuffle) { const r = spRng(Date.now()); q = q.map(x => [r(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]); idx = 0; }
  spStart(q, idx, key, c.n);
}
function spStart(q, idx, ctx, ctxN) {
  const x = q[idx]; if (!x) return;
  const u = spUI();
  UI.np = { id: x.id || null, a: x.id ? undefined : x.a, t: x.id ? undefined : x.t, t0: Date.now(), el: 0, paused: false, q, i: idx, ctx, ctxN };
  u.recent = [ctx].concat(u.recent.filter(c => c !== ctx)).slice(0, 8);
  render();
}
const spCur = () => UI.np ? (UI.np.id ? { id: UI.np.id } : { a: UI.np.a, t: UI.np.t }) : null;
const spElapsed = () => { const n = UI.np; if (!n) return 0; return n.paused ? n.el : n.el + (Date.now() - n.t0) / 1000; };
function spNext(auto) {
  const n = UI.np; if (!n || !n.q) { UI.np = null; return render(); }
  const u = spUI();
  if (auto && u.rep === 2) { n.t0 = Date.now(); n.el = 0; return render(); }
  let i = u.shuf ? Math.floor(Math.random() * n.q.length) : n.i + 1;
  if (i >= n.q.length) { if (u.rep === 1) i = 0; else { n.paused = true; n.el = 0; return render(); } }
  spStart(n.q, i, n.ctx, n.ctxN);
}
function spPrev() {
  const n = UI.np; if (!n || !n.q) return;
  if (spElapsed() > 3 || n.i === 0) { n.t0 = Date.now(); n.el = 0; return render(); }
  spStart(n.q, n.i - 1, n.ctx, n.ctxN);
}
setInterval(() => {
  const n = UI.np; if (!n || n.paused || !n.q) return;
  const x = spCur(), dur = spDur(x), el = spElapsed();
  if (el >= dur) return spNext(true);
  document.querySelectorAll('.spx-cur').forEach(e => { e.textContent = mmss(el); });
  document.querySelectorAll('.spx-bar i').forEach(e => { e.style.width = (el / dur * 100).toFixed(2) + '%'; });
}, 1000);

/* ---------- общие куски ---------- */
const spIsCur = x => { const c = spCur(); return c && spKey(c) === spKey(x); };
function spRow(x, i, ctx, opts = {}) {
  const on = spIsCur(x), lk = spLiked().includes(spKey(x));
  return `<div class="spx-row ${on ? 'on' : ''}"><button class="spx-rowm" data-a="spxPlay" data-ctx="${esc(ctx)}" data-i="${i}">${opts.num ? `<span class="spx-num">${on ? '<i class="spx-eq"><b></b><b></b><b></b></i>' : i + 1}</span>` : ''}${opts.noCov ? '' : spCov(x, 46)}<span class="spx-rt"><b>${esc(spTitle(x))}</b><small>${x.id && song(x.id).ex ? '<em class="spx-e">E</em>' : ''}${esc(spArtist(x))}${opts.plays && x.id ? ' · ' + fmt(saPlays(song(x.id), 'sp')) : ''}</small></span></button><button class="spx-ic ${lk ? 'g' : ''}" data-a="spxLike" data-k="${esc(spKey(x))}" aria-label="${lk ? 'Убрать из любимых' : 'Добавить в любимые'}">${lk ? SPIC.heartF : SPIC.heart}</button><button class="spx-ic" data-a="spxMore" data-k="${esc(spKey(x))}" aria-label="Ещё">${SPIC.more}</button></div>`;
}
const spTile = (cov, n, d, act) => `<button class="spx-tile" ${act}>${cov}<b>${esc(n)}</b>${d ? `<small>${esc(d)}</small>` : ''}</button>`;
const spOpen = (v, a) => `data-a="spxGo" data-v="${v}" data-id="${esc(a || '')}"`;
const spHead = (title, right = '') => `<div class="spx-hd"><button class="spx-ic" data-a="spxBack" aria-label="Назад">${SPIC.back}</button><b>${title}</b>${right}</div>`;
const spTotal = items => { const s = items.reduce((a, x) => a + spDur(x), 0), h = Math.floor(s / 3600), m = Math.round(s % 3600 / 60); return h ? `${h} ч ${m} мин` : `${m} мин`; };
function spPlayBtns(ctx, extra = '') {
  const n = UI.np, playing = n && n.ctx === ctx && !n.paused;
  return `<div class="spx-ctl">${extra}<span style="flex:1"></span><button class="spx-ic ${spUI().shuf ? 'g' : ''}" data-a="spxShuf" aria-label="Перемешать">${SPIC.shuf}</button><button class="spx-big" data-a="${playing ? 'spxPause' : n && n.ctx === ctx ? 'spxResume' : 'spxPlay'}" data-ctx="${esc(ctx)}" data-i="0" aria-label="${playing ? 'Пауза' : 'Слушать'}">${playing ? SPIC.pause : SPIC.play}</button></div>`;
}
function spNpcArtistTracks(name) {
  const own = S.charts.UA.concat(S.charts.GL || [], S.charts.VI || []).filter(e => e.a === name).map(e => ({ a: e.a, t: spCapT(e.t), v: e.v }));
  const r = spRng('art:' + name), extra = Array.from({ length: 6 }, () => ({ a: name, t: spCapT(D.WORDS[Math.floor(r() * D.WORDS.length)] + (r() > .5 ? ' ' + D.WORDS[Math.floor(r() * D.WORDS.length)] : '')), v: 1000 + r() * 40000 }));
  return own.concat(extra).filter((x, i, a) => a.findIndex(y => y.t === x.t) === i).slice(0, 10);
}
const spNpcML = name => { const e = S.charts.UA.concat(S.charts.GL || []).filter(x => x.a === name).reduce((a, x) => a + x.v, 0); return Math.round((e || 2000 + hashN(name) % 30000) * 18); };

/* ---------- экраны ---------- */
const SPX = {
  home() {
    const u = spUI(), pls = spPlaylists(), rs = released().slice().sort((a, b) => b.rel - a.rel), al = saAlbums().slice().sort((a, b) => b.rel - a.rel);
    const hr = 9 + S.day % 12;
    const quick = [pls[0], { me: 1 }, rs[0] ? { sgl: rs[0] } : pls[4], pls[1], pls[7], pls[5], al[0] ? { alb: al[0] } : pls[6], pls[3]].map(x => {
      if (x.me) return `<button class="spx-q" ${spOpen('artist', 'me')}>${avatarSVG(S.p.av, 52)}<b>${esc(S.p.alias)}</b></button>`;
      if (x.sgl) return `<button class="spx-q" ${spOpen('single', x.sgl.id)}>${coverSVG(x.sgl, 52)}<b>${esc(x.sgl.title)}</b></button>`;
      if (x.alb) return `<button class="spx-q" ${spOpen('album', x.alb.id)}>${coverSVG(x.alb, 52)}<b>${esc(x.alb.title)}</b></button>`;
      return `<button class="spx-q" ${spOpen('pl', x.id)}>${spPlCover(x, 52)}<b>${esc(x.n)}</b></button>`;
    }).join('');
    const recent = u.recent.map(k => { const [t, id] = k.split('::'); if (t === 'pl') { const p = spPl(id); return p && spTile(spPlCover(p, 130), p.n, p.by, spOpen('pl', id)); } if (t === 'alb') { const a = S.albums.find(x => x.id === id); return a && spTile(coverSVG(a, 130), a.title, typeName(a.type) + ' · ' + S.p.alias, spOpen('album', id)); } if (t === 'sgl') { const s = song(id); return s && spTile(coverSVG(s, 130), s.title, 'Сингл · ' + S.p.alias, spOpen('single', id)); } if (t === 'me') return spTile(`<span class="spx-rnd">${avatarSVG(S.p.av, 130)}</span>`, S.p.alias, 'Исполнитель', spOpen('artist', 'me')); if (t === 'npc') return spTile(`<span class="spx-rnd">${npcCover({ a: id, t: id }, 130)}</span>`, id, 'Исполнитель', spOpen('artist', 'npc:' + id)); return ''; }).filter(Boolean).join('');
    const top = D.ARTISTS.slice().sort((a, b) => b.pop - a.pop).slice(0, 10);
    const chips = [['all', 'Все'], ['music', 'Музыка'], ['art', 'Для артистов']];
    const body = u.chip === 'art' ? SPX.s4a(true) : `
      <div class="spx-qg">${quick}</div>
      ${recent ? `<h2 class="spx-h2">Недавно прослушано</h2><div class="spx-hs">${recent}</div>` : ''}
      <h2 class="spx-h2">Сделано для тебя</h2><div class="spx-hs">${pls.filter(p => p.made).map(p => spTile(spPlCover(p, 130), p.n, p.d, spOpen('pl', p.id))).join('')}</div>
      <h2 class="spx-h2">Новые релизы: ${esc(S.p.alias)}</h2>${rs.length ? `<div class="spx-hs">${al.map(a => spTile(coverSVG(a, 130), a.title, typeName(a.type) + ' · ' + dateOf(a.rel).getFullYear(), spOpen('album', a.id))).join('')}${rs.filter(s => !s.alb).slice(0, 10).map(s => spTile(coverSVG(s, 130), s.title, 'Сингл · ' + dshort(s.rel), spOpen('single', s.id))).join('')}</div>` : saEmpty('Релизов пока нет', 'Выпусти первый трек в разделе «Релизы» — он появится здесь')}
      <h2 class="spx-h2">Чарты</h2><div class="spx-hs">${pls.filter(p => p.chart || p.id === 'fri' || p.id === 'genre').map(p => spTile(spPlCover(p, 130), p.n, p.d, spOpen('pl', p.id))).join('')}</div>
      <h2 class="spx-h2">Популярные исполнители</h2><div class="spx-hs">${top.map(A => `<button class="spx-tile spx-art" ${spOpen('artist', 'ar:' + A.id)}><span class="spx-rnd">${artistPh(A, 130)}</span><b>${esc(A.n)}</b><small>Исполнитель</small></button>`).join('')}</div>`;
    return `<div class="spx-top"><button class="spx-me" data-a="spxGo" data-v="s4a" aria-label="Профиль и Spotify for Artists">${avatarSVG(S.p.av, 32)}</button><div class="spx-chips">${chips.map(([k, n]) => `<button class="${u.chip === k ? 'on' : ''}" data-a="spxChip" data-v="${k}">${n}</button>`).join('')}</div></div>
      <div class="spx-pad">${u.chip === 'all' ? `<p class="spx-greet">${SA_GREET(hr)}</p>` : ''}${body}</div>`;
  },
  search() {
    const u = spUI(), cols = ['#e13300', '#1e3264', '#8400e7', '#e8115b', '#148a08', '#bc5900', '#509bf5', '#dc148c', '#477d95', '#7358ff', '#ba5d07', '#27856a'];
    return `<div class="spx-pad"><h1 class="spx-h1">Поиск</h1><label class="spx-sbox">${SPIC.search}<input id="spx-q" data-f="spx.q" value="${esc(u.q)}" placeholder="Что хочешь послушать?" autocomplete="off"></label>
      <div id="spx-res">${spSearchHTML(u.q)}</div>
      <div id="spx-browse" style="${u.q ? 'display:none' : ''}"><h2 class="spx-h2">Начать просмотр</h2><div class="spx-genres">${[['charts', 'Чарты']].concat(D.GENRES.map(g => [g, g])).map(([g, n], i) => `<button style="background:${cols[i % cols.length]}" ${g === 'charts' ? spOpen('pl', 'top-ua') : spOpen('genre', g)}><b>${esc(n)}</b><i style="background:${cols[(i + 5) % cols.length]}"></i></button>`).join('')}</div></div></div>`;
  },
  lib() {
    const u = spUI(), pls = spPlaylists(), al = saAlbums(), fol = spFol();
    const rows = [];
    if (u.lib !== 'art' && u.lib !== 'alb') rows.push(`<button class="spx-li" ${spOpen('pl', 'liked')}>${spPlCover(pls[0], 56)}<span class="spx-rt"><b>Любимые треки</b><small><em class="spx-pin">●</em> Плейлист · ${pls[0].items.length} треков</small></span></button>`);
    if (u.lib !== 'pl' && u.lib !== 'alb') rows.push(`<button class="spx-li" ${spOpen('artist', 'me')}><span class="spx-rnd">${avatarSVG(S.p.av, 56)}</span><span class="spx-rt"><b>${esc(S.p.alias)}</b><small>Исполнитель · это ты</small></span></button>`);
    if (u.lib !== 'pl' && u.lib !== 'art') al.forEach(a => rows.push(`<button class="spx-li" ${spOpen('album', a.id)}>${coverSVG(a, 56)}<span class="spx-rt"><b>${esc(a.title)}</b><small>${typeName(a.type)} · ${esc(S.p.alias)}</small></span></button>`));
    if (u.lib !== 'pl' && u.lib !== 'alb') fol.forEach(k => { const A = k.startsWith('ar:') ? artist(k.slice(3)) : null, n = A ? A.n : k.slice(4); rows.push(`<button class="spx-li" ${spOpen('artist', k)}><span class="spx-rnd">${A ? artistPh(A, 56) : npcCover({ a: n, t: n }, 56)}</span><span class="spx-rt"><b>${esc(n)}</b><small>Исполнитель</small></span></button>`); });
    if (u.lib !== 'art' && u.lib !== 'alb') pls.filter(p => !p.liked && (p.made || u.recent.includes('pl::' + p.id))).forEach(p => rows.push(`<button class="spx-li" ${spOpen('pl', p.id)}>${spPlCover(p, 56)}<span class="spx-rt"><b>${esc(p.n)}</b><small>Плейлист · ${esc(p.by)}</small></span></button>`));
    return `<div class="spx-top"><button class="spx-me" data-a="spxGo" data-v="s4a" aria-label="Профиль">${avatarSVG(S.p.av, 32)}</button><b class="spx-tt">Моя медиатека</b></div>
      <div class="spx-pad"><div class="spx-chips" style="margin-bottom:12px">${[['all', 'Все'], ['pl', 'Плейлисты'], ['art', 'Исполнители'], ['alb', 'Альбомы']].map(([k, n]) => `<button class="${u.lib === k ? 'on' : ''}" data-a="spxLib" data-v="${k}">${n}</button>`).join('')}</div>
      ${rows.join('') || saEmpty('Здесь пусто', 'Подписывайся на исполнителей и ставь лайки трекам')}</div>`;
  },
  pl(id) {
    const p = spPl(id); if (!p) return SPX.home();
    const ctx = 'pl::' + id, mine = p.items.filter(x => x.id).length;
    return `<div class="spx-hero" style="--c1:${p.c[0]}">${spHead('')}<div class="spx-hc">${spPlCover(p, 200)}</div></div>
      <div class="spx-pad"><h1 class="spx-h1" style="margin-top:4px">${esc(p.n)}</h1><p class="spx-mut">${esc(p.d)}</p>
      <p class="spx-by"><b>${esc(p.by)}</b> · ${p.liked ? p.items.length + ' треков' : fmt(1000 + hashN(p.n) % 900000) + ' сохранений'} · ${spTotal(p.items)}</p>
      ${p.chart || mine ? `<p class="spx-mut" style="color:#1ed760">${mine ? `Твоих треков в плейлисте: ${mine}` : 'Твоих треков здесь пока нет'}</p>` : ''}
      ${spPlayBtns(ctx, `<button class="spx-ic" data-a="spxShare" aria-label="Скачать">${SPIC.dl}</button><button class="spx-ic" data-a="spxShare" aria-label="Ещё">${SPIC.more}</button>`)}
      ${p.items.length ? p.items.map((x, i) => spRow(x, i, ctx, { num: !!p.chart })).join('') : saEmpty('Плейлист пуст', p.liked ? 'Нажми ♡ рядом с треком, чтобы добавить его сюда' : 'Загляни позже')}</div>`;
  },
  album(id) {
    const a = S.albums.find(x => x.id === id); if (!a) return SPX.lib();
    const ctx = 'alb::' + id, items = spCtx(ctx).items, y = dateOf(a.rel).getFullYear();
    return `<div class="spx-hero" style="--c1:hsl(${+a.hue || 270} 60% 35%)">${spHead('')}<div class="spx-hc">${coverSVG(a, 210)}</div></div>
      <div class="spx-pad"><h1 class="spx-h1" style="margin-top:4px">${esc(a.title)}</h1><button class="spx-own" ${spOpen('artist', 'me')}>${avatarSVG(S.p.av, 24)}<b>${esc(S.p.alias)}${a.partner ? ' & ' + esc(artist(a.partner).n) : ''}</b></button>
      <p class="spx-mut">${typeName(a.type)} · ${y}</p>${spPlayBtns(ctx, `<button class="spx-ic" data-a="spxShare" aria-label="Добавить">${SPIC.plus}</button><button class="spx-ic" data-a="spxShare" aria-label="Ещё">${SPIC.more}</button>`)}
      ${items.map((x, i) => spRow(x, i, ctx, { noCov: true })).join('')}
      <p class="spx-mut" style="margin-top:16px">${dstr(a.rel)}<br>${items.length} ${items.length === 1 ? 'трек' : items.length < 5 ? 'трека' : 'треков'}, ${spTotal(items)}</p>
      <p class="spx-mut small">© ${y} ${esc(S.p.alias)}${S.contract ? ' под эксклюзивной лицензией ' + esc(labelOf(S.contract.label).n) : ''}<br>℗ ${y} ${esc(S.p.alias)}</p></div>`;
  },
  single(id) {
    const s = song(id); if (!s || s.st !== 'rel') return SPX.home();
    if (s.alb) { const a = S.albums.find(x => x.id === s.alb && x.st === 'rel'); if (a) return SPX.album(a.id); }
    const ctx = 'sgl::' + id, y = dateOf(s.rel).getFullYear();
    return `<div class="spx-hero" style="--c1:hsl(${+s.hue || 270} 60% 35%)">${spHead('')}<div class="spx-hc">${coverSVG(s, 210)}</div></div>
      <div class="spx-pad"><h1 class="spx-h1" style="margin-top:4px">${esc(s.title)}</h1><button class="spx-own" ${spOpen('artist', 'me')}>${avatarSVG(S.p.av, 24)}<b>${esc(S.p.alias + saFeat(s))}</b></button>
      <p class="spx-mut">Сингл · ${y}</p>${spPlayBtns(ctx, `<button class="spx-ic" data-a="spxShare" aria-label="Добавить">${SPIC.plus}</button>`)}
      ${spRow({ id }, 0, ctx, { noCov: true })}
      <div class="sa-grid" style="margin-top:14px"><div><small>Прослушивания</small><b>${fmt(saPlays(s, 'sp'))}</b></div><div><small>Сегодня</small><b>+${fmt(saToday(s, 'sp'))}</b></div><div><small>Сохранений</small><b>${short(saSave(s, 'sp'))}</b></div><div><small>В плейлистах</small><b>${short(saPl(s, 'sp'))}</b></div></div>
      <p class="spx-mut" style="margin-top:16px">${dstr(s.rel)} · 1 трек, ${mmss(saDur(s.id))}</p><p class="spx-mut small">℗ ${y} ${esc(S.p.alias)}</p>
      <button class="sa-more" data-a="song" data-id="${s.id}">Полная статистика трека</button></div>`;
  },
  artist(key) {
    const me = key === 'me', A = key && key.startsWith('ar:') ? artist(key.slice(3)) : null, npc = key && key.startsWith('npc:') ? key.slice(4) : null;
    if (!me && !A && !npc) return SPX.home();
    const name = me ? S.p.alias : A ? A.n : npc, ctx = me ? 'me::x' : 'npc::' + name;
    const items = me ? spCtx('me::x').items : spNpcArtistTracks(name);
    const ml = me ? saML('sp') : A ? Math.round(Math.pow(10, A.pop / 14) * 9) : spNpcML(name);
    const fol = spFol().includes(key), ver = me ? S.pop >= 40 : true;
    const ph = me ? avatarSVG(S.p.av, 150) : A ? artistPh(A, 150) : npcCover({ a: name, t: name }, 150);
    const als = me ? saAlbums().slice().sort((a, b) => b.rel - a.rel) : [], sgl = me ? released().filter(s => !s.alb).sort((a, b) => b.rel - a.rel) : [];
    const disc = UI.spx.disc || 'pop';
    const discList = me ? (disc === 'alb' ? als.map(a => ({ a })) : disc === 'sgl' ? sgl.map(s => ({ s })) : als.map(a => ({ a })).concat(sgl.map(s => ({ s }))).slice(0, 6)) : [];
    const sim = D.ARTISTS.filter(x => (A ? x.g === A.g && x.id !== A.id : x.g === S.p.genre)).slice(0, 8);
    const geo = me ? Object.entries(D.REG).map(([r, n]) => [n, (S.fanGeo[r] || 0)]).sort((a, b) => b[1] - a[1]).filter(x => x[1] > .01) : [];
    return `<div class="spx-ahero" style="--c1:hsl(${hashN(name) % 360} 55% 32%)">${spHead('')}<div class="spx-aph">${ph}</div><h1>${esc(name)}</h1></div>
      <div class="spx-pad">${ver ? '<p class="spx-ver"><i>✓</i> Подтверждённый исполнитель</p>' : ''}<p class="spx-mut">${fmt(ml)} слушателей за месяц</p>
      ${spPlayBtns(ctx, me ? '<span class="spx-pill">Это ты</span>' : `<button class="spx-pill ${fol ? 'on' : ''}" data-a="spxFollow" data-k="${esc(key)}">${fol ? 'Вы подписаны' : 'Подписаться'}</button><button class="spx-ic" data-a="spxShare" aria-label="Ещё">${SPIC.more}</button>`)}
      <h2 class="spx-h2">Популярные треки</h2>${items.length ? items.slice(0, UI.spx.all ? 10 : 5).map((x, i) => spRow(x, i, ctx, { num: true, plays: me })).join('') + (items.length > 5 ? `<button class="sa-more" data-a="spxAll">${UI.spx.all ? 'Свернуть' : 'Показать ещё'}</button>` : '') : saEmpty('Треков нет', 'Выпусти первый трек')}
      ${me ? `<h2 class="spx-h2">Музыка</h2><div class="spx-chips">${[['pop', 'Популярные релизы'], ['alb', 'Альбомы'], ['sgl', 'Синглы и EP']].map(([k, n]) => `<button class="${disc === k ? 'on' : ''}" data-a="spxDisc" data-v="${k}">${n}</button>`).join('')}</div>
      ${discList.length ? discList.map(d => d.a ? `<button class="spx-li" ${spOpen('album', d.a.id)}>${coverSVG(d.a, 64)}<span class="spx-rt"><b>${esc(d.a.title)}</b><small>${dateOf(d.a.rel).getFullYear()} · ${typeName(d.a.type)}</small></span></button>` : `<button class="spx-li" ${spOpen('single', d.s.id)}>${coverSVG(d.s, 64)}<span class="spx-rt"><b>${esc(d.s.title)}</b><small>${dateOf(d.s.rel).getFullYear()} · Сингл</small></span></button>`).join('') : '<p class="spx-mut" style="margin-top:8px">Пока пусто</p>'}` : ''}
      <h2 class="spx-h2">Об исполнителе</h2><div class="spx-about" style="--c1:hsl(${hashN(name) % 360} 50% 28%)"><div class="spx-abph">${ph}</div><div class="spx-abtx"><b>${fmt(ml)} слушателей за месяц</b><p>${me ? `${esc(S.p.alias)} — ${esc(S.p.genre)}-исполнитель из города ${esc(city(S.p.city).n)}. ${released().length} треков в каталоге, ${fmt(released().reduce((a, s) => a + saPlays(s, 'sp'), 0))} прослушиваний на Spotify.` : A ? `${esc(A.n)} — исполнитель в жанре ${esc(A.g)}. В игре — персонаж, события вымышлены.` : `${esc(name)} — вымышленный исполнитель из мира игры.`}</p>
      ${geo.length ? geo.slice(0, 4).map(([n, v]) => `<div class="spx-geo"><span>${esc(n)}</span><b>${fmt(Math.round(ml * v))}</b></div>`).join('') : ''}</div></div>
      ${sim.length ? `<h2 class="spx-h2">Фанаты также слушают</h2><div class="spx-hs">${sim.map(x => `<button class="spx-tile spx-art" ${spOpen('artist', 'ar:' + x.id)}><span class="spx-rnd">${artistPh(x, 120)}</span><b>${esc(x.n)}</b><small>Исполнитель</small></button>`).join('')}</div>` : ''}</div>`;
  },
  genre(g) {
    const r = released().filter(s => s.g === g), npc = spNpcTracks('g:' + g + Math.floor(S.day / 7), 18);
    const ctxItems = r.map(s => ({ id: s.id })).concat(npc);
    UI.spx.gen = ctxItems;
    return `<div class="spx-hero" style="--c1:hsl(${hashN(g) % 360} 70% 40%)">${spHead(esc(g))}</div><div class="spx-pad"><h1 class="spx-h1">${esc(g)}</h1>
      <h2 class="spx-h2">Популярные плейлисты</h2><div class="spx-hs">${spPlaylists().filter(p => p.chart || p.id === 'genre').map(p => spTile(spPlCover(p, 120), p.n, p.by, spOpen('pl', p.id))).join('')}</div>
      <h2 class="spx-h2">Треки в жанре ${esc(g)}</h2>${ctxItems.map((x, i) => spRow(x, i, 'gen::' + g)).join('')}</div>`;
  },
  np() {
    const x = spCur(); if (!x) return SPX.home();
    const n = UI.np, dur = spDur(x), el = Math.min(spElapsed(), dur), lk = spLiked().includes(spKey(x)), u = spUI();
    const hue = x.id ? +song(x.id).hue || 270 : hashN(x.a + x.t) % 360, s = x.id ? song(x.id) : null;
    const up = n.q ? n.q.slice(n.i + 1, n.i + 6) : [];
    const pr = s && s.prod ? (D.PRODUCERS.find(p => p.id === s.prod) || {}).n : null;
    return `<div class="spx-np" style="--c1:hsl(${hue} 55% 30%)"><div class="spx-nph"><button class="spx-ic" data-a="spxBack" aria-label="Свернуть">${SPIC.down}</button><div><small>Воспроизводится из</small><b>${esc(n.ctxN || 'Spotify')}</b></div><button class="spx-ic" data-a="spxMore" data-k="${esc(spKey(x))}" aria-label="Ещё">${SPIC.more}</button></div>
      <div class="spx-npc">${x.id ? coverSVG(s, 300) : npcCover(x, 300)}</div>
      <div class="spx-npt"><div class="spx-rt"><b>${esc(spTitle(x))}</b><small>${esc(spArtist(x))}</small></div><button class="spx-ic ${lk ? 'g' : ''}" data-a="spxLike" data-k="${esc(spKey(x))}" aria-label="Любимое">${lk ? SPIC.heartF : SPIC.heart}</button></div>
      <div class="spx-bar"><i style="width:${(el / dur * 100).toFixed(2)}%"></i></div><div class="spx-times"><span class="spx-cur">${mmss(el)}</span><span>${mmss(dur)}</span></div>
      <div class="spx-npctl"><button class="spx-ic ${u.shuf ? 'g' : ''}" data-a="spxShuf" aria-label="Перемешать">${SPIC.shuf}</button><button class="spx-ic big" data-a="spxPrev" aria-label="Назад">${SPIC.prev}</button><button class="spx-npplay" data-a="${n.paused ? 'spxResume' : 'spxPause'}" aria-label="${n.paused ? 'Слушать' : 'Пауза'}">${n.paused ? SPIC.play : SPIC.pause}</button><button class="spx-ic big" data-a="spxNext" aria-label="Далее">${SPIC.next}</button><button class="spx-ic ${u.rep ? 'g' : ''}" data-a="spxRep" aria-label="Повтор">${SPIC.rep}${u.rep === 2 ? '<sup>1</sup>' : ''}</button></div>
      <div class="spx-card"><b>Об исполнителе</b><p>${x.id ? `${fmt(saML('sp'))} слушателей за месяц · ${fmt(saPlays(s, 'sp'))} прослушиваний этого трека` : `${fmt(spNpcML(x.a))} слушателей за месяц`}</p><button class="sa-more" style="margin:8px 0 0" ${spOpen('artist', x.id ? 'me' : 'npc:' + x.a)}>Открыть профиль</button></div>
      <div class="spx-card"><b>Авторы</b><div class="spx-cr"><span>${esc(x.id ? S.p.alias : x.a)}</span><small>Основной исполнитель</small></div>${s && s.feat ? `<div class="spx-cr"><span>${esc(artist(s.feat).n)}</span><small>Приглашённый исполнитель</small></div>` : ''}${pr ? `<div class="spx-cr"><span>${esc(pr)}</span><small>Продюсер</small></div>` : ''}${s ? `<div class="spx-cr"><span>${esc(dstr(s.rel))}</span><small>Дата выхода</small></div>` : ''}</div>
      ${up.length ? `<div class="spx-card"><b>Далее в очереди</b>${up.map((y, j) => `<button class="spx-up" data-a="spxJump" data-i="${n.i + 1 + j}">${spCov(y, 36)}<span class="spx-rt"><b>${esc(spTitle(y))}</b><small>${esc(spArtist(y))}</small></span></button>`).join('')}</div>` : ''}</div>`;
  },
  s4a(inline) {
    const html = SA_SCR.stats('sp', SA.sp);
    return inline ? html.replace('class="sa-pad"', 'class="spx-s4a"') : `${spHead('Spotify for Artists')}${html}`;
  }
};

/* ---------- поиск ---------- */
function spSearch(q) {
  q = (q || '').trim().toLowerCase(); if (!q) return { tracks: [], artists: [], pls: [], albs: [] };
  const tracks = released().filter(s => s.title.toLowerCase().includes(q) || S.p.alias.toLowerCase().includes(q)).map(s => ({ id: s.id }));
  S.charts.UA.concat(S.charts.GL || []).forEach(e => { if ((e.t.toLowerCase().includes(q) || e.a.toLowerCase().includes(q)) && !tracks.some(t => t.a === e.a && t.t === spCapT(e.t))) tracks.push({ a: e.a, t: spCapT(e.t), v: e.v }); });
  const artists = [];
  if (S.p.alias.toLowerCase().includes(q)) artists.push('me');
  D.ARTISTS.filter(a => a.n.toLowerCase().includes(q)).forEach(a => artists.push('ar:' + a.id));
  [...new Set(S.charts.UA.concat(S.charts.GL || []).map(e => e.a))].filter(n => n.toLowerCase().includes(q)).forEach(n => artists.push('npc:' + n));
  return { tracks: tracks.slice(0, 20), artists: artists.slice(0, 8), pls: spPlaylists().filter(p => p.n.toLowerCase().includes(q)), albs: saAlbums().filter(a => a.title.toLowerCase().includes(q)) };
}
function spSearchHTML(q) {
  if (!(q || '').trim()) return '';
  const r = spSearch(q), aRow = k => { const me = k === 'me', A = k.startsWith('ar:') ? artist(k.slice(3)) : null, n = me ? S.p.alias : A ? A.n : k.slice(4); return `<button class="spx-li" ${spOpen('artist', k)}><span class="spx-rnd">${me ? avatarSVG(S.p.av, 50) : A ? artistPh(A, 50) : npcCover({ a: n, t: n }, 50)}</span><span class="spx-rt"><b>${esc(n)}</b><small>Исполнитель</small></span></button>`; };
  const html = r.artists.map(aRow).join('') + r.albs.map(a => `<button class="spx-li" ${spOpen('album', a.id)}>${coverSVG(a, 50)}<span class="spx-rt"><b>${esc(a.title)}</b><small>${typeName(a.type)} · ${esc(S.p.alias)}</small></span></button>`).join('') + r.pls.map(p => `<button class="spx-li" ${spOpen('pl', p.id)}>${spPlCover(p, 50)}<span class="spx-rt"><b>${esc(p.n)}</b><small>Плейлист</small></span></button>`).join('') + r.tracks.map((x, i) => spRow(x, i, 'res::x')).join('');
  return html || `<div class="spx-none"><b>Ничего не найдено по запросу «${esc(q)}»</b><span>Проверь написание или попробуй другие слова.</span></div>`;
}
FORM_UPD.spx = () => { const q = spUI().q, r = $('#spx-res'), b = $('#spx-browse'); if (r) r.innerHTML = spSearchHTML(q); if (b) b.style.display = q.trim() ? 'none' : ''; };

/* ---------- приложение ---------- */
function spotifyApp(full) {
  const u = spUI(), v = u.v;
  const tab = ['home', 'search', 'lib'].includes(v) ? v : u.base || 'home';
  let body;
  try { body = v === 'home' || v === 'search' || v === 'lib' ? SPX[v]() : SPX[v](u.a); } catch (e) { console.error(e); u.v = 'home'; u.st = []; body = SPX.home(); }
  const x = spCur(), n = UI.np;
  const mini = x && v !== 'np' ? `<div class="spx-mini" style="--c1:hsl(${x.id ? +song(x.id).hue || 270 : hashN(x.a + x.t) % 360} 45% 24%)"><button class="spx-minim" data-a="spxGo" data-v="np">${spCov(x, 38)}<span class="spx-rt"><b>${esc(spTitle(x))}</b><small>${esc(spArtist(x))}</small></span></button><button class="spx-ic ${spLiked().includes(spKey(x)) ? 'g' : ''}" data-a="spxLike" data-k="${esc(spKey(x))}" aria-label="Любимое">${spLiked().includes(spKey(x)) ? SPIC.heartF : SPIC.heart}</button><button class="spx-ic" data-a="${n.paused ? 'spxResume' : 'spxPause'}" aria-label="${n.paused ? 'Слушать' : 'Пауза'}">${n.paused ? SPIC.play : SPIC.pause}</button><div class="spx-bar"><i style="width:${(Math.min(spElapsed(), spDur(x)) / spDur(x) * 100).toFixed(2)}%"></i></div></div>` : '';
  const nav = v === 'np' ? '' : `<nav class="spx-nav">${[['home', 'Главная', SPIC.home, SPIC.homeF], ['search', 'Поиск', SPIC.search, SPIC.search], ['lib', 'Медиатека', SPIC.lib, SPIC.lib]].map(([k, nm, ic, icf]) => `<button class="${tab === k ? 'on' : ''}" data-a="spxTab" data-v="${k}">${tab === k ? icf : ic}<span>${nm}</span></button>`).join('')}</nav>`;
  const close = `<button class="spx-x" data-a="${full ? 'appClose' : 'phoneapp'}" data-v="home" aria-label="Закрыть Spotify">${SPIC.close}</button>`;
  return `<div class="sa spx ${v === 'np' ? 'spx-isnp' : ''}">${v === 'np' ? '' : close}<div class="sa-body">${body}</div>${mini}${nav}</div>`;
}
const spGo = (v, a) => { const u = spUI(); u.st.push([u.v, u.a]); if (u.st.length > 30) u.st.shift(); if (['home', 'search', 'lib'].includes(u.v)) u.base = u.v; u.v = v; u.a = a; u.all = false; render(); const sc = $('#ov') || $('.phone .scr'); if (sc && v !== 'np') sc.scrollTop = 0; };
ACT2.spxGo = d => spGo(d.v, d.id || null);
ACT2.spxTab = d => { const u = spUI(); u.v = d.v; u.a = null; u.st = []; u.base = d.v; render(); };
ACT2.spxBack = () => { const u = spUI(), b = u.st.pop(); if (b) { u.v = b[0]; u.a = b[1]; } else { u.v = u.base || 'home'; u.a = null; } render(); };
ACT2.spxChip = d => { spUI().chip = d.v; render(); };
ACT2.spxLib = d => { spUI().lib = d.v; render(); };
ACT2.spxDisc = d => { UI.spx.disc = d.v; render(); };
ACT2.spxAll = () => { UI.spx.all = !UI.spx.all; render(); };
ACT2.spxPlay = d => {
  if (d.ctx.startsWith('gen::')) return spStart(UI.spx.gen || [], +d.i, d.ctx, d.ctx.slice(5));
  spPlayCtx(d.ctx, d.i, false);
};
ACT2.spxPause = () => { const n = UI.np; if (!n || n.paused) return; n.el += (Date.now() - n.t0) / 1000; n.paused = true; render(); };
ACT2.spxResume = () => { const n = UI.np; if (!n) return; n.t0 = Date.now(); n.paused = false; render(); };
ACT2.spxNext = () => spNext(false);
ACT2.spxPrev = () => spPrev();
ACT2.spxJump = d => { const n = UI.np; if (n && n.q) spStart(n.q, +d.i, n.ctx, n.ctxN); };
ACT2.spxShuf = () => { const u = spUI(); u.shuf = !u.shuf; toast(u.shuf ? 'Перемешивание включено' : 'Перемешивание выключено', 'g'); render(); };
ACT2.spxRep = () => { const u = spUI(); u.rep = ((u.rep || 0) + 1) % 3; toast(['Повтор выключен', 'Повтор плейлиста', 'Повтор трека'][u.rep], 'g'); render(); };
ACT2.spxLike = d => { const l = spLiked(), i = l.indexOf(d.k); if (i >= 0) { l.splice(i, 1); toast('Удалено из любимых треков', 'y'); } else { l.unshift(d.k); toast('Добавлено в любимые треки', 'g'); } save(); render(); };
ACT2.spxFollow = d => { const f = spFol(), i = f.indexOf(d.k); if (i >= 0) f.splice(i, 1); else f.push(d.k); save(); render(); };
ACT2.spxShare = () => toast('Действие недоступно в имитации: слушай треки и добавляй их в любимые', 'y');
ACT2.spxMore = d => {
  const k = d.k, own = !k.startsWith('n:'), s = own ? song(k) : null, [a] = own ? [] : k.slice(2).split('|');
  modal(`<h2>${esc(own ? s.title : k.slice(2).split('|')[1])}</h2><p class="small mut">${esc(own ? S.p.alias + saFeat(s) : a)}</p><div class="choices">
    <button class="btn" data-a="spxLike" data-k="${esc(k)}">${spLiked().includes(k) ? 'Удалить из любимых' : 'Добавить в любимые'}</button>
    <button class="btn" data-a="spxMoreGo" data-v="artist" data-id="${esc(own ? 'me' : 'npc:' + a)}">Перейти к исполнителю</button>
    ${own ? `<button class="btn" data-a="spxMoreGo" data-v="single" data-id="${k}">Перейти к релизу</button><button class="btn" data-a="spxMoreSong" data-id="${k}">Статистика трека</button>` : ''}
    <button class="btn" data-a="mclose">Закрыть</button></div>`);
};
ACT2.spxMoreGo = d => { closeModal(); spGo(d.v, d.id); };
ACT2.spxMoreSong = d => { closeModal(); UI.ov = null; ACT2.song(d); };
const _spAppOpen = ACT2.appOpen;
ACT2.appOpen = d => { if (d.v === 'sp') { const u = spUI(); u.st = []; u.v = d.id ? 'single' : 'home'; u.a = d.id || null; u.base = 'home'; } _spAppOpen(d); };
