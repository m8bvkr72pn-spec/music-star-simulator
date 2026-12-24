/* MUSIC STAR SIMULATOR — интерфейс: каркас, графика, события, действия */
var VIEW = 'home';
var UI = {
  tab: {}, st: null, cf: null, tf: null, af: null, sf: { plat: 'ig', song: '', budget: 5000 }, phone: 'home', calM: 0, newsF: 'all', chart: 'UA',
  cr: { first: '', last: '', alias: '', age: 19, country: 'Украина', city: 'konotop', gender: 'm', genre: 'Рэп', strong: 'lyrics', capital: 20000, year: 2023, av: { skin: 1, hair: 0, hc: 0, acc: 0, top: '#a855f7' } }
};
const $ = s => document.querySelector(s);
const SKIN = ['#f5d0b5', '#e8b48f', '#c98e62', '#a26a42', '#7a4a2a', '#4e2f1c'];
const HAIRC = ['#141414', '#3b2414', '#7a4a1d', '#d6b46a', '#e5e5e5', '#a855f7', '#ec4899', '#38bdf8'];
const TOPC = ['#a855f7', '#3b82f6', '#ec4899', '#111827', '#f8fafc', '#10b981', '#f59e0b', '#ef4444'];
const HAIRS = ['Короткие', 'Ёжик', 'Кудри', 'Длинные', 'Дреды', 'Лысый', 'Пучок'];
const ACCS = ['Нет', 'Очки', 'Цепь', 'Кепка', 'Серьга'];
const NAV = [['home', 'Главная'], ['studio', 'Студия'], ['artists', 'Артисты'], ['releases', 'Релизы'], ['platforms', 'Платформы'], ['social', 'Соцсети'], ['concerts', 'Концерты'], ['tours', 'Туры'], ['label', 'Лейбл'], ['twitch', 'Twitch'], ['work', 'Работа'], ['apps', 'Приложения'], ['shop', 'Магазин'], ['phone', 'Телефон'], ['news', 'Новости']];
const IC = {
  home: 'M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7h-6v7H4a1 1 0 0 1-1-1z',
  studio: 'M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v4M8 22h8',
  artists: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
  releases: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  platforms: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  social: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z',
  concerts: 'M3 8a2 2 0 0 0 0 8v3h18v-3a2 2 0 0 0 0-8V5H3zM13 5v14',
  tours: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20',
  label: 'M3 7h18v13H3zM8 7V4h8v3M3 13h18',
  shop: 'M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18M16 10a4 4 0 0 1-8 0',
  phone: 'M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM11 18h2',
  news: 'M4 4h13v16H6a2 2 0 0 1-2-2zM17 8h3v10a2 2 0 0 1-2 2M8 8h5M8 12h5M8 16h3',
  more: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  twitch: 'M4 3h17v11l-5 5h-4l-3 3H6v-3H3V6zM11 8v5M16 8v5',
  work: 'M12 6V4M9 2h6M5 9h14v11H5zM5 14h14M10 14v2h4v-2',
  apps: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM17 14v6M14 17h6',
  star: 'M12 2l3 7h7l-5.5 4.5 2 7.5-6.5-4.5L5.5 21l2-7.5L2 9h7z'
};
const icon = (k, s = 20) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${IC[k]}"/></svg>`;

/* ---------- графика ---------- */
function avatarSVG(a, size = 96) {
  const sk = SKIN[a.skin] || SKIN[1], hc = HAIRC[a.hc] || HAIRC[0], top = a.top || '#a855f7', id = 'av' + Math.random().toString(36).slice(2, 7);
  let hair = '';
  switch (+a.hair) {
    case 0: hair = `<path d="M30 47C26 15 74 15 70 47C69 36 62 30 50 30S31 36 30 47Z" fill="${hc}"/>`; break;
    case 1: hair = `<path d="M32 42C31 23 69 23 68 42C66 34 58 31 50 31S34 34 32 42Z" fill="${hc}" opacity=".7"/>`; break;
    case 2: hair = [30, 38, 46, 54, 62, 70].map((x, i) => `<circle cx="${x}" cy="${30 + (i % 2) * 4 - (i > 0 && i < 5 ? 4 : 0)}" r="8" fill="${hc}"/>`).join(''); break;
    case 3: hair = `<path d="M29 46C26 16 74 16 71 46L73 74H64L64 40C58 31 42 31 36 40L36 74H27Z" fill="${hc}"/>`; break;
    case 4: hair = `<path d="M31 40C31 22 69 22 69 40" fill="${hc}"/>` + [32, 38, 44, 56, 62, 68].map(x => `<rect x="${x - 2}" y="34" width="4" height="${x < 40 || x > 60 ? 30 : 10}" rx="2" fill="${hc}"/>`).join(''); break;
    case 6: hair = `<circle cx="50" cy="19" r="8" fill="${hc}"/><path d="M31 42C30 22 70 22 69 42C66 31 34 31 31 42Z" fill="${hc}"/>`; break;
  }
  let acc = '';
  if (+a.acc === 1) acc = `<g fill="none" stroke="#0b0b0f" stroke-width="2.4"><rect x="36" y="41" width="11" height="8" rx="3" fill="#0b0b0f88"/><rect x="53" y="41" width="11" height="8" rx="3" fill="#0b0b0f88"/><path d="M47 44h6"/></g>`;
  if (+a.acc === 2) acc = `<path d="M38 70Q50 86 62 70" fill="none" stroke="#fcd34d" stroke-width="2.6"/><circle cx="50" cy="80" r="3.4" fill="#fcd34d"/>`;
  if (+a.acc === 3) acc = `<path d="M30 36C30 18 70 18 70 36Z" fill="${top === '#111827' ? '#ec4899' : '#111827'}"/><path d="M50 33h24v4H50z" fill="${top === '#111827' ? '#ec4899' : '#111827'}"/>`;
  if (+a.acc === 4) acc = `<circle cx="32.5" cy="53" r="2.2" fill="#fcd34d"/>`;
  return `<svg class="ava" width="${size}" height="${size}" viewBox="0 0 100 100" role="img" aria-label="Аватар"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${top}" stop-opacity=".55"/><stop offset="1" stop-color="#0b0b12"/></linearGradient></defs><rect width="100" height="100" fill="url(#${id})"/><path d="M12 100C12 78 30 69 50 69S88 78 88 100Z" fill="${top}"/><rect x="44" y="58" width="12" height="14" rx="4" fill="${sk}"/><ellipse cx="50" cy="45" rx="18" ry="21" fill="${sk}"/><ellipse cx="32.5" cy="48" rx="3" ry="5" fill="${sk}"/><ellipse cx="67.5" cy="48" rx="3" ry="5" fill="${sk}"/>${hair}<ellipse cx="42" cy="46" rx="2.2" ry="2.6" fill="#16161c"/><ellipse cx="58" cy="46" rx="2.2" ry="2.6" fill="#16161c"/><path d="M44 56Q50 60 56 56" fill="none" stroke="#5a2e22" stroke-width="2" stroke-linecap="round"/>${acc}</svg>`;
}
function hashN(str) { let h = 0; for (const c of String(str)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }
function artistPh(A, size = 64) {
  const h = hashN(A.n) % 360;
  const ini = A.n.replace(/[^A-Za-zА-Яа-яЁёІіЇїЄє0-9 ]/g, '').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  return `<div class="ph" style="width:${size}px;height:${size}px;background:linear-gradient(135deg,hsl(${h} 70% 45%),hsl(${(h + 70) % 360} 75% 30%))" title="Официального фото нет — нейтральная заглушка">${esc(ini)}<small>фото: заглушка</small></div>`;
}
function coverSVG(o, size = 56) {
  const h = +o.hue || 270, h2 = (h + 55) % 360, sd = hashN(o.id || o.title || 'x'), cs = +o.cs || 0, id = 'cv' + Math.random().toString(36).slice(2, 7);
  const t = esc((o.title || '').toUpperCase().slice(0, 16));
  const rnd = i => ((sd * (i + 7) * 9301 + 49297) % 233280) / 233280;
  let art = '';
  if (cs === 0) art = [0, 1, 2].map(i => `<circle cx="50" cy="44" r="${14 + i * 11}" fill="none" stroke="hsl(${(h + i * 40) % 360} 100% 65%)" stroke-width="${2.5 - i * .6}" opacity="${1 - i * .25}"/>`).join('');
  if (cs === 1) art = `<circle cx="${30 + rnd(1) * 40}" cy="40" r="10" fill="hsl(${h2} 90% 70%)"/>`;
  if (cs === 2) art = Array.from({ length: 7 }, (_, i) => `<path d="M${rnd(i) * 100} ${rnd(i + 3) * 80} Q${rnd(i + 5) * 100} ${rnd(i + 9) * 80} ${rnd(i + 2) * 100} ${rnd(i + 11) * 80}" stroke="hsl(${(h + i * 50) % 360} 95% 60%)" stroke-width="${3 + rnd(i) * 5}" fill="none" stroke-linecap="round"/>`).join('');
  if (cs === 3) art = `<defs><radialGradient id="${id}s" cx=".35" cy=".3"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#9ca3af"/><stop offset="1" stop-color="#1f2937"/></radialGradient></defs><circle cx="50" cy="44" r="26" fill="url(#${id}s)"/>`;
  if (cs === 4) art = Array.from({ length: 9 }, (_, i) => { const w = 8 + rnd(i) * 6, hh = 20 + rnd(i + 4) * 45; return `<rect x="${i * 11.5 - 2}" y="${82 - hh}" width="${w}" height="${hh}" fill="#0a0a14"/><rect x="${i * 11.5 + 1}" y="${86 - hh}" width="2" height="2" fill="hsl(${h2} 100% 70%)"/>`; }).join('') + `<circle cx="74" cy="22" r="7" fill="hsl(${h2} 90% 80%)"/>`;
  if (cs === 5) art = `<circle cx="50" cy="52" r="26" fill="hsl(${h2} 95% 60%)"/>` + [0, 1, 2, 3].map(i => `<rect x="20" y="${56 + i * 6}" width="60" height="${2 + i}" fill="hsl(${h} 70% 18%)"/>`).join('');
  return `<svg class="cover" width="${size}" height="${size}" viewBox="0 0 100 100" role="img" aria-label="Обложка ${t}"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${h} 70% ${cs === 1 ? 18 : 28}%)"/><stop offset="1" stop-color="hsl(${h2} 80% 10%)"/></linearGradient></defs><rect width="100" height="100" fill="url(#${id})"/>${art}<text x="8" y="93" font-family="Unbounded,sans-serif" font-weight="700" font-size="8.5" fill="#fff">${t}</text></svg>`;
}
function lineChart(vals, color = '#a855f7', h = 150) {
  if (!vals || vals.length < 2) return `<div class="empty small">Данные появятся через пару игровых дней</div>`;
  const max = Math.max(...vals), min = Math.min(...vals, 0), W = 600, n = vals.length;
  const pts = vals.map((v, i) => [i / (n - 1) * W, h - 6 - (v - min) / ((max - min) || 1) * (h - 14)]);
  const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('');
  const gid = 'g' + Math.random().toString(36).slice(2, 7);
  return `<div class="chart"><svg viewBox="0 0 ${W} ${h}" preserveAspectRatio="none" style="height:${h}px"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".45"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs><path d="${d}L${W} ${h}L0 ${h}Z" fill="url(#${gid})"/><path d="${d}" fill="none" stroke="${color}" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg></div>`;
}
const bar = (pct, col) => `<div class="bar"><i style="width:${clamp(pct, 0, 100).toFixed(1)}%${col ? ';background:' + col : ''}"></i></div>`;
const hbar = (l, pct, r, col) => `<div class="hbar"><span>${l}</span>${bar(pct, col)}<b>${r}</b></div>`;
const kpi = (l, v, d = '', cls = '') => `<div class="card kpi"><div class="l">${l}</div><div class="v ${cls}">${v}</div>${d ? `<div class="d mut">${d}</div>` : ''}</div>`;
const tabs = (key, items) => { const cur = UI.tab[key] || items[0][0]; return `<div class="tabs" role="tablist">${items.map(([id, n]) => `<button role="tab" class="${cur === id ? 'on' : ''}" data-a="tab" data-k="${key}" data-v="${id}">${n}</button>`).join('')}</div>`; };
const curTab = (key, def) => UI.tab[key] || def;
const empty = (t, s = '') => `<div class="empty"><b>${t}</b>${s}</div>`;
const qTag = q => `<span class="tag ${q >= 75 ? 'g' : q >= 50 ? 'b' : q >= 30 ? 'y' : 'r'}">качество ${Math.round(q)}</span>`;
const featName = s => s.feat ? ` <span class="mut">feat. ${esc(artist(s.feat).n)}</span>` : '';
const certTag = s => s.cert ? `<span class="tag y">${['', 'Золото', 'Платина', 'Бриллиант'][s.cert]}</span>` : '';

/* ---------- toast & modal ---------- */
function toast(t, k = '') { const el = document.createElement('div'); el.className = 'toast ' + k; el.textContent = t; $('#toasts').appendChild(el); setTimeout(() => el.remove(), 3800); }
function modal(html, wide) { $('#modal').innerHTML = `<div class="mback" data-a="mclose-bg"><div class="modal ${wide ? 'wide' : ''}" role="dialog" aria-modal="true">${html}</div></div>`; }
function closeModal() { $('#modal').innerHTML = ''; }
const modalOpen = () => !!$('#modal').innerHTML;

/* ---------- события (с выбором) ---------- */
const SCANDALS = ['опоздал на собственный концерт на два часа', 'старые посты в соцсетях всплыли в сети', 'резко ответил фанату — видео разлетелось по TikTok', 'обвинения в плагиате мелодии', 'конфликт с охраной в ночном клубе'];
const FANS = ['Фанатка сделала татуировку с твоим псевдонимом и отметила тебя', 'Подписчик из твоего родного города просит видео-привет для больного брата', 'Школьники сняли кавер на твой трек и просят репост', 'Фан-клуб предлагает устроить встречу с поклонниками'];
const EVENTS = {
  breakout: {
    view: d => { const s = song(d.id); return { title: 'ТРЕК СТРЕЛЬНУЛ!', text: `<div class="row" style="gap:16px;margin:8px 0">${coverSVG(s, 96)}<div><h3>«${esc(s.title)}»${s.feat ? ' feat. ' + esc(artist(s.feat).n) : ''}</h3><p class="small mut">${dstr(S.day)}</p><div class="eq" style="margin-top:8px"><i></i><i></i><i></i><i></i><i></i></div></div></div>
      <p>За один день трек разлетелся по TikTok, попал в плейлисты и паблики. Прослушивания растут в разы, подписчики прибывают тысячами, хайп на максимуме.</p>
      <p class="small" style="margin-top:10px"><b class="pnk">Дальше будет легче:</b> это ${S.breakouts}-й прорыв. Новые релизы теперь стартуют ×${S.lift.toFixed(1)} сильнее, публикации получают больше охвата, а билеты продаются лучше — навсегда.</p>`, choices: [s.video ? 'Запустить рекламу на волне (50 000 ₴)' : 'Срочно снять клип на волне (25 000 ₴)', 'Выложить благодарность фанатам (5 энергии)', 'Просто наслаждаться моментом'] }; },
    res: (d, i) => {
      const s = song(d.id);
      if (i === 0) {
        if (!s.video) { if (S.money < 25000) return 'Денег на клип не хватило, но трек и так летит.'; S.money -= 25000; addTx(-25000, `Клип на «${s.title}»`); s.video = 2; s.boost = Math.max(s.boost, 1.6); S.foll.yt += 1500; return `Клип на «${s.title}» вышел на пике хайпа — YouTube подхватил волну.`; }
        if (S.money < 50000) return 'Денег на рекламу не хватило, но трек и так летит.'; S.money -= 50000; addTx(-50000, `Реклама «${s.title}» на волне`); s.mom *= 1.5; return 'Реклама усилила волну — трек держится в топе дольше.';
      }
      if (i === 1) { if (S.energy < 5) return 'Сил на пост не осталось — ты просто уснул счастливым.'; S.energy -= 5; S.rep = clamp(S.rep + 3, 0, 100); S.foll.ig += 1000 + S.pop * 50; return 'Фанаты оценили искренность: репутация выросла.'; }
      return 'Ты смотришь, как цифры растут каждую минуту. Это только начало.';
    }
  },
  welcome: {
    view: () => ({ title: 'Добро пожаловать в индустрию', text: `<p>Ты — <b>${esc(S.p.alias)}</b>, никому не известный артист из города ${esc(homeCity().n)}. У тебя ${money(S.money)}, 0 слушателей и большая мечта.</p><p class="mut" style="margin-top:10px">С чего начать: запиши первый трек в <b>Студии</b>, выпусти его, снимай сниппеты в <b>Соцсетях</b>, подрабатывай и выступай на опен-майках на <b>Главной</b>. Нажимай «Пропустить день» или «+7 / +30 дней», чтобы двигать время. Каждый день приносит прослушивания, роялти, предложения и события.</p>`, choices: ['Начать карьеру'] }),
    res: () => ''
  },
  concertRes: {
    view: d => {
      const c = S.concerts.find(x => x.id === d.id), v = venue(c.v), r = c.res;
      return {
        title: (r.fill >= .99 ? 'СОЛД-АУТ! ' : '') + v.n, text: `<p class="mut">${esc(city(v.city).n)} · ${dstr(c.day)}</p>
        <div class="grid g4" style="margin-top:12px">${kpi('Зрители', fmt(c.sold), Math.round(r.fill * 100) + '% зала')}${kpi('Рейтинг шоу', r.rating + '/100', '', r.rating >= 70 ? 'grn' : r.rating < 50 ? 'red' : '')}${kpi('Билеты', smoney(r.ticket))}${kpi('Прибыль', smoney(r.profit - c.dep - c.ad), 'расходы ' + smoney(r.costs + c.dep + c.ad), r.profit - c.dep - c.ad >= 0 ? 'grn' : 'red')}</div>
        <p style="margin-top:12px">${r.rating >= 85 ? 'Толпа скандировала твоё имя ещё 10 минут после финала.' : r.rating >= 70 ? 'Зал пел вместе с тобой. Отличный вечер.' : r.rating >= 50 ? 'Ровное шоу — публика довольна, но без восторга.' : 'Публика скучала, в соцсетях пишут о слабом звуке.'} Новых фанатов: +${fmt(r.nf)}${r.merch ? `, мерч: ${money(r.merch)}` : ''}.</p>`, choices: ['Отлично']
      };
    }, res: () => ''
  },
  beef: {
    make: () => ({ r: pick(D.RIVALS), sk: RI(30, 80) }),
    view: d => ({ title: 'Дисс-трек!', text: `<p><b>${esc(d.r)}</b> выпустил дисс на тебя: «${esc(S.p.alias)} — пустышка с купленными прослушиваниями». Трек обсуждают все паблики.</p><p class="note" style="margin-top:8px">Вымышленный соперник. Сила его текстов: ${d.sk}. Твои тексты: ${Math.round(S.skills.lyrics)}.</p>`, choices: ['Игнорировать — выше этого', 'Записать ответный дисс (8 000 ₴, 30 энергии)', 'Вызвать на баттл'] }),
    res: (d, i) => {
      if (i === 0) { S.rep = clamp(S.rep + 1, 0, 100); S.hype = Math.max(0, S.hype - 3); return 'Ты промолчал. Часть фанатов уважает твою выдержку, хайп спал.'; }
      if (i === 1) {
        if (S.money < 8000 || S.energy < 30) return 'Не хватает денег или энергии на запись — пришлось промолчать.';
        S.money -= 8000; addTx(-8000, 'Запись дисс-трека'); S.energy -= 30;
        const win = S.skills.lyrics + R(0, 40) > d.sk + R(0, 40);
        const s = { id: uid(), title: 'Ответ ' + d.r, g: S.p.genre, lang: isUA() ? 'ua' : 'en', beat: 'lease', prod: 'none', rec: 'rent', mix: 'basic', cover: 'self', cs: 2, hue: 0, feat: null, q: Math.round(clamp(S.skills.lyrics * .8 + R(5, 20), 10, 95)), st: 'draft', made: S.day, rel: null, promo: 0, mom: 0, boost: 1, viral: 1, video: 0, presave: 0, str: { sp: 0, am: 0, sc: 0, ytm: 0, yt: 0, tt: 0 }, tot: 0, daily: 0, prev: 0, best: 0, hist: [], rev: 0, geo: null, ps: null, rank: {}, peak: {}, hit: false, cert: 0, alb: null, diss: d.r };
        S.songs.unshift(s); releaseSong(s);
        s.viral = win ? R(4, 9) : R(1.5, 3);
        S.hype = clamp(S.hype + (win ? 25 : 10), 0, 100); S.rep = clamp(S.rep + (win ? 4 : -3), 0, 100);
        news(win ? `Ответ ${S.p.alias} на дисс ${d.r} признан победным — интернет в восторге.` : `Ответ ${S.p.alias} на дисс ${d.r} не впечатлил слушателей.`, win ? 'good' : 'bad');
        return win ? `Твой ответ «${s.title}» разнёс соперника! Трек вышел и разгоняется.` : `«${s.title}» вышел, но публика решила, что ${d.r} был сильнее.`;
      }
      startBattle(d.r, d.sk, 'Баттл после конфликта', 30000);
      return '';
    }
  },
  scandal: {
    make: () => ({ t: pick(SCANDALS) }),
    view: d => ({ title: 'Скандал', text: `<p>СМИ пишут: ${esc(S.p.alias)} ${esc(d.t)}. Комментарии переполнены хейтом.</p>${hasTeam('pr') ? '<p class="note" style="margin-top:8px">Твой PR-менеджер смягчает удар.</p>' : ''}`, choices: ['Публично извиниться', 'Игнорировать', 'Превратить в шутку'] }),
    res: (d, i) => {
      const k = mods().scandal;
      if (i === 0) { S.rep = clamp(S.rep - 1 * k, 0, 100); S.hype = Math.max(0, S.hype - 4); return 'Извинение приняли. Репутация почти не пострадала.'; }
      if (i === 1) { S.rep = clamp(S.rep - 5 * k, 0, 100); S.hype = clamp(S.hype + 8, 0, 100); return 'Ты промолчал. Хайп вырос, но репутация просела.'; }
      if (Math.random() < .5) { S.hype = clamp(S.hype + 14, 0, 100); S.rep = clamp(S.rep + 1, 0, 100); S.foll.tt += 500 + S.pop * 50; return 'Шутка зашла! Видео с твоей реакцией набирает просмотры.'; }
      S.rep = clamp(S.rep - 7 * k, 0, 100); return 'Шутку не поняли — волна хейта стала ещё больше.';
    }
  },
  interview: {
    make: () => ({ m: pick(D.MEDIA) }),
    view: d => ({ title: 'Приглашение на интервью', text: `<p>Тебя зовут в ${esc(d.m)} (вымышленное медиа). Какой будет твоя подача?</p>`, choices: ['Честно рассказать о пути', 'Провокационно — ради хайпа', 'Анонсировать будущий релиз'] }),
    res: (d, i) => {
      const v = Math.round((S.pop + 5) * 800 * R(.5, 1.5));
      if (i === 0) { S.rep = clamp(S.rep + 2, 0, 100); addFans(v * .01, homeCity().r); return `Интервью посмотрели ${short(v)} раз. Зрители прониклись твоей историей.`; }
      if (i === 1) { S.hype = clamp(S.hype + 12, 0, 100); S.rep = clamp(S.rep - 2, 0, 100); if (Math.random() < .25) S.pending.push({ type: 'scandal', d: { t: 'резко высказался о коллегах в интервью' } }); return `Цитаты разлетелись по пабликам. Хайп растёт, но не все в восторге.`; }
      const dr = S.songs.find(s => s.st === 'draft' || s.st === 'sched');
      if (dr) { dr.presave = Math.min(2, dr.presave + .5); S.hype = clamp(S.hype + 5, 0, 100); return `Анонс «${dr.title}» подогрел интерес — пре-сейвы растут.`; }
      S.hype = clamp(S.hype + 3, 0, 100); return 'Анонсировать пока нечего, но интерес к тебе вырос.';
    }
  },
  leak: {
    make: () => { const s = S.songs.find(x => x.st === 'draft'); return s ? { id: s.id } : null; },
    view: d => { const s = song(d.id); return { title: 'Утечка трека', text: `<p>Неизданный трек «${esc(s ? s.title : '')}» слили в сеть! Его уже обсуждают в Telegram-каналах.</p>`, choices: ['Выпустить срочно, на волне утечки', 'Удалить трек и записать новый', 'Использовать как промо (−3 к качеству, +пре-сейвы)'] }; },
    res: (d, i) => {
      const s = song(d.id); if (!s || s.st !== 'draft') return 'Трек уже вышел.';
      if (i === 0) { releaseSong(s, 0, { leak: true }); return `«${s.title}» вышел на всех площадках — утечка сработала как промо.`; }
      if (i === 1) { S.songs = S.songs.filter(x => x !== s); S.rep = clamp(S.rep + 1, 0, 100); return 'Трек удалён. Фанаты оценили принципиальность.'; }
      s.q = Math.max(1, s.q - 3); s.presave = Math.min(2, s.presave + 1); S.hype = clamp(S.hype + 6, 0, 100); return 'Утечка разогрела публику. Выпускай, пока горячо!';
    }
  },
  battle: {
    make: () => ({ r: pick([...D.RIVALS, ...D.NPC.UA.slice(0, 6)]), sk: RI(20, 70 + Math.round(S.pop / 4)), prize: Math.round((5000 + S.pop * 1500) / 1000) * 1000 }),
    view: d => ({ title: 'Приглашение на баттл', text: `<p>Баттл-площадка «Ринг» (вымышленная) предлагает выйти против <b>${esc(d.r)}</b>. Призовой фонд: <b>${money(d.prize)}</b>.</p><p class="note" style="margin-top:8px">Сила соперника: ${d.sk}. Нужно 20 энергии.</p>`, choices: ['Принять вызов', 'Отказаться'] }),
    res: (d, i) => { if (i === 1) return 'Ты отказался. Соперник назвал тебя трусом в сторис.'; if (S.energy < 20) return 'Не хватило энергии — баттл перенесли без тебя.'; S.energy -= 20; startBattle(d.r, d.sk, 'Баттл-площадка «Ринг»', d.prize); return ''; }
  },
  fan: {
    make: () => ({ t: pick(FANS) }),
    view: d => ({ title: 'Фанаты', text: `<p>${esc(d.t)}.</p>`, choices: ['Ответить и поддержать (5 энергии)', 'Пригласить на концерт бесплатно', 'Проигнорировать'] }),
    res: (d, i) => {
      if (i === 0) { if (S.energy < 5) return 'Не хватило сил ответить.'; S.energy -= 5; S.rep = clamp(S.rep + 2, 0, 100); S.foll.ig += 50 + S.pop * 10; return 'Твой ответ репостнули тысячи людей. Фанаты тебя обожают.'; }
      if (i === 1) { S.rep = clamp(S.rep + 3, 0, 100); addFans(30 + S.pop * 5, homeCity().r); return 'История о том, как ты пригласил фаната, облетела сеть.'; }
      S.rep = clamp(S.rep - 1, 0, 100); return 'Фанат расстроился, но жизнь продолжается.';
    }
  },
  viral: {
    make: () => ({ v: Math.round(R(80000, 900000) * (1 + S.pop / 30)) }),
    view: d => ({ title: 'Вирусный момент', text: `<p>Случайное видео с тобой набрало ${short(d.v)} просмотров в TikTok! Люди ищут твою музыку.</p>`, choices: ['Снять продолжение (10 энергии)', 'Просто радоваться'] }),
    res: (d, i) => {
      S.flags.viral = true;
      let mult = 1; if (i === 0 && S.energy >= 10) { S.energy -= 10; mult = 1.7; }
      S.foll.tt += d.v * .01 * mult; S.hype = clamp(S.hype + 12 * mult, 0, 100);
      const s = released().sort((a, b) => b.q - a.q)[0]; if (s) s.viral = Math.max(s.viral, 2 + mult * 2);
      return `+${fmt(d.v * .01 * mult)} подписчиков в TikTok.${s ? ` Слушатели находят «${s.title}».` : ''}`;
    }
  },
  resurge: {
    make: () => { const s = pick(released().filter(x => S.day - x.rel > 60)); return s ? { id: s.id } : null; },
    view: d => ({ title: 'Неожиданный хит', text: `<p>Старый трек «${esc(song(d.id).title)}» внезапно стал звуком тренда в TikTok!</p>`, choices: ['Поддержать тренд рекламой (5 000 ₴)', 'Просто наблюдать'] }),
    res: (d, i) => { const s = song(d.id); let k = R(3, 8); if (i === 0 && S.money >= 5000) { S.money -= 5000; addTx(-5000, `Продвижение тренда «${s.title}»`); k *= 1.6; } s.viral = Math.max(s.viral, k); s.mom = Math.max(s.mom, s.best * .3); S.flags.viral = true; return `«${s.title}» получает вторую жизнь!`; }
  },
  money: {
    make: () => ({ amt: Math.round(S.money * .2 / 1000) * 1000 }),
    view: d => ({ title: 'Деловое предложение', text: `<p>Старый друг зовёт вложиться в открытие бара в твоём городе. Нужно ${money(d.amt)}. Говорит — «вернём вдвое».</p>`, choices: ['Вложиться', 'Отказаться'] }),
    res: (d, i) => { if (i === 1 || S.money < d.amt) return 'Ты решил не рисковать.'; S.money -= d.amt; addTx(-d.amt, 'Инвестиция в бар друга'); if (Math.random() < .45) { earn(d.amt * 2, 'Возврат инвестиции с прибылью'); return `Бар выстрелил! Ты получил ${money(d.amt * 2)}.`; } return 'Бар закрылся через два месяца. Деньги потеряны.'; }
  },
  award: {
    view: d => { const A = D.AWARDS.find(a => a.id === d.a); return { title: 'Номинация: ' + A.n, text: `<p>Трек «${esc(d.song)}» номинирован на премию <b>${A.n}</b>! Церемония — ${dstr(d.day)}.</p>`, choices: ['Отлично!'] }; },
    res: () => { S.auth = clamp(S.auth + 3, 0, 100); return ''; }
  },
  ceremony: {
    view: d => { const A = D.AWARDS.find(a => a.id === d.a); return { title: 'Церемония ' + A.n, text: `<p>Вечер награждения. Ведущий открывает конверт в твоей номинации…</p>`, choices: ['Узнать результат'] }; },
    res: d => {
      const A = D.AWARDS.find(a => a.id === d.a);
      const ch = clamp(.25 + (S.pop - A.req) / 40 + S.rep / 300 + S.hits * .03, .05, .85);
      if (Math.random() < ch) { S.flags.award = true; (S.wins = S.wins || []).push({ a: A.id, song: d.song, day: S.day }); S.rep = clamp(S.rep + 6, 0, 100); S.auth = clamp(S.auth + 10, 0, 100); S.hype = clamp(S.hype + 20, 0, 100); news(`${S.p.alias} побеждает на ${A.n} с треком «${d.song}»!`, 'good'); return `ПОБЕДА! «${d.song}» забирает награду ${A.n}.`; }
      news(`${S.p.alias} уходит с ${A.n} без награды, но номинация укрепила статус.`, 'ind'); S.auth = clamp(S.auth + 2, 0, 100); return 'В этот раз награда досталась другому. Но номинация — уже признание.';
    }
  }
};
function showPending() {
  if (modalOpen() || !S || !S.pending.length) return;
  if (S.battle) return renderBattle();
  const ev = S.pending[0], E = EVENTS[ev.type];
  let v; try { v = E.view(ev.d); } catch (e) { S.pending.shift(); return showPending(); }
  modal(`<h2>${v.title}</h2><div>${v.text}</div><div class="choices">${v.choices.map((c, i) => `<button class="btn ${i === 0 ? 'pri' : ''}" data-a="evc" data-i="${i}">${c}</button>`).join('')}</div>`, ev.type === 'concertRes');
}
function resolveEvent(i) {
  const ev = S.pending.shift(); closeModal();
  const msg = EVENTS[ev.type].res(ev.d, i);
  save(); render();
  if (S.battle) return renderBattle();
  if (msg) modal(`<h2>Итог</h2><p>${esc(msg)}</p><div class="choices"><button class="btn pri" data-a="mnext">Продолжить</button></div>`);
  else showPending();
}

/* ---------- баттл ---------- */
const BST = { p: 'Панчи', t: 'Техника', h: 'Юмор' }, BEATS_OF = { p: 'h', h: 't', t: 'p' };
function startBattle(opp, sk, place, prize) { S.battle = { opp, sk, place, prize, r: 0, me: 0, op: 0, log: [], w: { p: R(1, 3), t: R(1, 3), h: R(1, 3) } }; }
function renderBattle() {
  const b = S.battle;
  modal(`<h2>${esc(b.place)}</h2><p class="mut">${esc(S.p.alias)} против ${esc(b.opp)} · раунд ${Math.min(b.r + 1, 3)} из 3 · счёт ${b.me}:${b.op}</p>
  <div class="col" style="margin-top:12px">${b.log.map(l => `<div class="cm">${l}</div>`).join('') || '<div class="cm">Толпа гудит. Выбери подачу для раунда. Панчи бьют юмор, юмор бьёт технику, техника бьёт панчи.</div>'}</div>
  <div class="choices">${b.r < 3 ? Object.entries(BST).map(([k, n]) => `<button class="btn" data-a="bround" data-s="${k}">${n}</button>`).join('') : `<button class="btn pri" data-a="bend">Завершить баттл</button>`}</div>`);
}
function battleRound(st) {
  const b = S.battle, tot = b.w.p + b.w.t + b.w.h;
  let r = Math.random() * tot, os = 'p'; for (const k of ['p', 't', 'h']) { r -= b.w[k]; if (r <= 0) { os = k; break; } }
  const mySk = st === 't' ? S.skills.stage * .5 + S.skills.vocal * .5 : S.skills.lyrics;
  let me = mySk + R(0, 35) + (BEATS_OF[st] === os ? 25 : 0), op = b.sk + R(0, 35) + (BEATS_OF[os] === st ? 25 : 0);
  const win = me >= op;
  if (win) b.me++; else b.op++;
  b.r++;
  b.log.push(`Раунд ${b.r}: ты — ${BST[st]}, ${esc(b.opp)} — ${BST[os]}. ${win ? '<b class="grn">Раунд твой!</b>' : '<b class="red">Раунд за соперником.</b>'}`);
  addSkill('lyrics', .5);
  renderBattle();
}
function battleEnd() {
  const b = S.battle; S.battle = null; closeModal();
  const win = b.me > b.op;
  if (win) { earn(b.prize, `Победа в баттле против ${b.opp}`); S.hype = clamp(S.hype + 15, 0, 100); S.rep = clamp(S.rep + 3, 0, 100); addFans(200 + S.pop * 40, homeCity().r); S.foll.yt += 300 + S.pop * 30; news(`${S.p.alias} побеждает ${b.opp} в баттле со счётом ${b.me}:${b.op}!`, 'good'); }
  else { S.hype = clamp(S.hype + 4, 0, 100); S.rep = clamp(S.rep - 1, 0, 100); news(`${S.p.alias} проигрывает баттл ${b.opp} (${b.me}:${b.op}).`, 'bad'); }
  modal(`<h2>${win ? 'Победа!' : 'Поражение'}</h2><p>${win ? `Ты выиграл ${b.me}:${b.op} и забрал ${money(b.prize)}. Видео баттла разлетается по сети.` : `Соперник оказался сильнее (${b.me}:${b.op}). Это опыт.`}</p><div class="choices"><button class="btn pri" data-a="mnext">Продолжить</button></div>`);
  save(); render();
}

/* ---------- время ---------- */
function advance(n) {
  if (!S) return;
  let i = 0;
  for (; i < n; i++) { tick(); if (S.pending.length) { i++; break; } }
  save(); render();
  if (i < n) toast(`Пропуск остановлен на ${dstr(S.day)}: требуется твоё решение`, 'y');
  showPending();
}

/* ---------- каркас ---------- */
function render() {
  const app = $('#app');
  if (!S) { app.innerHTML = renderCreate(); return; }
  const y = window.scrollY, ovEl = $('#ov'), ovS = ovEl ? ovEl.scrollTop : 0, ph = $('.phone .scr'), phS = ph ? ph.scrollTop : 0;
  const offers = S.offers.length;
  const nav = NAV.map(([k, n]) => `<button class="nav ${VIEW === k ? 'on' : ''}" data-a="go" data-v="${k}">${icon(k)}<span>${n}</span>${k === 'phone' && offers ? `<span class="dot">${offers}</span>` : ''}</button>`).join('');
  const x = dateOf(S.day);
  app.innerHTML = `<aside class="side"><div class="logo"><i></i><b>MUSIC STAR<br>SIMULATOR</b></div>${nav}<div style="margin-top:auto;padding:12px" class="note">Автосохранение включено · день ${S.day + 1}</div></aside>
  <div class="main"><header class="top"><div class="date">${dstr(S.day)}<small>${WD[x.getDay()]} · день ${S.day + 1} карьеры</small></div>
  <div class="pill money" title="Баланс">${smoney(S.money)}</div>
  <div class="pill" title="Энергия">${Math.round(S.energy)}<div class="ebar"><i style="width:${S.energy / maxEnergy() * 100}%"></i></div></div>
  <div class="pill" title="Популярность">★ ${S.pop.toFixed(1)}</div>
  <div class="skip"><button class="btn pri" data-a="skip" data-n="1">Пропустить день</button><button class="btn" data-a="skip" data-n="7">+7 дней</button><button class="btn" data-a="skip" data-n="30">+30 дней</button></div></header>
  <main class="wrap" id="view">${VIEWS[VIEW]()}</main></div>
  <nav class="mnav">${[['home', 'Главная'], ['studio', 'Студия'], ['releases', 'Релизы'], ['concerts', 'Концерты']].map(([k, n]) => `<button class="${VIEW === k ? 'on' : ''}" data-a="go" data-v="${k}">${icon(k)}${n}</button>`).join('')}<button data-a="more" class="${['home', 'studio', 'releases', 'concerts'].includes(VIEW) ? '' : 'on'}">${icon('more')}Ещё${offers ? ` (${offers})` : ''}</button></nav>
  <div class="more" id="more" data-a="moreclose"><div class="sheet">${NAV.filter(n => !['home', 'studio', 'releases', 'concerts'].includes(n[0])).map(([k, n]) => `<button class="nav ${VIEW === k ? 'on' : ''}" data-a="go" data-v="${k}">${icon(k)}<span>${n}</span></button>`).join('')}</div></div>${appOverlay()}`;
  document.body.classList.toggle('ovopen', !!UI.ov);
  const k1 = ovKey(), pk = VIEW === 'phone' ? [UI.phone, UI.ch && UI.ch.site + UI.ch.id, UI.sa && UI.sa.tab, UI.saSong, UI.saAlb, UI.so && UI.so.tab, UI.soPost, UI.spx && UI.spx.v + UI.spx.a].join('|') : '';
  if (ovEl && UI.ov && k1 === UI._ovk) $('#ov').scrollTop = ovS;
  if (ph && pk && pk === UI._pk && $('.phone .scr')) $('.phone .scr').scrollTop = phS;
  UI._ovk = k1; UI._pk = pk;
  window.scrollTo(0, y);
}
function go(v) { VIEW = v; window.scrollTo(0, 0); render(); }

/* ---------- создание персонажа ---------- */
function renderCreate() {
  const c = UI.cr, cities = D.CITIES.filter(x => x.c === c.country);
  const chips = (key, arr, cur) => `<div class="chips">${arr.map(([v, n]) => `<button class="chip ${String(cur) === String(v) ? 'on' : ''}" data-a="cr" data-k="${key}" data-v="${v}">${n}</button>`).join('')}</div>`;
  const sw = (key, arr, cur) => `<div class="chips">${arr.map((col, i) => `<button class="sw ${cur === (key === 'top' ? col : i) ? 'on' : ''}" style="background:${col}" data-a="crav" data-k="${key}" data-v="${key === 'top' ? col : i}" aria-label="Цвет ${i + 1}"></button>`).join('')}</div>`;
  return `<div class="start"><div class="bigt">MUSIC STAR<br>SIMULATOR</div>
  <p class="mut" style="margin:14px 0 24px;max-width:60ch;font-size:17px">Реалистичный симулятор музыкальной карьеры. Начни неизвестным артистом без слушателей — и пройди путь до стадионов, мировых туров и миллионов гривен.</p>
  <div class="card glow"><h2 style="margin-bottom:16px">Создай артиста</h2>
  <div class="avbox"><div class="col" style="align-items:center" id="avprev">${avatarSVG(c.av, 150)}<div class="eq"><i></i><i></i><i></i><i></i><i></i></div></div>
  <div class="col">
  <div class="fgrid">
    <label class="f">Имя<input id="cr-first" data-crf="first" value="${esc(c.first)}" placeholder="Например, Андрей" autocomplete="off"></label>
    <label class="f">Фамилия<input id="cr-last" data-crf="last" value="${esc(c.last)}" placeholder="Например, Коваль" autocomplete="off"></label>
    <label class="f">Сценический псевдоним<input id="cr-alias" data-crf="alias" value="${esc(c.alias)}" placeholder="Например, KOVAL" autocomplete="off" maxlength="24"></label>
    <label class="f">Возраст<input id="cr-age" type="number" min="14" max="45" data-crf="age" value="${c.age}"></label>
    <label class="f">Страна<select id="cr-country" data-crf="country">${D.COUNTRIES.map(x => `<option ${x === c.country ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
    <label class="f">Родной город<select id="cr-city" data-crf="city">${cities.map(x => `<option value="${x.id}" ${x.id === c.city ? 'selected' : ''}>${x.n}</option>`).join('')}</select></label>
  </div>
  <div class="f mut small" style="font-weight:700">Пол</div>${chips('gender', [['m', 'Мужской'], ['f', 'Женский'], ['x', 'Другое']], c.gender)}
  <div class="f mut small" style="font-weight:700">Жанр</div>${chips('genre', D.GENRES.map(g => [g, g]), c.genre)}
  <div class="f mut small" style="font-weight:700">Сильная сторона</div>${chips('strong', [['lyrics', 'Тексты'], ['vocal', 'Вокал'], ['stage', 'Сцена']], c.strong)}
  <div class="f mut small" style="font-weight:700">Начальный капитал</div>${chips('capital', [[5000, 'Скромный · 5 000 ₴'], [20000, 'Средний · 20 000 ₴'], [60000, 'Обеспеченный · 60 000 ₴']], c.capital)}
  <div class="f mut small" style="font-weight:700">Год начала карьеры</div>${chips('year', [2020, 2021, 2022, 2023, 2024, 2025, 2026, 2027].map(y => [y, '1 января ' + y]), c.year)}
  <div class="f mut small" style="font-weight:700">Внешность: тон кожи</div>${sw('skin', SKIN, c.av.skin)}
  <div class="f mut small" style="font-weight:700">Причёска</div>${chips('hair', HAIRS.map((h, i) => [i, h]), c.av.hair)}
  <div class="f mut small" style="font-weight:700">Цвет волос</div>${sw('hc', HAIRC, c.av.hc)}
  <div class="f mut small" style="font-weight:700">Аксессуар</div>${chips('acc', ACCS.map((h, i) => [i, h]), c.av.acc)}
  <div class="f mut small" style="font-weight:700">Цвет образа</div>${sw('top', TOPC, c.av.top)}
  <div class="row" style="margin-top:8px"><button class="btn pri" data-a="start" style="min-width:220px">Начать карьеру</button><span class="note">Старт: 0 подписчиков, 0 прослушиваний. Прогресс сохраняется в этом браузере.</span></div>
  </div></div></div></div>`;
}

/* ---------- обработчики ---------- */
const ACT = {
  go: d => go(d.v),
  more: () => $('#more').classList.add('open'),
  moreclose: (d, el, e) => { if (e.target === el) el.classList.remove('open'); },
  tab: d => { UI.tab[d.k] = d.v; render(); },
  skip: d => { if (S.vacation > 0) { advance(S.vacation); return; } advance(+d.n); },
  evc: d => resolveEvent(+d.i),
  mnext: () => { closeModal(); showPending(); },
  mclose: () => { closeModal(); showPending(); },
  'mclose-bg': (d, el, e) => { if (e.target === el && !(S && (S.pending.length || S.battle))) closeModal(); },
  bround: d => battleRound(d.s),
  bend: () => battleEnd(),
  cr: d => { const c = UI.cr; if (['hair', 'acc'].includes(d.k)) c.av[d.k] = +d.v; else c[d.k] = ['capital', 'year'].includes(d.k) ? +d.v : d.v; render(); },
  crav: d => { UI.cr.av[d.k] = d.k === 'top' ? d.v : +d.v; render(); },
  start: () => {
    const c = UI.cr;
    if (!c.alias.trim()) return toast('Придумай сценический псевдоним', 'r');
    if (!c.first.trim()) return toast('Введи имя', 'r');
    newGame({ first: c.first.trim(), last: c.last.trim(), alias: c.alias.trim().slice(0, 24), age: clamp(+c.age || 19, 14, 45), country: c.country, city: c.city, gender: c.gender, genre: c.genre, strong: c.strong, capital: c.capital, year: c.year, av: { ...c.av } });
    VIEW = 'home'; save(); render(); showPending();
  }
};
Object.assign(ACT, ACT2);
document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]'); if (!el) return;
  const f = ACT[el.dataset.a]; if (!f) return;
  if (el.dataset.a !== 'moreclose' && el.dataset.a !== 'mclose-bg') e.preventDefault();
  try { f(el.dataset, el, e); } catch (err) { console.error(err); toast('Ошибка: ' + err.message, 'r'); }
});
document.addEventListener('input', e => {
  const el = e.target;
  if (el.dataset.crf) {
    UI.cr[el.dataset.crf] = el.value;
    if (el.dataset.crf === 'country') { UI.cr.city = D.CITIES.find(x => x.c === el.value).id; render(); }
    return;
  }
  if (el.dataset.f) { const [form, key] = el.dataset.f.split('.'); UI[form][key] = el.type === 'checkbox' ? el.checked : el.value; if (FORM_UPD[form]) FORM_UPD[form](key); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && UI.ov && !modalOpen()) { UI.ov = null; render(); return; } if (e.key === 'Escape' && modalOpen() && !(S && (S.pending.length || S.battle))) closeModal(); });

/* ---------- запуск ---------- */
function boot(hot) {
  if (hot && hot.S) { S = hot.S; migrate(S); VIEW = hot.view || 'home'; }
  else S = load();
  render();
  if (S) showPending();
  setInterval(save, 15000);
  window.addEventListener('beforeunload', save);
  window.claude?.hot?.snapshot?.(() => ({ S, view: VIEW }));
}
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data ?? null);
