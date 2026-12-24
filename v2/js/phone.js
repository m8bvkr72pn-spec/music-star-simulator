/* MUSIC STAR SIMULATOR — виртуальный смартфон и приложения */
'use strict';

const ACT = {};            // обработчики кликов: data-act
const P = {open: false, app: null, view: 'main', arg: null, stack: [], nc: false, sheet: null, f: {}, szState: 'idle', szRes: null};

/* ---------- иконки ---------- */
const I = (d, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${extra}>${d}</svg>`;
const IC = {
  home: I('<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>'),
  mic: I('<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v4M8 22h8"/>'),
  disc: I('<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/>'),
  ticket: I('<path d="M3 8a2 2 0 002-2h14a2 2 0 002 2v2a2 2 0 000 4v2a2 2 0 01-2 2H5a2 2 0 01-2-2v-2a2 2 0 000-4z"/><path d="M13 6v12" stroke-dasharray="2 2"/>'),
  life: I('<path d="M12 21s-7-4.5-9.5-9A5.5 5.5 0 0112 6a5.5 5.5 0 019.5 6c-2.5 4.5-9.5 9-9.5 9z"/>'),
  wallet: I('<rect x="2" y="6" width="20" height="14" rx="3"/><path d="M16 13h2M2 10h20"/>'),
  trophy: I('<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 01-10 0z"/><path d="M17 5h3v2a3 3 0 01-3 3M7 5H4v2a3 3 0 003 3"/>'),
  phone: I('<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>'),
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15a1 1 0 001.5.86l12-7.5a1 1 0 000-1.72l-12-7.5A1 1 0 007 4.5z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>',
  plus: I('<path d="M12 5v14M5 12h14"/>'), plusSq: I('<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M12 8v8M8 12h8"/>'),
  back: I('<path d="M15 18l-6-6 6-6"/>'), close: I('<path d="M18 6L6 18M6 6l12 12"/>'), check: I('<path d="M20 6L9 17l-5-5"/>'),
  search: I('<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>'),
  heart: I('<path d="M12 21s-7-4.5-9.5-9A5.5 5.5 0 0112 6a5.5 5.5 0 019.5 6c-2.5 4.5-9.5 9-9.5 9z"/>'),
  heartF: '<svg viewBox="0 0 24 24" fill="#ff3040"><path d="M12 21s-7-4.5-9.5-9A5.5 5.5 0 0112 6a5.5 5.5 0 019.5 6c-2.5 4.5-9.5 9-9.5 9z"/></svg>',
  comment: I('<path d="M21 12a8 8 0 01-11.6 7.1L3 21l1.9-6.4A8 8 0 1121 12z"/>'),
  share: I('<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>'), bookmark: I('<path d="M6 3h12v18l-6-4-6 4z"/>'),
  gear: I('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 01-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 010-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 014 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 010 4h-.1a1.7 1.7 0 00-1.5 1z"/>'),
  bell: I('<path d="M18 8a6 6 0 00-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 01-3.4 0"/>'),
  user: I('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/>'),
  chart: I('<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>'),
  cal: I('<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
  send: I('<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>'),
  repost: I('<path d="M17 1l4 4-4 4"/><path d="M3 11V9a4 4 0 014-4h14M7 23l-4-4 4-4"/><path d="M21 13v2a4 4 0 01-4 4H3"/>'),
  eye: I('<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>'),
  music: I('<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>'),
  video: I('<rect x="2" y="5" width="15" height="14" rx="3"/><path d="M17 10l5-3v10l-5-3z"/>'),
  grid: I('<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>'),
  reel: I('<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M3 8h18M8 3l3 5M14 3l3 5"/><path d="M10 12v5l4-2.5z" fill="currentColor"/>'),
  fire: I('<path d="M12 22c4 0 7-3 7-7 0-5-5-7-5-12-3 2-5 5-5 8-1-1-2-2-2-4-2 2-2 5-2 8 0 4 3 7 7 7z"/>'),
  money: I('<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/>'),
  globe: I('<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 010 20M12 2a15 15 0 000 20"/>'),
  star: I('<path d="M12 2l3 7 7 .6-5.3 4.7 1.6 7.2L12 17.8 5.7 21.5l1.6-7.2L2 9.6 9 9z"/>'),
  lib: I('<path d="M4 3v18M9 3v18M14 4l6 16"/>'),
  ff: I('<path d="M13 19l9-7-9-7zM2 19l9-7-9-7z"/>'), fwd: I('<path d="M5 4l10 8-10 8zM19 5v14"/>'),
  more: I('<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>')
};
const BIG_PLUS = '<svg viewBox="0 0 48 32"><rect x="0" y="2" width="40" height="28" rx="8" fill="#25f4ee"/><rect x="8" y="2" width="40" height="28" rx="8" fill="#fe2c55"/><rect x="4" y="2" width="40" height="28" rx="8" fill="#fff"/><path d="M24 9v14M17 16h14" stroke="#000" stroke-width="3.2" stroke-linecap="round"/></svg>';

/* Иконки приложений: оригинальные, по мотивам */
const APP_ICONS = {
  ig: `<svg viewBox="0 0 60 60"><defs><radialGradient id="aig" cx=".3" cy="1.05" r="1.2"><stop offset="0" stop-color="#fdd56b"/><stop offset=".25" stop-color="#fa7e1e"/><stop offset=".55" stop-color="#d62976"/><stop offset=".8" stop-color="#962fbf"/><stop offset="1" stop-color="#4f5bd5"/></radialGradient></defs><rect width="60" height="60" fill="url(#aig)"/><rect x="14" y="14" width="32" height="32" rx="10" fill="none" stroke="#fff" stroke-width="3.6"/><circle cx="30" cy="30" r="7.5" fill="none" stroke="#fff" stroke-width="3.6"/><circle cx="39.5" cy="20.5" r="2.2" fill="#fff"/></svg>`,
  tt: `<svg viewBox="0 0 60 60"><rect width="60" height="60" fill="#000"/><g transform="translate(1.5 1)"><path d="M33 13v22a7 7 0 11-7-7" fill="none" stroke="#25f4ee" stroke-width="5" stroke-linecap="round"/><path d="M33 13c1 5 4 8 9 8.5" fill="none" stroke="#25f4ee" stroke-width="5" stroke-linecap="round"/></g><g transform="translate(-1.5 -1)"><path d="M33 13v22a7 7 0 11-7-7" fill="none" stroke="#fe2c55" stroke-width="5" stroke-linecap="round"/><path d="M33 13c1 5 4 8 9 8.5" fill="none" stroke="#fe2c55" stroke-width="5" stroke-linecap="round"/></g><path d="M33 13v22a7 7 0 11-7-7" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M33 13c1 5 4 8 9 8.5" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>`,
  tg: `<svg viewBox="0 0 60 60"><defs><linearGradient id="atg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#37bbfe"/><stop offset="1" stop-color="#007dbb"/></linearGradient></defs><rect width="60" height="60" fill="url(#atg)"/><path d="M13 29l30-12c1.5-.5 2.6.4 2.2 2.4l-5 23.6c-.4 1.7-1.4 2.1-2.8 1.3l-7.6-5.6-3.7 3.5c-.4.4-.8.8-1.6.8l.6-7.8 14-12.7c.6-.6-.1-.9-1-.3L19.8 33.5l-7.5-2.3c-1.6-.5-1.7-1.6.7-2.2z" fill="#fff"/></svg>`,
  yt: `<svg viewBox="0 0 60 60"><rect width="60" height="60" fill="#fff"/><rect x="9" y="16" width="42" height="28" rx="9" fill="#ff0033"/><path d="M26 23.5v13l11-6.5z" fill="#fff"/></svg>`,
  x: `<svg viewBox="0 0 60 60"><rect width="60" height="60" fill="#000"/><path d="M16 15h8.5l20 30H36z" fill="#fff"/><path d="M42.5 15L18 45" stroke="#fff" stroke-width="3.4"/></svg>`,
  spotify: `<svg viewBox="0 0 60 60"><rect width="60" height="60" fill="#121212"/><circle cx="30" cy="30" r="19" fill="#1ed760"/><path d="M19.5 24.5c7-2.2 15-1.6 21.5 2M21 30.5c5.8-1.6 12-1 17.2 1.7M22.5 36c4.6-1.1 9-.7 13 1.3" stroke="#121212" stroke-width="3.2" stroke-linecap="round" fill="none"/></svg>`,
  apple: `<svg viewBox="0 0 60 60"><defs><linearGradient id="aam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fb5c74"/><stop offset="1" stop-color="#fa233b"/></linearGradient></defs><rect width="60" height="60" fill="url(#aam)"/><path d="M25 41V20l16-3.5v20" fill="none" stroke="#fff" stroke-width="3.4" stroke-linejoin="round"/><circle cx="21.5" cy="41" r="4.5" fill="#fff"/><circle cx="37.5" cy="37" r="4.5" fill="#fff"/></svg>`,
  sc: `<svg viewBox="0 0 60 60"><defs><linearGradient id="asc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8800"/><stop offset="1" stop-color="#ff3300"/></linearGradient></defs><rect width="60" height="60" fill="url(#asc)"/><path d="M27 23a10 10 0 0119 5.5h1a5.5 5.5 0 010 11H27z" fill="#fff"/>${[10, 13.5, 17, 20.5, 24].map((x, i) => `<rect x="${x}" y="${32 - i * 2}" width="2" height="${8 + i * 2}" rx="1" fill="#fff"/>`).join('')}</svg>`,
  shazam: `<svg viewBox="0 0 60 60"><defs><linearGradient id="asz" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1b8cff"/><stop offset="1" stop-color="#0a5cff"/></linearGradient></defs><rect width="60" height="60" fill="url(#asz)"/><circle cx="30" cy="30" r="17" fill="#fff"/><path d="M27 21.5l-6 6a3.5 3.5 0 000 5l3.5 3.5M33 38.5l6-6a3.5 3.5 0 000-5L35.5 24" stroke="#0a6cff" stroke-width="3.6" stroke-linecap="round" fill="none"/></svg>`,
  news: `<svg viewBox="0 0 60 60"><defs><linearGradient id="anw" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f43f5e"/><stop offset="1" stop-color="#a855f7"/></linearGradient></defs><rect width="60" height="60" fill="url(#anw)"/><rect x="14" y="15" width="32" height="30" rx="4" fill="#fff"/><rect x="18" y="19" width="12" height="10" rx="1.5" fill="#a855f7"/><path d="M33 20h9M33 25h9M18 33h24M18 38h18" stroke="#f43f5e" stroke-width="2.4" stroke-linecap="round"/></svg>`,
  msgs: `<svg viewBox="0 0 60 60"><defs><linearGradient id="ams" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a855f7"/><stop offset="1" stop-color="#6d28d9"/></linearGradient></defs><rect width="60" height="60" fill="url(#ams)"/><path d="M30 15c-9.4 0-17 6.3-17 14 0 4.3 2.4 8.2 6.2 10.8L17.5 46l7.6-3.6c1.6.4 3.2.6 4.9.6 9.4 0 17-6.3 17-14s-7.6-14-17-14z" fill="#fff"/></svg>`,
  bank: `<svg viewBox="0 0 60 60"><rect width="60" height="60" fill="#0f0f17"/><rect x="11" y="18" width="38" height="25" rx="5" fill="url(#abk)"/><defs><linearGradient id="abk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7c3aed"/><stop offset="1" stop-color="#ec4899"/></linearGradient></defs><rect x="11" y="24" width="38" height="4" fill="#0f0f17" opacity=".5"/><rect x="15" y="34" width="10" height="3" rx="1.5" fill="#fff"/></svg>`,
  cal: () => { const d = S ? dateOf(S.day) : new Date(); return `<svg viewBox="0 0 60 60"><rect width="60" height="60" fill="#fff"/><text x="30" y="20" text-anchor="middle" font-size="10" font-weight="700" fill="#ff3b30" font-family="Manrope">${WEEKDAYS[d.getUTCDay()].toUpperCase()}</text><text x="30" y="46" text-anchor="middle" font-size="27" font-weight="500" fill="#000" font-family="Manrope">${d.getUTCDate()}</text></svg>`; },
  settings: `<svg viewBox="0 0 60 60"><defs><linearGradient id="ast" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ca3af"/><stop offset="1" stop-color="#4b5563"/></linearGradient></defs><rect width="60" height="60" fill="url(#ast)"/><g transform="translate(30 30)" fill="#1f2937">${Array.from({length: 8}, (_, i) => `<rect x="-3.5" y="-19" width="7" height="9" rx="2" transform="rotate(${i * 45})"/>`).join('')}<circle r="13"/></g><circle cx="30" cy="30" r="6" fill="#9ca3af"/></svg>`,
  studio: `<svg viewBox="0 0 60 60"><defs><linearGradient id="asd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#22d3ee"/><stop offset="1" stop-color="#6366f1"/></linearGradient></defs><rect width="60" height="60" fill="url(#asd)"/><rect x="24" y="12" width="12" height="22" rx="6" fill="#fff"/><path d="M18 28a12 12 0 0024 0M30 40v8M23 48h14" stroke="#fff" stroke-width="3.2" stroke-linecap="round" fill="none"/></svg>`,
  camera: ''
};
const APPS = [
  {id: 'ig', n: 'Instagram'}, {id: 'tt', n: 'TikTok'}, {id: 'tg', n: 'Telegram'}, {id: 'yt', n: 'YouTube'},
  {id: 'x', n: 'X'}, {id: 'spotify', n: 'Spotify'}, {id: 'apple', n: 'Музыка'}, {id: 'sc', n: 'SoundCloud'},
  {id: 'shazam', n: 'Shazam'}, {id: 'news', n: 'Новости'}, {id: 'studio', n: 'Студия'}, {id: 'cal', n: 'Календарь'},
  {id: 'bank', n: 'Банк'}, {id: 'settings', n: 'Настройки'}
];
const DOCK = ['msgs', 'spotify', 'ig', 'tt'];
const appIcon = id => { let v = APP_ICONS[id]; v = typeof v === 'function' ? v() : v; if (!v) return ''; const k = sid('i'); return v.replace(/id="(\w+)"/g, 'id="$1' + k + '"').replace(/url\(#(\w+)\)/g, 'url(#$1' + k + ')'); };

/* ---------- каркас ---------- */
function openPhone(app) {
  P.open = true; P.rise = true; $('#phone').classList.remove('hidden');
  if (app) openApp(app); else renderPhone();
  document.body.style.overflow = 'hidden';
}
function closePhone() { P.open = false; P.sheet = null; $('#phone').classList.add('hidden'); document.body.style.overflow = ''; if (typeof renderAll === 'function') renderAll(); }
function openApp(id, view = 'main', arg = null) { P.anim = true; P.app = id; P.view = view; P.arg = arg; P.stack = []; P.sheet = null; P.nc = false; S.notifs.forEach(n => { if (n.app === id || (id === 'spotify' && n.app === 'spotify')) n.read = true; }); renderPhone(); }
function go(view, arg) { P.stack.push([P.view, P.arg]); P.view = view; P.arg = arg; P.sheet = null; renderPhone(true); }
function back() { if (P.sheet) { P.sheet = null; renderPhone(); return; } const s = P.stack.pop(); if (s) { [P.view, P.arg] = s; renderPhone(); } else goHome(); }
function goHome() { P.app = null; P.sheet = null; renderPhone(); }

function unreadFor(id) {
  if (id === 'msgs') return sum(S.msgs.map(m => m.unread));
  return S.notifs.filter(n => !n.read && n.app === id).length;
}
function sbar(dark) {
  return `<div class="sbar ${dark ? 'dark' : ''}"><span>${clockStr()}</span><span class="ic"><svg viewBox="0 0 18 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5" width="3" height="7" rx="1"/><rect x="10" y="2.5" width="3" height="9.5" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg><svg viewBox="0 0 16 12" fill="currentColor"><path d="M8 2.5c2.3 0 4.4.9 6 2.4l1.2-1.3A10.3 10.3 0 008 .7C5.2.7 2.7 1.8.8 3.6L2 4.9c1.6-1.5 3.7-2.4 6-2.4zM8 6c1.3 0 2.5.5 3.4 1.3l1.2-1.3A6.8 6.8 0 008 4.2c-1.8 0-3.4.7-4.6 1.8l1.2 1.3C5.5 6.5 6.7 6 8 6zM8 9.4l2-2a3 3 0 00-4 0z"/></svg><svg viewBox="0 0 27 12"><rect x=".5" y=".5" width="23" height="11" rx="3.5" fill="none" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="${Math.round(19 * S.st.energy / 100)}" height="8" rx="2" fill="currentColor"/><rect x="24.5" y="4" width="1.5" height="4" rx=".7" fill="currentColor" opacity=".4"/></svg></span></div>`;
}
const LIGHT_APPS = ['cal_light'];
function renderPhone(keepScroll) {
  if (!P.open) return;
  const el = $('#phone');
  const prevScroll = keepScroll ? 0 : ($('#phone .ab') || {}).scrollTop || 0;
  let inner;
  if (!P.app) inner = homeScreen();
  else {
    const fn = APP_RENDER[P.app];
    let html;
    try { html = fn(); } catch (err) { console.warn('phone view reset', err); P.view = 'main'; P.arg = null; P.stack = []; P.sheet = null; html = fn(); }
    inner = `<div class="app ${P.anim ? 'opening' : ''} app-${P.app === 'apple' ? 'am' : P.app === 'spotify' ? 'sp' : P.app === 'shazam' ? 'sz' : P.app === 'settings' ? 'set' : P.app} ph-in">${sbar(false)}${html}</div>`;
  }
  const sheet = P.sheet ? `<div class="sheet" data-act="sheetBg"><div class="in ph-in" style="background:${P.sheetBg || '#1c1c22'};color:#fff" data-stop="1"><div class="grab"></div>${P.sheet}</div></div>` : '';
  const nc = P.nc ? notifCenter() : '';
  el.innerHTML = `<div class="device ${P.rise ? 'rising' : ''}"><button class="ph-close" data-act="closePhone" aria-label="Закрыть телефон">${IC.close}</button><div class="screen" style="background:${WALLPAPERS[S.ph.wall] || WALLPAPERS[0]}"><div class="island"></div>${inner}${sheet}${nc}<div class="hbar"></div><div class="hbar-hit" data-act="goHome" title="Домой"></div></div></div>`;
  if (!keepScroll && prevScroll && !P.resetScroll) { const ab = $('#phone .ab'); if (ab) ab.scrollTop = prevScroll; }
  P.resetScroll = false; P.anim = false; P.rise = false;
  if (P.after) { const f = P.after; P.after = null; f(); }
}
function homeScreen() {
  const ml = monthlyListeners();
  const apps = APPS.map(a => `<button class="app-ic" data-act="app" data-id="${a.id}"><span class="ico">${appIcon(a.id)}</span>${unreadFor(a.id) ? `<span class="badge">${unreadFor(a.id)}</span>` : ''}<span>${a.n}</span></button>`).join('');
  const dock = DOCK.map(id => `<button class="app-ic" data-act="app" data-id="${id}" aria-label="${id}"><span class="ico">${appIcon(id)}</span>${unreadFor(id) ? `<span class="badge">${unreadFor(id)}</span>` : ''}</button>`).join('');
  const d = dateOf(S.day);
  return `${sbar()}<div class="home" style="padding-top:50px"><button class="clock" data-act="nc" style="display:block;width:100%;color:#fff"><b>${clockStr()}</b><span>${WEEKDAYS[d.getUTCDay()] === 'Вс' ? 'Воскресенье' : ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'][d.getUTCDay()]}, ${fmtDate(S.day, false)}</span></button>
  <button class="widget" data-act="app" data-id="spotify" style="color:#fff"><div><b>${fmtK(ml)}</b><span>слушателей/мес</span></div><div><b>${fmtK(S.daily[S.daily.length - 1] || 0)}</b><span>стримов вчера</span></div><div><b>${fmtK(totalFollowers())}</b><span>подписчиков</span></div></button>
  <div class="apps">${apps}</div><div class="dock">${dock}</div></div>`;
}
function notifCenter() {
  const list = S.notifs.slice(0, 40);
  return `<div class="ncenter" data-stop="1"><div class="row" style="margin-bottom:12px"><h3 style="font-size:22px" class="sp">Уведомления</h3><button class="btn sm" data-act="ncClear">Очистить</button><button class="btn sm" data-act="nc">${IC.close}</button></div>
  ${list.length ? list.map(n => `<button class="notif" data-act="app" data-id="${n.app === 'bank' ? 'bank' : n.app}"><span class="ico">${appIcon(n.app) || appIcon('msgs')}</span><span style="flex:1;min-width:0"><span class="row nw"><b class="sp" style="font-size:14px">${esc(n.title)}</b><span class="tiny" style="opacity:.6">${n.d === S.day ? n.t : fmtShort(n.d)}</span></span><span class="small" style="opacity:.85;display:block">${esc(n.text)}</span></span></button>`).join('') : '<div class="empty" style="color:#ddd">Нет уведомлений</div>'}</div>`;
}
function head(title, opts = {}) {
  return `<div class="ahead ${opts.cls || ''}">${opts.noBack ? '' : `<button data-act="back" aria-label="Назад">${IC.back}</button>`}<div class="ttl" style="${opts.style || ''}">${title}</div>${opts.right || ''}</div>`;
}
function tabs(list, cur, act) { return `<nav class="atabs">${list.map(([id, ic, n]) => `<button class="${cur === id ? 'on' : ''}" data-act="${act}" data-v="${id}">${ic}${n ? `<span>${n}</span>` : ''}</button>`).join('')}</nav>`; }
function sheet(html, bg) { P.sheet = html; P.sheetBg = bg; renderPhone(); }
function avHtml(name, cls = '') { return `<span class="av ${cls}">${name === 'me' ? avatarSvg(S.player.av) : npcAvatar(name)}</span>`; }
function fakeUser(seed) { const r = srng(seed); return USERNAMES_A[Math.floor(r() * 16)] + (r() > .5 ? '_' : '.') + USERNAMES_B[Math.floor(r() * 16)] + (r() > .4 ? Math.floor(r() * 99) : ''); }
function genComments(seed, n, q) {
  const r = srng(seed); const out = [];
  for (let i = 0; i < n; i++) {
    const x = r() * 100; const pool = x < q * 0.9 + 10 ? COMMENTS.pos : x < q + 30 ? COMMENTS.neu : COMMENTS.neg;
    out.push({u: fakeUser(seed + i), t: pool[Math.floor(r() * pool.length)], l: Math.floor(r() * r() * 900)});
  }
  return out;
}
function trackOpts(filter) { const ts = S.tracks.filter(filter || (t => t.status === 'released')); return ts.map(t => `<option value="${t.id}">${esc(t.title)}</option>`).join(''); }
function fv(name) { const e = $('#phone [name="' + name + '"]'); return e ? e.value : ''; }

/* ================= INSTAGRAM ================= */
function igApp() {
  const s = S.soc.ig; const v = P.view;
  const tb = tabs([['main', IC.home], ['search', IC.search], ['new', IC.plusSq], ['reels', IC.reel], ['profile', `<span class="av" style="width:26px;height:26px">${avatarSvg(S.player.av)}</span>`]], v === 'post' || v === 'insights' || v === 'ads' ? 'profile' : v, 'igTab');
  let body = '';
  if (v === 'main') {
    const friends = S.friends.concat(ARTISTS.filter(a => a.c === S.player.country).slice(0, 6).map(a => a.id)).slice(0, 8);
    const feed = [];
    s.posts.slice(0, 4).forEach(p => feed.push({me: true, p}));
    NPC_ARTISTS.slice(0, 8).forEach((a, i) => feed.splice(i * 2 + 1, 0, {npc: a, seed: a[0] + S.day + i}));
    body = `${head('<span class="ig-logo">Instagram</span>', {noBack: true, right: `<button data-act="igTab" data-v="ads" aria-label="Реклама">${IC.money}</button><button data-act="app" data-id="msgs">${IC.send}</button>`})}<div class="ab">
    <div class="stories"><button data-act="igNew" data-t="story"><span class="ig-ring ${s.stories.find(x => x.d === S.day) ? '' : 'seen'}"><span class="av">${avatarSvg(S.player.av)}</span></span>Ваша история</button>${friends.map(id => { const a = artistById(id); return `<button data-act="igStory" data-n="${esc(a.n)}"><span class="ig-ring"><span class="av">${npcAvatar(a.n)}</span></span>${esc(a.n.slice(0, 10))}</button>`; }).join('')}</div>
    ${feed.map(f => {
      if (f.me) return igPostCard(f.p, true);
      const r = srng(f.seed); const likes = Math.round(Math.pow(10, 3 + f.npc[3] * .9 + r()));
      return `<div class="ig-post"><div class="row nw pad" style="padding:8px 14px">${avHtml(f.npc[0])}<b class="sp small">${esc(f.npc[0].toLowerCase().replace(/\s/g, '.'))}</b>${IC.more.replace('<svg', '<svg width="20"')}</div><div class="img">${scene(['concert', 'studio', 'city', 'party', 'car', 'travel'][Math.floor(r() * 6)], f.seed)}</div><div class="ig-acts">${IC.heart}${IC.comment}${IC.send}<span class="sp"></span>${IC.bookmark}</div><div class="pad small"><b>${fmtN(likes)} отметок «Нравится»</b><div><b>${esc(f.npc[0].toLowerCase().replace(/\s/g, '.'))}</b> ${pick(['Новый трек уже скоро', 'Студия до утра', 'Спасибо за вчерашний вечер!', 'Тур продолжается', 'Режим: работа'])}</div></div></div>`;
    }).join('')}</div>`;
  } else if (v === 'profile') {
    const posts = s.posts;
    body = `${head(esc(S.player.alias.toLowerCase().replace(/\s/g, '_')) + (S.st.pop > 45 ? ' <svg width="16" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#0095f6"/><path d="M7 12l3 3 7-7" stroke="#fff" stroke-width="2.5" fill="none"/></svg>' : ''), {noBack: true, right: `<button data-act="igNew" data-t="photo">${IC.plusSq}</button>`})}<div class="ab">
    <div class="row nw pad"><span class="ig-ring ${s.stories.find(x => x.d === S.day) ? '' : 'seen'}"><span class="av" style="width:84px;height:84px">${avatarSvg(S.player.av)}</span></span><div class="ig-stats"><div><b>${posts.length}</b><span>публикации</span></div><div><b>${fmtK(s.f)}</b><span>подписчики</span></div><div><b>${180 + S.friends.length * 3}</b><span>подписки</span></div></div></div>
    <div class="pad" style="margin:10px 0"><b>${esc(S.player.first)} ${esc(S.player.last)}</b><div class="small" style="color:#a8a8a8">Музыкант/группа</div><div class="small" style="white-space:pre-wrap">${esc(S.player.bio)}</div>${released()[0] ? `<div class="small" style="color:#e0f1ff">Новый трек «${esc(released()[0].title)}»</div>` : ''}</div>
    <div class="row nw pad" style="gap:6px"><button class="ig-btn" data-act="igTab" data-v="insights">Статистика</button><button class="ig-btn" data-act="igBio">Редактировать</button><button class="ig-btn" data-act="igTab" data-v="ads">Реклама</button></div>
    <div class="stories" style="margin-top:12px"><button data-act="igNew" data-t="story"><span class="av" style="border:1px solid #333;display:grid;place-items:center;width:62px;height:62px;background:#000">${IC.plus}</span>Новое</button>${s.stories.slice(0, 6).map(st => `<button data-act="igViewStory" data-id="${st.id}"><span class="ig-ring seen"><span class="av">${scene(st.scene, st.seed)}</span></span>${fmtShort(st.d)}</button>`).join('')}</div>
    <div class="row nw" style="border-top:1px solid #262626;margin-top:6px">${['grid', 'reel'].map(k => `<button style="flex:1;min-height:44px;display:grid;place-items:center;${P.f.igGrid === k || (!P.f.igGrid && k === 'grid') ? 'box-shadow:inset 0 -1px #fff' : 'opacity:.5'}" data-act="igGrid" data-v="${k}">${(k === 'grid' ? IC.grid : IC.reel).replace('<svg', '<svg width="24" height="24"')}</button>`).join('')}</div>
    <div class="ig-grid">${posts.filter(p => P.f.igGrid === 'reel' ? p.type === 'reel' : true).map(p => `<button data-act="igPost" data-id="${p.id}">${scene(p.scene, p.seed)}${p.type === 'reel' ? `<span class="rl">${IC.reel}</span>` : ''}</button>`).join('') || ''}</div>${posts.length ? '' : '<div class="empty">Нет публикаций. Нажми «+», чтобы поделиться первым фото.</div>'}</div>`;
  } else if (v === 'post') {
    const p = s.posts.find(x => x.id === P.arg) || s.stories.find(x => x.id === P.arg);
    body = `${head('Публикации')}<div class="ab">${p ? igPostCard(p, true, true) : ''}</div>`;
  } else if (v === 'insights') {
    const last30 = s.posts.filter(p => S.day - p.d < 30);
    const reach = sum(last30.map(p => p.reach)); const likes = sum(last30.map(p => p.likes));
    const best = s.posts.slice().sort((a, b) => b.likes - a.likes)[0];
    const h = S.hist.slice(-30); const g = h.length > 1 ? h[h.length - 1].f - h[0].f : 0;
    body = `${head('Профессиональная панель')}<div class="ab pad"><div class="small" style="color:#a8a8a8;margin-bottom:10px">Последние 30 дней</div>
    <div class="grid g2" style="gap:8px">${[['Охват аккаунтов', fmtK(reach)], ['Взаимодействия', fmtK(likes + sum(last30.map(p => p.cm)))], ['Подписчики', fmtK(s.f)], ['Публикаций', last30.length]].map(([k, v2]) => `<div style="background:#121212;border-radius:12px;padding:12px"><div class="tiny" style="color:#a8a8a8">${k}</div><b style="font-size:20px">${v2}</b></div>`).join('')}</div>
    <h3 style="margin:18px 0 8px">Аудитория</h3>${Object.entries(S.geo).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([c, w]) => `<div class="row nw small" style="margin:6px 0"><span style="width:110px">${country(c).n}</span><div class="bar sp"><i style="width:${Math.round(geoShare(c) * 100)}%;background:#0095f6"></i></div><span style="width:40px;text-align:right">${Math.round(geoShare(c) * 100)}%</span></div>`).join('')}
    <h3 style="margin:18px 0 8px">Лучшая публикация</h3>${best ? `<div class="row nw"><span class="cov">${scene(best.scene, best.seed)}</span><div><b>${fmtN(best.likes)} лайков</b><div class="small" style="color:#a8a8a8">${fmtN(best.reach)} охват · ${fmtDate(best.d)}</div></div></div>` : '<div class="small">Пока нет</div>'}
    <h3 style="margin:18px 0 8px">Рост общей аудитории за 30 дней</h3><div style="font-size:22px;font-weight:800;color:${g >= 0 ? '#34d399' : '#f43f5e'}">${g >= 0 ? '+' : ''}${fmtN(g)}</div></div>`;
  } else if (v === 'ads') {
    const offers = [];
    S.msgs.forEach(th => th.list.forEach((m, i) => { if (m.offer && m.offer.type === 'brand' && m.offer.status === 'open') offers.push({th, m, i}); }));
    const done = S.tx.filter(t => t.c === 'ads').slice(0, 10);
    body = `${head('Рекламные интеграции')}<div class="ab pad"><div class="small" style="color:#a8a8a8">Бренды пишут, когда у тебя больше 1,5 тыс. подписчиков. Чем больше аудитория — тем дороже интеграция. Частая реклама немного снижает репутацию.</div>
    <h3 style="margin:16px 0 8px">Активные предложения</h3>${offers.length ? offers.map(o => `<div style="background:#121212;border-radius:12px;padding:12px;margin-bottom:8px"><b>${esc(o.m.offer.brand)}</b><div class="small">Площадка: ${({ig: 'Instagram', tg: 'Telegram', tt: 'TikTok'})[o.m.offer.plat]} · до ${fmtShort(o.m.offer.exp)}</div><div style="font-size:20px;font-weight:800;margin:6px 0">${money(o.m.offer.pay)}</div><div class="row nw"><button class="ig-btn blue" data-act="offer" data-th="${o.th.id}" data-i="${o.i}" data-y="1">Принять</button><button class="ig-btn" data-act="offer" data-th="${o.th.id}" data-i="${o.i}" data-y="0">Отказать</button></div></div>`).join('') : '<div class="small" style="color:#a8a8a8">Сейчас предложений нет.</div>'}
    <h3 style="margin:16px 0 8px">Выплаты за рекламу</h3>${done.length ? done.map(t => `<div class="row nw small" style="padding:6px 0;border-bottom:1px solid #222"><span class="sp">${esc(t.t)}</span><b style="color:#34d399">+${money(t.a)}</b></div>`).join('') : '<div class="small" style="color:#a8a8a8">Пока не было.</div>'}</div>`;
  } else if (v === 'search' || v === 'reels') {
    const items = Array.from({length: 18}, (_, i) => ({seed: 'ex' + S.day + i, sc: ['concert', 'party', 'studio', 'city', 'car', 'travel', 'fans', 'food'][i % 8]}));
    body = `${head(v === 'reels' ? 'Reels' : '<input placeholder="Поиск" style="min-height:36px;padding:6px 12px;font-size:15px" data-act="noop">', {noBack: true})}<div class="ab">${v === 'reels' ? (s.posts.filter(p => p.type === 'reel').map(p => igPostCard(p, true)).join('') || '<div class="empty">Ты ещё не публиковал Reels. Короткие видео дают больше охвата.</div><div class="pad"><button class="ig-btn blue" style="width:100%" data-act="igNew" data-t="reel">Создать Reels</button></div>') : `<div class="ig-grid">${items.map(x => `<button data-act="noop">${scene(x.sc, x.seed)}</button>`).join('')}</div>`}</div>`;
  } else if (v === 'new') {
    return igApp_new();
  }
  return body + tb;
}
function igApp_new() { P.view = 'profile'; setTimeout(() => ACT.igNew({t: 'photo'}), 0); return igApp(); }
function igPostCard(p, me, full) {
  const tag = artistById(p.tag);
  const cms = full ? genComments(p.id, Math.min(12, Math.max(2, Math.round(p.cm / 4))), 55 + S.st.rep / 4) : [];
  return `<div class="ig-post"><div class="row nw" style="padding:8px 14px">${avHtml('me')}<div class="sp"><b class="small">${esc(S.player.alias.toLowerCase().replace(/\s/g, '_'))}</b>${tag ? `<div class="tiny" style="color:#a8a8a8">с ${esc(tag.n)}</div>` : p.ad ? '<div class="tiny" style="color:#a8a8a8">Реклама · ' + esc(p.ad.brand) + '</div>' : ''}</div>${p.type === 'reel' ? '<span class="chip gray">Reels</span>' : ''}</div>
  <button class="img" data-act="igPost" data-id="${p.id}" style="display:block;width:100%;padding:0">${scene(p.scene, p.seed)}</button>
  <div class="ig-acts">${IC.heartF}${IC.comment}${IC.send}<span class="sp"></span>${IC.bookmark}</div>
  <div class="pad small"><b>${fmtN(p.likes)} отметок «Нравится»</b>${p.views ? ` · <span style="color:#a8a8a8">${fmtN(p.views)} просмотров</span>` : ''}<div><b>${esc(S.player.alias.toLowerCase().replace(/\s/g, '_'))}</b> ${esc(p.cap)}</div><div style="color:#a8a8a8">Посмотреть все комментарии (${fmtN(p.cm)}) · ${ago(p.d)}</div>${full ? `<div style="color:#a8a8a8;margin-top:4px">Охват: ${fmtN(p.reach)}</div>` : ''}</div>
  ${cms.map(c => `<div class="cmt">${avHtml(c.u)}<div class="sp"><b>${esc(c.u)}</b> ${esc(c.t)}<div class="tiny" style="color:#a8a8a8">${fmtN(c.l)} отметок</div></div>${IC.heart.replace('<svg', '<svg width="14"')}</div>`).join('')}</div>`;
}
ACT.igTab = d => { if (d.v === 'new') { ACT.igNew({t: 'photo'}); return; } P.view = d.v; P.stack = []; P.resetScroll = true; renderPhone(); };
ACT.igGrid = d => { P.f.igGrid = d.v; renderPhone(); };
ACT.igPost = d => go('post', d.id);
ACT.igStory = d => sheet(`<div style="aspect-ratio:9/14;border-radius:16px;overflow:hidden;position:relative">${scene(pick(['party', 'studio', 'concert', 'travel']), d.n + S.day)}<div style="position:absolute;top:10px;left:12px;right:12px" class="row nw">${avHtml(d.n)}<b>${esc(d.n)}</b><span class="tiny" style="opacity:.7">${ri(1, 20)} ч</span></div></div><div class="row nw" style="margin-top:12px"><input placeholder="Отправить сообщение" data-act="noop"><button class="btn sm" data-act="igLikeStory" data-n="${esc(d.n)}">${IC.heart}</button></div>`, '#000');
ACT.igLikeStory = d => { const a = ARTISTS.find(x => x.n === d.n); if (a) S.rel[a.id] = clamp((S.rel[a.id] || 0) + 0.5, 0, 100); toast('Реакция отправлена'); P.sheet = null; renderPhone(); };
ACT.igViewStory = d => { const st = S.soc.ig.stories.find(x => x.id === d.id); if (st) sheet(`<div style="aspect-ratio:9/14;border-radius:16px;overflow:hidden;position:relative">${scene(st.scene, st.seed)}<div style="position:absolute;bottom:14px;left:14px;right:14px;font-weight:800;font-size:18px;text-shadow:0 2px 8px #000">${esc(st.cap)}</div></div><div class="small" style="margin-top:10px">${IC.eye.replace('<svg', '<svg width="16"')} ${fmtN(st.views)} просмотров · ${fmtN(st.likes)} реакций</div>`, '#000'); };
ACT.igBio = () => sheet(`<h3>Редактировать профиль</h3><label class="f" style="margin-top:12px">О себе<textarea name="bio" maxlength="150">${esc(S.player.bio)}</textarea></label><button class="ig-btn blue" style="width:100%;margin-top:12px;min-height:44px" data-act="igBioSave">Готово</button>`, '#000');
ACT.igBioSave = () => { S.player.bio = fv('bio').slice(0, 150); P.sheet = null; renderPhone(); saveGame(); };
ACT.igNew = d => {
  const t = d.t || 'photo';
  P.f.igType = t; P.f.igScene = P.f.igScene || 'studio';
  const scenes = [['studio', 'Студия'], ['concert', 'Концерт'], ['selfie', 'Селфи'], ['city', 'Город'], ['car', 'Авто'], ['party', 'Вечеринка'], ['travel', 'Путешествие'], ['fans', 'Фанаты'], ['nature', 'Природа'], ['food', 'Еда']];
  const artists = ARTISTS.filter(a => (S.rel[a.id] || 0) >= 15 || S.friends.includes(a.id));
  sheet(`<h3>Новая публикация</h3><div class="seg" style="margin:12px 0">${[['photo', 'Фото'], ['carousel', 'Карусель'], ['reel', 'Reels'], ['story', 'История']].map(([k, n]) => `<button class="${t === k ? 'on' : ''}" data-act="igNew" data-t="${k}">${n}</button>`).join('')}</div>
  <div style="aspect-ratio:1;border-radius:14px;overflow:hidden;margin-bottom:10px">${scene(P.f.igScene, 'prev' + S.day)}</div>
  <div class="seg" style="margin-bottom:12px">${scenes.map(([k, n]) => `<button class="${P.f.igScene === k ? 'on' : ''}" data-act="igScene" data-v="${k}" data-t="${t}">${n}</button>`).join('')}</div>
  <label class="f">Подпись<textarea name="cap" placeholder="Напиши что-нибудь...">${esc(P.f.igCap || '')}</textarea></label>
  <label class="f" style="margin-top:10px">Продвинуть трек<select name="trk"><option value="">— без трека —</option>${trackOpts()}</select></label>
  <label class="f" style="margin-top:10px">Отметить артиста<select name="tag"><option value="">— никого —</option>${artists.map(a => `<option value="${a.id}">${esc(a.n)}</option>`).join('')}</select></label>
  ${artists.length ? '' : '<div class="tiny" style="color:#a8a8a8;margin-top:4px">Отмечать можно артистов, с которыми ты дружишь (вечеринки, фиты).</div>'}
  <div class="tiny" style="color:#a8a8a8;margin-top:8px">Энергия: ${t === 'reel' ? 12 : 5}. ${S.flags.contentBoost ? 'Бонус контента после покупки/поездки активен!' : ''}</div>
  <button class="ig-btn blue" style="width:100%;margin-top:12px;min-height:46px" data-act="igPublish">Поделиться</button>`, '#000');
};
ACT.igScene = d => { P.f.igCap = fv('cap'); P.f.igScene = d.v; ACT.igNew({t: d.t}); };
ACT.igPublish = () => {
  const res = postInstagram({type: P.f.igType, scene: P.f.igScene, cap: fv('cap'), tag: fv('tag'), trackId: fv('trk')});
  if (!res) return;
  P.f.igCap = ''; P.sheet = null; P.view = 'profile'; P.stack = [];
  toast('Опубликовано! +' + fmtN(res.nf) + ' подписчиков', 'good'); renderPhone(); refreshTop(); saveGame();
};

/* ================= TIKTOK ================= */
function ttApp() {
  const s = S.soc.tt; const v = P.view;
  const tb = `<nav class="atabs" style="background:#000">${[['main', IC.home, 'Главная'], ['trends', IC.fire, 'Тренды'], ['new', BIG_PLUS, ''], ['sounds', IC.music, 'Звуки'], ['profile', IC.user, 'Профиль']].map(([id, ic, n]) => `<button class="${v === id ? 'on' : ''}" data-act="ttTab" data-v="${id}" ${id === 'new' ? 'style="opacity:1"' : ''}>${id === 'new' ? `<span style="width:46px;display:block">${ic}</span>` : ic}${n ? `<span>${n}</span>` : ''}</button>`).join('')}</nav>`;
  let body = '';
  if (v === 'main') {
    const feed = [];
    const mine = s.vids.slice(0, 3);
    const trendT = S.trend ? trackById(S.trend.trackId) : null;
    for (let i = 0; i < 8; i++) {
      const seed = 'tt' + S.day + i; const r = srng(seed);
      const useMine = released().length && r() < 0.25 + (trendT ? .3 : 0);
      const t = useMine ? (trendT || pick(released())) : null;
      const npc = NPC_ARTISTS[Math.floor(r() * NPC_ARTISTS.length)];
      feed.push({seed, user: fakeUser(seed), views: Math.round(Math.pow(10, 3 + r() * 3.5)), sound: t ? t.title + ' — ' + S.player.alias : npc[0] + ' — ' + pick(NPC_SONG_WORDS[0]) + ' ' + pick(NPC_SONG_WORDS[1]), mineSound: !!t, cap: pick(['когда бит зашёл', 'POV: ты услышал это впервые', 'трек дня', 'танцуем', 'не могу перестать слушать', 'кто знает этот трек?', 'вайб вечера']), sc: ['party', 'city', 'fans', 'car', 'nature', 'travel'][Math.floor(r() * 6)]});
    }
    mine.forEach((m, i) => feed.splice(i * 3, 0, {mine: m}));
    body = `<div class="tt-top"><button data-act="ttTab" data-v="trends">Подписки</button><button class="on">Рекомендации</button></div><div class="tt-feed">${feed.map(f => {
      if (f.mine) { const m = f.mine; const t = trackById(m.trackId); return ttVideo(m.seed, '@' + S.player.alias.toLowerCase().replace(/\s/g, ''), m.cap || ({snippet: 'Сниппет нового трека', dance: 'Танец под мой трек', lipsync: 'Липсинк', behind: 'За кадром на студии', challenge: 'Новый челлендж', humor: 'Мем'}[m.type]), t ? t.title + ' — ' + S.player.alias : 'оригинальный звук', m.likes, m.cm, m.views, true, m.viral); }
      return ttVideo(f.seed, '@' + f.user, f.cap, f.sound, Math.round(f.views * .1), Math.round(f.views * .002), f.views, false, false, f.mineSound, f.sc);
    }).join('')}</div>`;
    return `<div style="position:absolute;inset:0">${body}</div><div style="position:absolute;left:0;right:0;bottom:0;z-index:6">${tb}</div>`;
  } else if (v === 'profile') {
    const likes = sum(s.vids.map(x => x.likes));
    body = `${head('@' + esc(S.player.alias.toLowerCase().replace(/\s/g, '')), {noBack: true, style: 'text-align:center', right: `<button data-act="ttTab" data-v="stats">${IC.chart}</button>`})}<div class="ab">
    <div style="text-align:center"><span class="av" style="width:96px;height:96px;display:inline-block">${avatarSvg(S.player.av)}</span><div style="font-weight:700;margin-top:6px">${esc(S.player.alias)}</div>
    <div class="row nw" style="justify-content:center;gap:28px;margin:12px 0"><div><b>${fmtK(150 + S.friends.length)}</b><div class="tiny" style="color:#aaa">Подписки</div></div><div><b>${fmtK(s.f)}</b><div class="tiny" style="color:#aaa">Подписчики</div></div><div><b>${fmtK(likes)}</b><div class="tiny" style="color:#aaa">Лайки</div></div></div>
    <div class="row nw" style="justify-content:center"><button class="tt-btn" data-act="ttTab" data-v="new">Загрузить видео</button><button class="tt-btn" style="background:#2f2f2f" data-act="ttTab" data-v="stats">Аналитика</button></div><div class="small" style="margin:10px 20px;color:#ddd">${esc(S.player.bio)}</div></div>
    <div class="tt-grid">${s.vids.map(x => `<button data-act="ttVid" data-id="${x.id}">${scene(x.type === 'behind' ? 'studio' : x.type === 'dance' ? 'party' : 'fans', x.seed)}<span class="vw">${IC.play.replace('<svg', '<svg width="12"')}${fmtK(x.views)}</span>${x.viral ? '<span class="chip pink" style="position:absolute;top:4px;left:4px;font-size:10px">вирусное</span>' : ''}</button>`).join('')}</div>${s.vids.length ? '' : '<div class="empty">Загрузи первое видео. Сниппеты треков и челленджи чаще становятся вирусными.</div>'}</div>`;
  } else if (v === 'vid') {
    const m = s.vids.find(x => x.id === P.arg); const t = m && trackById(m.trackId);
    return `<div style="position:absolute;inset:0">${m ? ttVideo(m.seed, '@' + S.player.alias.toLowerCase().replace(/\s/g, ''), m.cap || 'видео', t ? t.title + ' — ' + S.player.alias : 'оригинальный звук', m.likes, m.cm, m.views, true, m.viral) : ''}</div><button style="position:absolute;top:52px;left:10px;z-index:8;width:40px;height:40px;color:#fff" data-act="back">${IC.back}</button>`;
  } else if (v === 'trends') {
    const tags = ['#рекомендации', '#музыка', '#танцы', '#новыйтрек', '#' + S.player.genre.toLowerCase().replace(/[^a-z]/g, ''), '#viral', '#кавер', '#студия'];
    body = `${head('Тренды', {noBack: true})}<div class="ab pad">
    ${S.trend ? `<div style="background:linear-gradient(135deg,#fe2c55,#25f4ee);border-radius:14px;padding:14px;margin-bottom:12px"><div class="tiny b">ТВОЙ ТРЕНД</div><b style="font-size:20px">${esc(S.trend.tag)}</b><div class="small">Трек «${esc(trackById(S.trend.trackId).title)}» · ещё ${S.trend.until - S.day} дн. · ${fmtN(trackById(S.trend.trackId).ttUses)} видео</div></div>` : `<div style="background:#161616;border-radius:14px;padding:14px;margin-bottom:12px"><b>Запусти свой музыкальный тренд</b><div class="small" style="color:#aaa;margin:4px 0 10px">Заплати блогерам за челлендж — люди начнут снимать ролики под твой трек.</div><select name="trT">${trackOpts()}</select><div class="seg" style="margin:10px 0">${[10000, 50000, 250000, 1500000].map(b => `<button data-act="ttTrend" data-b="${b}">${money(b)}</button>`).join('')}</div>${released().length ? '' : '<div class="tiny" style="color:#aaa">Сначала выпусти трек.</div>'}</div>`}
    <h3 style="margin:8px 0">Популярные хэштеги</h3>${tags.map((t, i) => `<div class="row nw" style="padding:10px 0;border-bottom:1px solid #1f1f1f"><span style="width:34px;height:34px;border-radius:50%;background:#1f1f1f;display:grid;place-items:center;font-weight:800">#</span><div class="sp"><b>${esc(t)}</b><div class="tiny" style="color:#aaa">${fmtK(Math.pow(10, 8 - i * .3) * (1 + (hash(t + S.day) % 50) / 100))} просмотров</div></div></div>`).join('')}
    <h3 style="margin:16px 0 8px">Тренды жанров (${year()})</h3>${GENRES.slice().sort((a, b) => trend(b) - trend(a)).slice(0, 6).map(g => `<div class="row nw small" style="margin:6px 0"><span style="width:96px">${g}</span><div class="bar sp"><i style="width:${Math.round(trend(g) / 1.5 * 100)}%;background:#fe2c55"></i></div></div>`).join('')}</div>`;
  } else if (v === 'sounds') {
    const ts = released();
    body = `${head('Мои звуки', {noBack: true})}<div class="ab pad"><div class="small" style="color:#aaa;margin-bottom:10px">Сколько роликов снято под твои треки</div>${ts.length ? ts.map(t => `<div class="row nw" style="padding:10px 0;border-bottom:1px solid #1f1f1f"><span class="cov">${coverSvg(trackCover(t), '')}</span><div class="sp"><b>${esc(t.title)}</b><div class="tiny" style="color:#aaa">${esc(S.player.alias)}</div><div class="small">${fmtN(t.ttUses || 0)} видео</div></div><button class="tt-btn" style="min-height:34px;padding:0 12px" data-act="ttUse" data-id="${t.id}">Снять</button></div>`).join('') : '<div class="empty">Выпусти трек, чтобы его можно было использовать в видео.</div>'}</div>`;
  } else if (v === 'stats') {
    const views = sum(s.vids.filter(x => S.day - x.d < 30).map(x => x.views));
    body = `${head('Аналитика')}<div class="ab pad"><div class="grid g2" style="gap:8px">${[['Просмотры (30 дн.)', fmtK(views)], ['Подписчики', fmtK(s.f)], ['Всего просмотров', fmtK(S.totals.ttViews)], ['Видео', s.vids.length], ['Вирусных видео', s.vids.filter(x => x.viral).length], ['Фонд авторов', s.f >= 10000 ? 'подключён' : 'от 10K подписчиков']].map(([k, v2]) => `<div style="background:#161616;border-radius:12px;padding:12px"><div class="tiny" style="color:#aaa">${k}</div><b style="font-size:18px">${v2}</b></div>`).join('')}</div><div class="small" style="color:#aaa;margin-top:12px">Доход TikTok за всё время: <b style="color:#fff">${money(S.fin.tiktok || 0)}</b></div></div>`;
  }
  return body + tb;
}
function ttVideo(seed, user, cap, sound, likes, cm, views, mine, viral, mineSound, sc) {
  return `<div class="tt-v"><div class="bgv">${scene(sc || (mine ? 'studio' : 'party'), seed)}</div><div class="side-a"><span class="av" style="width:46px;height:46px;border:2px solid #fff">${mine ? avatarSvg(S.player.av) : npcAvatar(user)}</span><span>${IC.heartF.replace('<svg', '<svg width="34"')}${fmtK(likes)}</span><span>${IC.comment}${fmtK(cm)}</span><span>${IC.bookmark}${fmtK(likes * .08)}</span><span>${IC.share}${fmtK(likes * .05)}</span><span class="tt-disc">${mineSound || mine ? avatarSvg(S.player.av) : art(seed, 'orbs')}</span></div><div class="meta"><b>${esc(user)}</b>${viral ? ' <span class="chip pink">вирусное</span>' : ''}<div class="small">${esc(cap)}</div><div class="small" style="margin-top:6px">♫ ${esc(sound)}</div><div class="tiny" style="opacity:.7">${fmtK(views)} просмотров</div></div></div>`;
}
ACT.ttTab = d => { if (d.v === 'new') { ACT.ttNew({}); return; } P.view = d.v; P.stack = []; renderPhone(); };
ACT.ttVid = d => go('vid', d.id);
ACT.ttUse = d => ACT.ttNew({track: d.id});
ACT.ttNew = d => {
  const types = [['snippet', 'Сниппет трека'], ['dance', 'Танец'], ['lipsync', 'Липсинк'], ['challenge', 'Челлендж'], ['behind', 'За кадром'], ['humor', 'Юмор']];
  P.f.ttType = d.type || P.f.ttType || 'snippet';
  sheet(`<h3>Новое видео</h3><div class="seg" style="margin:12px 0">${types.map(([k, n]) => `<button class="${P.f.ttType === k ? 'on' : ''}" data-act="ttNew" data-type="${k}" data-track="${d.track || ''}">${n}</button>`).join('')}</div>
  <label class="f">Звук<select name="ttT"><option value="">Оригинальный звук</option>${S.tracks.filter(t => t.status !== 'scheduled').map(t => `<option value="${t.id}" ${d.track === t.id ? 'selected' : ''}>${esc(t.title)}${t.status === 'draft' ? ' (неизданный сниппет)' : ''}</option>`).join('')}</select></label>
  <label class="f" style="margin-top:10px">Описание<input name="ttCap" placeholder="#рекомендации #музыка"></label>
  <div class="tiny" style="color:#aaa;margin-top:8px">Энергия: 10. Шанс вирусности выше у качественных треков, челленджей и трендовых жанров.</div>
  <button class="tt-btn" style="width:100%;margin-top:14px;min-height:46px" data-act="ttPublish">Опубликовать</button>`, '#121212');
};
ACT.ttPublish = () => {
  const r = postTikTok({type: P.f.ttType, trackId: fv('ttT') || null, cap: fv('ttCap')});
  if (!r) return; P.sheet = null; P.view = 'profile'; P.stack = [];
  toast(r.viral ? 'ВИРУСНОЕ ВИДЕО! ' + fmtN(r.v.tv) + ' просмотров' : 'Видео опубликовано: ' + fmtN(r.v.views) + ' просмотров', r.viral ? 'good' : '');
  renderPhone(); refreshTop(); saveGame();
};
ACT.ttTrend = d => { const id = fv('trT'); if (!id) { toast('Сначала выпусти трек', 'bad'); return; } if (startTrend(id, +d.b)) { toast('Тренд запущен!', 'good'); renderPhone(); refreshTop(); saveGame(); } };

/* ================= TELEGRAM ================= */
function tgApp() {
  const s = S.soc.tg; const v = P.view;
  const name = S.player.alias + ' | Официальный канал';
  if (v === 'main') {
    const chats = [{n: name, sub: (s.posts[0] ? s.posts[0].text : 'Канал создан'), me: true}, {n: 'Музыкальные новости', sub: (S.news[0] || {}).title || ''}, ...S.msgs.filter(m => m.kind === 'fan' || m.kind === 'friend').slice(0, 5).map(m => ({n: m.from, sub: m.list[m.list.length - 1].text, th: m.id}))];
    return `${head('Telegram', {noBack: true, cls: 'tg-head'})}<div class="ab">${chats.map(c => `<button class="row nw" style="padding:9px 14px;width:100%;text-align:left" data-act="${c.me ? 'tgCh' : c.th ? 'tgDm' : 'tgNews'}" data-id="${c.th || ''}">${c.me ? `<span class="av" style="width:52px;height:52px">${avatarSvg(S.player.av)}</span>` : avHtml(c.n)}<div class="sp" style="border-bottom:1px solid #1c2733;padding-bottom:9px"><b>${esc(c.n)}</b><div class="small" style="color:#7f91a4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(c.sub)}</div></div></button>`).join('')}</div>`;
  }
  if (v === 'news') {
    return `${head('Музыкальные новости', {cls: 'tg-head'})}<div class="ab tg-bg" style="display:flex;flex-direction:column-reverse;padding:8px 0">${S.news.slice(0, 20).map(n => `<div class="tg-msg"><div class="img">${scene(n.scene === 'industry' ? 'city' : n.scene, n.seed)}</div><div class="tx"><b>${esc(n.title)}</b>\n${esc(n.text)}</div><div class="ft">${IC.eye.replace('<svg', '<svg width="14"')} ${fmtK(hash(n.id) % 90000 + 1000)} · ${fmtShort(n.d)}</div></div>`).join('')}</div>`;
  }
  if (v === 'dm') {
    const th = S.msgs.find(m => m.id === P.arg); th.unread = 0;
    return `${head(esc(th.from), {cls: 'tg-head'})}<div class="ab tg-bg" style="display:flex;flex-direction:column;padding:8px 0">${th.list.map(m => `<div class="dm-bub ${m.me ? 'me' : 'them'}">${esc(m.text)}</div>`).join('')}</div><div class="tg-in"><textarea name="dm" placeholder="Сообщение" rows="1"></textarea><button class="tg-send" data-act="dmSend" data-id="${th.id}">${IC.send}</button></div>`;
  }
  if (v === 'stats') {
    const p30 = s.posts.filter(p => S.day - p.d < 30);
    return `${head('Статистика канала', {cls: 'tg-head'})}<div class="ab pad"><div class="grid g2" style="gap:8px;margin-top:6px">${[['Подписчики', fmtN(s.f)], ['Средний охват поста', fmtN(p30.length ? sum(p30.map(p => p.views)) / p30.length : 0)], ['Постов за 30 дней', p30.length], ['ERR', (p30.length && s.f ? Math.round(sum(p30.map(p => p.views)) / p30.length / s.f * 100) : 0) + '%'], ['Доход от рекламы', money(sum(S.tx.filter(t => t.c === 'ads' && t.t.includes('Telegram')).map(t => t.a)))]].map(([k, v2]) => `<div style="background:#17212b;border-radius:12px;padding:12px"><div class="tiny" style="color:#7f91a4">${k}</div><b style="font-size:18px">${v2}</b></div>`).join('')}</div>
    <h3 style="margin:18px 0 8px">Продвижение канала</h3><div class="small" style="color:#7f91a4">Купить рекламу в других музыкальных каналах (≈4–8 ₴ за подписчика).</div><div class="seg" style="margin:10px 0">${[3000, 15000, 60000, 300000].map(b => `<button data-act="tgAds" data-b="${b}">${money(b)}</button>`).join('')}</div></div>`;
  }
  // канал
  const comp = `<div class="tg-in"><button class="tg-send" style="background:#242f3d" data-act="tgType" aria-label="Тип поста">${IC.plus}</button><textarea name="tgText" placeholder="Пост в канал (${({text: 'текст', announce: 'анонс', photo: 'фото', voice: 'голосовое', poll: 'опрос'})[P.f.tgType || 'text']})" rows="1">${esc(P.f.tgDraft || '')}</textarea><button class="tg-send" data-act="tgPost">${IC.send}</button></div>`;
  return `${head(`<div style="line-height:1.15"><div style="font-size:16px">${esc(name)}</div><div class="tiny" style="color:#7f91a4;font-weight:500">${fmtN(s.f)} подписчиков</div></div>`, {cls: 'tg-head', right: `<button data-act="tgStats">${IC.chart}</button>`})}<div class="ab tg-bg" style="display:flex;flex-direction:column-reverse;padding:8px 0">${s.posts.map(p => `<div class="tg-msg">${p.type === 'photo' || p.type === 'announce' ? `<div class="img">${p.type === 'announce' && released()[0] ? coverSvg(trackCover(released()[0]), '') : scene(p.type === 'announce' ? 'concert' : 'selfie', p.seed)}</div>` : ''}${p.type === 'voice' ? `<div class="tx row nw"><span class="tg-send" style="width:36px;height:36px">${IC.play.replace('<svg', '<svg width="16"')}</span><span class="sc-wave sp" style="height:24px">${Array.from({length: 26}, (_, i) => `<i style="height:${20 + (hash(p.id + i) % 80)}%;background:#4f8fc6"></i>`).join('')}</span>0:${String(10 + hash(p.id) % 49).padStart(2, '0')}</div>` : ''}<div class="tx">${esc(p.text)}</div>${p.poll ? `<div class="tx small">${['Да, жду!', 'Хочу другое'].map((o, i) => `<div style="margin:4px 0">${o} — ${Math.round(p.poll[i] / (p.poll[0] + p.poll[1]) * 100)}%<div class="bar" style="height:4px"><i style="width:${Math.round(p.poll[i] / (p.poll[0] + p.poll[1]) * 100)}%;background:#2aabee"></i></div></div>`).join('')}</div>` : ''}<div class="tg-react">${p.likes > 0 ? `<span>♥ ${fmtK(p.likes)}</span>` : ''}${p.cm ? `<span>комм. ${fmtK(p.cm)}</span>` : ''}</div><div class="ft">${p.ad ? '<span>реклама</span>' : ''}${IC.eye.replace('<svg', '<svg width="14"')} ${fmtK(p.views)} · ${p.t || ''} ${fmtShort(p.d)}</div></div>`).join('') || '<div class="empty">Канал создан. Напиши первый пост — анонс релиза или пару слов фанатам.</div>'}</div>${comp}`;
}
ACT.tgCh = () => go('ch');
ACT.tgNews = () => go('news');
ACT.tgDm = d => go('dm', d.id);
ACT.tgStats = () => go('stats');
ACT.tgType = () => { P.f.tgDraft = fv('tgText'); sheet(`<h3>Тип публикации</h3><div class="col" style="margin-top:12px">${[['text', 'Текст'], ['announce', 'Анонс релиза (с обложкой)'], ['photo', 'Фото'], ['voice', 'Голосовое сообщение'], ['poll', 'Опрос']].map(([k, n]) => `<button class="optc ${P.f.tgType === k ? 'on' : ''}" data-act="tgSetType" data-v="${k}"><span class="n">${n}</span></button>`).join('')}</div>`, '#17212b'); };
ACT.tgSetType = d => { P.f.tgType = d.v; P.sheet = null; renderPhone(); };
ACT.tgPost = () => {
  const text = fv('tgText').trim() || ({announce: 'Новый релиз уже на всех площадках! Ссылка в профиле', voice: 'Голосовое для вас', poll: 'Ждёте новый альбом?', photo: 'Сегодня на студии', text: 'Всем привет!'})[P.f.tgType || 'text'];
  const r = postTelegram({type: P.f.tgType || 'text', text, trackId: (released()[0] || {}).id}); if (!r) return;
  P.f.tgDraft = ''; toast('Пост опубликован: ' + fmtN(r.p.tv) + ' просмотров', 'good'); renderPhone(); saveGame();
};
ACT.tgAds = d => { const n = buyTgAds(+d.b); if (n) { toast('+' + fmtN(n) + ' подписчиков канала', 'good'); renderPhone(); refreshTop(); saveGame(); } };
ACT.dmSend = d => {
  const th = S.msgs.find(m => m.id === d.id); const t = fv('dm').trim(); if (!t) return;
  th.list.push({me: true, text: t, d: S.day});
  if (th.kind === 'fan') { S.st.fans += 2; S.st.rep = clamp(S.st.rep + 0.2, 0, 100); setTimeout(() => { th.list.push({me: false, text: pick(['Не верю, ты ответил!!!', 'Спасибо огромное! Это лучший день', 'Обожаю тебя! Жду концерт', 'Ааа, скрин в сторис!']), d: S.day}); renderPhone(); }, 900); }
  else if (th.kind === 'partner') { S.st.happy = clamp(S.st.happy + 2, 0, 100); setTimeout(() => { th.list.push({me: false, text: pick(['Люблю тебя', 'Жду вечером', 'Ты лучший(ая)', 'Обнимаю']), d: S.day}); renderPhone(); }, 900); }
  else if (th.kind === 'artist') { const a = ARTISTS.find(x => th.from.startsWith(x.n)); if (a) S.rel[a.id] = clamp((S.rel[a.id] || 0) + 0.5, 0, 100); setTimeout(() => { th.list.push({me: false, text: pick(['Респект', 'Посмотрим', 'Давай на связи', 'Окей, бро']), d: S.day}); renderPhone(); }, 1200); }
  renderPhone(); saveGame();
};

/* ================= YOUTUBE ================= */
function ytApp() {
  const s = S.soc.yt; const v = P.view;
  const tb = tabs([['main', IC.home, 'Главная'], ['shorts', IC.reel, 'Shorts'], ['new', IC.plusSq, ''], ['studio', IC.chart, 'Студия'], ['channel', IC.user, 'Вы']], v, 'ytTab');
  const logo = `<span class="row nw" style="gap:4px;font-weight:800;letter-spacing:-.04em"><span class="yt-red" style="width:30px;height:21px;border-radius:6px;display:grid;place-items:center">${IC.play.replace('<svg', '<svg width="12" style="color:#fff"')}</span>YouTube</span>`;
  let body = '';
  const vidCard = (x, mine) => `<button class="yt-v" style="width:100%;text-align:left;display:block" data-act="ytVid" data-id="${x.id}" data-npc="${mine ? '' : '1'}"><div class="th">${mine && x.trackId && trackById(x.trackId) ? coverSvg(trackCover(trackById(x.trackId)), '') : scene(x.sc || 'concert', x.seed)}${x.type === 'clip' ? `<span class="du">${Math.floor(2 + hash(x.id) % 3)}:${String(hash(x.id) % 60).padStart(2, '0')}</span>` : ''}</div><div class="row nw" style="padding:10px 12px;align-items:flex-start">${mine ? avHtml('me') : avHtml(x.a)}<div class="sp"><div style="font-weight:600;font-size:15px">${esc(x.title)}</div><div class="small" style="color:#aaa">${esc(mine ? S.player.alias : x.a)} · ${fmtK(x.views)} просмотров · ${mine ? ago(x.d) : ri(1, 11) + ' мес. назад'}</div></div></div></button>`;
  if (v === 'main') {
    const mine = s.vids.filter(x => x.type !== 'short').slice(0, 4);
    const npc = Array.from({length: 6}, (_, i) => { const n = S.npc[i * 3]; return {id: 'n' + i, a: n.a, title: n.a + ' — ' + n.t + ' (Official Video)', views: Math.round(n.sc * Math.pow(10, 5 + n.tier * .6)), seed: n.id, sc: 'concert'}; });
    const feed = []; npc.forEach((n, i) => { if (mine[i]) feed.push(vidCard(mine[i], true)); feed.push(vidCard(n)); });
    body = `${head(logo, {noBack: true, right: `<button>${IC.bell}</button><button>${IC.search}</button>`})}<div class="row nw" style="gap:8px;padding:0 12px 10px;overflow-x:auto">${['Все', 'Музыка', 'Клипы', 'Новое', S.player.genre].map((c, i) => `<button class="yt-chip ${i === 0 ? 'on' : ''}">${esc(c)}</button>`).join('')}</div><div class="ab">${feed.join('')}</div>`;
  } else if (v === 'channel') {
    body = `${head(esc(S.player.alias), {noBack: true})}<div class="ab"><div style="height:90px;margin:0 12px;border-radius:12px;overflow:hidden">${art(S.player.alias, 'wave', ['#7c3aed', '#ec4899'])}</div><div class="row nw pad" style="margin:12px 0"><span class="av" style="width:72px;height:72px">${avatarSvg(S.player.av)}</span><div><b style="font-size:20px">${esc(S.player.alias)}</b>${S.soc.yt.f >= 100000 ? ' <span class="chip gray">♪</span>' : ''}<div class="small" style="color:#aaa">@${esc(S.player.alias.toLowerCase().replace(/\s/g, ''))} · ${fmtK(s.f)} подписчиков · ${s.vids.length} видео</div></div></div><div class="row nw pad"><button class="yt-btn sp" data-act="ytTab" data-v="new">Загрузить видео</button><button class="yt-btn" style="background:#272727;color:#fff" data-act="ytTab" data-v="studio">Творческая студия</button></div><h3 class="pad" style="margin:16px 0 8px">Видео</h3>${s.vids.filter(x => x.type !== 'short').map(x => vidCard(x, true)).join('') || '<div class="empty">Видео пока нет. Сними клип на свой трек!</div>'}</div>`;
  } else if (v === 'shorts') {
    const sh = s.vids.filter(x => x.type === 'short');
    body = `${head('Shorts', {noBack: true, right: `<button class="yt-btn" style="min-height:32px" data-act="ytNew" data-t="short">+ Short</button>`})}<div class="ab"><div class="tt-grid">${sh.map(x => `<button data-act="ytVid" data-id="${x.id}">${scene('fans', x.seed)}<span class="vw">${fmtK(x.views)}</span></button>`).join('')}</div>${sh.length ? '' : '<div class="empty">Shorts — быстрый способ набрать подписчиков на канале.</div>'}</div>`;
  } else if (v === 'studio') {
    const v30 = sum(s.vids.map(x => x.today)) ;
    const totalViews = sum(s.vids.map(x => x.views));
    const canMon = s.f >= 1000 && totalViews >= 40000;
    body = `${head('Творческая студия', {noBack: true})}<div class="ab pad"><div style="background:#1f1f1f;border-radius:12px;padding:14px;margin-bottom:10px"><div class="small" style="color:#aaa">Аналитика канала</div><div class="grid g2" style="gap:10px;margin-top:8px"><div><div class="tiny" style="color:#aaa">Подписчики</div><b style="font-size:20px">${fmtN(s.f)}</b></div><div><div class="tiny" style="color:#aaa">Просмотры за день</div><b style="font-size:20px">${fmtN(v30)}</b></div><div><div class="tiny" style="color:#aaa">Всего просмотров</div><b style="font-size:20px">${fmtK(totalViews)}</b></div><div><div class="tiny" style="color:#aaa">Доход (всего)</div><b style="font-size:20px">${money(s.earn)}</b></div></div></div>
    <div style="background:#1f1f1f;border-radius:12px;padding:14px;margin-bottom:10px"><b>Монетизация</b><div class="small" style="color:#aaa;margin:4px 0 10px">${s.mon ? 'Подключена. Доход начисляется ежедневно (RPM музыкального канала ≈ $1,3).' : 'Нужно 1 000 подписчиков и 40 000 просмотров.'}</div>${s.mon ? '<span class="chip green">Партнёрская программа</span>' : `<div class="small">Подписчики: ${fmtN(s.f)} / 1 000</div><div class="bar" style="margin:4px 0 8px"><i style="width:${Math.min(100, s.f / 10)}%;background:#ff0033"></i></div><div class="small">Просмотры: ${fmtN(totalViews)} / 40 000</div><div class="bar" style="margin:4px 0 10px"><i style="width:${Math.min(100, totalViews / 400)}%;background:#ff0033"></i></div><button class="yt-btn" ${canMon ? '' : 'disabled style="opacity:.4"'} data-act="ytMon">Подать заявку</button>`}</div>
    <h3 style="margin:14px 0 8px">Контент</h3>${s.vids.map(x => `<div class="row nw" style="padding:8px 0;border-bottom:1px solid #222"><span class="cov" style="width:72px;height:40px;border-radius:6px">${scene('concert', x.seed)}</span><div class="sp"><div class="small b" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(x.title)}</div><div class="tiny" style="color:#aaa">${fmtN(x.views)} просм. · +${fmtN(x.today)} за день · ${fmtN(x.likes)} лайков</div></div></div>`).join('') || '<div class="small" style="color:#aaa">Нет видео</div>'}</div>`;
  } else if (v === 'vid') {
    const x = s.vids.find(z => z.id === P.arg);
    if (!x) { body = head('Видео') + '<div class="ab"><div class="empty">Видео недоступно в симуляции. Открой своё видео.</div></div>'; }
    else {
      const t = trackById(x.trackId); const cms = genComments(x.id, 10, x.q);
      body = `${head('', {right: ''})}<div class="ab"><div style="aspect-ratio:16/9;position:relative">${t ? coverSvg(trackCover(t), '') : scene('concert', x.seed)}<button style="position:absolute;inset:0;display:grid;place-items:center" data-act="spPlay" data-id="${x.trackId || ''}" aria-label="Смотреть"><span class="yt-red" style="width:68px;height:48px;border-radius:14px;display:grid;place-items:center">${IC.play.replace('<svg', '<svg width="24" style="color:#fff"')}</span></button></div><div class="pad" style="margin-top:10px"><b style="font-size:18px">${esc(x.title)}</b><div class="small" style="color:#aaa">${fmtN(x.views)} просмотров · ${fmtDate(x.d)}${x.premiere ? ' · Премьера' : ''}</div><div class="row nw" style="margin:12px 0">${avHtml('me')}<div class="sp"><b>${esc(S.player.alias)}</b><div class="tiny" style="color:#aaa">${fmtK(s.f)} подписчиков</div></div><span class="yt-btn" style="display:inline-flex;align-items:center">Вы автор</span></div><div class="row nw" style="gap:8px"><span class="yt-chip">${IC.heart.replace('<svg', '<svg width="16"')} ${fmtK(x.likes)}</span><span class="yt-chip">${IC.share.replace('<svg', '<svg width="16"')} Поделиться</span></div><h3 style="margin:16px 0 6px">Комментарии ${fmtK(x.cm)}</h3>${cms.map(c => `<div class="cmt" style="padding:8px 0">${avHtml(c.u)}<div class="sp"><span class="tiny" style="color:#aaa">@${esc(c.u)}</span><div>${esc(c.t)}</div><div class="tiny" style="color:#aaa">${IC.heart.replace('<svg', '<svg width="12"')} ${c.l}</div></div></div>`).join('')}</div></div>`;
    }
  }
  return body + tb;
}
ACT.ytTab = d => { if (d.v === 'new') { ACT.ytNew({t: 'clip'}); return; } P.view = d.v; P.stack = []; renderPhone(); };
ACT.ytVid = d => { if (d.npc) { toast('Видео другого артиста — смотри в своём канале статистику'); return; } go('vid', d.id); };
ACT.ytMon = () => { S.soc.yt.mon = true; notify('yt', 'YouTube', 'Канал принят в партнёрскую программу!'); pushTimeline('Монетизация YouTube'); toast('Монетизация подключена!', 'good'); renderPhone(); saveGame(); };
ACT.ytNew = d => {
  const t = d.t || 'clip'; P.f.ytType = t;
  const rel = released();
  if (!rel.length && t !== 'vlog') { sheet('<h3>Загрузка видео</h3><div class="empty">Сначала выпусти трек — тогда можно снять на него клип или Short.</div>', '#212121'); return; }
  sheet(`<h3>Загрузить</h3><div class="seg" style="margin:12px 0">${[['clip', 'Клип'], ['lyric', 'Lyric video'], ['short', 'Short']].map(([k, n]) => `<button class="${t === k ? 'on' : ''}" data-act="ytNew" data-t="${k}">${n}</button>`).join('')}</div>
  <label class="f">Трек<select name="ytT">${rel.map(x => `<option value="${x.id}">${esc(x.title)}${x.video && t === 'clip' ? ' (клип уже есть)' : ''}</option>`).join('')}</select></label>
  ${t === 'clip' ? `<div class="opt" style="margin-top:10px">${CLIP_TIERS.map((c, i) => `<label class="optc" style="cursor:pointer"><span><span class="n">${c.name}</span><div class="s">Качество ${c.q}${c.minPop ? ' · от популярности ' + c.minPop : ''}</div></span><span class="row nw"><span class="p">${c.price ? money(c.price) : 'бесплатно'}</span><input type="radio" name="ytTier" value="${c.id}" ${i === 1 ? 'checked' : ''} style="width:20px;min-height:20px"></span></label>`).join('')}</div><label class="row nw small" style="margin-top:10px"><input type="checkbox" name="ytPrem" style="width:20px;min-height:20px"> Премьера (+30% просмотров в первый день)</label>` : ''}
  <div class="tiny" style="color:#aaa;margin-top:8px">Энергия: ${t === 'clip' ? 35 : t === 'short' ? 6 : 10}</div>
  <button class="yt-btn" style="width:100%;margin-top:14px;min-height:44px" data-act="ytPublish">Опубликовать</button>`, '#212121');
};
ACT.ytPublish = () => {
  const type = P.f.ytType; const t = trackById(fv('ytT'));
  const tierEl = $('#phone input[name="ytTier"]:checked');
  const prem = $('#phone input[name="ytPrem"]');
  const title = S.player.alias + ' — ' + t.title + (type === 'clip' ? ' (Official Video)' : type === 'lyric' ? ' (Lyric Video)' : ' #shorts');
  const v = uploadYouTube({type: type === 'lyric' ? 'lyric' : type, trackId: t.id, tier: tierEl ? tierEl.value : 'phone', title, premiere: prem && prem.checked});
  if (!v) return; P.sheet = null; P.view = type === 'short' ? 'shorts' : 'channel'; P.stack = [];
  toast('Видео загружено', 'good'); renderPhone(); refreshTop(); saveGame();
};

/* ================= X ================= */
function xApp() {
  const s = S.soc.x; const v = P.view || 'main';
  const xl = '<svg width="24" viewBox="0 0 24 24"><path d="M5 4h4l10 16h-4z" fill="#fff"/><path d="M18 4L6 20" stroke="#fff" stroke-width="1.8"/></svg>';
  if (v === 'profile') {
    return `${head(esc(S.player.alias))}<div class="ab"><div style="height:110px">${art(S.player.alias + 'x', 'lines', ['#1d9bf0', '#a855f7'])}</div><div class="pad" style="margin-top:-36px"><span class="av" style="width:76px;height:76px;border:4px solid #000;display:inline-block">${avatarSvg(S.player.av)}</span><div style="font-weight:800;font-size:20px">${esc(S.player.alias)}${S.st.pop > 40 ? ' <svg width="18" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#1d9bf0"/><path d="M7 12l3 3 7-7" stroke="#fff" stroke-width="2.5" fill="none"/></svg>' : ''}</div><div class="small" style="color:#71767b">@${esc(S.player.alias.toLowerCase().replace(/\s/g, '_'))}</div><div style="margin:8px 0">${esc(S.player.bio)}</div><div class="small" style="color:#71767b">${esc(S.player.city)} · В X с ${fmtDate(S.startDay)}</div><div class="small" style="margin:6px 0"><b>${180 + S.friends.length}</b> <span style="color:#71767b">в читаемых</span> &nbsp; <b>${fmtK(s.f)}</b> <span style="color:#71767b">читателей</span></div></div><div class="x-tabs"><button class="on">Посты</button><button>Ответы</button><button>Медиа</button></div>${s.posts.map(p => xPost('me', p)).join('') || '<div class="empty">Нет постов</div>'}</div>`;
  }
  const npcTweets = S.news.slice(0, 12).map((n, i) => {
    const src = n.me ? pick(['Music Insider', 'Стриминг Сегодня', 'Чарты UA', 'Rap Hub']) : pick(['Music Insider', 'Стриминг Сегодня', 'Pop Culture Daily', 'Rap Hub', 'Charts Watch']);
    return {src, text: n.title, d: n.d, likes: hash(n.id) % 20000 + (n.me ? S.soc.x.f : 0), id: n.id};
  });
  const trends = ['#' + S.player.genre, '#НоваяМузыка', S.npc[0].a, '#' + S.npc[1].t.replace(/\s/g, ''), ...(S.st.pop > 25 ? [S.player.alias] : []), 'Spotify Wrapped', '#Концерты'];
  if (v === 'explore') {
    return `${head('Обзор')}<div class="ab">${trends.map((t, i) => `<div style="padding:12px 14px;border-bottom:1px solid #2f3336"><div class="tiny" style="color:#71767b">${i + 1} · Тренды: Музыка</div><b>${esc(t)}</b><div class="tiny" style="color:#71767b">${fmtK(Math.pow(10, 5 - i * .2) * (1 + hash(t) % 9))} постов</div></div>`).join('')}</div>`;
  }
  const feed = [];
  const mine = s.posts.slice(0, 8);
  npcTweets.forEach((t, i) => { if (mine[i]) feed.push(xPost('me', mine[i])); feed.push(xPost('npc', t)); });
  return `<div class="ahead"><button data-act="xProf">${avHtml('me').replace('class="av ', 'class="av " style="width:32px;height:32px" ')}</button><div class="ttl" style="text-align:center">${xl}</div><button data-act="xExp">${IC.search}</button></div><div class="x-tabs"><button class="on">Для вас</button><button data-act="xExp">Тренды</button></div><div class="ab">${feed.join('')}</div><button data-act="xNew" style="position:absolute;right:16px;bottom:40px;width:56px;height:56px;border-radius:50%;background:#1d9bf0;display:grid;place-items:center;box-shadow:0 4px 14px rgba(0,0,0,.5);z-index:5">${IC.plus}</button>`;
}
function xPost(kind, p) {
  if (kind === 'me') return `<div class="x-post">${avHtml('me')}<div class="sp"><div class="small"><b>${esc(S.player.alias)}</b> <span style="color:#71767b">@${esc(S.player.alias.toLowerCase().replace(/\s/g, '_'))} · ${p.d === S.day ? p.t : fmtShort(p.d)}</span></div><div style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(p.text)}</div><div class="x-acts"><span>${IC.comment}${fmtK(p.cm)}</span><span>${IC.repost}${fmtK(p.rt)}</span><span>${IC.heart}${fmtK(p.likes)}</span><span>${IC.chart}${fmtK(p.views)}</span></div></div></div>`;
  return `<div class="x-post">${avHtml(p.src)}<div class="sp"><div class="small"><b>${esc(p.src)}</b> <span style="color:#71767b">· ${fmtShort(p.d)}</span></div><div>${esc(p.text)}</div><div class="x-acts"><span>${IC.comment}${fmtK(p.likes * .05)}</span><span>${IC.repost}${fmtK(p.likes * .2)}</span><span>${IC.heart}${fmtK(p.likes)}</span><button data-act="xReply" data-t="${esc(p.text)}" style="color:#1d9bf0;font-weight:700">Ответить</button></div></div></div>`;
}
ACT.xProf = () => go('profile');
ACT.xExp = () => go('explore');
ACT.xNew = d => sheet(`<div class="row nw"><span class="av">${avatarSvg(S.player.av)}</span><b class="sp">Новый пост</b></div><textarea name="xText" maxlength="280" placeholder="Что происходит?" style="margin-top:10px;background:#000">${esc(d && d.pre || '')}</textarea><div class="small" style="margin:10px 0 6px;color:#71767b">Тон поста</div><div class="seg">${[['normal', 'Обычный'], ['joke', 'Шутка'], ['announce', 'Анонс'], ['support', 'Поддержка коллег'], ['provoke', 'Провокация']].map(([k, n], i) => `<button class="${(P.f.xTone || 'normal') === k ? 'on' : ''}" data-act="xTone" data-v="${k}">${n}</button>`).join('')}</div><div class="tiny" style="color:#71767b;margin-top:8px">Провокация даёт охват, но может вызвать скандал и снизить репутацию.</div><button class="x-btn" style="width:100%;margin-top:14px;min-height:44px;background:#1d9bf0;color:#fff" data-act="xPost">Опубликовать</button>`, '#000');
ACT.xTone = d => { const t = fv('xText'); P.f.xTone = d.v; ACT.xNew({pre: t}); };
ACT.xReply = d => ACT.xNew({pre: 'Мысли про «' + d.t.slice(0, 60) + '»: '});
ACT.xPost = () => { const t = fv('xText').trim(); if (!t) { toast('Напиши текст', 'bad'); return; } const r = postX({text: t, tone: P.f.xTone || 'normal'}); if (!r) return; P.sheet = null; P.f.xTone = 'normal'; toast(r.scandal ? 'Пост вызвал скандал!' : 'Опубликовано', r.scandal ? 'bad' : 'good'); renderPhone(); refreshTop(); saveGame(); };

/* ================= SPOTIFY ================= */
function spApp() {
  const v = P.view;
  const tb = `${miniPlayer()}${tabs([['main', IC.home, 'Главная'], ['search', IC.search, 'Поиск'], ['charts', IC.chart, 'Чарты'], ['artist', IC.lib, 'Медиатека'], ['s4a', IC.star, 'Для артистов']], v, 'spTab')}`;
  let body = '';
  const rel = released();
  if (v === 'main') {
    const greet = S.clock < 720 ? 'Доброе утро' : S.clock < 1080 ? 'Добрый день' : 'Добрый вечер';
    const pls = PLAYLISTS.slice(0, 6);
    body = `<div class="ab sp-grad" style="--spc:#3b1d6e"><div class="ahead"><span class="av" style="width:32px;height:32px">${avatarSvg(S.player.av)}</span><div class="row nw" style="gap:6px">${['Все', 'Музыка', 'Подкасты'].map((x, i) => `<span class="sp-pill ${i === 0 ? 'on' : ''}" style="display:inline-flex;align-items:center">${x}</span>`).join('')}</div></div><h3 class="pad" style="font-size:22px;margin:4px 0 12px">${greet}</h3>
    <div class="grid g2 pad" style="gap:8px">${[{n: 'Мой артист-профиль', act: 'spTab', v: 'artist', svg: avatarSvg(S.player.av)}, ...rel.slice(0, 3).map(t => ({n: t.title, act: 'spPlay', id: t.id, svg: coverSvg(trackCover(t), '')})), {n: 'Top 50 — ' + country(S.player.country).n, act: 'spTab', v: 'charts', svg: art('top50', 'gradient', ['#1e3a8a', '#1ed760'], 'TOP 50')}, {n: 'Global Top 50', act: 'spTab', v: 'charts', svg: art('gtop', 'gradient', ['#581c87', '#1ed760'], 'GLOBAL')}].slice(0, 6).map(x => `<button class="sp-tile" data-act="${x.act}" data-v="${x.v || ''}" data-id="${x.id || ''}"><span class="cov">${x.svg}</span><span>${esc(x.n)}</span></button>`).join('')}</div>
    ${rel.length ? `<h3 class="pad" style="margin:20px 0 10px">Твои релизы</h3><div class="sp-row">${S.releases.filter(r => r.status === 'out').map(r => `<button data-act="spRel" data-id="${r.id}"><span class="cov" style="display:block">${coverSvg(r.cover, r.title)}</span><b class="small" style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(r.title)}</b><span class="tiny" style="color:#b3b3b3">${r.type} · ${esc(S.player.alias)}</span></button>`).join('')}</div>` : `<div class="pad" style="margin-top:18px"><div class="sp-card"><b>Тебя пока нет на Spotify</b><div class="small" style="color:#b3b3b3">Запиши трек в Студии и выпусти его — он появится здесь.</div></div></div>`}
    <h3 class="pad" style="margin:20px 0 10px">Редакционные подборки</h3><div class="sp-row">${pls.map(p => `<button data-act="spPl" data-n="${esc(p.n)}"><span class="cov" style="display:block">${art(p.n, 'gradient', [['#065f46', '#1ed760'], ['#7c2d12', '#f97316'], ['#1e3a8a', '#60a5fa'], ['#581c87', '#ec4899']][hash(p.n) % 4], p.n)}</span><span class="tiny" style="color:#b3b3b3">${fmtK(p.size)} подписчиков</span></button>`).join('')}</div>
    <h3 class="pad" style="margin:20px 0 10px">Популярные треки</h3>${(S.charts['sp:GLOBAL'] || []).slice(0, 8).map((e, i) => spRowEntry(e, i)).join('')}</div>`;
  } else if (v === 'search') {
    const q = (P.f.spQ || '').toLowerCase();
    const res = q ? [...(S.player.alias.toLowerCase().includes(q) ? [{me: true}] : []), ...ARTISTS.filter(a => a.n.toLowerCase().includes(q)).slice(0, 8).map(a => ({a})), ...NPC_ARTISTS.filter(a => a[0].toLowerCase().includes(q)).slice(0, 6).map(a => ({npc: a}))] : [];
    const tr = q ? S.tracks.filter(t => t.status === 'released' && t.title.toLowerCase().includes(q)) : [];
    body = `${head('Поиск', {noBack: true})}<div class="pad"><input name="spQ" value="${esc(P.f.spQ || '')}" placeholder="Что хочешь послушать?" style="background:#fff;color:#000" data-live="spSearch"></div><div class="ab" style="margin-top:10px">${q ? `${res.map(r => r.me ? `<button class="sp-track" data-act="spTab" data-v="artist"><span class="av" style="width:48px;height:48px">${avatarSvg(S.player.av)}</span><div class="sp"><b>${esc(S.player.alias)}</b><div class="tiny" style="color:#b3b3b3">Исполнитель · это ты</div></div></button>` : r.a ? `<button class="sp-track" data-act="spArtist" data-id="${r.a.id}">${avHtml(r.a.n).replace('class="av ', 'class="av " style="width:48px;height:48px" ')}<div class="sp"><b>${esc(r.a.n)}</b><div class="tiny" style="color:#b3b3b3">Исполнитель · ${esc(r.a.g)} · ${TIER_INFO[r.a.t].label}</div></div></button>` : `<button class="sp-track" data-act="noop">${avHtml(r.npc[0])}<div class="sp"><b>${esc(r.npc[0])}</b><div class="tiny" style="color:#b3b3b3">Исполнитель · ${esc(r.npc[1])}</div></div></button>`).join('')}${tr.map(t => spTrackRow(t)).join('')}${res.length + tr.length ? '' : '<div class="empty">Ничего не найдено</div>'}` : `<h3 class="pad" style="margin-bottom:10px">Жанры</h3><div class="grid g2 pad" style="gap:10px">${GENRES.map(g => `<button style="aspect-ratio:1.7;border-radius:8px;background:${GENRE_INFO[g].color};padding:10px;text-align:left;font-weight:800;font-size:16px;overflow:hidden;position:relative" data-act="spGenre" data-g="${g}">${g}</button>`).join('')}</div>`}</div>`;
  } else if (v === 'genre') {
    const g = P.arg; const list = S.npc.filter(s => s.g === g).slice(0, 12);
    const mine = released().filter(t => t.genre === g);
    body = `${head(esc(g))}<div class="ab">${mine.map(t => spTrackRow(t)).join('')}${list.map((s, i) => `<div class="sp-track"><span class="cov" style="width:44px;height:44px;border-radius:4px">${art(s.id, 'orbs')}</span><div class="sp"><div class="small b">${esc(s.t)}</div><div class="tiny" style="color:#b3b3b3">${esc(s.a)}</div></div></div>`).join('')}</div>`;
  } else if (v === 'artist') {
    const top = rel.slice().sort((a, b) => b.streams - a.streams).slice(0, 5);
    const ml = monthlyListeners();
    body = `<div class="ab"><div class="sp-ahead"><div class="sp-aimg">${avatarSvg(S.player.av).replace('<svg ', '<svg preserveAspectRatio="xMidYMin slice" ')}</div><div class="sp-afade"></div><button class="sp-aback" data-act="back" aria-label="Назад">${IC.back}</button><div class="sp-aname">${S.st.pop > 40 ? '<div class="sp-aver"><i>✓</i> Подтверждённый исполнитель</div>' : ''}<h1>${esc(S.player.alias)}</h1></div></div>
    <div class="pad small" style="color:#b3b3b3">${fmtN(ml)} слушателей за месяц</div><div class="row nw pad" style="margin:10px 0"><span class="sp-pill" style="display:inline-flex;align-items:center;border:1px solid #777;background:none">Вы</span><span class="sp"></span>${top[0] ? `<button class="sp-play" data-act="spPlay" data-id="${top[0].id}">${Player.playing ? IC.pause : IC.play}</button>` : ''}</div>
    <h3 class="pad" style="margin:10px 0">Популярные треки</h3>${top.map((t, i) => spTrackRow(t, i + 1)).join('') || '<div class="pad small" style="color:#b3b3b3">Пока нет треков</div>'}
    <h3 class="pad" style="margin:18px 0 10px">Дискография</h3><div class="sp-row">${S.releases.filter(r => r.status === 'out').map(r => `<button data-act="spRel" data-id="${r.id}"><span class="cov" style="display:block">${coverSvg(r.cover, r.title)}</span><b class="small" style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(r.title)}</b><span class="tiny" style="color:#b3b3b3">${dateOf(r.day).getUTCFullYear()} · ${r.type}</span></button>`).join('') || '<div class="small" style="color:#b3b3b3;padding:0 2px">Релизов пока нет — выпусти первый трек в разделе «Релизы»</div>'}</div>
    <h3 class="pad" style="margin:18px 0 10px">Об исполнителе</h3><div class="pad"><div class="sp-card sp-about"><div class="sp-abimg">${avatarSvg(S.player.av).replace('<svg ', '<svg preserveAspectRatio="xMidYMin slice" ')}</div><div style="padding:14px"><b style="font-size:16px">${fmtN(ml)} слушателей за месяц</b><div class="small" style="color:#d4d4d4;margin-top:8px;line-height:1.45">${esc(S.player.alias)} — ${esc(S.player.genre)}-исполнитель, город ${esc(S.player.city)}. ${rel.length ? `В каталоге ${rel.length} ${rel.length === 1 ? 'трек' : rel.length < 5 ? 'трека' : 'треков'}, всего ${fmtN(sum(rel.map(t => t.streams)))} прослушиваний.` : 'Первый релиз ещё впереди.'}</div>${ml ? Object.entries(S.geo).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([c]) => `<div class="sp-geo"><span>${country(c).n}</span><b>${fmtN(ml * geoShare(c))}</b></div>`).join('') : ''}</div></div></div></div>`;
  } else if (v === 'rel') {
    const r = S.releases.find(x => x.id === P.arg);
    body = `${head('')}<div class="ab"><div style="width:220px;margin:0 auto 14px" class="cov-big">${coverSvg(r.cover, r.title)}</div><div class="pad"><b style="font-size:22px">${esc(r.title)}</b><div class="small row nw" style="margin:4px 0">${avHtml('me').replace('class="av ', 'class="av " style="width:22px;height:22px" ')}<b>${esc(S.player.alias)}</b></div><div class="tiny" style="color:#b3b3b3">${r.type} · ${dateOf(r.day).getUTCFullYear()} · ${fmtN(releaseStreams(r))} прослушиваний</div><div class="row nw" style="margin:10px 0"><span class="sp"></span><button class="sp-play" data-act="spPlay" data-id="${r.tracks[0]}">${IC.play}</button></div></div>${r.tracks.map((id, i) => spTrackRow(trackById(id), i + 1)).join('')}<div class="pad tiny" style="color:#b3b3b3;margin-top:14px">${fmtDate(r.day)}<br>© ${dateOf(r.day).getUTCFullYear()} ${esc(S.label ? S.label.name : S.player.alias)}</div></div>`;
  } else if (v === 'pl') {
    const p = PLAYLISTS.find(x => x.n === P.arg);
    const mine = released().filter(t => t.pl && t.pl.n === p.n);
    body = `${head('')}<div class="ab"><div style="width:200px;margin:0 auto 14px" class="cov-big">${art(p.n, 'gradient', ['#065f46', '#1ed760'], p.n)}</div><div class="pad"><b style="font-size:22px">${esc(p.n)}</b><div class="small" style="color:#b3b3b3">Плейлист от редакции · ${fmtN(p.size)} сохранений</div><div class="tiny" style="color:#b3b3b3;margin:6px 0">Требования: качество от ${p.minQ}, популярность от ${p.minPop}</div></div>${mine.map(t => spTrackRow(t)).join('')}${S.npc.slice(hash(p.n) % 30, hash(p.n) % 30 + 12).map(s => `<div class="sp-track"><span class="cov" style="width:44px;height:44px;border-radius:4px">${art(s.id, 'orbs')}</span><div class="sp"><div class="small b">${esc(s.t)}</div><div class="tiny" style="color:#b3b3b3">${esc(s.a)}</div></div></div>`).join('')}</div>`;
  } else if (v === 'charts') {
    const regs = chartRegions(); const reg = P.f.spReg || S.player.country;
    const regOk = regs.find(r => r.c === reg) ? reg : 'GLOBAL';
    const list = S.charts['sp:' + regOk] || [];
    const prev = S.prevCharts['sp:' + regOk] || {};
    body = `${head('Spotify Charts', {noBack: true})}<div class="row nw" style="gap:6px;padding:0 14px 10px;overflow-x:auto">${regs.map(r => `<button class="sp-pill ${regOk === r.c ? 'on' : ''}" data-act="spReg" data-v="${r.c}">${r.n}</button>`).join('')}</div><div class="ab"><div class="pad" style="margin-bottom:10px"><div class="sp-card row nw" style="background:linear-gradient(135deg,#1ed760,#0e7a3a);color:#000"><b class="sp" style="font-size:20px">Top 50<br><span style="font-size:14px">${esc((regs.find(r => r.c === regOk) || {}).n)}</span></b><span class="tiny b">обновлено<br>${fmtShort(S.day)}</span></div></div>${list.map((e, i) => spChartRow(e, i, prev)).join('')}</div>`;
  } else if (v === 's4a') {
    const h = S.hist.slice(-30);
    const tot30 = sum(h.map(x => x.s));
    const prev30 = sum(S.hist.slice(-60, -30).map(x => x.s));
    const best = rel.slice().sort((a, b) => b.today - a.today);
    body = `${head('Spotify for Artists', {noBack: true})}<div class="ab pad"><div class="sp-card"><div class="tiny" style="color:#b3b3b3">Слушатели (28 дн.)</div><b style="font-size:26px">${fmtN(monthlyListeners())}</b><div class="tiny" style="color:#b3b3b3;margin-top:8px">Прослушивания за 30 дней</div><b style="font-size:20px">${fmtN(tot30)}</b> <span class="tiny" style="color:${tot30 >= prev30 ? '#1ed760' : '#f43f5e'}">${prev30 ? (tot30 >= prev30 ? '▲ ' : '▼ ') + Math.round(Math.abs(tot30 - prev30) / prev30 * 100) + '%' : ''}</span>
    <div style="margin-top:10px">${sparkBars(h.map(x => x.s), '#1ed760')}</div><div class="tiny" style="color:#b3b3b3">Подписчики (фанаты): <b style="color:#fff">${fmtN(S.st.fans)}</b> · Всего: <b style="color:#fff">${fmtN(S.totals.streams)}</b></div></div>
    <h3 style="margin:16px 0 8px">Треки за вчера</h3>${best.map(t => `<div class="row nw" style="padding:8px 0;border-bottom:1px solid #222"><span class="cov" style="width:40px;height:40px;border-radius:4px">${coverSvg(trackCover(t), '')}</span><div class="sp"><div class="small b">${esc(t.title)}</div><div class="tiny" style="color:#b3b3b3">${fmtN(t.streams)} всего${t.pl ? ' · в плейлисте «' + esc(t.pl.n) + '»' : ''}${t.chart && t.chart['sp:GLOBAL'] ? ' · #' + t.chart['sp:GLOBAL'] + ' Global' : ''}</div></div><b class="small">+${fmtN(t.today)}</b></div>`).join('') || '<div class="small" style="color:#b3b3b3">Нет выпущенных треков</div>'}
    <h3 style="margin:16px 0 8px">Питчинг в плейлисты</h3><div class="sp-card"><div class="small" style="color:#b3b3b3">Отправь трек редакторам. Шанс зависит от качества и популярности. Стоимость — работа PR: ${money(2000 + S.st.pop * 400)}.</div><select name="pitch" style="margin:10px 0">${trackOpts(t => t.status === 'released' && !t.pl)}</select><button class="btn sp-green" style="width:100%;border-radius:22px;color:#000" data-act="spPitch">Отправить питч</button></div>
    <h3 style="margin:16px 0 8px">Доход со стриминга</h3><div class="sp-card small">Spotify: <b>${money(S.fin.spotify || 0)}</b><br>Apple Music: <b>${money(S.fin.apple || 0)}</b><br>YouTube Music: <b>${money(S.fin.youtube || 0)}</b>${S.label ? `<div class="tiny" style="color:#b3b3b3;margin-top:6px">Лейбл ${esc(S.label.name)}: тебе ${Math.round(S.label.share * 100)}% роялти</div>` : ''}</div></div>`;
  }
  return body + tb;
}
function sparkBars(vals, color) { const m = Math.max(1, ...vals); return `<div style="display:flex;gap:2px;align-items:flex-end;height:60px">${vals.map(v => `<i style="flex:1;height:${Math.max(2, v / m * 100)}%;background:${color};border-radius:2px;display:block"></i>`).join('')}</div>`; }
function spTrackRow(t, n) {
  if (!t) return '';
  const on = Player.playing && Player.track && Player.track.id === t.id;
  return `<button class="sp-track" data-act="spPlay" data-id="${t.id}">${n ? `<span class="n">${n}</span>` : ''}<span class="cov" style="width:44px;height:44px;border-radius:4px">${coverSvg(trackCover(t), '')}</span><div class="sp"><div class="small b" style="color:${on ? '#1ed760' : '#fff'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(t.title)}</div><div class="tiny" style="color:#b3b3b3">${t.status === 'released' ? '' : 'Скоро · '}${esc(trackArtists(t))}</div></div><span class="tiny" style="color:#b3b3b3">${fmtN(t.streams)}</span></button>`;
}
function spRowEntry(e, i) { return `<button class="sp-track" ${e.me ? `data-act="spPlay" data-id="${e.k}"` : ''}><span class="n">${i + 1}</span><span class="cov" style="width:44px;height:44px;border-radius:4px">${e.me ? coverSvg(trackCover(trackById(e.k)), '') : art(e.k, 'orbs')}</span><div class="sp"><div class="small b" style="color:${e.me ? '#1ed760' : '#fff'}">${esc(e.t)}</div><div class="tiny" style="color:#b3b3b3">${esc(e.a)}</div></div></button>`; }
function spChartRow(e, i, prev, color) {
  const p = prev[e.k]; const mv = !p ? '<span style="color:#1ed760">NEW</span>' : p > i + 1 ? `<span style="color:#1ed760">▲${p - i - 1}</span>` : p < i + 1 ? `<span style="color:#f43f5e">▼${i + 1 - p}</span>` : '<span style="color:#777">–</span>';
  return `<button class="chart-row ${e.me ? 'me' : ''}" ${e.me ? `data-act="spPlay" data-id="${e.k}"` : ''}><span class="pos">${i + 1}</span><span class="mv">${mv}</span><span class="cov" style="width:44px;height:44px;border-radius:4px">${e.me ? coverSvg(trackCover(trackById(e.k)), '') : art(e.k, 'orbs')}</span><div class="sp"><div class="small b" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:${e.me ? (color || '#1ed760') : '#fff'}">${esc(e.t)}</div><div class="tiny" style="color:#b3b3b3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(e.a)}</div></div><span class="tiny" style="color:#b3b3b3">${fmtK(e.v)}</span></button>`;
}
function miniPlayer() {
  if (!Player.track) return '';
  const t = Player.track;
  return `<div class="miniplayer"><span class="cov">${coverSvg(trackCover(t), '')}</span><div class="sp" style="min-width:0"><div class="small b" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(t.title)}</div><div class="tiny" style="opacity:.75">${esc(trackArtists(t))}</div></div><button data-act="spToggle" style="width:36px;height:36px;display:grid;place-items:center" aria-label="Пауза">${Player.playing ? IC.pause.replace('<svg', '<svg width="22"') : IC.play.replace('<svg', '<svg width="22"')}</button><div class="pb"><i id="pbar" style="width:${Math.round(Player.progress() * 100)}%"></i></div></div>`;
}
ACT.spTab = d => { P.view = d.v; P.stack = []; renderPhone(); };
ACT.spReg = d => { P.f.spReg = d.v; renderPhone(); };
ACT.spRel = d => go('rel', d.id);
ACT.spPl = d => go('pl', d.n);
ACT.spGenre = d => go('genre', d.g);
ACT.spArtist = d => {
  const a = artistById(d.id); const ti = TIER_INFO[a.t];
  sheet(`<div class="row nw">${avHtml(a.n).replace('class="av ', 'class="av " style="width:64px;height:64px" ')}<div><b style="font-size:20px">${esc(a.n)}</b><div class="small" style="color:#b3b3b3">${esc(a.g)} · ${country(a.c).n} · ${ti.label}</div></div></div><div class="small" style="margin-top:12px">Слушателей в месяц: <b>${fmtN([0, 3e5, 1.5e6, 6e6, 3e7, 7e7][a.t] * (0.8 + (hash(a.id) % 40) / 100))}</b><br>Твои отношения: <b>${Math.round(S.rel[a.id] || 0)}/100</b></div><div class="small" style="color:#b3b3b3;margin-top:8px">Предложить фит можно в Студии → «Фиты».</div><button class="btn sp-green" style="width:100%;margin-top:12px;color:#000;border-radius:22px" data-act="goStudioFeats">Открыть фиты</button>`, '#181818');
};
ACT.spPlay = d => {
  const t = trackById(d.id); if (!t) return;
  if (Player.track && Player.track.id === t.id && Player.playing) Player.stop(); else Player.play(t);
  renderPhone();
};
ACT.spToggle = () => { Player.toggle(); renderPhone(); };
ACT.spPitch = () => {
  const t = trackById(fv('pitch')); if (!t) { toast('Нет подходящего трека', 'bad'); return; }
  const cost = 2000 + Math.round(S.st.pop * 400);
  if (!pay(cost, 'promo', 'Питчинг «' + t.title + '»')) return;
  const pl = chance(0.3 + t.q / 250) ? assignPlaylist(t, true) : null;
  toast(pl ? 'Трек добавлен в «' + pl.n + '»!' : 'Редакторы отклонили питч', pl ? 'good' : 'bad'); renderPhone(); saveGame();
};
function onPlayerChange() { if (P.open && (P.app === 'spotify' || P.app === 'apple' || P.app === 'sc' || P.app === 'yt' || P.app === 'chrome')) renderPhone(); if (typeof renderNowPlaying === 'function') renderNowPlaying(); }
function onPlayerTick() { const b = $('#pbar'); if (b) b.style.width = Math.round(Player.progress() * 100) + '%'; }

/* ================= APPLE MUSIC ================= */
function amApp() {
  const v = P.view; const rel = released();
  const tb = `${miniPlayer().replace('#3b2a5a', '#2c2c2e')}${tabs([['main', IC.home, 'Главная'], ['new', IC.grid, 'Обзор'], ['charts', IC.chart, 'Чарты'], ['artist', IC.user, 'Артист']], v, 'amTab')}`;
  let body = '';
  if (v === 'main' || v === 'new') {
    body = `${head('<span style="font-size:30px">' + (v === 'main' ? 'Главная' : 'Обзор') + '</span>', {noBack: true})}<div class="ab">${rel[0] ? `<div class="am-hero" style="margin:0 14px 16px;border-radius:14px">${coverSvg(trackCover(rel[0]), '')}<div class="ov"><div class="tiny b am-red">НОВЫЙ РЕЛИЗ</div><b style="font-size:22px">${esc(rel[0].title)}</b><div class="small">${esc(S.player.alias)}</div></div></div>` : ''}
    <h3 class="pad" style="margin-bottom:10px">Лучшие плейлисты</h3><div class="sp-row am-row">${['A-List: ' + S.player.genre, 'Хиты сегодня', 'Новая музыка', 'Танцевальные', 'Чилл'].map((n, i) => `<button data-act="noop"><span class="cov" style="display:block">${art(n, ['gradient', 'wave', 'sun', 'orbs', 'grid'][i], [['#fa2d48', '#7c3aed'], ['#0ea5e9', '#a855f7'], ['#f97316', '#db2777'], ['#22c55e', '#3b82f6'], ['#111', '#fa2d48']][i], n)}</span><span class="tiny" style="color:#aaa">Apple Music</span></button>`).join('')}</div>
    <h3 class="pad" style="margin:18px 0 10px">Топ-песни сейчас</h3>${(S.charts['am:GLOBAL'] || []).slice(0, 10).map((e, i) => spChartRow(e, i, S.prevCharts['am:GLOBAL'] || {}, '#fa2d48')).join('')}</div>`;
  } else if (v === 'charts') {
    const regs = chartRegions(); const reg = P.f.amReg || 'GLOBAL';
    const list = S.charts['am:' + reg] || [];
    body = `${head('<span style="font-size:28px">Чарты</span>', {noBack: true})}<div class="row nw" style="gap:6px;padding:0 14px 10px;overflow-x:auto">${regs.map(r => `<button class="sp-pill ${reg === r.c ? 'on' : ''}" style="${reg === r.c ? 'background:#fa2d48;color:#fff' : ''}" data-act="amReg" data-v="${r.c}">${r.n}</button>`).join('')}</div><div class="ab"><div class="pad tiny" style="color:#aaa;margin-bottom:6px">Топ-50: ${esc((regs.find(r => r.c === reg) || {}).n)}</div>${list.map((e, i) => spChartRow(e, i, S.prevCharts['am:' + reg] || {}, '#fa2d48')).join('')}</div>`;
  } else if (v === 'artist') {
    const seg = P.f.amSeg || 'all';
    const outs = S.releases.filter(r => r.status === 'out' && (seg === 'all' || (seg === 'albums' ? r.type !== 'Сингл' : r.type === 'Сингл')));
    const amStreams = Math.round(S.totals.streams * 0.2);
    body = `<div class="ab"><div class="am-hero" style="margin-top:-50px">${avatarSvg(S.player.av)}<div class="ov"><b style="font-size:32px;font-family:var(--disp)">${esc(S.player.alias)}</b></div></div><div class="row nw pad" style="gap:8px;margin:4px 0 14px"><button class="am-btn" data-act="spPlay" data-id="${(rel[0] || {}).id || ''}">${IC.play.replace('<svg', '<svg width="16"')} Слушать</button><button class="am-btn" data-act="amShuffle">Перемешать</button></div>
    <div class="grid g2 pad" style="gap:8px;margin-bottom:14px">${[['Прослушиваний в Apple Music', fmtK(amStreams)], ['Релизов', S.releases.filter(r => r.status === 'out').length], ['Лучший трек', esc((rel.slice().sort((a, b) => b.streams - a.streams)[0] || {}).title || '—')], ['Лучшая позиция', bestPeak('am')]].map(([k, v2]) => `<div style="background:#2c2c2e;border-radius:12px;padding:10px"><div class="tiny" style="color:#aaa">${k}</div><b>${v2}</b></div>`).join('')}</div>
    <div class="am-seg">${[['all', 'Всё'], ['albums', 'Альбомы и EP'], ['singles', 'Синглы']].map(([k, n]) => `<button class="${seg === k ? 'on' : ''}" data-act="amSeg" data-v="${k}">${n}</button>`).join('')}</div>
    <div class="grid g2 pad" style="gap:12px">${outs.map(r => `<button data-act="amRel" data-id="${r.id}" style="text-align:left"><span class="cov-big" style="display:block;border-radius:8px">${coverSvg(r.cover, r.title)}</span><div class="small b" style="margin-top:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(r.title)}</div><div class="tiny" style="color:#aaa">${r.type} · ${dateOf(r.day).getUTCFullYear()}</div></button>`).join('')}</div>${outs.length ? '' : '<div class="empty">Нет релизов</div>'}</div>`;
  } else if (v === 'rel') {
    const r = S.releases.find(x => x.id === P.arg);
    body = `${head('')}<div class="ab"><div style="width:230px;margin:0 auto 14px" class="cov-big">${coverSvg(r.cover, r.title)}</div><div style="text-align:center"><b style="font-size:20px">${esc(r.title)}</b><div class="am-red">${esc(S.player.alias)}</div><div class="tiny" style="color:#aaa">${esc(trackById(r.tracks[0]).genre)} · ${dateOf(r.day).getUTCFullYear()} · ${r.type}</div></div><div class="row nw pad" style="gap:8px;margin:12px 0"><button class="am-btn" data-act="spPlay" data-id="${r.tracks[0]}">${IC.play.replace('<svg', '<svg width="16"')} Слушать</button></div>${r.tracks.map((id, i) => { const t = trackById(id); return `<button class="sp-track" data-act="spPlay" data-id="${id}" style="border-bottom:1px solid #2c2c2e"><span class="n">${i + 1}</span><div class="sp"><div class="small">${esc(t.title)}${t.feat ? ' <span style="color:#aaa">(feat. ' + esc(artistById(t.feat).n) + ')</span>' : ''}</div></div><span class="tiny" style="color:#aaa">${fmtK(t.streams * .2)}</span></button>`; }).join('')}<div class="pad tiny" style="color:#aaa;margin-top:12px">${r.tracks.length} песен · ${fmtDate(r.day)}<br>Реакция: ${esc(r.reaction)}</div></div>`;
  }
  return body + tb;
}
function bestPeak(plat) { let b = null; released().forEach(t => Object.entries(t.peak || {}).forEach(([k, p]) => { if (k.startsWith(plat + ':') && (b === null || p < b.p)) b = {p, r: k.split(':')[1]}; })); return b ? '#' + b.p + ' (' + ((chartRegions().find(r => r.c === b.r) || {}).n || b.r) + ')' : '—'; }
ACT.amTab = d => { P.view = d.v; P.stack = []; renderPhone(); };
ACT.amReg = d => { P.f.amReg = d.v; renderPhone(); };
ACT.amSeg = d => { P.f.amSeg = d.v; renderPhone(); };
ACT.amRel = d => go('rel', d.id);
ACT.amShuffle = () => { const r = released(); if (r.length) { Player.play(pick(r)); renderPhone(); } };

/* ================= SOUNDCLOUD ================= */
function scApp() {
  const s = S.soc.sc; const v = P.view;
  const tb = tabs([['main', IC.home, 'Лента'], ['search', IC.search, 'Поиск'], ['upload', IC.plusSq, 'Загрузить'], ['profile', IC.user, 'Профиль']], v, 'scTab');
  let body = '';
  const wave = (seed, p) => `<div class="sc-wave">${Array.from({length: 48}, (_, i) => `<i class="${i / 48 < p ? 'p' : ''}" style="height:${15 + (hash(seed + i) % 85)}%"></i>`).join('')}</div>`;
  const card = (x, mine) => `<div style="padding:12px 14px;border-bottom:1px solid #222"><div class="row nw" style="align-items:flex-start"><span class="cov" style="width:64px;height:64px;border-radius:2px">${mine ? coverSvg(trackById(x.trackId) ? trackById(x.trackId).cover : {seed: x.seed, style: 'orbs', c: 0}, '') : art(x.seed, 'wave', ['#ff5500', '#ffaa00'])}</span><div class="sp"><div class="tiny" style="color:#999">${esc(mine ? S.player.alias : x.a)}</div><b class="small">${esc(x.title)}</b>${mine && trackById(x.trackId) ? `<button class="sc-btn" style="min-height:28px;padding:0 10px;font-size:12px;margin-top:4px" data-act="spPlay" data-id="${x.trackId}">${IC.play.replace('<svg', '<svg width="12"')} Слушать</button>` : ''}</div></div><div style="margin-top:8px">${wave(x.seed || x.id, Player.track && mine && Player.track.id === x.trackId ? Player.progress() : 0)}</div><div class="row nw tiny" style="color:#999;margin-top:6px;gap:14px"><span>${IC.play.replace('<svg', '<svg width="11"')} ${fmtK(x.plays)}</span><span>${IC.heart.replace('<svg', '<svg width="12"')} ${fmtK(x.likes)}</span><span>${IC.repost.replace('<svg', '<svg width="12"')} ${fmtK(x.reposts)}</span><span>${IC.comment.replace('<svg', '<svg width="12"')} ${fmtK(x.cm)}</span><span class="sp"></span><span>${mine ? ago(x.d) : ''}</span></div>${mine && P.view === 'track' ? genComments(x.id, 6, x.q).map(c => `<div class="cmt" style="padding:6px 0">${avHtml(c.u)}<div><span class="tiny" style="color:#999">${esc(c.u)} · ${ri(0, 3)}:${String(ri(0, 59)).padStart(2, '0')}</span><div class="small">${esc(c.t)}</div></div></div>`).join('') : ''}</div>`;
  const npcs = NPC_ARTISTS.filter(a => a[3] <= 2).concat(NPC_ARTISTS.slice(0, 4));
  if (v === 'main') {
    const feed = [];
    s.tracks.slice(0, 4).forEach(x => feed.push(card(x, true)));
    npcs.slice(0, 6).forEach((a, i) => feed.push(card({a: a[0], title: pick(NPC_SONG_WORDS[0]) + ' ' + pick(NPC_SONG_WORDS[1]) + ' (prod. ' + pick(['kxng', 'lowkey', 'nightbeats', 'ivn']) + ')', plays: hash(a[0] + S.day) % 90000, likes: hash(a[0]) % 4000, reposts: hash(a[0] + 1) % 400, cm: hash(a[0] + 2) % 200, seed: a[0] + i})));
    body = `${head('<span class="row nw" style="gap:6px"><span class="sc-or" style="width:28px;height:28px;border-radius:6px;display:grid;place-items:center">' + appIcon('sc').replace('<svg', '<svg width="28"') + '</span>Лента</span>', {noBack: true})}<div class="ab">${feed.join('')}</div>`;
  } else if (v === 'search') {
    body = `${head('Новые артисты', {noBack: true})}<div class="ab"><div class="pad small" style="color:#999;margin-bottom:8px">Андеграунд, который скоро выстрелит. Репост помогает завести знакомства.</div>${npcs.map(a => `<div class="row nw" style="padding:10px 14px;border-bottom:1px solid #222">${avHtml(a[0])}<div class="sp"><b class="small">${esc(a[0])}</b><div class="tiny" style="color:#999">${esc(a[1])} · ${fmtK(hash(a[0]) % 30000 + 500)} подписчиков</div></div><button class="sc-btn" style="min-height:30px;padding:0 10px;font-size:12px" data-act="scRepost" data-n="${esc(a[0])}">Репост</button></div>`).join('')}</div>`;
  } else if (v === 'upload') {
    const ts = S.tracks.filter(t => !s.tracks.find(x => x.trackId === t.id));
    body = `${head('Загрузить трек', {noBack: true})}<div class="ab pad"><div class="small" style="color:#999;margin-bottom:12px">Выкладывай демо и неизданные треки, чтобы протестировать реакцию и разогреть фанатов до релиза. Плеи демо добавят хайпа на релизе.</div>${ts.length ? ts.map(t => `<div class="row nw" style="padding:10px 0;border-bottom:1px solid #222"><span class="cov">${coverSvg(t.cover, '')}</span><div class="sp"><b class="small">${esc(t.title)}</b><div class="tiny" style="color:#999">${t.status === 'released' ? 'Выпущен' : 'Неизданный / демо'} · качество ${t.q}</div></div><button class="sc-btn" data-act="scUpload" data-id="${t.id}">Загрузить</button></div>`).join('') : '<div class="empty">Нет треков для загрузки. Запиши новый в Студии.</div>'}</div>`;
  } else if (v === 'profile') {
    const plays = sum(s.tracks.map(x => x.plays));
    body = `<div class="ab"><div style="height:130px;margin-top:-50px">${art(S.player.alias + 'sc', 'wave', ['#ff5500', '#7c3aed'])}</div><div class="pad" style="margin-top:-36px"><span class="av" style="width:84px;height:84px;display:inline-block;border:3px solid #121212">${avatarSvg(S.player.av)}</span><b style="font-size:20px;display:block">${esc(S.player.alias)}</b><div class="tiny" style="color:#999">${esc(S.player.city)}</div><div class="row nw small" style="gap:18px;margin:10px 0"><span><b>${fmtK(s.f)}</b> подписчиков</span><span><b>${s.tracks.length}</b> треков</span><span><b>${fmtK(plays)}</b> плеев</span></div></div>${s.tracks.map(x => `<button style="width:100%;text-align:left" data-act="scTrack" data-id="${x.id}">${card(x, true)}</button>`).join('') || '<div class="empty">Нет треков</div>'}</div>`;
  } else if (v === 'track') {
    const x = s.tracks.find(z => z.id === P.arg);
    body = `${head(esc(x.title))}<div class="ab">${card(x, true)}</div>`;
  }
  return body + tb;
}
ACT.scTab = d => { P.view = d.v; P.stack = []; renderPhone(); };
ACT.scTrack = d => go('track', d.id);
ACT.scUpload = d => { const r = uploadSoundCloud(d.id); if (r) { toast('Загружено на SoundCloud', 'good'); P.view = 'profile'; renderPhone(); saveGame(); } };
ACT.scRepost = d => { S.soc.sc.f += ri(1, 6); toast('Репост сделан'); const el = document.activeElement; if (el) { el.textContent = 'Готово'; el.disabled = true; } };

/* ================= SHAZAM ================= */
function szApp() {
  const v = P.view;
  const tb = tabs([['main', IC.search, 'Shazam'], ['charts', IC.chart, 'Чарты'], ['mine', IC.music, 'Мои треки']], v, 'szTab');
  let body = '';
  if (v === 'main') {
    const r = P.szRes;
    body = `<div class="ab" style="text-align:center;padding-top:20px"><div style="font-weight:800;font-size:20px">${P.szState === 'listen' ? 'Слушаю…' : 'Нажмите, чтобы шазамить'}</div><button class="sz-btn ${P.szState === 'listen' ? 'listen' : ''}" data-act="szGo">${appIcon('shazam').replace('<rect width="60" height="60" fill="url(#asz)"/>', '').replace('<svg', '<svg')}</button>
    ${r ? `<div class="sz-card" style="margin:0 20px;text-align:left"><div class="row nw"><span class="cov" style="width:64px;height:64px">${r.me ? coverSvg(trackCover(trackById(r.k)), '') : art(r.k, 'orbs')}</span><div class="sp"><b style="font-size:17px">${esc(r.t)}</b><div class="small">${esc(r.a)}</div><div class="tiny" style="opacity:.8">${fmtN(r.v)} шазамов сегодня</div></div></div>${r.me ? '<div class="small" style="margin-top:8px">Это твой трек! Люди находят его в кафе, клубах и машинах.</div>' : ''}</div>` : `<div class="small" style="opacity:.85;padding:0 30px">Shazam показывает, какие песни люди ищут в реальной жизни. Рост шазамов — признак будущего хита.</div>`}</div>`;
  } else if (v === 'charts') {
    const regs = chartRegions().filter(r => S.charts['sz:' + r.c]); const reg = P.f.szReg && S.charts['sz:' + P.f.szReg] ? P.f.szReg : 'GLOBAL';
    body = `${head('Shazam Top 50', {noBack: true})}<div class="row nw" style="gap:6px;padding:0 14px 10px;overflow-x:auto">${regs.map(r => `<button class="sp-pill ${reg === r.c ? 'on' : ''}" style="${reg === r.c ? 'background:#fff;color:#0a4fd6' : 'background:rgba(0,0,0,.25)'}" data-act="szReg" data-v="${r.c}">${r.n}</button>`).join('')}</div><div class="ab">${(S.charts['sz:' + reg] || []).map((e, i) => spChartRow(e, i, S.prevCharts['sz:' + reg] || {}, '#fff')).join('')}</div>`;
  } else if (v === 'mine') {
    const ts = released().slice().sort((a, b) => b.shazam - a.shazam);
    body = `${head('Мои треки в Shazam', {noBack: true})}<div class="ab pad">${ts.map(t => `<div class="sz-card row nw" style="margin-bottom:8px"><span class="cov">${coverSvg(trackCover(t), '')}</span><div class="sp"><b>${esc(t.title)}</b><div class="tiny" style="opacity:.8">Всего: ${fmtN(t.shazam)} · сегодня +${fmtN(t.shazToday)}</div>${t.chart && Object.keys(t.chart).find(k => k.startsWith('sz:')) ? `<span class="chip" style="background:#fff;color:#0a4fd6;margin-top:4px">#${t.chart[Object.keys(t.chart).find(k => k.startsWith('sz:'))]} в Shazam</span>` : ''}</div></div>`).join('') || '<div class="empty" style="color:#fff">Выпусти трек — и люди начнут его шазамить.</div>'}</div>`;
  }
  return body + tb.replace('class="atabs"', 'class="atabs" style="border-color:rgba(255,255,255,.2)"');
}
ACT.szTab = d => { P.view = d.v; P.stack = []; renderPhone(); };
ACT.szReg = d => { P.f.szReg = d.v; renderPhone(); };
ACT.szGo = () => {
  if (P.szState === 'listen') return;
  P.szState = 'listen'; P.szRes = null; renderPhone();
  setTimeout(() => {
    const list = S.charts['sz:' + S.player.country] || S.charts['sz:GLOBAL'] || [];
    const mine = list.filter(e => e.me);
    P.szRes = mine.length && chance(.5) ? pick(mine) : pick(list.slice(0, 20)) || null;
    P.szState = 'idle'; if (P.open && P.app === 'shazam') renderPhone();
  }, 2200);
};

/* ================= НОВОСТИ ================= */
const NEWS_CATS = {release: 'Релизы', scandal: 'Скандалы', interview: 'Интервью', award: 'Премии', chart: 'Чарты', tour: 'Туры', rumor: 'Слухи', fans: 'Фанаты', viral: 'Вирусное', beef: 'Конфликты', playlist: 'Плейлисты', career: 'Карьера', industry: 'Индустрия', life: 'Жизнь звёзд', flop: 'Провалы'};
function newsApp() {
  const v = P.view; const f = P.f.nCat || 'all';
  if (v === 'art') {
    const n = S.news.find(x => x.id === P.arg);
    const extra = n.me ? 'По данным стриминговых сервисов, у ' + S.player.alias + ' сейчас ' + fmtN(monthlyListeners()) + ' слушателей в месяц и ' + fmtN(S.st.fans) + ' преданных фанатов. Эксперты отмечают: «Это один из самых интересных артистов в жанре ' + S.player.genre + '».' : 'Источники в индустрии подчёркивают, что конкуренция за внимание слушателей в ' + year() + ' году высока как никогда.';
    return `${head(NEWS_CATS[n.cat] || 'Новости')}<div class="ab"><div style="aspect-ratio:16/10">${scene(n.scene === 'industry' ? 'city' : n.scene, n.seed)}</div><div class="pad" style="margin-top:14px"><div class="nw-cat">${(NEWS_CATS[n.cat] || '').toUpperCase()}</div><h2 style="font-size:22px;margin:6px 0 10px">${esc(n.title)}</h2><div class="tiny" style="color:#888;margin-bottom:12px">Музыкальная редакция · ${fmtDate(n.d)}</div><p>${esc(n.text)}</p><p style="color:#bbb">${esc(extra)}</p><div class="small" style="color:#888;margin-top:20px">Реакции читателей</div>${genComments(n.id, 5, n.me ? 50 + S.st.rep / 3 : 50).map(c => `<div class="cmt" style="padding:6px 0">${avHtml(c.u)}<div><b class="small">${esc(c.u)}</b><div class="small">${esc(c.t.replace('трек', 'новость').replace('Трек', 'Новость'))}</div></div></div>`).join('')}</div></div>`;
  }
  const list = S.news.filter(n => f === 'all' || (f === 'me' ? n.me : n.cat === f));
  const top = list[0];
  return `${head('<span style="font-family:var(--disp);font-size:22px">Новости <span style="color:#f472b6">музыки</span></span>', {noBack: true})}<div class="row nw" style="gap:6px;padding:0 14px 12px;overflow-x:auto">${[['all', 'Главное'], ['me', 'Обо мне'], ['release', 'Релизы'], ['chart', 'Чарты'], ['scandal', 'Скандалы'], ['tour', 'Туры'], ['award', 'Премии'], ['interview', 'Интервью'], ['rumor', 'Слухи'], ['viral', 'Вирусное']].map(([k, n]) => `<button class="sp-pill ${f === k ? 'on' : ''}" style="${f === k ? 'background:#f472b6;color:#000' : ''}" data-act="nCat" data-v="${k}">${n}</button>`).join('')}</div><div class="ab">
  ${top ? `<button class="nw-big" style="display:block;width:calc(100% - 28px)" data-act="nArt" data-id="${top.id}">${scene(top.scene === 'industry' ? 'city' : top.scene, top.seed)}<span class="ov"><span class="nw-cat">${(NEWS_CATS[top.cat] || '').toUpperCase()}</span><b style="font-size:19px;line-height:1.2">${esc(top.title)}</b><span class="tiny" style="opacity:.7">${fmtDate(top.d)}</span></span></button>` : '<div class="empty">Новостей нет</div>'}
  ${list.slice(1, 60).map(n => `<button class="nw-item" data-act="nArt" data-id="${n.id}"><span class="cov">${scene(n.scene === 'industry' ? 'city' : n.scene, n.seed)}</span><span class="sp"><span class="nw-cat">${(NEWS_CATS[n.cat] || '').toUpperCase()}${n.me ? ' · О ТЕБЕ' : ''}</span><b class="small" style="display:block;line-height:1.3">${esc(n.title)}</b><span class="tiny" style="color:#888">${ago(n.d)}</span></span></button>`).join('')}</div>`;
}
ACT.nCat = d => { P.f.nCat = d.v; renderPhone(); };
ACT.nArt = d => go('art', d.id);

/* ================= СООБЩЕНИЯ ================= */
function msgsApp() {
  const v = P.view;
  if (v === 'th') {
    const th = S.msgs.find(m => m.id === P.arg); th.unread = 0;
    const offerBox = (m, i) => {
      const o = m.offer; if (!o) return '';
      if (o.status !== 'open') return `<div class="offer small" style="opacity:.7">Предложение: ${({accepted: 'принято', declined: 'отклонено', expired: 'истекло'})[o.status] || o.status}</div>`;
      if (o.type === 'beef') return `<div class="offer"><b>Как ответить?</b><div class="col" style="margin-top:8px"><button class="btn sm pri" data-act="offer" data-th="${th.id}" data-i="${i}" data-y="1" data-x="diss">Выпустить дисс (медийность ↑, репутация ↓)</button><button class="btn sm" data-act="offer" data-th="${th.id}" data-i="${i}" data-y="1" data-x="peace">Проигнорировать (репутация ↑)</button></div></div>`;
      const label = {feat: 'Фит за ' + money(o.fee), label: 'Контракт: аванс ' + money(o.adv), brand: 'Интеграция: ' + money(o.pay), fest: 'Выступление: ' + money(o.fee), interview: 'Интервью (−15 энергии)'}[o.type];
      return `<div class="offer"><b>${label}</b>${o.exp ? `<div class="tiny dim">Действует до ${fmtDate(o.exp)}</div>` : ''}<div class="row nw" style="margin-top:8px"><button class="btn sm pri sp" data-act="offer" data-th="${th.id}" data-i="${i}" data-y="1">Принять</button><button class="btn sm sp" data-act="offer" data-th="${th.id}" data-i="${i}" data-y="0">Отказать</button></div></div>`;
    };
    return `${head(`<div class="row nw">${avHtml(th.from).replace('class="av ', 'class="av " style="width:32px;height:32px" ')}<span>${esc(th.from)}</span></div>`)}<div class="ab" style="display:flex;flex-direction:column;padding:8px 0">${th.list.map((m, i) => `<div class="dm-bub ${m.me ? 'me' : 'them'}">${esc(m.text)}<div class="tiny" style="opacity:.55;margin-top:2px">${fmtShort(m.d)}</div></div>${offerBox(m, i)}`).join('')}</div><div class="tg-in" style="background:#111"><textarea name="dm" placeholder="Сообщение" rows="1" style="background:#222"></textarea><button class="tg-send" style="background:linear-gradient(135deg,#7c3aed,#db2777)" data-act="dmSend" data-id="${th.id}">${IC.send}</button></div>`;
  }
  const f = P.f.mF || 'all';
  const list = S.msgs.filter(m => f === 'all' || (f === 'offers' ? m.list.some(x => x.offer && x.offer.status === 'open') : m.kind === f));
  return `${head('<span style="font-size:28px">Сообщения</span>', {noBack: true})}<div class="row nw" style="gap:6px;padding:0 14px 10px;overflow-x:auto">${[['all', 'Все'], ['offers', 'Предложения'], ['artist', 'Артисты'], ['fan', 'Фанаты'], ['brand', 'Бренды'], ['label', 'Лейблы']].map(([k, n]) => `<button class="sp-pill ${f === k ? 'on' : ''}" style="${f === k ? 'background:#a855f7;color:#fff' : ''}" data-act="mF" data-v="${k}">${n}</button>`).join('')}</div><div class="ab">${list.map(th => { const last = th.list[th.list.length - 1]; const open = th.list.some(x => x.offer && x.offer.status === 'open'); return `<button class="row nw" style="padding:10px 14px;width:100%;text-align:left" data-act="mTh" data-id="${th.id}">${avHtml(th.from).replace('class="av ', 'class="av " style="width:52px;height:52px" ')}<div class="sp" style="border-bottom:1px solid #1c1c1c;padding-bottom:10px"><div class="row nw"><b class="sp" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(th.from)}</b><span class="tiny dim">${fmtShort(last.d)}</span></div><div class="small" style="color:#999;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${last.me ? 'Вы: ' : ''}${esc(last.text)}</div>${open ? '<span class="chip pink" style="margin-top:4px">предложение</span>' : ''}</div>${th.unread ? `<span class="badge" style="border:0">${th.unread}</span>` : ''}</button>`; }).join('') || '<div class="empty">Нет сообщений</div>'}</div>`;
}
ACT.mTh = d => go('th', d.id);
ACT.mF = d => { P.f.mF = d.v; renderPhone(); };
ACT.offer = d => { answerOffer(d.th, +d.i, d.y === '1', d.x); saveGame(); if (P.open) renderPhone(); refreshTop(); if (!P.open) renderAll(); };

/* ================= БАНК ================= */
function bankApp() {
  const f = P.f.bF || 'all';
  const tx = S.tx.filter(t => f === 'all' || (f === 'in' ? t.a > 0 : t.a < 0)).slice(0, 80);
  const h = S.hist.slice(-30);
  return `${head('Банк', {noBack: true})}<div class="ab"><div class="bank-card"><div class="row nw"><b style="font-family:var(--disp)">NEON BANK</b><span class="sp"></span><span class="tiny">${S.currency}</span></div><div><div class="tiny" style="opacity:.8">Баланс</div><div style="font-family:var(--disp);font-size:30px;font-weight:700">${money(S.money)}</div><div class="tiny" style="opacity:.8">≈ ${money(S.money, S.currency === 'USD' ? 'UAH' : 'USD')} · ≈ ${money(S.money, S.currency === 'EUR' ? 'UAH' : 'EUR')}</div></div><div class="row nw tiny"><span>${esc(S.player.first.toUpperCase())} ${esc(S.player.last.toUpperCase())}</span><span class="sp"></span><span>•••• ${String(hash(S.player.alias) % 9000 + 1000)}</span></div></div>
  <div class="grid g2 pad" style="gap:8px;margin-bottom:14px"><div style="background:#16161f;border-radius:14px;padding:12px"><div class="tiny dim">Доход за 30 дн.</div><b class="good">+${money(sum(h.map(x => x.inc)))}</b></div><div style="background:#16161f;border-radius:14px;padding:12px"><div class="tiny dim">Расходы за 30 дн.</div><b class="bad">−${money(sum(h.map(x => x.exp)))}</b></div></div>
  <div class="pad small dim" style="margin-bottom:6px">Курс ${year()}: 1 $ = ${rate('USD').toFixed(2)} ₴ · 1 € = ${rate('EUR').toFixed(2)} ₴</div>
  <div class="row nw" style="gap:6px;padding:0 14px 10px">${[['all', 'Все'], ['in', 'Поступления'], ['out', 'Списания']].map(([k, n]) => `<button class="sp-pill ${f === k ? 'on' : ''}" style="${f === k ? 'background:#a855f7;color:#fff' : ''}" data-act="bF" data-v="${k}">${n}</button>`).join('')}</div>
  ${tx.map(t => `<div class="row nw" style="padding:10px 14px;border-bottom:1px solid #1a1a22"><span style="width:38px;height:38px;border-radius:12px;background:${t.a > 0 ? 'rgba(52,211,153,.15)' : 'rgba(244,63,94,.12)'};display:grid;place-items:center;font-weight:800;font-size:13px">${(CAT_NAMES[t.c] || '?').slice(0, 2)}</span><div class="sp"><div class="small b" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(t.t)}</div><div class="tiny dim">${CAT_NAMES[t.c] || ''} · ${fmtDate(t.d)}</div></div><b class="small ${t.a > 0 ? 'good' : ''}">${t.a > 0 ? '+' : ''}${money(t.a)}</b></div>`).join('') || '<div class="empty">Операций нет</div>'}</div>`;
}
ACT.bF = d => { P.f.bF = d.v; renderPhone(); };

/* ================= КАЛЕНДАРЬ ================= */
function calApp() {
  const ev = [];
  S.concerts.filter(c => (c.status === 'planned' || c.status === 'fest') && c.day >= S.day).forEach(c => ev.push({d: c.day, t: c.fest ? 'Фестиваль ' + c.fest : 'Концерт: ' + c.city, s: c.fest ? c.city : (VENUES.find(v => v.id === c.venue) || {}).name + ' · продано ' + fmtN(c.sold) + '/' + fmtN(c.cap), col: '#ec4899'}));
  S.releases.filter(r => r.status === 'scheduled').forEach(r => ev.push({d: r.day, t: 'Релиз: ' + r.title, s: r.type, col: '#8b5cf6'}));
  if (S.label) ev.push({d: S.label.until, t: 'Окончание контракта', s: S.label.name, col: '#3b82f6'});
  const dt = dateOf(S.day); const m = dt.getUTCMonth(), y = dt.getUTCFullYear();
  const first = dayOf(y, m, 1); const dow = (dateOf(first).getUTCDay() + 6) % 7; const dim = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  if (m === 11) ev.push({d: dayOf(y, 11, 12), t: 'Премия «Золотая Волна»', s: 'Национальная музыкальная премия', col: '#fbbf24'});
  if (m <= 1) ev.push({d: dayOf(y, 1, 8), t: 'World Sound Awards', s: 'Международная премия', col: '#fbbf24'});
  const marks = new Set(ev.map(e => e.d));
  ev.sort((a, b) => a.d - b.d);
  return `${head(`<span style="font-size:26px">${['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'][m]} <span style="color:#ff453a">${y}</span></span>`, {noBack: true})}<div class="ab"><div class="pad" style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center">${['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map(d => `<span class="tiny dim">${d}</span>`).join('')}${Array.from({length: dow}, () => '<span></span>').join('')}${Array.from({length: dim}, (_, i) => { const dd = first + i; const today = dd === S.day; return `<span style="aspect-ratio:1;display:grid;place-items:center;border-radius:50%;font-weight:${today ? 800 : 500};background:${today ? '#ff453a' : 'transparent'};position:relative">${i + 1}${marks.has(dd) ? '<i style="position:absolute;bottom:3px;width:5px;height:5px;border-radius:50%;background:#ec4899"></i>' : ''}</span>`; }).join('')}</div>
  <h3 class="pad" style="margin:18px 0 10px">Ближайшие события</h3>${ev.filter(e => e.d >= S.day).map(e => `<div class="row nw" style="padding:10px 14px;border-bottom:1px solid #1c1c1e"><i style="width:4px;align-self:stretch;border-radius:2px;background:${e.col}"></i><div class="sp"><b class="small">${esc(e.t)}</b><div class="tiny dim">${esc(e.s)}</div></div><span class="tiny">${fmtDate(e.d, false)}<br><span class="dim">через ${e.d - S.day} дн.</span></span></div>`).join('') || '<div class="empty">Нет запланированных событий. Запланируй релиз или концерт!</div>'}</div>`;
}

/* ================= СТУДИЯ (мобильная) ================= */
function studioApp() {
  const drafts = S.tracks.filter(t => t.status === 'draft');
  const feats = Object.entries(S.feats).filter(([, f]) => f.status === 'accepted').map(([id]) => artistById(id));
  return `${head('Студия', {noBack: true})}<div class="ab pad"><div style="border-radius:18px;padding:16px;background:linear-gradient(135deg,#312e81,#0e7490);margin-bottom:14px"><b style="font-size:18px">Записать новый трек</b><div class="small" style="opacity:.85;margin:4px 0 12px">Полная студия: биты, продюсеры, вокал, сведение, обложки и фиты.</div><button class="btn" style="background:#fff;color:#000;border:0" data-act="goStudio">Открыть студию</button></div>
  <h3 style="margin:8px 0">Черновики (${drafts.length})</h3>${drafts.map(t => `<div class="row nw" style="padding:8px 0;border-bottom:1px solid #1c1c26"><span class="cov">${coverSvg(t.cover, '')}</span><div class="sp"><b class="small">${esc(t.title)}</b><div class="tiny dim">${esc(t.genre)} · качество ${t.q}${t.feat ? ' · feat. ' + esc(artistById(t.feat).n) : ''}</div></div><button class="btn sm" data-act="spPlay" data-id="${t.id}">${IC.play.replace('<svg', '<svg width="14"')}</button></div>`).join('') || '<div class="small dim">Нет неизданных треков</div>'}
  <h3 style="margin:16px 0 8px">Подтверждённые фиты</h3>${feats.map(a => `<div class="small">• ${esc(a.n)}</div>`).join('') || '<div class="small dim">Нет. Отправь запрос артисту в студии.</div>'}
  <div class="row" style="margin-top:16px"><button class="btn sp" data-act="goStudioSnips">Сниппеты (${S.snips.filter(x => x.status === 'snip').length})</button><button class="btn sp" data-act="app" data-id="chrome">Snipz в Chrome</button></div><button class="btn pri" style="width:100%;margin-top:10px" data-act="goReleases">Выпустить релиз</button>${miniPlayer()}</div>`;
}
ACT.goStudio = () => { closePhone(); setTab('studio'); };
ACT.goStudioFeats = () => { closePhone(); setTab('studio'); UI.studioTab = 'feats'; renderView(); };
ACT.goReleases = () => { closePhone(); setTab('releases'); };

/* ================= НАСТРОЙКИ ================= */
function setApp() {
  return `${head('<span style="font-size:28px">Настройки</span>', {noBack: true})}<div class="ab"><div class="set-g"><div><span class="av" style="width:56px;height:56px">${avatarSvg(S.player.av)}</span><div class="sp"><b>${esc(S.player.first)} ${esc(S.player.last)}</b><div class="small dim">${esc(S.player.alias)} · ${esc(S.player.city)}, ${country(S.player.country).n}</div></div></div></div>
  <div class="pad tiny dim" style="margin-bottom:6px">ОБОИ</div><div class="pad" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:18px">${WALLPAPERS.map((w, i) => `<button data-act="setWall" data-i="${i}" style="aspect-ratio:9/16;border-radius:12px;background:${w};border:2px solid ${S.ph.wall === i ? '#fff' : 'transparent'}" aria-label="Обои ${i + 1}"></button>`).join('')}</div>
  <div class="pad tiny dim" style="margin-bottom:6px">ВАЛЮТА</div><div class="set-g">${[['UAH', 'Гривна (₴)'], ['USD', 'Доллар ($)'], ['EUR', 'Евро (€)']].map(([k, n]) => `<button data-act="setCur" data-v="${k}"><span class="sp">${n}</span>${S.currency === k ? IC.check.replace('<svg', '<svg width="20" style="color:#0a84ff"') : ''}</button>`).join('')}</div>
  <div class="pad tiny dim" style="margin-bottom:6px">ИГРА</div><div class="set-g"><button data-act="saveNow"><span class="sp">Сохранить сейчас</span><span class="tiny dim">Слот ${S.slot + 1}</span></button><button data-act="toMenu"><span class="sp">Слоты сохранения / главное меню</span></button><button data-act="newGame"><span class="sp" style="color:#ff453a">Начать новую карьеру</span></button></div>
  <div class="pad tiny dim" style="line-height:1.5">Music Star Simulator. Игра автоматически сохраняется после каждого дня в памяти браузера. Реальные имена артистов, брендов и платформ используются как игровые персонажи и декорации; все события, цифры и диалоги вымышлены.</div></div>`;
}
ACT.setWall = d => { S.ph.wall = +d.i; renderPhone(); saveGame(); };
ACT.setCur = d => { S.currency = d.v; renderPhone(); refreshTop(); saveGame(); };
ACT.saveNow = () => toast(saveGame() ? 'Игра сохранена' : 'Сохранение недоступно в этом браузере', 'good');

const APP_RENDER = {ig: igApp, tt: ttApp, tg: tgApp, yt: ytApp, x: xApp, spotify: spApp, apple: amApp, sc: scApp, shazam: szApp, news: newsApp, msgs: msgsApp, bank: bankApp, cal: calApp, studio: studioApp, settings: setApp};

ACT.openPhone = () => openPhone();
ACT.closePhone = () => closePhone();
ACT.app = d => openApp(d.id);
ACT.goHome = () => { if (!P.app) closePhone(); else goHome(); };
ACT.back = () => back();
ACT.nc = () => { P.nc = !P.nc; if (!P.nc) S.notifs.forEach(n => n.read = true); renderPhone(); };
ACT.ncClear = () => { S.notifs = []; P.nc = false; renderPhone(); };
ACT.sheetBg = (d, el, e) => { if (e.target === el) { P.sheet = null; renderPhone(); } };
ACT.noop = () => {};
