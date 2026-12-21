/* MUSIC STAR SIMULATOR — игровые данные.
   Все цены, рейтинги, гонорары и вероятности — игровые оценки, а не реальные данные. */
var DATA = (function () {
  const GENRES = ['Рэп', 'Trap', 'Drill', 'Hip-Hop', 'Pop', 'R&B', 'Phonk', 'Cloud Rap', 'Hyperpop', 'Rock', 'Electronic'];
  const REG = { UA: 'Украина', RU: 'Россия и СНГ', EU: 'Европа', US: 'США', AS: 'Азия и Ближний Восток' };
  const LANGS = { ua: 'Украинский', ru: 'Русский', en: 'Английский', mix: 'Смешанный' };

  // id, название, страна, регион, ценовой множитель, размер рынка
  const CITIES = [
    ['kyiv', 'Киев', 'Украина', 'UA', 1, 3], ['lviv', 'Львов', 'Украина', 'UA', 0.95, 1.5], ['kharkiv', 'Харьков', 'Украина', 'UA', 0.9, 1.5],
    ['odesa', 'Одесса', 'Украина', 'UA', 0.95, 1.5], ['dnipro', 'Днепр', 'Украина', 'UA', 0.9, 1.4], ['zaporizhzhia', 'Запорожье', 'Украина', 'UA', 0.8, 0.9],
    ['poltava', 'Полтава', 'Украина', 'UA', 0.75, 0.6], ['sumy', 'Сумы', 'Украина', 'UA', 0.7, 0.5], ['chernihiv', 'Чернигов', 'Украина', 'UA', 0.7, 0.5],
    ['cherkasy', 'Черкассы', 'Украина', 'UA', 0.7, 0.5], ['vinnytsia', 'Винница', 'Украина', 'UA', 0.75, 0.7], ['ivano', 'Ивано-Франковск', 'Украина', 'UA', 0.75, 0.6],
    ['ternopil', 'Тернополь', 'Украина', 'UA', 0.7, 0.5], ['uzhhorod', 'Ужгород', 'Украина', 'UA', 0.7, 0.4], ['konotop', 'Конотоп', 'Украина', 'UA', 0.6, 0.2],
    ['moscow', 'Москва', 'Россия', 'RU', 1.6, 4], ['spb', 'Санкт-Петербург', 'Россия', 'RU', 1.4, 2.5], ['kazan', 'Казань', 'Россия', 'RU', 1.0, 1],
    ['ekb', 'Екатеринбург', 'Россия', 'RU', 1.0, 1.1], ['nsk', 'Новосибирск', 'Россия', 'RU', 0.95, 1], ['krasnodar', 'Краснодар', 'Россия', 'RU', 0.95, 0.9],
    ['sochi', 'Сочи', 'Россия', 'RU', 1.2, 0.6], ['rostov', 'Ростов-на-Дону', 'Россия', 'RU', 0.9, 0.9], ['nnov', 'Нижний Новгород', 'Россия', 'RU', 0.9, 0.9],
    ['london', 'Лондон', 'Великобритания', 'EU', 3.2, 5], ['paris', 'Париж', 'Франция', 'EU', 3, 4], ['berlin', 'Берлин', 'Германия', 'EU', 2.6, 3.5],
    ['munich', 'Мюнхен', 'Германия', 'EU', 2.8, 1.5], ['warsaw', 'Варшава', 'Польша', 'EU', 1.8, 2.5], ['prague', 'Прага', 'Чехия', 'EU', 2, 1.5],
    ['vienna', 'Вена', 'Австрия', 'EU', 2.5, 1.5], ['amsterdam', 'Амстердам', 'Нидерланды', 'EU', 2.8, 2], ['barcelona', 'Барселона', 'Испания', 'EU', 2.4, 2],
    ['madrid', 'Мадрид', 'Испания', 'EU', 2.4, 2.5], ['rome', 'Рим', 'Италия', 'EU', 2.4, 2], ['milan', 'Милан', 'Италия', 'EU', 2.6, 2],
    ['nyc', 'Нью-Йорк', 'США', 'US', 3.8, 5], ['nj', 'Нью-Джерси (Ист-Ратерфорд)', 'США', 'US', 3.5, 1.5], ['la', 'Лос-Анджелес', 'США', 'US', 3.8, 5],
    ['miami', 'Майами', 'США', 'US', 3.4, 2.5], ['chicago', 'Чикаго', 'США', 'US', 3.4, 3], ['vegas', 'Лас-Вегас', 'США', 'US', 3.5, 2],
    ['dubai', 'Дубай', 'ОАЭ', 'AS', 3.2, 2], ['tokyo', 'Токио', 'Япония', 'AS', 3.3, 4], ['seoul', 'Сеул', 'Южная Корея', 'AS', 2.8, 3],
    ['istanbul', 'Стамбул', 'Турция', 'AS', 1.6, 2.5]
  ].map(a => ({ id: a[0], n: a[1], c: a[2], r: a[3], m: a[4], s: a[5] }));

  // Реальные площадки: вместимость — приблизительная публичная; аренда, цены и требования — игровые.
  const REAL_VENUES = [
    ['kyiv', 'Октябрьский дворец', 'hall', 1900, 30],
    ['kyiv', 'Дворец спорта', 'arena', 10000, 48],
    ['kyiv', 'НСК «Олимпийский»', 'stadium', 70050, 74],
    ['lviv', 'Арена Львов', 'stadium', 34915, 66],
    ['kharkiv', 'Стадион «Металлист»', 'stadium', 40003, 67],
    ['odesa', 'Стадион «Черноморец»', 'stadium', 34164, 66],
    ['moscow', 'Лужники', 'stadium', 81000, 82],
    ['spb', 'Газпром Арена', 'stadium', 67800, 77],
    ['london', 'The O2', 'arena', 20000, 63],
    ['london', 'Wembley Stadium', 'stadium', 90000, 90],
    ['paris', 'Accor Arena', 'arena', 20300, 63],
    ['paris', 'Stade de France', 'stadium', 80698, 87],
    ['berlin', 'Uber Arena', 'arena', 17000, 60],
    ['berlin', 'Olympiastadion', 'stadium', 74475, 85],
    ['munich', 'Allianz Arena', 'stadium', 75000, 86],
    ['milan', 'San Siro', 'stadium', 75817, 85],
    ['barcelona', 'Camp Nou', 'stadium', 99354, 92],
    ['warsaw', 'PGE Narodowy', 'stadium', 58000, 76],
    ['amsterdam', 'Ziggo Dome', 'arena', 17000, 60],
    ['amsterdam', 'Johan Cruijff ArenA', 'stadium', 55000, 80],
    ['nyc', 'Madison Square Garden', 'arena', 19500, 72],
    ['nj', 'MetLife Stadium', 'stadium', 82500, 91],
    ['la', 'Crypto.com Arena', 'arena', 20000, 70],
    ['la', 'SoFi Stadium', 'stadium', 70000, 89],
    ['tokyo', 'Tokyo Dome', 'stadium', 55000, 86],
    ['dubai', 'Coca-Cola Arena', 'arena', 17000, 58],
    ['seoul', 'KSPO Dome', 'arena', 15000, 60]
  ];
  const TIER = {
    bar: { t: 'Бар-сцена', rent: 2500, price: 400, prod: 8 },
    club: { t: 'Клуб', rent: 11000, price: 800, prod: 15 },
    hall: { t: 'Концертный зал', rent: 55000, price: 2200, prod: 40 },
    arena: { t: 'Арена', rent: 420000, price: 5500, prod: 150 },
    stadium: { t: 'Стадион', rent: 2600000, price: 9000, prod: 400 }
  };
  const VENUES = [];
  CITIES.forEach(c => {
    const g = (k, name, cap, req) => VENUES.push({ id: c.id + '_' + k, city: c.id, n: name, tier: k, cap, req, real: false });
    g('bar', 'Бар-сцена (типовая)', 120, 0);
    g('club', 'Клуб (типовой)', 450, 8);
    if (!REAL_VENUES.some(v => v[0] === c.id && v[2] === 'hall')) g('hall', 'Концертный зал (типовой)', 2000, 26);
    if (!REAL_VENUES.some(v => v[0] === c.id && v[2] === 'arena') && c.s >= 1) g('arena', 'Городская арена (типовая)', 9000, 50);
  });
  REAL_VENUES.forEach(v => VENUES.push({ id: v[0] + '_' + v[1].replace(/\W+/g, ''), city: v[0], n: v[1], tier: v[2], cap: v[3], req: v[4], real: true }));
  VENUES.forEach(v => {
    const c = CITIES.find(x => x.id === v.city), T = TIER[v.tier];
    const capF = v.tier === 'stadium' ? v.cap / 70000 : v.tier === 'arena' ? v.cap / 15000 : 1;
    v.rent = Math.round(T.rent * c.m * capF / 100) * 100;
    v.maxPrice = Math.round(T.price * c.m / 10) * 10;
  });

  const COUNTRIES = [...new Set(CITIES.map(c => c.c))];

  // Артисты. Фото — нейтральные заглушки. Популярность, гонорары и шансы — игровые значения.
  // id, имя, сцена, жанр, популярность, гонорар ₴, базовый шанс, мин. популярность игрока, мин. репутация, требования
  const ARTISTS = [
    ['otoy', 'OTOY', 'UA', 'Рэп', 52, 60000, 0.6, 14, 15, 'Нужен качественный бит и живой текст'],
    ['yarmak', 'YARMAK', 'UA', 'Hip-Hop', 58, 90000, 0.55, 18, 20, 'Ценит смысловые тексты'],
    ['alyona', 'alyona alyona', 'UA', 'Рэп', 62, 120000, 0.5, 22, 25, 'Только украиноязычные треки'],
    ['jerry', 'Jerry Heil', 'UA', 'Pop', 68, 180000, 0.45, 28, 30, 'Нужна сильная мелодия, украинский язык'],
    ['kola', 'KOLA', 'UA', 'Pop', 60, 110000, 0.5, 20, 22, 'Поп- или R&B-звучание'],
    ['artem', 'Артем Пивоваров', 'UA', 'Pop', 66, 160000, 0.45, 26, 30, 'Лирика и качество записи'],
    ['monatik', 'MONATIK', 'UA', 'Pop', 70, 250000, 0.4, 32, 35, 'Танцевальный трек, высокий продакшн'],
    ['barskih', 'Макс Барских', 'UA', 'Pop', 72, 300000, 0.38, 35, 35, 'Хит-потенциал, профессиональная студия'],
    ['karol', 'Тина Кароль', 'UA', 'Pop', 74, 400000, 0.35, 38, 45, 'Безупречная репутация'],
    ['scally', 'Scally Milano', 'RU', 'Trap', 66, 280000, 0.45, 30, 15, 'Trap-звучание'],
    ['madk1d', 'MADK1D', 'RU', 'Hyperpop', 60, 180000, 0.5, 24, 10, 'Экспериментальный звук'],
    ['ft52', 'FRIENDLY THUG 52 NGG', 'RU', 'Trap', 64, 220000, 0.45, 28, 10, 'Trap / Drill'],
    ['buda', 'OG Buda', 'RU', 'Trap', 72, 450000, 0.35, 38, 20, 'Высокая популярность'],
    ['mayot', 'MAYOT', 'RU', 'Trap', 70, 400000, 0.38, 36, 20, 'Мелодичный trap'],
    ['bbt', 'Big Baby Tape', 'RU', 'Trap', 70, 380000, 0.38, 36, 15, 'Яркий образ, хайп'],
    ['fludd', 'GONE.Fludd', 'RU', 'Cloud Rap', 62, 200000, 0.45, 28, 20, 'Нестандартная подача'],
    ['depo', 'Boulevard Depo', 'RU', 'Cloud Rap', 58, 150000, 0.5, 24, 15, 'Cloud / экспериментальный рэп'],
    ['toxis', 'Toxi$', 'RU', 'Trap', 66, 260000, 0.42, 30, 15, 'Trap-звучание'],
    ['morgen', 'Моргенштерн', 'RU', 'Hip-Hop', 76, 700000, 0.3, 45, 0, 'Только за большие деньги'],
    ['eldzhey', 'Элджей', 'RU', 'Pop', 72, 450000, 0.35, 40, 20, 'Поп-рэп, хит-потенциал'],
    ['pharaoh', 'Pharaoh', 'RU', 'Cloud Rap', 70, 420000, 0.35, 38, 30, 'Авторитет в андерграунде'],
    ['miyagi', 'Miyagi', 'RU', 'R&B', 80, 900000, 0.28, 48, 35, 'Музыкальность, качество записи'],
    ['skrip', 'Скриптонит', 'RU', 'Hip-Hop', 80, 1000000, 0.25, 50, 45, 'Высокое качество и авторитет'],
    ['travis', 'Travis Scott', 'INT', 'Trap', 97, 25000000, 0.22, 85, 60, 'Мировой уровень популярности'],
    ['drake', 'Drake', 'INT', 'Hip-Hop', 99, 40000000, 0.2, 90, 65, 'Глобальные хиты в чартах'],
    ['weeknd', 'The Weeknd', 'INT', 'R&B', 98, 35000000, 0.2, 88, 70, 'Безупречный продакшн'],
    ['ye', 'Kanye West (Ye)', 'INT', 'Hip-Hop', 94, 30000000, 0.15, 86, 50, 'Непредсказуем: может отказать без причины'],
    ['kendrick', 'Kendrick Lamar', 'INT', 'Hip-Hop', 98, 35000000, 0.15, 90, 85, 'Очень высокая репутация и тексты'],
    ['carti', 'Playboi Carti', 'INT', 'Trap', 92, 15000000, 0.22, 80, 40, 'Rage / trap-звучание'],
    ['savage', '21 Savage', 'INT', 'Trap', 92, 12000000, 0.25, 78, 45, 'Trap / Drill'],
    ['cench', 'Central Cee', 'INT', 'Drill', 90, 8000000, 0.28, 72, 45, 'Drill, англоязычный трек'],
    ['yeat', 'Yeat', 'INT', 'Trap', 88, 6000000, 0.3, 70, 35, 'Rage-звучание'],
    ['billie', 'Billie Eilish', 'INT', 'Pop', 97, 30000000, 0.15, 88, 75, 'Авторская музыка, высокая репутация'],
    ['dua', 'Dua Lipa', 'INT', 'Pop', 96, 28000000, 0.2, 86, 65, 'Танцевальный поп мирового уровня'],
    ['posty', 'Post Malone', 'INT', 'Pop', 95, 22000000, 0.22, 84, 55, 'Поп-рэп или рок']
  ].map(a => ({ id: a[0], n: a[1], sc: a[2], g: a[3], pop: a[4], fee: a[5], base: a[6], reqPop: a[7], reqRep: a[8], req: a[9] }));
  // Вымышленный друг игрока
  ARTISTS.unshift({ id: 'morty', n: 'Lil Morty', sc: 'FR', g: 'Trap', pop: 8, fee: 0, base: 1, reqPop: 0, reqRep: 0, req: 'Друг детства: всегда за и записывает фит бесплатно. Растёт вместе с тобой', friend: true });

  const BEATS = [
    { id: 'free', n: 'Бесплатный type beat с YouTube', cost: 0, q: 22, note: 'Риск: бит есть у тысяч артистов' },
    { id: 'lease', n: 'Лизинг бита (non-exclusive)', cost: 1500, q: 42, note: 'Стандартная лицензия' },
    { id: 'excl', n: 'Эксклюзивный бит', cost: 9000, q: 60, note: 'Бит только твой' },
    { id: 'custom', n: 'Бит на заказ у продюсера', cost: 30000, q: 74, note: 'Под твой голос и стиль' },
    { id: 'elite', n: 'Бит от продюсера мирового уровня', cost: 600000, q: 92, note: 'Звук уровня мейджор-лейблов' }
  ];
  // Продюсеры — вымышленные персонажи
  const PRODUCERS = [
    { id: 'none', n: 'Без продюсера (сам)', cost: 0, q: 20 },
    { id: 'sashko', n: 'Сашко Біт — локальный битмейкер', cost: 3000, q: 45 },
    { id: 'nightowl', n: 'NightOwl — студийный продюсер', cost: 18000, q: 62 },
    { id: 'kraken', n: 'KRAKEN — хитмейкер СНГ-сцены', cost: 120000, q: 78 },
    { id: 'atlas', n: 'Atlas Wave — продюсер мировых чартов', cost: 1800000, q: 94 }
  ];
  const RECS = [
    { id: 'phone', n: 'Запись на телефон', cost: 0, q: 14, need: null },
    { id: 'home', n: 'Домашняя запись', cost: 0, q: 0, need: 'home' },
    { id: 'rent', n: 'Аренда студии (смена)', cost: 2500, q: 55, need: null },
    { id: 'pro', n: 'Профессиональная студия', cost: 9000, q: 74, need: null },
    { id: 'top', n: 'Топ-студия с инженером', cost: 45000, q: 90, need: null },
    { id: 'own', n: 'Своя студия', cost: 0, q: 92, need: 'ownstudio' }
  ];
  const MIXES = [
    { id: 'none', n: 'Без сведения', cost: 0, q: 10 },
    { id: 'self', n: 'Свожу сам', cost: 0, q: 28 },
    { id: 'basic', n: 'Сведение и мастеринг (базовый)', cost: 1800, q: 52 },
    { id: 'pro', n: 'Профессиональный инженер', cost: 8000, q: 74 },
    { id: 'grammy', n: 'Инженер мирового уровня', cost: 60000, q: 93 }
  ];
  const COVERS = [
    { id: 'self', n: 'Сам в редакторе', cost: 0, f: 0.85 },
    { id: 'designer', n: 'Дизайнер', cost: 2500, f: 1.0 },
    { id: 'artist', n: 'Известный художник', cost: 15000, f: 1.12 },
    { id: 'photo', n: 'Фотосессия + арт-директор', cost: 60000, f: 1.22 }
  ];
  const COVER_STYLES = ['Неон', 'Минимализм', 'Граффити', 'Хром', 'Ночной город', 'Ретро'];
  const PROMOS = [
    { id: 0, n: 'Без продвижения', cost: 0, f: 1 },
    { id: 1, n: 'Питчинг в плейлисты', cost: 5000, f: 1.4 },
    { id: 2, n: 'Таргет + блогеры', cost: 25000, f: 2.1 },
    { id: 3, n: 'Большая кампания', cost: 120000, f: 3.2 },
    { id: 4, n: 'Мировая кампания', cost: 900000, f: 5 }
  ];
  const VIDEOS = [
    { id: 1, n: 'Клип на телефон', cost: 0, f: 1.04 },
    { id: 2, n: 'Клип с оператором', cost: 25000, f: 1.12 },
    { id: 3, n: 'Профессиональный клип', cost: 180000, f: 1.25 },
    { id: 4, n: 'Блокбастер-клип', cost: 1600000, f: 1.45 }
  ];

  const PLATFORMS = {
    sp: { n: 'Spotify', rate: 0.13, share: 0.36, col: '#1ed760' },
    am: { n: 'Apple Music', rate: 0.28, share: 0.09, col: '#fa2d48' },
    sc: { n: 'SoundCloud', rate: 0.05, share: 0.07, col: '#ff7700' },
    ytm: { n: 'YouTube Music', rate: 0.09, share: 0.08, col: '#ff3b3b' },
    yt: { n: 'YouTube', rate: 0.035, share: 0.28, col: '#ff0033' },
    tt: { n: 'TikTok', rate: 0.012, share: 0.12, col: '#25f4ee' }
  };
  const GENRE_PLAT = {
    'Rock': { yt: 1.3, sc: 0.7, tt: 0.7 }, 'Phonk': { tt: 1.8, sc: 1.5 }, 'Hyperpop': { tt: 1.6, sc: 1.6 }, 'Cloud Rap': { sc: 1.8 },
    'Pop': { am: 1.4, tt: 1.2 }, 'R&B': { am: 1.5 }, 'Drill': { yt: 1.3 }, 'Electronic': { sc: 1.4, yt: 0.8 }
  };

  const LABELS = [
    { id: 'podval', n: 'Підвал Records', sc: 'UA', fic: true, req: 5, adv: 15000, share: 0.5, promo: 1.3 },
    { id: 'neon', n: 'Neon Sound', sc: 'UA', fic: true, req: 12, adv: 60000, share: 0.55, promo: 1.5 },
    { id: 'best', n: 'Best Music', sc: 'UA', req: 22, adv: 250000, share: 0.6, promo: 1.8 },
    { id: 'mama', n: 'Mamamusic', sc: 'UA', req: 28, adv: 450000, share: 0.6, promo: 2 },
    { id: 'gaz', n: 'Gazgolder', sc: 'RU', req: 38, adv: 900000, share: 0.65, promo: 2.2 },
    { id: 'warner', n: 'Warner Music', sc: 'INT', req: 52, adv: 3500000, share: 0.7, promo: 2.6 },
    { id: 'sony', n: 'Sony Music', sc: 'INT', req: 55, adv: 4500000, share: 0.7, promo: 2.7 },
    { id: 'umg', n: 'Universal Music Group', sc: 'INT', req: 60, adv: 7000000, share: 0.72, promo: 3 },
    { id: 'atlantic', n: 'Atlantic Records', sc: 'INT', req: 66, adv: 12000000, share: 0.72, promo: 3.2 },
    { id: 'republic', n: 'Republic Records', sc: 'INT', req: 70, adv: 18000000, share: 0.73, promo: 3.4 },
    { id: 'defjam', n: 'Def Jam Recordings', sc: 'INT', req: 72, adv: 22000000, share: 0.74, promo: 3.5 },
    { id: 'interscope', n: 'Interscope Records', sc: 'INT', req: 76, adv: 30000000, share: 0.75, promo: 3.8 }
  ];

  const ROLES = [
    { id: 'manager', n: 'Менеджер', sal: 15000, d: 'Больше предложений, +10% спрос на концерты' },
    { id: 'booker', n: 'Букинг-агент', sal: 22000, d: '+15% спрос на билеты, предложения от промоутеров' },
    { id: 'pr', n: 'PR-менеджер', sal: 20000, d: 'Скандалы бьют вдвое слабее, +15% к соцсетям' },
    { id: 'smm', n: 'SMM-специалист', sal: 12000, d: '+25% охват публикаций' },
    { id: 'lawyer', n: 'Юрист', sal: 18000, d: '+15% к успеху переговоров' },
    { id: 'tourm', n: 'Тур-менеджер', sal: 28000, d: '−25% расходов на перелёты и отели' },
    { id: 'engineer', n: 'Личный звукорежиссёр', sal: 25000, d: '+4 к качеству треков' },
    { id: 'stylist', n: 'Стилист', sal: 10000, d: '+10% к соцсетям, +3 к рейтингу шоу' }
  ];
  const NAMES_F = ['Олена', 'Марта', 'Ірина', 'Софія', 'Дарина', 'Анна', 'Kate', 'Lena'];
  const NAMES_M = ['Андрій', 'Тарас', 'Максим', 'Богдан', 'Олег', 'Денис', 'Mark', 'Alex'];
  const SURN = ['Коваль', 'Мельник', 'Бондар', 'Ткаченко', 'Шевчук', 'Кравець', 'Novak', 'Stone', 'Литвин', 'Гончар'];

  const SHOP = [
    { id: 'mic', n: 'USB-микрофон', cost: 3500, d: 'Домашняя запись: качество 35', cat: 'Студия' },
    { id: 'home', n: 'Домашняя студия', cost: 45000, d: 'Аудиоинтерфейс, мониторы, акустика: домашняя запись 58', cat: 'Студия', need: 'mic' },
    { id: 'laptop', n: 'Ноутбук + профессиональная DAW', cost: 60000, d: '+3 к качеству всех треков', cat: 'Студия' },
    { id: 'ownstudio', n: 'Собственная студия звукозаписи', cost: 2500000, d: 'Запись уровня 92 бесплатно + аренда студии другим: +2 500 ₴/день', cat: 'Студия' },
    { id: 'ring', n: 'Кольцевая лампа', cost: 1500, d: '+5% к охвату соцсетей', cat: 'Контент' },
    { id: 'camera', n: 'Камера для контента', cost: 30000, d: '+20% к охвату соцсетей', cat: 'Контент' },
    { id: 'merch', n: 'Линия мерча', cost: 25000, d: 'Продажи мерча на концертах и онлайн', cat: 'Бизнес' },
    { id: 'vocal', n: 'Курс вокала', cost: 12000, d: '+8 к вокалу (можно повторять)', cat: 'Навыки', rep: true },
    { id: 'lyrics', n: 'Курс по текстам', cost: 8000, d: '+8 к текстам (можно повторять)', cat: 'Навыки', rep: true },
    { id: 'stage', n: 'Сценическая школа', cost: 15000, d: '+8 к сцене (можно повторять)', cat: 'Навыки', rep: true },
    { id: 'trainer', n: 'Персональный тренер', cost: 25000, d: '+15 к максимальной энергии', cat: 'Жизнь' },
    { id: 'drink', n: 'Энергетик (упаковка)', cost: 300, d: '+25 энергии сейчас', cat: 'Жизнь', rep: true },
    { id: 'vacation', n: 'Отпуск на неделю', cost: 40000, d: 'Полная энергия, +3 репутации, но 7 дней без дел', cat: 'Жизнь', rep: true },
    { id: 'chain', n: 'Цепь с бриллиантами', cost: 800000, d: '+3 репутации на рэп-сцене, +5% к соцсетям', cat: 'Статус' },
    { id: 'car', n: 'Премиальный автомобиль', cost: 3000000, d: '+5 репутации, +10% к соцсетям', cat: 'Статус' },
    { id: 'house', n: 'Дом под Киевом', cost: 15000000, d: '+10 к максимальной энергии, +5 репутации', cat: 'Статус' },
    { id: 'jet', n: 'Частный самолёт', cost: 300000000, d: '−60% расходов на перелёты', cat: 'Статус' }
  ];

  const FESTIVALS = [
    { id: 'atlas', n: 'Atlas Festival', city: 'Киев', r: 'UA', req: 30, fee: [40000, 2500000] },
    { id: 'wireless', n: 'Wireless Festival', city: 'Лондон', r: 'EU', req: 62, fee: [800000, 12000000] },
    { id: 'rlm', n: 'Rolling Loud', city: 'Майами', r: 'US', req: 66, fee: [1200000, 20000000] },
    { id: 'frauen', n: 'Openair Frauenfeld', city: 'Фрауэнфельд', r: 'EU', req: 60, fee: [700000, 9000000] },
    { id: 'primavera', n: 'Primavera Sound', city: 'Барселона', r: 'EU', req: 64, fee: [800000, 10000000] },
    { id: 'sziget', n: 'Sziget Festival', city: 'Будапешт', r: 'EU', req: 58, fee: [500000, 8000000] },
    { id: 'lolla', n: 'Lollapalooza', city: 'Чикаго', r: 'US', req: 70, fee: [1500000, 25000000] },
    { id: 'glasto', n: 'Glastonbury', city: 'Пилтон', r: 'EU', req: 75, fee: [1500000, 20000000] },
    { id: 'coachella', n: 'Coachella', city: 'Индио', r: 'US', req: 80, fee: [3000000, 60000000] },
    { id: 'tomorrow', n: 'Tomorrowland', city: 'Бом', r: 'EU', req: 65, fee: [1000000, 15000000], genre: 'Electronic' }
  ];
  const AWARDS = [
    { id: 'yuna', n: 'YUNA', r: 'UA', req: 35 },
    { id: 'ema', n: 'MTV EMA', r: 'EU', req: 62 },
    { id: 'bet', n: 'BET Awards', r: 'US', req: 72 },
    { id: 'grammy', n: 'Grammy', r: 'US', req: 85 }
  ];

  // Вымышленные артисты для чартов, битв и конфликтов
  const NPC = {
    UA: ['Хмара', 'NAZAR K', 'Kira Lune', 'DVRK BRO', 'Стефанія Ліс', 'Лесик Вайб', 'MIRAA', 'Бодя Гром', 'Дніпро Блюз', 'SOVA', 'Оля Квітка', 'Ярік Бас', 'KHVYLIA', 'Тінь', 'Марко Флоу', 'ZORIA', 'Даня Рейв', 'Вітер', 'POLYN', 'Коля Синт'],
    RU: ['Kid Spektr', 'ZLOY BRAT', 'Yung Ural', 'Nevsky Dream', 'KAMA', 'Tёма Флоу', 'Lil Volga', 'SEVER', 'Mila Haze', 'GRIMEBOY', 'Dasha Glitch', 'Baikal', 'Sonny Kot', 'NOIR52', 'Vetrov'],
    GL: ['Nova Kane', 'Lil Vortex', 'JAYDN', 'Saint Marrow', 'Ivy Sol', 'Kairo Blue', 'Mercy Vale', 'Duke Lumen', 'Selene Gray', 'Young Cipher', 'AURA', 'Rio Static', 'Talia Moon', 'Breezy Ash', 'Kendo Flame', 'Hollis Ray', 'Zara Night', 'Benji Coast', 'Mavi', 'Echo Prince']
  };
  const WORDS = ['Neon', 'Ночь', 'Хмари', 'Ghost', 'Paradise', 'Вітер', 'Money', 'Слёзы', 'Toxic', 'Космос', 'Lights', 'Дім', 'Fever', 'Мрії', 'Drip', 'Holiday', 'Shadow', 'Літо', 'Gravity', 'Пульс', 'Diamonds', 'Сни', 'Midnight', 'Ракета', 'Gold', 'Вогонь', 'Rain', 'Магія', 'Highway', 'Tears', 'Окей', 'Bounce', 'Луна', 'Heartbeat', 'Сила'];
  const RIVALS = ['Kid Spektr', 'ZLOY BRAT', 'Бодя Гром', 'Lil Vortex', 'DVRK BRO', 'NOIR52', 'Young Cipher', 'Марко Флоу'];
  const BRANDS = ['VOLT Energy', 'оператор связи «Сигнал»', 'кроссовки STRIDE', 'одежда NORTHLINE', 'наушники PULSE', 'мобильный банк «Монета»', 'газировка FIZZ', 'игровая платформа ARCADIA'];
  const MEDIA = ['подкаст «Ночной эфир»', 'YouTube-шоу «Без фильтров»', 'журнал «Звук»', 'радио «Хвиля FM»', 'шоу «Вечерний стрим»'];

  return { GENRES, REG, LANGS, CITIES, VENUES, TIER, COUNTRIES, ARTISTS, BEATS, PRODUCERS, RECS, MIXES, COVERS, COVER_STYLES, PROMOS, VIDEOS, PLATFORMS, GENRE_PLAT, LABELS, ROLES, NAMES_F, NAMES_M, SURN, SHOP, FESTIVALS, AWARDS, NPC, WORDS, RIVALS, BRANDS, MEDIA };
})();
