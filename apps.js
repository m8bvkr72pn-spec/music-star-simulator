/* MUSIC STAR SIMULATOR — приложения на весь экран: стриминг и соцсети (внутриигровая имитация) */
const SO = {
  ig: { n: 'Instagram', bg: '#000', ac: '#e1306c', on: '#fff', grad: 'linear-gradient(45deg,#f9ce34,#ee2a7b,#6228d7)', tabs: [['home', 'Лента'], ['create', '＋ Создать'], ['profile', 'Профиль'], ['stats', 'Статистика']] },
  tt: { n: 'TikTok', bg: '#000', ac: '#fe2c55', on: '#fff', grad: 'linear-gradient(90deg,#25f4ee,#fe2c55)', tabs: [['home', 'Для вас'], ['create', '＋'], ['profile', 'Профиль'], ['stats', 'Аналитика']] },
  yt: { n: 'YouTube', bg: '#0f0f0f', ac: '#ff0033', on: '#fff', grad: '#ff0033', tabs: [['home', 'Главная'], ['shorts', 'Shorts'], ['create', '＋'], ['profile', 'Канал'], ['stats', 'Студия']] },
  tg: { n: 'Telegram', bg: '#0e1621', ac: '#2aabee', on: '#fff', grad: '#2aabee', tabs: [['home', 'Канал'], ['stats', 'Статистика']] }
};
const APP_ORDER = [['sp', 'Spotify', '#1ed760', 'Sp'], ['am', 'Apple Music', '#fa2d48', 'Am'], ['sc', 'SoundCloud', '#ff5500', 'Sc'], ['ytm', 'YouTube Music', '#ff0033', 'Ym'], ['yt', 'YouTube', '#ff0033', 'Yt'], ['ig', 'Instagram', 'linear-gradient(135deg,#f9ce34,#ee2a7b,#6228d7)', 'Ig'], ['tt', 'TikTok', '#111', 'Tt'], ['tg', 'Telegram', '#2aabee', 'Tg'], ['ch', 'Chrome', '#fff', '<b style="color:#1a73e8">Ch</b>']];
const KIND_IC = { photo: '📷', snippet: '🎵', teaser: '⏳', live: '🔴', reply: '💬', challenge: '🔥', tgpost: '✉', vlog: '🎬', ad: '📣' };
const ago = d => { const n = S.day - d; return n <= 0 ? 'сегодня' : n === 1 ? 'вчера' : n < 7 ? n + ' дн. назад' : n < 30 ? Math.floor(n / 7) + ' нед. назад' : n < 365 ? Math.floor(n / 30) + ' мес. назад' : Math.floor(n / 365) + ' г. назад'; };
const handle = () => S.p.alias.toLowerCase().replace(/[^a-z0-9а-яіїєё_.]/gi, '_');
const soPosts = k => { S.posts.forEach(p => { if (!p.id) p.id = uid(); }); return S.posts.filter(p => p.plat === k); };
const shares = p => Math.round(p.views * (p.plat === 'tt' ? .006 : .002));
function thumb(p, ratio, big) {
  const s = p.song ? song(p.song) : null, h = p.hue != null ? +p.hue : hashN(p.id + p.text) % 360;
  return `<div class="so-th" style="aspect-ratio:${ratio};background:linear-gradient(160deg,hsl(${h} 60% 35%),hsl(${(h + 60) % 360} 70% 12%))">${s ? coverSVG(s, big ? 150 : 70) : `<span class="so-ic">${KIND_IC[p.t] || (p.kind === 'Реклама' ? '📣' : '✦')}</span>`}${big ? `<span class="so-cap">${esc(p.text)}</span>` : ''}</div>`;
}
const soStat = (ic, v) => `<span class="so-st"><i>${ic}</i>${v}</span>`;
const soNew = k => k === 'tg' ? '' : k !== 'tg' ? `<button class="so-btn" data-a="soTab" data-v="create">${k === 'ig' ? '＋ Новая публикация' : '＋ Новое видео'}</button>` : `<button class="so-btn" data-a="appPost" data-v="${k}">${k === 'tt' || k === 'yt' ? '＋ Новое видео' : k === 'tg' ? 'Написать в канал' : '＋ Новая публикация'}</button>`;
const soComments = p => p.cms.length ? p.cms.map(([hate, c], i) => `<div class="sa-cm"><b>${esc(TW_NICKS[(hashN(p.id) + i * 7) % TW_NICKS.length])}</b> ${esc(c)}</div>`).join('') : '<p class="small mut">Комментариев пока нет</p>';
const soOpen = p => `data-a="soOpen" data-id="${p.id}"`;

function soClips() { return released().filter(s => s.video).map(s => ({ clip: true, id: 'clip_' + s.id, s, title: `${S.p.alias} — ${s.title}${saFeat(s)} (${D.VIDEOS[s.video - 1].n})`, views: s.str.yt || 0, day: s.vday ?? s.rel, likes: Math.round((s.str.yt || 0) * .035), com: Math.round((s.str.yt || 0) * .002) })); }

const SO_SCR = {
  home(k, T) {
    const ps = soPosts(k);
    if (k === 'ig') return `<div class="so-stories"><button class="so-story so-raw" data-a="igType" data-v="teaser" data-go="1">${avatarSVG(S.p.av, 58)}<small>Твоя история ＋</small></button></div>${ps.length ? ps.slice(0, 20).map(p => `<div class="so-ig">
      <div class="row" style="gap:8px;padding:8px 12px">${avatarSVG(S.p.av, 30)}<span class="small"><b>${esc(handle())}</b><br><span class="mut">${esc(homeCity().n)}</span></span></div>
      <button class="so-raw" ${soOpen(p)}>${thumb(p, p.t === 'snippet' ? '4/5' : '1/1', true)}</button>
      <div class="so-pad"><div class="so-acts">${soStat('♡', short(p.likes))}${soStat('💬', short(p.com))}${soStat('➤', short(shares(p)))}${p.t === 'snippet' || p.t === 'live' ? soStat('▶', short(p.views)) : ''}</div>
      <p class="small"><b>${esc(handle())}</b> ${esc(p.text)}</p>${p.com ? `<button class="so-link" ${soOpen(p)}>Посмотреть все комментарии (${fmt(p.com)})</button>` : ''}<p class="note">${ago(p.day)}${p.viral ? ' · <b style="color:' + T.ac + '">в рекомендациях</b>' : ''}</p></div></div>`).join('') : `<div class="sa-pad">${saEmpty('Лента пуста', 'Сделай первую публикацию')}${soNew(k)}</div>`}`;
    if (k === 'tt') return ps.length ? `<div class="so-tt">${ps.slice(0, 15).map(p => { const s = p.song ? song(p.song) : null; return `<button class="so-ttv so-raw" ${soOpen(p)}>${thumb(p, '9/16', true)}<div class="so-side">${avatarSVG(S.p.av, 40)}${soStat('♥', short(p.likes))}${soStat('💬', short(p.com))}${soStat('↗', short(shares(p)))}</div><div class="so-bot"><b>@${esc(handle())}</b><span>${esc(p.text)}</span>${s ? `<small>♫ ${esc(s.title)} — ${esc(S.p.alias)}</small>` : `<small>♫ оригинальный звук — ${esc(S.p.alias)}</small>`}<small>▶ ${short(p.views)} · ${ago(p.day)}</small></div></button>`; }).join('')}</div>` : `<div class="sa-pad">${saEmpty('Видео нет', 'Сними первый ролик')}${soNew(k)}</div>`;
    if (k === 'yt') {
      const vids = soClips().concat(ps.filter(p => !['snippet', 'teaser'].includes(p.t))).sort((a, b) => b.day - a.day);
      return `<div class="sa-pad">${vids.length ? vids.map(v => `<button class="so-yt so-raw" ${v.clip ? `data-a="soOpen" data-id="${v.id}"` : soOpen(v)}><div style="position:relative">${v.clip ? `<div class="so-th" style="aspect-ratio:16/9;background:linear-gradient(135deg,hsl(${v.s.hue} 60% 35%),#000)">${coverSVG(v.s, 110)}</div>` : thumb(v, '16/9', true)}<span class="so-dur">${v.clip ? mmss(saDur(v.s.id)) : v.t === 'live' ? 'ЭФИР' : mmss(300 + hashN(v.id) % 900)}</span></div>
        <div class="row" style="gap:10px;align-items:flex-start;padding:10px 0 14px">${avatarSVG(S.p.av, 34)}<div style="flex:1;text-align:left"><b>${esc(v.clip ? v.title : v.text)}</b><div class="small mut">${esc(S.p.alias)} · ${short(v.views)} просмотров · ${ago(v.day)}</div></div></div></button>`).join('') : saEmpty('Видео нет', 'Сними клип в разделе «Релизы» или выложи влог')}${soNew(k)}</div>`;
    }
    // Telegram
    let last = -1;
    const msgs = ps.slice(0, 40).reverse().map(p => { const s = p.song ? song(p.song) : null, sep = p.day !== last ? `<div class="so-date">${dstr(p.day)}</div>` : ''; last = p.day;
      return `${sep}<button class="so-msg so-raw" ${soOpen(p)}><b style="color:${T.ac}">${esc(S.p.alias)}</b><span>${esc(p.text)}</span>${s ? `<div class="so-aud"><i style="background:${T.ac}">▶</i><span><b>${esc(s.title)}</b><small>${esc(S.p.alias)} · ${mmss(saDur(s.id))}</small></span></div>` : ''}<div class="so-react"><span>👍 ${short(p.likes)}</span>${p.likes > 30 ? `<span>🔥 ${short(p.likes * .3)}</span>` : ''}</div><small>👁 ${short(p.views)} · ${String(10 + hashN(p.id) % 12).padStart(2, '0')}:${String(hashN(p.id + 'm') % 60).padStart(2, '0')}</small></button>`; }).join('');
    return `<div class="so-tghd">${avatarSVG(S.p.av, 40)}<div><b>${esc(S.p.alias)} | official</b><small>${fmt(S.foll.tg)} подписчиков</small></div></div><div class="so-tgbody">${msgs || saEmpty('В канале пока тихо', 'Напиши первый пост внизу')}</div>${tgComposer(T)}`;
  },
  shorts(k, T) {
    const ps = soPosts(k).filter(p => ['snippet', 'teaser'].includes(p.t));
    return `<div class="sa-pad"><h1 class="sa-h1">Shorts</h1>${ps.length ? `<div class="so-grid g2">${ps.map(p => `<button class="so-raw so-cell" ${soOpen(p)}>${thumb(p, '9/16')}<span>▶ ${short(p.views)}</span></button>`).join('')}</div>` : saEmpty('Shorts нет', 'Выложи сниппет в Shorts')}${soNew(k)}</div>`;
  },
  profile(k, T) {
    const ps = soPosts(k), likes = ps.reduce((a, p) => a + p.likes, 0), clips = k === 'yt' ? soClips() : [];
    const ytViews = ps.reduce((a, p) => a + p.views, 0) + clips.reduce((a, c) => a + c.views, 0);
    const counts = k === 'ig' ? [['публикации', ps.length], ['подписчики', S.foll.ig], ['подписки', 120 + hashN(S.p.alias) % 300]] : k === 'tt' ? [['подписки', 80 + hashN(S.p.alias) % 200], ['подписчики', S.foll.tt], ['лайки', likes]] : [['подписчиков', S.foll.yt], ['видео', ps.length + clips.length], ['просмотров', ytViews]];
    const grid = k === 'yt' ? clips.concat(ps).sort((a, b) => b.day - a.day).map(v => `<button class="so-raw so-cell" ${v.clip ? `data-a="soOpen" data-id="${v.id}"` : soOpen(v)}>${v.clip ? `<div class="so-th" style="aspect-ratio:16/9;background:linear-gradient(135deg,hsl(${v.s.hue} 60% 35%),#000)">${coverSVG(v.s, 60)}</div>` : thumb(v, '16/9')}<span>${short(v.views)} просм.</span></button>`).join('')
      : ps.map(p => `<button class="so-raw so-cell" ${soOpen(p)}>${thumb(p, k === 'tt' ? '9/16' : '1/1')}${k === 'tt' || p.t === 'snippet' ? `<span>▶ ${short(p.views)}</span>` : ''}</button>`).join('');
    return `${k === 'yt' ? `<div class="so-banner" style="background:linear-gradient(120deg,hsl(${S.p.av.top ? hashN(S.p.av.top) % 360 : 270} 60% 30%),#000)"></div>` : ''}<div class="so-prof">${avatarSVG(S.p.av, 86)}<h2>${k === 'tt' ? '@' + esc(handle()) : esc(S.p.alias)}</h2>${k === 'yt' ? `<small class="mut">@${esc(handle())}</small>` : ''}
      <div class="so-cnt">${counts.map(([n, v]) => `<div><b>${short(v)}</b><small>${n}</small></div>`).join('')}</div>
      <p class="small">${esc(S.p.genre)} · ${esc(homeCity().n)}${released().length ? ` · новое: «${esc(released().slice().sort((a, b) => b.rel - a.rel)[0].title)}»` : ''}</p>${soNew(k)}</div>
      <div class="so-grid ${k === 'yt' ? 'g2' : 'g3'}">${grid || ''}</div>${grid ? '' : `<div class="sa-pad">${saEmpty('Пока пусто', 'Публикации появятся здесь')}</div>`}`;
  },
  stats(k, T) {
    const ps = soPosts(k), vh = ((S.vh && S.vh[k]) || []).slice(-30), v30 = vh.reduce((a, b) => a + b, 0), g30 = ps.filter(p => p.day > S.day - 30).reduce((a, p) => a + (p.gain || 0), 0);
    const top = ps.slice().sort((a, b) => b.views - a.views).slice(0, 5), mon = ps.reduce((a, p) => a + (p.money || 0), 0);
    return `<div class="sa-pad"><h1 class="sa-h1" style="font-size:20px">${{ ig: 'Профессиональная панель', tt: 'Аналитика', yt: 'Творческая студия', tg: 'Статистика канала' }[k]}</h1>
      <div class="sa-grid"><div><small>Просмотры за 30 дней</small><b>${short(v30)}</b></div><div><small>${k === 'yt' || k === 'tg' ? 'Подписчики' : 'Подписчики'}</small><b>${short(S.foll[k])}</b></div><div><small>Новые подписчики (30 дн.)</small><b style="color:#34d399">+${short(g30)}</b></div><div><small>Заработано</small><b style="color:#34d399">${smoney(mon)}</b></div></div>
      <h3 class="sa-h3">Просмотры по дням</h3>${lineChart(vh, T.ac, 110)}
      <h3 class="sa-h3">Лучшие публикации</h3>${top.length ? top.map(p => `<button class="sa-row" ${soOpen(p)}><div style="width:44px;flex:none">${thumb(p, '1/1')}</div><span class="sa-t"><b>${esc(p.text)}</b><small>${esc(p.kind)} · ${ago(p.day)}</small></span><span class="sa-v">${short(p.views)}</span></button>`).join('') : saEmpty('Нет данных', 'Статистика появится после первой публикации')}</div>`;
  },
  post(k, T) {
    const id = UI.soPost;
    if (id && id.startsWith('clip_')) {
      const v = soClips().find(c => c.id === id); if (!v) return SO_SCR.home(k, T);
      const np = UI.np && UI.np.id === v.s.id;
      return `<div class="so-player">${coverSVG(v.s, 150)}<button class="sa-play big" data-a="${np && !UI.np.paused ? 'saPause' : 'saPlay'}" data-id="${v.s.id}" style="background:${T.ac};color:#fff" aria-label="Смотреть">${np && !UI.np.paused ? '❚❚' : '▶'}</button></div>
        <div class="sa-pad"><h2 style="margin:0;font-size:17px">${esc(v.title)}</h2><p class="small mut">${fmt(v.views)} просмотров · ${ago(v.day)}</p>
        <div class="so-acts">${soStat('👍', short(v.likes))}${soStat('💬', short(v.com))}${soStat('↗', short(v.views * .002))}</div>
        <div class="row" style="gap:10px;margin:12px 0">${avatarSVG(S.p.av, 36)}<div><b>${esc(S.p.alias)}</b><div class="small mut">${short(S.foll.yt)} подписчиков</div></div></div>
        <h3 class="sa-h3">Просмотры клипа за 30 дней</h3>${lineChart((v.s.hist || []).slice(-30).map(x => x * (v.s.ps.yt || 0)), T.ac, 100)}
        <button class="sa-more" data-a="song" data-id="${v.s.id}">Статистика трека</button></div>`;
    }
    const p = S.posts.find(x => x.id === id); if (!p) return SO_SCR.home(k, T);
    const s = p.song ? song(p.song) : null;
    return `<div class="sa-pad">${thumb(p, k === 'tt' ? '9/16' : k === 'yt' ? '16/9' : '1/1', true)}
      <div class="row" style="gap:8px;margin:12px 0 6px">${avatarSVG(S.p.av, 34)}<div><b>${esc(k === 'tg' ? S.p.alias : handle())}</b><div class="note">${dstr(p.day)} · ${esc(p.kind)}${p.viral ? ` · <b style="color:${T.ac}">вирусное</b>` : ''}</div></div></div>
      <p>${esc(p.text)}</p>${s ? `<button class="sa-row" data-a="appOpen" data-v="sp" data-id="${s.id}">${coverSVG(s, 40)}<span class="sa-t"><b>♫ ${esc(s.title)}</b><small>${s.st === 'rel' ? 'Слушать в Spotify' : 'Трек ещё не вышел'}</small></span></button>` : ''}
      <div class="sa-grid" style="margin-top:10px"><div><small>Просмотры</small><b>${fmt(p.views)}</b></div><div><small>За сегодня</small><b style="color:#34d399">+${fmt(p.dv || 0)}</b></div><div><small>${k === 'tg' ? 'Реакции' : 'Лайки'}</small><b>${short(p.likes)}</b></div><div><small>Новые подписчики</small><b>+${short(p.gain || 0)}</b></div></div>
      ${p.h && p.h.length > 1 ? `<h3 class="sa-h3">Рост просмотров</h3>${lineChart(p.h, T.ac, 90)}` : ''}
      <h3 class="sa-h3">Комментарии · ${short(p.com)}</h3>${soComments(p)}</div>`;
  }
};
function socialApp(k, full) {
  const T = SO[k];
  if (!UI.so || UI.so.app !== k) UI.so = { app: k, tab: k === 'tg' ? 'chats' : 'home', back: [] };
  const scr = UI.so.tab;
  const title = k === 'ig' ? `<b class="so-logo" style="background:${T.grad};-webkit-background-clip:text;background-clip:text;color:transparent">Instagram</b>` : k === 'tt' ? `<b class="so-logo" style="background:${T.grad};-webkit-background-clip:text;background-clip:text;color:transparent">TikTok</b>` : `<b class="so-logo" style="color:${T.ac}">${T.n}</b>`;
  return `<div class="sa so-${k}" style="background:${T.bg};--ac:${T.ac}"><div class="sa-top"><button data-a="${UI.so.back.length ? 'soBack' : full ? 'appClose' : 'phoneapp'}" data-v="home" aria-label="Назад">‹</button>${title}<span class="note">имитация</span></div>
    <div class="sa-body">${SO_SCR[scr](k, T)}</div>${UI.np ? streamMini(T) : ''}
    <nav class="sa-nav">${T.tabs.map(([t, n]) => `<button class="${scr === t ? 'on' : ''}" data-a="soTab" data-v="${t}" style="${scr === t ? `color:${k === 'tt' || k === 'ig' ? '#fff' : T.ac}` : ''}">${n}</button>`).join('')}</nav></div>`;
}
ACT2.soTab = d => { UI.so.tab = d.v; UI.so.back = []; render(); };
ACT2.soOpen = d => { UI.so.back.push([UI.so.tab, UI.soPost]); UI.so.tab = 'post'; UI.soPost = d.id; render(); };
ACT2.soBack = () => { const b = UI.so.back.pop(); if (b) { UI.so.tab = b[0]; UI.soPost = b[1]; } render(); };
ACT2.appPost = d => { UI.ov = null; UI.tab.soc = d.v; go('social'); };

/* ---------- полноэкранный режим ---------- */
function appOverlay() {
  const k = UI.ov; if (!k) return '';
  return `<div class="ov" id="ov" role="dialog" aria-label="${k === 'ch' ? 'Chrome' : SA[k] ? SA[k].n : SO[k].n}">${k === 'ch' ? chromeApp(true) : SA[k] ? streamApp(k, true) : socialApp(k, true)}</div>`;
}
const ovKey = () => UI.ov === 'ch' ? ['ch', UI.ch.site, UI.ch.id, UI.ch.q, UI.ch.hist.length].join('|') : UI.ov === 'sp' && UI.spx ? ['sp', UI.spx.v, UI.spx.a].join('|') : UI.ov ? [UI.ov, SA[UI.ov] ? UI.sa && UI.sa.tab + UI.saSong + UI.saAlb + UI.saChart : UI.so && UI.so.tab + UI.soPost].join('|') : '';
ACT2.appOpen = d => {
  UI.ov = d.v;
  if (d.v === 'ch') { UI.ch = { site: d.site || 'home', id: d.id || '', q: '', cap: '', hist: [] }; }
  else if (SA[d.v]) { UI.sa = { app: d.v, tab: d.id ? 'track' : 'home', back: [] }; if (d.id) UI.saSong = d.id; }
  else UI.so = { app: d.v, tab: d.v === 'tg' ? 'chats' : 'home', back: [] };
  closeModal(); render();
};
ACT2.appClose = () => { UI.ov = null; render(); };

/* ---------- раздел «Приложения» ---------- */
VIEWS.apps = () => `<div class="sec-h"><div><h1>Приложения</h1><p>Открывай стриминги и соцсети на весь экран — как настоящие приложения. Все цифры — твоя статистика в игре.</p></div></div>
  <div class="card"><div class="lapps">${APP_ORDER.map(([k, n, c, t]) => { const v = k === 'ch' ? 'браузер · SnipZone' : SA[k] ? short(saML(k)) + ' слуш./мес.' : short(S.foll[k]) + ' подписчиков'; return `<button class="lapp" data-a="appOpen" data-v="${k}"><i style="background:${c}">${t}</i><b>${n}</b><small>${v}</small></button>`; }).join('')}</div>
  <p class="note" style="margin-top:12px">Внутриигровая имитация сервисов: без настоящих логотипов и данных. Другие исполнители в чартах — вымышленные.</p></div>`;

/* ---------- создание публикаций: Instagram, TikTok, YouTube ---------- */
const PC = {
  ig: { h: 'Новая публикация', types: [['photo', 'Публикация', 'Фото в ленту'], ['snippet', 'Reels', 'Короткое видео со сниппетом трека — вирусится чаще всего'], ['teaser', 'История', 'Тизер невыпущенного трека: даёт пре-сейвы'], ['live', 'Эфир', 'Прямой эфир: донаты и репутация'], ['reply', 'Ответы', 'Ответить фанатам в директе'], ['ad', 'Реклама', 'Платное продвижение аккаунта или трека']], cap: 'Подпись', go: 'Поделиться', ratio: t => t === 'snippet' || t === 'teaser' ? '9/16' : '1/1', tag: { teaser: 'История', snippet: 'Reels', live: 'LIVE' } },
  tt: { h: 'Новое видео', types: [['snippet', 'Видео', 'Ролик под звук твоего трека — главный шанс на вирусность'], ['challenge', 'Челлендж', 'Платишь креаторам 3 000 ₴ — шанс вирусности ×2,5'], ['teaser', 'Тизер', 'Анонс невыпущенного трека: даёт пре-сейвы'], ['live', 'LIVE', 'Прямой эфир с подарками от зрителей'], ['ad', 'Продвижение', 'Платное продвижение ролика или аккаунта']], cap: 'Описание и хэштеги', go: 'Опубликовать', ratio: () => '9/16', tag: { challenge: '#челлендж', teaser: 'Скоро', live: 'LIVE' } },
  tg: { h: 'Сообщение', types: [['tgpost', 'Пост', 'Пост в канал'], ['teaser', 'Анонс', 'Анонс невыпущенного трека: даёт пре-сейвы'], ['reply', 'Чат', 'Пообщаться с фанатами в чате канала: +репутация'], ['ad', 'Реклама', 'Реклама канала в других каналах']], cap: 'Сообщение', go: 'Отправить', ratio: () => '1/1', tag: {} },
  yt: { h: 'Загрузить видео', types: [['vlog', 'Видео', 'Длинное видео: влог или закулисье. Монетизация с просмотров'], ['snippet', 'Shorts', 'Короткий ролик со сниппетом трека'], ['teaser', 'Тизер', 'Тизер невыпущенного трека: даёт пре-сейвы'], ['live', 'Трансляция', 'Прямой эфир с донатами'], ['ad', 'Реклама', 'Реклама канала или трека']], cap: 'Название видео', go: 'Опубликовать', ratio: t => t === 'snippet' ? '9/16' : '16/9', tag: { snippet: 'Shorts', teaser: 'Премьера скоро', live: 'В ЭФИРЕ' } }
};
const PC_FILTERS = [['Обычный', null], ['Неон', 285], ['Закат', 18], ['Океан', 205], ['Лес', 140], ['Ночь', 245]];
const PC_NEED = ['snippet', 'teaser', 'challenge'];
const pcDef = k => ({ k, t: PC[k].types[0][0], song: '', cap: '', hue: '', budget: 5000 });
const pcOf = k => { if (!UI.pc || UI.pc.k !== k) UI.pc = pcDef(k); return UI.pc; };
function pcAuto(k, t, s) {
  const n = s ? s.title : '';
  return { photo: 'Подпись придумается сама', snippet: s ? `Кусочек «${n}»…` : 'Выбери трек', teaser: s ? `«${n}» — скоро…` : 'Выбери невыпущенный трек', challenge: s ? `Челлендж под «${n}»` : 'Выбери трек', live: 'Прямой эфир', reply: 'Отвечаю на ваши вопросы', vlog: 'Название придумается само', ad: s ? `Промо «${n}»` : 'Промо-кампания аккаунта' }[t];
}
SO_SCR.create = (k, T) => {
  const P = PC[k], c = pcOf(k), def = POSTS[k].find(x => x[0] === c.t), en = def ? def[2] : 0, songs = S.songs.filter(s => s.st !== 'deleted');
  const opts = c.t === 'teaser' ? songs.filter(s => s.st !== 'rel') : songs;
  if (c.song && !opts.some(s => s.id === c.song)) c.song = '';
  const s = c.song ? song(c.song) : null, h = c.hue !== '' ? +c.hue : 300, auto = pcAuto(k, c.t, s);
  const cost = c.t === 'challenge' ? 3000 : c.t === 'ad' ? +c.budget || 0 : 0;
  const why = PC_NEED.includes(c.t) && !s ? 'Выбери трек' : c.t === 'ad' && cost < 500 ? 'Минимальный бюджет 500 ₴' : S.money < cost ? 'Не хватает денег' : c.t !== 'ad' && S.energy < en ? 'Не хватает энергии — пропусти день или купи энергетик' : '';
  const tag = P.tag[c.t], noCap = ['live', 'reply'].includes(c.t);
  return `<div class="sa-pad"><h1 class="sa-h1" style="font-size:20px">${P.h}</h1>
    <div class="sa-chips">${P.types.map(([t, n]) => `<button class="${c.t === t ? 'on' : ''}" data-a="pcType" data-v="${t}" style="${c.t === t ? 'background:#fff;color:#000' : ''}">${n}</button>`).join('')}</div>
    <p class="small mut" style="margin:8px 0 12px">${P.types.find(x => x[0] === c.t)[2]}${c.t === 'ad' ? '' : ` · энергия: ${en} (у тебя ${Math.round(S.energy)})`}${cost && c.t !== 'ad' ? ` · ${money(cost)}` : ''}</p>
    <div class="so-prev so-prev-${k}" style="aspect-ratio:${P.ratio(c.t)};background:linear-gradient(160deg,hsl(${h} 60% 35%),hsl(${(h + 60) % 360} 70% 12%))">${s ? coverSVG(s, 140) : `<span class="so-ic">${KIND_IC[c.t] || '✦'}</span>`}<span class="so-cap" id="pc-prev">${esc(c.cap || auto)}</span>${tag ? `<span class="so-tag" style="${c.t === 'live' ? 'background:' + T.ac : ''}">${tag}</span>` : ''}${k === 'tt' && s ? `<span class="so-snd">♫ ${esc(s.title)} — ${esc(S.p.alias)}</span>` : ''}${k === 'yt' && c.t === 'vlog' ? `<span class="so-dur">${mmss(420 + h * 2)}</span>` : ''}</div>
    ${noCap ? '' : `<div class="so-filters">${PC_FILTERS.map(([n, v]) => { const hh = v == null ? 300 : v; return `<button class="${String(c.hue) === String(v ?? '') ? 'on' : ''}" data-a="pcHue" data-v="${v ?? ''}"><i style="background:linear-gradient(160deg,hsl(${hh} 60% 40%),hsl(${(hh + 60) % 360} 70% 15%))"></i>${n}</button>`; }).join('')}</div>`}
    <div class="so-form">
      <label>${k === 'tt' ? 'Звук' : 'Трек'}${PC_NEED.includes(c.t) ? ' (обязательно)' : ''}${sel('pc', 'song', [['', c.t === 'teaser' && !opts.length ? 'Нет невыпущенных треков' : k === 'tt' ? 'Оригинальный звук' : 'Без трека']].concat(opts.map(x => [x.id, `${x.title} (${x.st === 'rel' ? 'вышел' : x.st === 'sched' ? 'запланирован' : 'черновик'})`])), c.song)}</label>
      ${noCap ? '' : `<label>${P.cap}<textarea id="pc-cap" data-f="pc.cap" maxlength="${k === 'yt' ? 100 : 150}" rows="2" placeholder="${esc(auto)}">${esc(c.cap)}</textarea></label>`}
      ${c.t === 'ad' ? `<label>Бюджет, ₴<input id="pc-budget" type="number" min="500" step="500" data-f="pc.budget" value="${esc(c.budget)}"></label>` : ''}
    </div>
    <button class="so-btn" data-a="pcPublish" ${why ? 'disabled' : ''} style="${why ? 'opacity:.45' : ''}">${c.t === 'live' ? 'Начать эфир' : c.t === 'ad' ? `Запустить рекламу · ${money(cost)}` : P.go}</button>
    ${why ? `<p class="small" style="color:#f43f5e;text-align:center">${why}</p>` : ''}
    <p class="note" style="margin-top:8px">Просмотры продолжают расти после публикации: ${{ ig: 'в Instagram — около недели', tt: 'в TikTok — до 3 недель, ролик может выстрелить позже', yt: 'на YouTube — до месяца' }[k]}.</p></div>`;
};
FORM_UPD.pc = key => {
  if (key === 'cap') { const el = $('#pc-prev'); if (el) el.textContent = UI.pc.cap || $('#pc-cap').placeholder; }
  else if (key === 'song') render();
  else if (key === 'budget') { clearTimeout(UI._pcb); UI._pcb = setTimeout(() => { render(); const e = $('#pc-budget'); if (e) e.focus(); }, 500); }
};
ACT2.pcType = d => { const c = pcOf(UI.so.app); c.t = d.v; if (d.go) { UI.so.back = []; UI.so.tab = 'create'; } render(); };
ACT2.igType = ACT2.pcType;
ACT2.pcHue = d => { UI.pc.hue = d.v; render(); };
ACT2.pcPublish = () => {
  const k = UI.so.app, c = pcOf(k), first = S.posts[0], sf = { ...UI.sf };
  UI.sf.song = c.song; UI.sf.budget = +c.budget || 0;
  ACT2.post({ t: c.t, plat: k });
  UI.sf.song = sf.song; UI.sf.budget = sf.budget;
  const p = S.posts[0];
  if (p && p !== first) {
    if (c.cap && c.cap.trim() && (k === 'tg' || !['live', 'reply'].includes(c.t))) p.text = c.cap.trim().slice(0, k === 'tg' ? 400 : 150);
    if (c.hue !== '') p.hue = +c.hue;
    if (!p.id) p.id = uid();
    UI.pc = pcDef(k);
    if (k === 'tg') { save(); render(); const sc = $('#ov') || $('.phone .scr'); if (sc) sc.scrollTop = sc.scrollHeight; return; }
    UI.so.back = [['profile', null]]; UI.so.tab = 'post'; UI.soPost = p.id;
    save(); render();
  }
};
function tgComposer(T) {
  const c = pcOf('tg'), def = POSTS.tg.find(x => x[0] === c.t), en = def ? def[2] : 0, songs = S.songs.filter(s => s.st !== 'deleted');
  const opts = c.t === 'teaser' ? songs.filter(s => s.st !== 'rel') : songs;
  if (c.song && !opts.some(s => s.id === c.song)) c.song = '';
  const s = c.song ? song(c.song) : null, cost = c.t === 'ad' ? +c.budget || 0 : 0;
  const ph = { tgpost: 'Сообщение…', teaser: s ? `«${s.title}» — скоро. Сохраняй заранее!` : 'Прикрепи невыпущенный трек', reply: 'Отвечаю на ваши вопросы и сообщения', ad: 'Текст рекламного поста' }[c.t];
  const why = c.t === 'teaser' && !s ? 'Прикрепи невыпущенный трек' : c.t === 'ad' && cost < 500 ? 'Минимальный бюджет 500 ₴' : S.money < cost ? 'Не хватает денег' : c.t !== 'ad' && S.energy < en ? 'Не хватает энергии' : '';
  return `<div class="so-tgin"><div class="sa-chips">${PC.tg.types.map(([t, n]) => `<button class="${c.t === t ? 'on' : ''}" data-a="pcType" data-v="${t}" style="${c.t === t ? `background:${T.ac}` : ''}">${n}</button>`).join('')}<span class="small mut" style="background:none;padding:6px 2px">${c.t === 'ad' ? 'бюджет' : 'энергия ' + en}</span></div>
    ${s ? `<div class="so-aud so-att"><i style="background:${T.ac}">♫</i><span><b>${esc(s.title)}</b><small>${s.st === 'rel' ? 'аудио' : 'тизер трека'}</small></span><button data-a="tgDetach" aria-label="Открепить трек">✕</button></div>` : ''}
    <div class="so-tgrow"><label class="so-clip" title="Прикрепить трек">📎${sel('pc', 'song', [['', c.t === 'teaser' && !opts.length ? 'Нет невыпущенных треков' : 'Без трека']].concat(opts.map(x => [x.id, x.title + (x.st === 'rel' ? '' : ' (не вышел)')])), c.song)}</label>
      <textarea id="pc-cap" data-f="pc.cap" maxlength="400" rows="1" placeholder="${esc(ph)}">${esc(c.cap)}</textarea>
      ${c.t === 'ad' ? `<input id="pc-budget" class="so-bud" type="number" min="500" step="500" data-f="pc.budget" value="${esc(c.budget)}" aria-label="Бюджет, ₴">` : ''}
      <button class="so-send" data-a="pcPublish" ${why ? 'disabled' : ''} style="background:${T.ac}" aria-label="Отправить">➤</button></div>
    ${why ? `<p class="small" style="color:#f43f5e;margin:4px 0 0">${why}</p>` : ''}</div>`;
}
ACT2.tgDetach = () => { UI.pc.song = ''; render(); };
