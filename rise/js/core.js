/* Ядро: утилиты, даты, состояние, сохранения. Всё игровое состояние лежит в G.s. */
window.G = { s: null, V: 1 };
{
const U = G.u = {
  rnd: (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a),
  int: (a, b) => Math.floor(a + Math.random() * (b - a + 1)),
  chance: p => Math.random() < p,
  pick: a => a[Math.floor(Math.random() * a.length)],
  clamp: (x, a, b) => Math.max(a, Math.min(b, x)),
  gauss: () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.2832 * Math.random()),
  round: x => { const f = Math.floor(x); return f + (Math.random() < x - f ? 1 : 0) }, // вероятностное округление
  sum: (a, f = x => x) => a.reduce((s, x) => s + f(x), 0),
  hash: str => { let h = 2166136261; for (const c of String(str)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619) } return h >>> 0 },
  esc: s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
  full: n => Math.round(n).toLocaleString('ru-RU').replace(/\u00a0|\u202f/g, '\u00a0'),
  num: n => { const a = Math.abs(n), f = (x, s) => (x >= 100 ? Math.round(x) : x.toFixed(1).replace(/\.0$/, '').replace('.', ',')) + '\u00a0' + s, g = n < 0 ? '−' : '';
    return a >= 999.5e6 ? g + f(a / 1e9, 'млрд') : a >= 999500 ? g + f(a / 1e6, 'млн') : a >= 1e4 ? g + f(a / 1e3, 'тыс.') : U.full(n) },
  money: n => (Math.abs(n) >= 1e6 ? U.num(n) : U.full(n)).replace('-', '−') + '\u00a0₴',
  pl: (n, a, b, c) => { n = Math.abs(Math.round(n)); const d = n % 10, h = n % 100; return d == 1 && h != 11 ? a : d > 1 && d < 5 && (h < 12 || h > 14) ? b : c },
};
// --- даты: целое число дней от 1970-01-01 (UTC), без часовых поясов ---
const M = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const D = G.d = {
  mk: (y, m, d) => Math.round(Date.UTC(y, m - 1, d) / 864e5),
  parse: s => { const [y, m, d] = String(s).split('-').map(Number); return D.mk(y, m, d || 1) },
  of: n => { const t = new Date(n * 864e5); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate(), w: t.getUTCDay() } },
  iso: n => { const t = D.of(n); return `${t.y}-${String(t.m).padStart(2, 0)}-${String(t.d).padStart(2, 0)}` },
  str: n => { const t = D.of(n); return `${t.d} ${M[t.m - 1]} ${t.y}` },
  sh: n => { const t = D.of(n); return `${t.d} ${M[t.m - 1].slice(0, 3)}` },
  wd: n => ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'][D.of(n).w],
  M,
};
// --- популярность и фанаты связаны одной шкалой: 100 млн фанатов = 100 ---
G.popOf = f => Math.min(100, 100 * (Math.log10(f + 1) / 8) ** 2);
G.fansOf = p => Math.round(10 ** (8 * Math.sqrt(p / 100)));

// --- новая карьера ---
G.create = o => {
  const day = D.mk(o.year, 1, 1), fans = o.fans || 15;
  const s = G.s = {
    v: G.V, slot: o.slot, seed: U.int(1, 1e9), start: day, day, real: o.real !== false,
    a: { first: o.first, last: o.last, stage: o.stage, alias: o.alias, birth: o.birth, c: o.country, city: o.city, gender: o.gender, genre: o.genre, lang: o.lang, langs: o.langs || [], photo: o.photo || '', look: o.look || U.int(0, 99) },
    money: +o.money, energy: 100, rep: 50, hype: 0, fc: { [o.country]: fans }, fans, total: 0, plays: {}, day0: null,
    sk: { vocal: 14, writing: 14, production: 10, performance: 10, charisma: 14 }, train: {},
    sp: { f: 0 }, am: { f: 0 }, sc: { f: Math.round(fans * .4) }, yt: { f: Math.round(fans * .3), mon: false, views: 0 }, ym: { f: 0 }, tt: { f: Math.round(fans * .8) }, ig: { f: Math.round(fans * 1.5) }, tg: { f: Math.round(fans * .3) },
    songs: [], releases: [], posts: [], shows: [], tours: [], feats: [], rel: {}, npc: [], tr: {}, ttTrend: 0,
    job: null, jobXp: {}, home: 0, car: 0, cars: [0, 1], team: [], merch: [], contract: null, own: null, brands: [], loan: 0, taxBase: 0,
    news: [], inbox: [], awards: [], repLog: [], hist: [], led: [], mon: {}, goals: [], beef: null, evs: {}, uid: 1,
    cnt: { posts: 0, shows: 0, clips: 0, feats: 0, chart: 0, global: 0, bestG: 0, bestL: 0, fests: 0, shifts: 0 }, all: {}, debt: 0,
  };
  G.sim.init();
  return s;
};
G.id = () => G.s.uid++;

// --- сохранения: localStorage, 5 слотов карьер ---
const K = 'risesim:', mem = {};
const st = G.store = {
  ok: true,
  get(k) { try { return localStorage.getItem(K + k) } catch { return mem[k] ?? null } },
  set(k, v) { mem[k] = v; try { localStorage.setItem(K + k, v); st.ok = true; return true } catch { st.ok = false; return false } },
  del(k) { delete mem[k]; try { localStorage.removeItem(K + k) } catch { } },
};
G.SLOTS = 5;
const meta = s => JSON.stringify({ stage: s.a.stage, day: s.day, fans: s.fans, money: Math.round(s.money), pop: s.pop, sand: s.sand ? 1 : 0, at: Date.now(), photo: '', genre: s.a.genre });
G.save = (slot = G.s.slot) => {
  if (!G.s) return false;
  const s = G.s, keep = s.slot; s.slot = slot;
  // round: компактная запись дробных чисел
  const data = JSON.stringify(s, (k, v) => typeof v == 'number' && !Number.isInteger(v) ? +v.toPrecision(7) : v);
  s.slot = keep;
  const ok = st.set('slot' + slot, data); if (ok) { st.set('meta' + slot, meta(s)); if (slot == keep) st.set('last', String(slot)) }
  return ok;
};
G.meta = n => { try { return JSON.parse(st.get('meta' + n)) } catch { return null } };
G.revive = txt => { const s = JSON.parse(txt); if (!s || !s.a || !s.day || !Array.isArray(s.songs)) throw new Error('Это не сохранение игры'); G.s = s; G.sim.boot(); return s };
G.load = n => { const t = st.get('slot' + n); if (!t) return null; try { G.revive(t); G.s.slot = n; st.set('last', String(n)); return G.s } catch { return null } };
G.erase = n => { st.del('slot' + n); st.del('meta' + n); if (st.get('last') == n) st.del('last') };

// --- деньги: каждая операция попадает в журнал дня и месяца ---
G.tx = (cat, amt) => {
  if (!amt) return; const s = G.s; amt = Math.round(amt); s.money += amt;
  let l = s.led[s.led.length - 1]; if (!l || l.d != s.day) { l = { d: s.day, i: {}, o: {} }; s.led.push(l); if (s.led.length > 62) s.led.shift() }
  const key = D.iso(s.day).slice(0, 7), m = s.mon[key] ||= { i: {}, o: {} }, side = amt > 0 ? 'i' : 'o', v = Math.abs(amt);
  l[side][cat] = (l[side][cat] || 0) + v; m[side][cat] = (m[side][cat] || 0) + v; s.all[side + cat] = (s.all[side + cat] || 0) + v;
  if (amt > 0 && !['Зарплата', 'Кредит', 'Награды за цели', 'Возврат'].includes(cat)) s.taxBase += v;
};
G.can = n => G.s.money >= n;
G.rep = (v, why) => { if (!v) return; const s = G.s; if (v < 0 && s.team.includes('pr')) v *= .5; if (v > 0 && s.rep > 50) v *= Math.max(.04, 1 - (s.rep - 50) / 48); s.rep = U.clamp(s.rep + v, 0, 100); if (Math.abs(v) >= .3) { s.repLog.unshift({ d: s.day, v: +v.toFixed(1), why }); s.repLog.length = Math.min(s.repLog.length, 40) } };
G.news = (k, t, me) => { const s = G.s; s.news.unshift({ d: s.day, k, t, me: me ? 1 : 0 }); if (s.news.length > 160) s.news.length = 160 };
}
