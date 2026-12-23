/* MUSIC STAR SIMULATOR — ядро: утилиты, графика, состояние, сохранения */
'use strict';

let S = null;               // текущее состояние игры
const SAVE_PREFIX = 'mss_slot_';
const SLOTS = 3;

/* ---------- утилиты ---------- */
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rand = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rand(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const chance = p => Math.random() < p;
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
const sum = a => a.reduce((x, y) => x + y, 0);
let SVGN = 0; const sid = p => p + (++SVGN).toString(36);

function hash(str) { let h = 2166136261; str = String(str); for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function srng(seed) { let s = hash(seed) || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }

function fmtN(n) {
  n = Math.round(n || 0);
  const a = Math.abs(n);
  if (a < 10000) return n.toLocaleString('ru-RU');
  if (a < 1e6) return (n / 1e3).toFixed(a < 1e5 ? 1 : 0).replace('.', ',').replace(',0', '') + ' тыс.';
  if (a < 1e9) return (n / 1e6).toFixed(a < 1e7 ? 2 : 1).replace('.', ',').replace(/,?0+$/, '') + ' млн';
  return (n / 1e9).toFixed(2).replace('.', ',').replace(/,?0+$/, '') + ' млрд';
}
function fmtK(n) { // компактно для соцсетей
  n = Math.round(n || 0); const a = Math.abs(n);
  if (a < 1000) return String(n);
  if (a < 1e6) return (n / 1e3).toFixed(a < 1e4 ? 1 : 0).replace('.', ',').replace(',0', '') + 'K';
  if (a < 1e9) return (n / 1e6).toFixed(1).replace('.', ',').replace(',0', '') + 'M';
  return (n / 1e9).toFixed(1).replace('.', ',') + 'B';
}
function year() { return dateOf(S.day).getUTCFullYear(); }
function rate(cur, y) { y = clamp(y || (S ? year() : 2026), 2015, 2026); return RATES[y][cur]; }
function money(uah, cur) {
  cur = cur || (S && S.currency) || 'UAH';
  let v = uah, sym = '₴';
  if (cur === 'USD') { v = uah / rate('USD'); sym = '$'; }
  if (cur === 'EUR') { v = uah / rate('EUR'); sym = '€'; }
  if (Math.abs(v) < 0.5) v = 0;
  const a = Math.abs(v);
  let s;
  if (a >= 1e6) s = (v / 1e6).toFixed(a >= 1e8 ? 0 : 2).replace('.', ',') + ' млн';
  else s = Math.round(v).toLocaleString('ru-RU');
  return cur === 'UAH' ? s + ' ₴' : sym + s;
}
const usd = x => x * rate('USD'); // доллары → гривны

function dayOf(y, m, d) { return Math.floor(Date.UTC(y, m, d) / 864e5); }
function dateOf(d) { return new Date(d * 864e5); }
function fmtDate(d, withYear = true) { const t = dateOf(d); return t.getUTCDate() + ' ' + MONTHS_GEN[t.getUTCMonth()] + (withYear ? ' ' + t.getUTCFullYear() : ''); }
function fmtShort(d) { const t = dateOf(d); return t.getUTCDate() + ' ' + MONTHS_SHORT[t.getUTCMonth()]; }
function ago(d) { const k = S.day - d; if (k <= 0) return 'сегодня'; if (k === 1) return 'вчера'; if (k < 7) return k + ' дн. назад'; if (k < 30) return Math.floor(k / 7) + ' нед. назад'; if (k < 365) return Math.floor(k / 30) + ' мес. назад'; return Math.floor(k / 365) + ' г. назад'; }
function fmtDur(s) { s = Math.round(s || 0); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
function trackDur(t) { return t ? (t.dur || t.len || (120 + hash(t.id) % 90)) : 0; }
function fmtTotal(s) { s = Math.round(s); const m = Math.floor(s / 60); return m >= 60 ? Math.floor(m / 60) + ' ч ' + (m % 60) + ' мин' : m + ' мин ' + (s % 60) + ' с'; }
function clockStr() { const m = S.clock % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); }

/* ---------- процедурная графика (SVG) ---------- */
function art(seed, style = 'gradient', c = ['#7c3aed', '#ec4899'], text = '') {
  const r = srng(seed); const id = sid('g');
  const [a, b] = c;
  let body = '';
  const defs = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><radialGradient id="${id}r"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>`;
  if (style === 'gradient') {
    body = `<rect width="100" height="100" fill="url(#${id})"/><circle cx="${20 + r() * 60}" cy="${20 + r() * 60}" r="${25 + r() * 25}" fill="#fff" opacity=".12"/>`;
  } else if (style === 'orbs') {
    body = `<rect width="100" height="100" fill="#07070c"/>` + [0, 1, 2, 3, 4].map(i => `<circle cx="${r() * 100}" cy="${r() * 100}" r="${8 + r() * 26}" fill="${i % 2 ? a : b}" opacity="${.5 + r() * .4}" filter="blur(0)"/>`).join('') + `<rect width="100" height="100" fill="url(#${id})" opacity=".25"/>`;
  } else if (style === 'lines') {
    body = `<rect width="100" height="100" fill="#0b0b12"/>` + Array.from({length: 14}, (_, i) => `<line x1="-10" y1="${i * 8 + r() * 4}" x2="110" y2="${i * 8 - 20 + r() * 40}" stroke="${i % 2 ? a : b}" stroke-width="${.6 + r() * 2.4}" opacity=".85"/>`).join('');
  } else if (style === 'sun') {
    body = `<rect width="100" height="100" fill="url(#${id})"/><circle cx="50" cy="58" r="26" fill="#fde68a" opacity=".9"/>` + [0, 1, 2, 3, 4].map(i => `<rect x="0" y="${60 + i * 6}" width="100" height="${1.5 + i * .6}" fill="${a}"/>`).join('') + `<path d="M0 85 L30 70 L55 82 L80 66 L100 78 L100 100 L0 100Z" fill="#0b0b12" opacity=".85"/>`;
  } else if (style === 'grid') {
    body = `<rect width="100" height="100" fill="#0a0612"/><rect width="100" height="50" fill="url(#${id})" opacity=".55"/>` + Array.from({length: 11}, (_, i) => `<line x1="50" y1="50" x2="${i * 10 - 25 + i * 5}" y2="100" stroke="${b}" stroke-width=".5"/>`).join('') + [0, 1, 2, 3, 4, 5].map(i => `<line x1="0" x2="100" y1="${52 + i * i * 1.6}" y2="${52 + i * i * 1.6}" stroke="${b}" stroke-width=".5"/>`).join('') + `<circle cx="50" cy="40" r="16" fill="${a}"/>`;
  } else if (style === 'wave') {
    body = `<rect width="100" height="100" fill="#06060a"/>` + Array.from({length: 7}, (_, i) => { const y = 20 + i * 10; const k = 6 + r() * 10; return `<path d="M0 ${y} C25 ${y - k} 25 ${y + k} 50 ${y} S75 ${y - k} 100 ${y}" stroke="url(#${id})" stroke-width="${1 + i * .4}" fill="none" opacity="${.4 + i * .08}"/>`; }).join('');
  } else if (style === 'portrait') {
    body = `<rect width="100" height="100" fill="url(#${id})"/><circle cx="50" cy="42" r="17" fill="#0b0b12"/><path d="M18 100 C20 72 80 72 82 100Z" fill="#0b0b12"/><circle cx="${30 + r() * 40}" cy="${15 + r() * 20}" r="${10 + r() * 10}" fill="url(#${id}r)" opacity=".35"/>`;
  } else if (style === 'city') {
    body = `<rect width="100" height="100" fill="url(#${id})"/>` + Array.from({length: 12}, (_, i) => { const h = 20 + r() * 50; const x = i * 8.5; return `<rect x="${x}" y="${100 - h}" width="8" height="${h}" fill="#08080d"/>` + Array.from({length: 4}, (_, j) => r() > .5 ? `<rect x="${x + 2}" y="${100 - h + 4 + j * 8}" width="1.6" height="2" fill="#fde68a" opacity=".8"/>` : '').join(''); }).join('') + `<circle cx="78" cy="22" r="7" fill="#fff" opacity=".85"/>`;
  } else if (style === 'mono') {
    body = `<rect width="100" height="100" fill="${a}"/><rect x="${15 + r() * 20}" y="${15 + r() * 20}" width="${30 + r() * 25}" height="${30 + r() * 25}" fill="none" stroke="${b}" stroke-width="2.5"/>`;
  }
  const t = text ? `<text x="7" y="92" font-family="Unbounded,Manrope,sans-serif" font-size="${text.length > 12 ? 6.5 : 9}" font-weight="700" fill="#fff" opacity=".95">${esc(text.toUpperCase().slice(0, 22))}</text>` : '';
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">${defs}${body}${t}</svg>`;
}
function coverSvg(cov, text) { return art(cov.seed, cov.style, COVER_COLORS[cov.c] || COVER_COLORS[0], cov.text === false ? '' : text); }

/* Сцены для публикаций */
function scene(kind, seed) {
  const r = srng(seed + kind);
  const pal = [['#7c3aed', '#ec4899'], ['#2563eb', '#22d3ee'], ['#be185d', '#f97316'], ['#4c1d95', '#a855f7'], ['#0f172a', '#6366f1']][Math.floor(r() * 5)];
  const [a, b] = pal; const id = sid('s');
  const g = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`;
  let s = '';
  if (kind === 'concert') {
    s = `<rect width="100" height="100" fill="#06060c"/>` + [15, 40, 65, 88].map((x, i) => `<path d="M${x} 0 L${x - 18} 70 L${x + 18} 70Z" fill="${i % 2 ? a : b}" opacity=".35"/>`).join('') + `<rect x="0" y="62" width="100" height="6" fill="${a}" opacity=".7"/>` + Array.from({length: 22}, (_, i) => `<circle cx="${i * 4.8}" cy="${84 + r() * 6}" r="${4 + r() * 2}" fill="#000"/><rect x="${i * 4.8 - 1}" y="${70 + r() * 8}" width="1.2" height="${8}" fill="#000" opacity="${r() > .6 ? 1 : 0}"/>`).join('') + `<rect x="0" y="88" width="100" height="12" fill="#000"/>`;
  } else if (kind === 'studio') {
    s = `<rect width="100" height="100" fill="url(#${id})"/><rect x="0" y="66" width="100" height="34" fill="#0b0b12"/>` + Array.from({length: 16}, (_, i) => `<rect x="${8 + i * 5.2}" y="72" width="3" height="${4 + r() * 18}" fill="${r() > .5 ? '#22d3ee' : '#a855f7'}"/>`).join('') + `<rect x="47" y="18" width="7" height="22" rx="3.5" fill="#111"/><rect x="49.5" y="40" width="2" height="22" fill="#111"/><circle cx="50.5" cy="29" r="8" fill="none" stroke="#111" stroke-width="1.6"/>`;
  } else if (kind === 'city') {
    return art(seed, 'city', pal);
  } else if (kind === 'car') {
    s = `<rect width="100" height="100" fill="url(#${id})"/><rect x="0" y="70" width="100" height="30" fill="#111"/><path d="M14 70 L24 56 L44 50 L66 50 L80 58 L88 70Z" fill="#0a0a0a"/><rect x="34" y="53" width="30" height="7" fill="#9ca3af" opacity=".5"/><circle cx="30" cy="72" r="6" fill="#222" stroke="#666"/><circle cx="74" cy="72" r="6" fill="#222" stroke="#666"/><rect x="84" y="62" width="4" height="2" fill="#fde68a"/>`;
  } else if (kind === 'nature') {
    s = `<rect width="100" height="100" fill="url(#${id})"/><circle cx="70" cy="30" r="12" fill="#fde68a" opacity=".9"/><path d="M0 80 L25 45 L45 70 L65 40 L100 80 L100 100 L0 100Z" fill="#0b0b12"/><rect x="0" y="85" width="100" height="15" fill="#020617"/>`;
  } else if (kind === 'party') {
    s = `<rect width="100" height="100" fill="#0a0612"/>` + Array.from({length: 30}, () => `<circle cx="${r() * 100}" cy="${r() * 70}" r="${r() * 3 + .6}" fill="${r() > .5 ? a : b}" opacity="${.5 + r() * .5}"/>`).join('') + `<circle cx="50" cy="16" r="9" fill="#e5e7eb" opacity=".7"/>` + Array.from({length: 9}, (_, i) => `<path d="M${6 + i * 11} 100 L${10 + i * 11} 66 Q${12 + i * 11} 58 ${14 + i * 11} 66 L${18 + i * 11} 100Z" fill="#000"/><line x1="${12 + i * 11}" y1="66" x2="${8 + i * 11 + r() * 8}" y2="${48 + r() * 8}" stroke="#000" stroke-width="2"/>`).join('');
  } else if (kind === 'fans') {
    s = `<rect width="100" height="100" fill="url(#${id})"/>` + Array.from({length: 26}, (_, i) => `<circle cx="${(i % 13) * 8 + 4}" cy="${i < 13 ? 70 : 86}" r="5" fill="#0b0b12"/><rect x="${(i % 13) * 8}" y="${i < 13 ? 74 : 90}" width="8" height="14" fill="#0b0b12"/>`).join('') + Array.from({length: 8}, () => `<circle cx="${r() * 100}" cy="${30 + r() * 30}" r="1.2" fill="#fff"/>`).join('');
  } else if (kind === 'travel') {
    s = `<rect width="100" height="100" fill="url(#${id})"/><rect x="0" y="74" width="100" height="26" fill="#0e7490" opacity=".8"/><path d="M60 74 L60 30 L64 30 L64 74Z" fill="#0b0b12"/><path d="M62 30 C50 22 42 28 40 34 M62 30 C74 22 82 28 84 34 M62 30 C56 18 64 14 70 18" stroke="#0b0b12" stroke-width="3" fill="none"/><path d="M10 40 l6 -2 l-6 -2z M22 30 l5 -2 l-5 -2z" fill="#0b0b12"/>`;
  } else if (kind === 'selfie' || kind === 'portrait') {
    return S ? avatarSvg(S.player.av, pal) : art(seed, 'portrait', pal);
  } else if (kind === 'food') {
    s = `<rect width="100" height="100" fill="url(#${id})"/><ellipse cx="50" cy="60" rx="34" ry="14" fill="#f8fafc"/><circle cx="42" cy="55" r="8" fill="#f97316"/><circle cx="56" cy="56" r="7" fill="#84cc16"/><circle cx="50" cy="62" r="5" fill="#dc2626"/>`;
  } else if (kind === 'cover') {
    return art(seed, 'orbs', pal);
  } else {
    return art(seed, 'gradient', pal);
  }
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">${g}${s}</svg>`;
}

/* Аватар артиста */
const SKIN = ['#f5d0b5', '#e8b796', '#c98e66', '#a06a45', '#7a4b2c', '#4d2e1b'];
const HAIR_COLORS = ['#111111', '#3b2414', '#7b4a24', '#d6b46a', '#e5e7eb', '#ec4899', '#8b5cf6', '#22d3ee', '#ef4444'];
const HAIR_STYLES = ['Короткая', 'Бокс', 'Кудри', 'Длинные', 'Каре', 'Дреды', 'Ирокез', 'Пучок', 'Лысый'];
const ACCS = ['Нет', 'Очки', 'Тёмные очки', 'Цепь', 'Кепка', 'Серьги', 'Балаклава', 'Наушники'];
const OUTFITS = ['#111827', '#7c3aed', '#ec4899', '#2563eb', '#f5f5f5', '#16a34a', '#b91c1c', '#f59e0b'];
const AV_BG = [['#7c3aed', '#ec4899'], ['#2563eb', '#22d3ee'], ['#be185d', '#f97316'], ['#0f172a', '#6366f1'], ['#111', '#555'], ['#4c1d95', '#0ea5e9']];

function avatarSvg(av, bgOverride) {
  av = av || {skin: 1, hair: 0, hc: 0, acc: 0, out: 0, bg: 0};
  const sk = SKIN[av.skin] || SKIN[1], hc = HAIR_COLORS[av.hc] || HAIR_COLORS[0], out = OUTFITS[av.out] || OUTFITS[0];
  const [a, b] = bgOverride || AV_BG[av.bg] || AV_BG[0];
  const id = sid('av');
  let hair = '';
  switch (av.hair) {
    case 0: hair = `<path d="M31 40 C31 22 69 22 69 40 C66 32 34 32 31 40Z" fill="${hc}"/>`; break;
    case 1: hair = `<path d="M32 38 C33 26 67 26 68 38 L68 34 C64 30 36 30 32 34Z" fill="${hc}"/>`; break;
    case 2: hair = [26, 33, 40, 47, 54, 61, 68, 74].map((x, i) => `<circle cx="${x}" cy="${30 + (i % 2) * 4 + Math.abs(50 - x) / 5}" r="7" fill="${hc}"/>`).join(''); break;
    case 3: hair = `<path d="M29 42 C27 18 73 18 71 42 L74 74 L64 74 L66 42 C60 32 40 32 34 42 L36 74 L26 74Z" fill="${hc}"/>`; break;
    case 4: hair = `<path d="M29 44 C27 18 73 18 71 44 L71 58 L64 58 L65 40 C58 33 42 33 35 40 L36 58 L29 58Z" fill="${hc}"/>`; break;
    case 5: hair = `<path d="M31 40 C31 22 69 22 69 40Z" fill="${hc}"/>` + [30, 36, 42, 58, 64, 70].map(x => `<rect x="${x - 2}" y="36" width="4" height="${28 + (x % 3) * 4}" rx="2" fill="${hc}"/>`).join(''); break;
    case 6: hair = `<path d="M44 34 C44 12 56 12 56 34Z" fill="${hc}"/>`; break;
    case 7: hair = `<circle cx="50" cy="20" r="8" fill="${hc}"/><path d="M31 40 C31 24 69 24 69 40 C66 32 34 32 31 40Z" fill="${hc}"/>`; break;
    default: hair = '';
  }
  let acc = '';
  switch (av.acc) {
    case 1: acc = `<circle cx="42" cy="46" r="5" fill="none" stroke="#111" stroke-width="1.6"/><circle cx="58" cy="46" r="5" fill="none" stroke="#111" stroke-width="1.6"/><line x1="47" y1="46" x2="53" y2="46" stroke="#111" stroke-width="1.6"/>`; break;
    case 2: acc = `<rect x="35" y="42" width="13" height="7" rx="3" fill="#0a0a0a"/><rect x="52" y="42" width="13" height="7" rx="3" fill="#0a0a0a"/><line x1="48" y1="44" x2="52" y2="44" stroke="#0a0a0a" stroke-width="1.6"/>`; break;
    case 3: acc = `<path d="M38 70 Q50 84 62 70" stroke="#facc15" stroke-width="2.4" fill="none"/><circle cx="50" cy="80" r="3" fill="#facc15"/>`; break;
    case 4: acc = `<path d="M30 36 C30 20 70 20 70 36Z" fill="${out === '#f5f5f5' ? '#111' : '#f5f5f5'}"/><rect x="50" y="33" width="26" height="5" rx="2.5" fill="${out === '#f5f5f5' ? '#111' : '#f5f5f5'}"/>`; break;
    case 5: acc = `<circle cx="31" cy="52" r="2.2" fill="#facc15"/><circle cx="69" cy="52" r="2.2" fill="#facc15"/>`; break;
    case 6: acc = `<path d="M29 44 C27 14 73 14 71 44 L71 62 C60 70 40 70 29 62Z" fill="#111"/><rect x="36" y="40" width="28" height="11" rx="5" fill="${sk}"/><circle cx="43" cy="46" r="1.6" fill="#111"/><circle cx="57" cy="46" r="1.6" fill="#111"/>`; break;
    case 7: acc = `<path d="M29 46 C29 20 71 20 71 46" stroke="#111" stroke-width="3.5" fill="none"/><rect x="25" y="42" width="8" height="13" rx="3" fill="#a855f7"/><rect x="67" y="42" width="8" height="13" rx="3" fill="#a855f7"/>`; break;
  }
  const face = av.acc === 6 ? '' : `<circle cx="43" cy="47" r="1.8" fill="#1a1a1a"/><circle cx="57" cy="47" r="1.8" fill="#1a1a1a"/><path d="M45 56 Q50 59 55 56" stroke="#1a1a1a" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="100" height="100" fill="url(#${id})"/><path d="M16 100 C18 76 34 68 50 68 C66 68 82 76 84 100Z" fill="${out}"/><rect x="44" y="58" width="12" height="12" fill="${sk}"/><ellipse cx="50" cy="46" rx="18" ry="20" fill="${sk}"/>${hair}${face}${acc}</svg>`;
}
function npcAvatar(name) {
  const r = srng(name);
  return avatarSvg({skin: Math.floor(r() * 6), hair: Math.floor(r() * 9), hc: Math.floor(r() * 9), acc: Math.floor(r() * 8), out: Math.floor(r() * 8), bg: Math.floor(r() * 6)});
}

/* ---------- состояние ---------- */
function newState(f) {
  const startDay = dayOf(+f.year, 0, 12);
  const st = {
    v: 2, slot: f.slot, savedAt: Date.now(), created: Date.now(),
    player: {first: f.first, last: f.last, alias: f.alias, age: +f.age, gender: f.gender, country: f.country, city: f.city, genre: f.genre, av: f.av, bio: 'Музыкант из ' + f.city + '. ' + f.genre + '.'},
    day: startDay, startDay, clock: 9 * 60, currency: f.currency,
    money: +f.capital,
    st: {pop: 0, fans: 25, rep: 55, media: 2, skill: 22, energy: 100, happy: 70},
    geo: {[f.country]: 1},
    soc: {
      ig: {f: 140, posts: [], stories: []}, tt: {f: 45, vids: []}, tg: {f: 12, posts: []},
      yt: {f: 6, vids: [], earn: 0, mon: false}, x: {f: 70, posts: []}, sc: {f: 18, tracks: []}
    },
    tracks: [], releases: [], concerts: [], tours: [],
    assets: {home: 'parents', owned: [], cars: [], clothes: [], studio: null},
    team: {manager: null, producer: null, security: null, smm: null, pr: null},
    rel: {}, feats: {}, partner: null, dating: [], friends: [],
    news: [], notifs: [], tx: [], msgs: [], timeline: [],
    hist: [], daily: [], label: null, awards: [], trend: null, merch: null,
    totals: {streams: 0, earned: 0, spent: 0, concerts: 0, tickets: 0, ttViews: 0, ytViews: 0},
    fin: {}, npc: [], charts: {}, prevCharts: {}, yearStreams: 0, flags: {}, boost: 1, ph: {wall: 0},
    postsToday: {}, beatsSeed: uid(), snips: [], beats: [], web: {forum: []}
  };
  return st;
}

function initWorld() {
  S.npc = [];
  for (let i = 0; i < 95; i++) S.npc.push(newNpcSong(true));
  addTx(0, 'other', 'Старт карьеры');
  pushTimeline('Начало карьеры в городе ' + S.player.city);
  addNews('industry', 'Индустрия ждёт новых имён', 'Аналитики стриминга отмечают рост интереса к молодым исполнителям: каждый день на платформы загружают десятки тысяч новых треков.', 'industry');
  addMsg({from: 'Мама', kind: 'family'}, (S.player.gender === 'Женский' ? 'Доченька' : S.player.gender === 'Мужской' ? 'Сынок' : 'Солнышко') + ', я верю в тебя! Только не забывай нормально есть и спать.');
  addMsg({from: 'Дима (школьный друг)', kind: 'friend'}, 'Слышал, ты решил серьёзно заняться музыкой. Если нужен человек, который будет писать промоутерам — я в деле. Можешь нанять меня менеджером в разделе «Жизнь → Команда».');
  computeCharts();
  record();
}

function newNpcSong(init) {
  const a = pick(NPC_ARTISTS);
  const ru = a[2] === 'UA' || a[2] === 'KZ' ? chance(.6) : false;
  const W = ru ? RU_SONG_WORDS : NPC_SONG_WORDS;
  const t = pick(W[0]) + ' ' + pick(W[1]);
  return {id: uid(), a: a[0], t: ru ? t[0] + t.slice(1).toLowerCase() : t, g: a[1], c: a[2], tier: a[3], sc: rand(.4, 1.4) * (init ? rand(.5, 1.2) : 1.3), age: init ? ri(0, 120) : 0};
}

/* ---------- сохранения ---------- */
function storage() { try { const k = '__t'; localStorage.setItem(k, '1'); localStorage.removeItem(k); return localStorage; } catch (e) { return null; } }
function saveGame() {
  if (!S) return false;
  S.savedAt = Date.now();
  const ls = storage(); if (!ls) return false;
  try { ls.setItem(SAVE_PREFIX + S.slot, JSON.stringify(S)); ls.setItem('mss_last', String(S.slot)); return true; }
  catch (e) {
    // слишком много данных — подрезаем историю
    S.tx = S.tx.slice(0, 200); S.news = S.news.slice(0, 60); S.hist = S.hist.filter((h, i) => i % 2 === 0 || i > S.hist.length - 120);
    try { ls.setItem(SAVE_PREFIX + S.slot, JSON.stringify(S)); return true; } catch (e2) { return false; }
  }
}
function slotInfo(i) {
  const ls = storage(); if (!ls) return null;
  try { const raw = ls.getItem(SAVE_PREFIX + i); if (!raw) return null; const d = JSON.parse(raw); return d; } catch (e) { return null; }
}
function deleteSlot(i) { const ls = storage(); if (ls) ls.removeItem(SAVE_PREFIX + i); }
function migrate(d) {
  d.postsToday = d.postsToday || {}; d.fin = d.fin || {}; d.prevCharts = d.prevCharts || {}; d.ph = d.ph || {wall: 0};
  d.totals = Object.assign({streams: 0, earned: 0, spent: 0, concerts: 0, tickets: 0, ttViews: 0, ytViews: 0}, d.totals);
  d.soc.ig.stories = d.soc.ig.stories || [];
  d.snips = d.snips || []; d.beats = d.beats || []; d.web = d.web || {forum: []};
  d.tracks.forEach(t => { if (!t.dur) t.dur = 120 + hash(t.id) % 90; });
  return d;
}

/* ---------- финансы, уведомления, новости ---------- */
const CAT_NAMES = {
  spotify: 'Spotify', apple: 'Apple Music', youtube: 'YouTube', soundcloud: 'SoundCloud', tiktok: 'TikTok', concerts: 'Концерты', ads: 'Реклама', merch: 'Мерч', contracts: 'Контракты', awards: 'Премии', telegram: 'Telegram',
  recording: 'Запись', producers: 'Продюсеры', mixing: 'Сведение', clips: 'Клипы', promo: 'Продвижение', rent: 'Аренда', team: 'Команда', concert_cost: 'Организация концертов', lifestyle: 'Стиль жизни', feats: 'Фиты', other: 'Прочее'
};
function addTx(amt, cat, desc) {
  S.money += amt;
  if (amt) { S.tx.unshift({d: S.day, a: Math.round(amt), c: cat, t: desc}); if (S.tx.length > 500) S.tx.length = 500; }
  const k = cat; S.fin[k] = (S.fin[k] || 0) + amt;
  if (amt > 0) S.totals.earned += amt; else S.totals.spent -= amt;
  S._dayInc = (S._dayInc || 0) + Math.max(0, amt); S._dayExp = (S._dayExp || 0) + Math.max(0, -amt);
}
function canPay(x) { return S.money >= x; }
function pay(x, cat, desc) {
  if (x <= 0) return true;
  if (S.money < x) { toast('Недостаточно денег: нужно ' + money(x), 'bad'); return false; }
  addTx(-x, cat, desc); return true;
}
function useEnergy(e, minutes = 60) {
  if (S.st.energy < e) { toast('Мало энергии. Отдохни — нажми «Следующий день».', 'bad'); return false; }
  S.st.energy -= e; S.clock += minutes; return true;
}
function notify(app, title, text) {
  S.notifs.unshift({id: uid(), app, title, text, d: S.day, t: clockStr(), read: false});
  if (S.notifs.length > 80) S.notifs.length = 80;
}
function addNews(cat, title, text, scene, aboutMe) {
  S.news.unshift({id: uid(), cat, title, text, d: S.day, seed: uid(), scene: scene || 'industry', me: !!aboutMe});
  if (S.news.length > 140) S.news.length = 140;
  if (aboutMe) notify('news', 'Новости', title);
}
function addMsg(who, text, offer) {
  let th = S.msgs.find(m => m.from === who.from);
  if (!th) { th = {id: uid(), from: who.from, kind: who.kind || 'other', av: who.av || null, list: [], unread: 0}; S.msgs.unshift(th); }
  else { S.msgs = [th, ...S.msgs.filter(x => x !== th)]; }
  th.list.push({me: false, text, d: S.day, offer: offer || null});
  if (th.list.length > 40) th.list.splice(0, th.list.length - 40);
  th.unread++;
  if (S.msgs.length > 60) S.msgs.length = 60;
  notify('msgs', who.from, text.length > 110 ? text.slice(0, 108).replace(/\s+\S*$/, '') + '…' : text);
  return th;
}
function pushTimeline(text) { S.timeline.unshift({d: S.day, t: text}); if (S.timeline.length > 200) S.timeline.length = 200; }

/* ---------- производные показатели ---------- */
function monthlyListeners() { const d = S.daily.slice(-28); return Math.round(sum(d) / 7 + S.st.fans * 0.1); }
function levelIdx() {
  const ml = monthlyListeners(); let k = 0;
  LEVELS.forEach((l, i) => { if (ml >= l.ml && (!l.awards || S.awards.filter(a => a.win).length >= l.awards)) k = i; });
  const prev = S.flags.curLvl || 0;
  if (k < prev && ml >= LEVELS[prev].ml * 0.55) k = prev;
  return k;
}
function totalFollowers() { const s = S.soc; return s.ig.f + s.tt.f + s.tg.f + s.yt.f + s.x.f + s.sc.f; }
function released() { return S.tracks.filter(t => t.status === 'released'); }
function trackById(id) { return S.tracks.find(t => t.id === id); }
function artistById(id) { return ARTISTS.find(a => a.id === id); }
function trend(g) { const y = clamp(year() - 2015, 0, 11); return GENRE_TRENDS[g][y]; }
function geoShare(c) { const tot = sum(Object.values(S.geo)); return (S.geo[c] || 0) / tot; }
function country(c) { return COUNTRIES.find(x => x.c === c) || COUNTRIES[0]; }
function homeEffects() { const h = HOMES.find(x => x.id === S.assets.home) || HOMES[0]; return h; }
function assetMedia() {
  let m = homeEffects().media;
  S.assets.cars.forEach(id => { const c = CARS.find(x => x.id === id); if (c) m += c.media; });
  S.assets.clothes.forEach(id => { const c = CLOTHES.find(x => x.id === id); if (c) m += c.media; });
  return m;
}
function teamItem(role) { const id = S.team[role]; return id ? TEAM[role].find(x => x.id === id) : null; }
function reachMul() { const smm = teamItem('smm'); return (smm ? smm.mul : 1) * (1 + S.st.media / 60) * (0.7 + S.st.happy / 230); }
function fairPrice(c) { return (150 + Math.pow(S.st.pop, 2) * 0.45) * country(c).price; }
function trackQf(t) { return Math.pow(t.q / 60, 2.2); }
function releaseStreams(r) { return sum(r.tracks.map(id => (trackById(id) || {streams: 0}).streams)); }
function releaseOf(t) { return S.releases.find(r => r.tracks.includes(t.id)); }
function trackCover(t) { const r = releaseOf(t); return r ? r.cover : t.cover; }
function trackArtists(t) { const a = artistById(t.feat); return S.player.alias + (a ? ' feat. ' + a.n : ''); }
