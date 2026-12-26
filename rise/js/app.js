/* Каркас: меню, переходы, ввод, прокрутка времени, запуск. */
{
const U = G.u, D = G.d, X = G.sim, { num, money, esc } = U, i = UI.i;
const NAV = [['home', 'Главная', 'home'], ['studio', 'Студия', 'mic'], ['music', 'Моя музыка', 'disc'], ['spotify', 'Spotify', 'waves'], ['apple', 'Apple Music', 'note'], ['soundcloud', 'SoundCloud', 'cloud'], ['youtube', 'YouTube', 'play'], ['ytmusic', 'YouTube Music', 'ring'], ['tiktok', 'TikTok', 'tik'], ['instagram', 'Instagram', 'cam'], ['telegram', 'Telegram', 'send'], ['twitch', 'Twitch', 'twi'], ['social', 'Социальные сети', 'share'], ['skills', 'Навыки', 'up'], ['shows', 'Концерты', 'ticket'], ['tours', 'Мировые туры', 'globe'], ['job', 'Работа', 'work'], ['contracts', 'Контракты', 'doc'], ['label', 'Лейбл', 'tag'], ['feats', 'Коллаборации', 'duo'], ['merch', 'Магазин мерча', 'shirt'], ['finance', 'Финансы', 'coin'], ['news', 'Новости', 'news'], ['settings', 'Настройки', 'gear']];
const IC = Object.fromEntries(NAV.map(n => [n[0], n[2]])), NM = Object.fromEntries(NAV.map(n => [n[0], n[1]]));
const GROUPS = [['Карьера', ['home', 'studio', 'music', 'skills', 'shows', 'tours', 'feats']], ['Музыка', ['spotify', 'apple', 'soundcloud', 'youtube', 'ytmusic']], ['Соцсети', ['tiktok', 'instagram', 'telegram', 'twitch', 'social']], ['Бизнес', ['job', 'contracts', 'label', 'merch', 'finance']], ['Ещё', ['news', 'settings']]];
const APPS = ['spotify', 'apple', 'soundcloud', 'youtube', 'ytmusic', 'tiktok', 'instagram', 'telegram', 'twitch'];
UI.tile = k => `<i class="tile t-${k}">${i(IC[k])}</i>`; // цветная иконка раздела
const badge = k => { const s = G.s, n = k == 'contracts' || k == 'telegram' ? s.inbox.length : k == 'skills' ? X.talPoints().free : k == 'studio' ? s.songs.filter(x => x.st == 'demo').length : 0; return n ? `<u>${n}</u>` : '' };
const btn = k => `<button data-do="go" data-x="${k}" ${k == UI.page ? 'aria-current="page"' : ''}>${UI.tile(k)}<span>${NM[k]}</span>${badge(k)}</button>`;
// экран телефона: главное меню игры
UI.pages.menu = () => { const s = G.s, st = X.status(); return `<div class="home2">${UI.scene(st.i)}<div class="wid"><button data-do="calUI"><small>${D.wd(s.day)}</small><strong>${D.of(s.day).d}</strong><span>${D.M[D.of(s.day).m - 1]} ${D.of(s.day).y}</span></button><button data-do="go" data-x="finance"><small>Баланс</small><strong>${money(s.money)}</strong><span>${num(s.fans)} ${s.fans > 9999 ? 'фанатов' : U.pl(s.fans, 'фанат', 'фаната', 'фанатов')}, ${st.name.toLowerCase()}</span></button></div>${GROUPS.map(([t, l]) => `<h2>${t}</h2><div class="icons">${l.map(btn).join('')}</div>`).join('')}</div>` };
UI.render = () => {
  const app = UI.$('#app'); UI.live = {};
  if (!G.s) { app.innerHTML = UI.wiz ? UI.wizard() : UI.title(); UI.sig = ''; UI.mount(); return }
  const s = G.s, main = UI.$('#main'), key = UI.page, same = UI.sig == s.slot + key, y = main?.scrollTop || 0, act = document.activeElement?.id;
  let html; try { html = UI.pages[key]() } catch (e) { console.error(e); html = `<h1>Раздел не открылся</h1><p>${esc(e.message)}</p>` }
  const scr = UI.$('.scr'), sk = scr?.dataset.k, sy = scr?.scrollTop || 0;
  const top = `<button class="ib bkm" data-do="go" data-x="menu" aria-label="Меню телефона">${i('grid')}</button><div class="who">${UI.av()}<div><b>${esc(s.a.stage)}</b><span>${money(s.money)}</span></div></div><button class="date" data-do="calUI" aria-label="Календарь">${i('cal')}<span class="dl">${D.wd(s.day)}, ${D.str(s.day)}</span><span class="ds">${D.sh(s.day)}</span></button><div class="en" title="Энергия">${i('bolt')}<i><b class="${s.energy < 30 ? 'red' : ''}" style="width:${s.energy}%"></b></i><span>${Math.floor(s.energy)}</span></div><button class="ib inb" data-do="inbox" aria-label="Входящие: ${s.inbox.length}">${i('mail')}${s.inbox.length ? `<u>${s.inbox.length}</u>` : ''}</button><button class="btn sm nd" data-do="adv" data-x="1">День${i('next')}</button>`;
  const time = `<button data-do="adv" data-x="1" class="btn">${i('next')}Следующий день</button><button data-do="adv" data-x="7" class="btn ghost">Неделя</button><button data-do="adv" data-x="30" class="btn ghost">Месяц</button>`;
  if (!main || !same && !UI.$('.shell')) app.innerHTML = `<div class="shell"><nav id="nav" aria-label="Разделы"></nav><header id="top"></header><main id="main" tabindex="-1"></main><div id="time"></div><nav id="mob" aria-label="Быстрое меню"></nav></div>`;
  UI.$('.shell').classList.toggle('inapp', APPS.includes(key)); UI.$('#nav').innerHTML = `<p class="logo">The Rise</p>${GROUPS.map(([t, l]) => `<h3>${t}</h3>${l.map(btn).join('')}`).join('')}`; UI.$('#top').innerHTML = top; UI.$('#time').innerHTML = time;
  const q = [['home', 'Главная', 'home'], ['studio', 'Студия', 'mic'], ['menu', 'Меню', 'grid'], ['music', 'Музыка', 'disc'], ['shows', 'Концерты', 'ticket']]; UI.$('#mob').innerHTML = q.map(([k, t, ic]) => `<button data-do="go" data-x="${k}" class="${k == 'menu' ? 'mid' : ''}" ${k == key || k == 'menu' && !q.some(x => x[0] == key) ? 'aria-current="page"' : ''}>${i(ic)}<span>${t}</span></button>`).join('');
  const m = UI.$('#main'); m.innerHTML = `<div class="page pg-${key} ${same ? '' : 'fresh'}">${html}</div>`; m.scrollTop = same ? y : 0; const s2 = UI.$('.scr'); if (s2) { if (s2.dataset.k == sk) s2.scrollTop = sy; else if (s2.classList.contains('wall')) s2.scrollTop = 1e6 } UI.sig = s.slot + key; UI.recalc(); UI.mount(); if (act && UI.$('#modal').hidden) document.getElementById(act)?.focus({ preventScroll: true });
};
UI.go = p => { UI.page = UI.pages[p] ? p : 'home'; UI.close(); UI.stop(); UI.render() };
UI.do.go = p => UI.go(p);
UI.start = () => { UI.sig = ''; UI.close(); UI.render(); const u = G.s.inbox.find(x => x.u); if (u) UI.urgent(u) };

// ---- ход времени ----
UI.do.adv = n => {
  if (UI.busy) return; UI.busy = 1; const s = G.s, wasEnd = s.day >= D.mk(2028, 1, 1); let r; try { r = X.advance(+n) } finally { UI.busy = 0 } const ok = G.save(); UI.render(); if (!ok) UI.toast('Не удалось сохранить: в браузере нет места или хранение запрещено.', 1);
  const u = s.inbox.find(x => x.u), big = r.ev.find(e => e.done || e.out);
  const next = () => { if (u) UI.urgent(u); else if (s.day >= D.mk(2028, 1, 1) && !s.fin) { s.fin = 1; G.save(); finale() } };
  if (r.days > 1 || big) report(r, u); else { UI.pend = null; next() } if (r.days > 1 || big) UI.pend = next;
};
const sg = (v, f) => `<span class="${v < 0 ? 'neg' : 'pos'}">${v < 0 ? '−' : '+'}${f(Math.abs(v))}</span>`;
const report = (r, u) => UI.modal(`<p class="mut">${r.days > 1 ? `${D.sh(r.from + 1)} — ${D.str(G.s.day)}` : D.str(G.s.day)}</p><h2>${r.stop || r.days > 1 && u ? 'Время остановилось: нужно ваше решение' : r.days > 1 ? 'Что произошло' : 'Итоги дня'}</h2><div class="kp k4 k5">${UI.stat('Деньги', sg(r.m, money))}${UI.stat('Фанаты', sg(r.f, num))}${UI.stat('Прослушивания', '+' + num(r.t))}${UI.stat('Репутация', sg(r.rep, v => v.toFixed(1).replace('.', ',')))}${UI.stat('Подписчики', sg(r.sub, num), 'во всех соцсетях')}</div>${r.ev.filter(e => e.done).map(e => `<div class="fr"><span><b>${DB.cityBy[e.city].name}</b><small>${esc(e.vn)}, ${U.full(e.sold)} зрителей, оценка ${e.score}</small></span><em>${sg(e.profit, money)}</em></div>`).join('')}<ul class="news">${r.news.map(UI.newsRow).join('') || '<li class="mut">Спокойное время, без громких событий.</li>'}</ul>${UI.btn('ackRep', 'Дальше', { c: 'full' })}`);
UI.do.ackRep = () => { const f = UI.pend; UI.pend = null; UI.close(); f?.() };
const finale = () => { const s = G.s, sh = s.shows.filter(x => x.done), top = s.songs.slice().sort((a, b) => X.songTotal(b) - X.songTotal(a))[0]; UI.modal(`<div class="fin">${UI.scene(X.status().i)}</div><h2>${esc(s.a.stage)}: итог к 2028 году</h2><p>Вы дошли до статуса «${X.status().name}». Карьеру можно продолжать дальше.</p><div class="kp k3">${UI.stat('Фанаты', num(s.fans))}${UI.stat('Прослушивания', num(s.total))}${UI.stat('Релизы', s.releases.filter(r => r.out).length)}${UI.stat('Концерты', sh.length, num(U.sum(sh, x => x.sold)) + ' зрителей')}${UI.stat('Премии', s.awards.filter(a => a.win).length)}${UI.stat('Главный хит', top ? esc(top.t) : '—')}</div>${UI.btn('close', 'Продолжить карьеру', { c: 'full' })}`) };

// ---- ввод ----
document.addEventListener('click', e => {
  const m = UI.$('#modal'); if (e.target == m && UI.closable) { const f = UI.pend; UI.pend = null; UI.close(); return f?.() }
  const b = e.target.closest('[data-do]'); if (!b || b.disabled) return; const k = b.dataset.do; if (k == 'close' && UI.pend) return UI.do.ackRep(); UI.do[k]?.(b.dataset.x, b);
});
const put = el => { const [n, k] = el.dataset.f.split('.'); if (UI.f[n]) UI.f[n][k] = el.value };
document.addEventListener('input', e => { if (e.target.dataset.f && e.target.tagName != 'SELECT') { put(e.target); if (UI.f.ft && e.target.dataset.f == 'ft.q') UI.f.ft.n = 24; UI.recalc() } });
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.img && t.files[0]) { const [n, k] = t.dataset.img.split('.'); return UI.readImg(t.files[0], +t.dataset.size, u => { if (n == 'a') { G.s.a[k] = u; G.save() } else UI.f[n][k] = u; const re = !UI.$('#modal').hidden && UI.re; UI.render(); re && re() }) }
  if (t.dataset.tv !== undefined) { UI.f.tour.stops[+t.dataset.tv].v = +t.value; return UI.render() }
  if (t.id == 'real') { G.s.real = t.checked; X.boot(); G.save(); return UI.toast(t.checked ? 'Мировые события включены.' : 'Ограничения отключены.') }
  if (t.dataset.f) { put(t); const inM = t.closest('#modal'); if (t.dataset.f == 'rel.day' || inM && 'r' in t.dataset && UI.re) UI.re?.(); else if ('r' in t.dataset) UI.render(); else UI.recalc() }
});
document.addEventListener('keydown', e => { if (e.key == 'Escape' && !UI.$('#modal').hidden && UI.closable) { const f = UI.pend; UI.pend = null; UI.close(); f?.() } if (e.key == 'Enter' && e.target.matches('#codein')) return });
addEventListener('pagehide', () => G.s && G.save());

// ---- запуск: последняя карьера открывается сразу ----
const start = d => { if (d && d.g && !G.store.get('last')) { try { G.revive(d.g) } catch { } } else { const l = G.store.get('last'); if (l) G.load(+l) } if (d?.p && G.s) { UI.page = d.p; UI.f = d.f || {}; UI.tab = d.t } else if (d?.w) { UI.wiz = 1; UI.f = d.f } UI.render(); const u = G.s?.inbox.find(x => x.u); if (u) UI.urgent(u) };
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ p: UI.page, f: UI.f, t: UI.tab, w: UI.wiz, g: G.s && !G.store.ok ? JSON.stringify(G.s) : '' })); hot?.ready ? hot.ready(start) : start(hot?.data || {});
}
