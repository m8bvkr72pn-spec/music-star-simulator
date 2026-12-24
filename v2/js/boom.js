/* MUSIC STAR SIMULATOR v2 — «выстрел» раз в неделю: один трек залетает в рекомендации.
   Размер выстрела зависит от числа подписчиков: 100 тыс. → 250 тыс. → 500 тыс. → 1 млн → … */
'use strict';
const BOOM_TIERS = [[0, 100e3], [20e3, 250e3], [75e3, 500e3], [200e3, 1e6], [600e3, 2.5e6], [2e6, 5e6], [6e6, 10e6], [20e6, 25e6]];
const boomFollowers = () => totalFollowers();
const boomSize = () => { const f = boomFollowers(); let v = BOOM_TIERS[0][1]; BOOM_TIERS.forEach(([min, x]) => { if (f >= min) v = x; }); return v; };
const BOOM_WHERE = [
  ['TikTok', 'под трек сняли тысячи видео в TikTok'], ['Spotify', 'трек попал в алгоритмические рекомендации Spotify'],
  ['Reels', 'трек завирусился в Instagram Reels'], ['YouTube Shorts', 'трек разлетелся по YouTube Shorts'],
  ['Telegram', 'крупные Telegram-каналы начали репостить трек']
];
function boomPick() {
  const rel = released(); if (!rel.length) return null;
  const w = rel.map(t => Math.max(.05, trackQf(t)) * (1 + 2 * Math.exp(-(S.day - t.relDay) / 30)));
  let r = Math.random() * sum(w);
  for (let i = 0; i < rel.length; i++) { r -= w[i]; if (r <= 0) return rel[i]; }
  return rel[0];
}
const _boomNextDay = nextDay;
nextDay = function () {
  S.boom = S.boom || {next: S.day + 1 + Math.floor(Math.random() * 7), log: []};
  let hit = null;
  if (S.day + 1 >= S.boom.next) {
    const t = boomPick();
    if (t) {
      const size = Math.round(boomSize() * rand(.8, 1.3));
      t.boom = size; t.viral += size * .04;
      const where = BOOM_WHERE[Math.floor(Math.random() * BOOM_WHERE.length)];
      hit = {t, size, where};
      S.boom.next = S.day + 1 + 7;
    } else S.boom.next = S.day + 2;
  }
  const ev = _boomNextDay.apply(this, arguments);
  if (hit) {
    try {
      const {t, size, where} = hit, s = S.soc, k = size / 100e3;
      s.tt.f += Math.round(400 * k * rand(.6, 1.4)); s.ig.f += Math.round(250 * k * rand(.6, 1.4));
      s.yt.f += Math.round(60 * k); s.tg.f += Math.round(40 * k); s.x.f += Math.round(50 * k);
      S.st.fans += Math.round(300 * k); S.st.media = clamp(S.st.media + Math.min(6, 1 + k * .3), 0, 100);
      S.st.pop = clamp(S.st.pop + Math.min(3, .4 + k * .08), 0, 100);
      S.boom.log.unshift({d: S.day, id: t.id, title: t.title, size, where: where[0]}); S.boom.log.length = Math.min(S.boom.log.length, 30);
      const txt = '«' + t.title + '» выстрелил: +' + fmtK(size) + ' прослушиваний за день — ' + where[1] + '.';
      ev.push({title: '🚀 Трек выстрелил!', text: txt + ' Подписчики и фанаты растут.', big: size >= 1e6});
      notify('spotify', 'Твой трек в рекомендациях', txt);
      addNews('chart', S.player.alias + ' — «' + t.title + '» залетел в рекомендации', 'За сутки трек получил на ' + fmtN(size) + ' прослушиваний больше обычного: ' + where[1] + '.', 'concert', true);
      pushTimeline('Выстрел: «' + t.title + '» +' + fmtK(size) + ' за день (' + where[0] + ')');
    } catch (e) { console.warn(e); }
  }
  return ev;
};
