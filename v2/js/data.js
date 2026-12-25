/* MUSIC STAR SIMULATOR — игровые данные */
'use strict';

const GENRES = ['Rap','Hip-Hop','Trap','Drill','Pop','R&B','Rock','Electronic','Phonk','Hyperpop','Alternative'];

const GENRE_INFO = {
  'Rap':        {bpm: 92,  color:'#a855f7', tt:1.0, scale:[0,3,5,7,10]},
  'Hip-Hop':    {bpm: 88,  color:'#8b5cf6', tt:0.95, scale:[0,3,5,7,10]},
  'Trap':       {bpm: 140, color:'#ec4899', tt:1.15, scale:[0,1,3,7,8]},
  'Drill':      {bpm: 142, color:'#6366f1', tt:1.1, scale:[0,1,3,6,7]},
  'Pop':        {bpm: 116, color:'#f472b6', tt:1.2, scale:[0,2,4,7,9]},
  'R&B':        {bpm: 78,  color:'#c084fc', tt:1.0, scale:[0,2,3,7,10]},
  'Rock':       {bpm: 128, color:'#f43f5e', tt:0.8, scale:[0,3,5,7,10]},
  'Electronic': {bpm: 124, color:'#3b82f6', tt:1.0, scale:[0,2,3,7,8]},
  'Phonk':      {bpm: 130, color:'#7c3aed', tt:1.3, scale:[0,1,3,5,7]},
  'Hyperpop':   {bpm: 160, color:'#22d3ee', tt:1.25, scale:[0,2,4,7,11]},
  'Alternative':{bpm: 110, color:'#818cf8', tt:0.9, scale:[0,2,3,7,9]}
};

/* Тренды жанров по годам: множитель интереса аудитории */
const GENRE_TRENDS = {
  'Rap':[1.1,1.15,1.2,1.2,1.15,1.1,1.05,1.0,1.0,1.0,1.0,1.0],
  'Hip-Hop':[1.15,1.1,1.1,1.05,1.0,1.0,0.95,0.95,0.95,0.95,0.95,1.0],
  'Trap':[1.05,1.15,1.25,1.3,1.25,1.15,1.1,1.05,1.0,1.0,0.95,0.95],
  'Drill':[0.6,0.7,0.8,0.95,1.1,1.25,1.3,1.25,1.15,1.05,1.0,0.95],
  'Pop':[1.1,1.1,1.1,1.1,1.1,1.1,1.1,1.1,1.1,1.15,1.15,1.15],
  'R&B':[0.95,1.0,1.0,1.0,1.05,1.05,1.05,1.05,1.1,1.1,1.1,1.1],
  'Rock':[0.85,0.85,0.8,0.8,0.8,0.85,0.9,0.9,0.85,0.85,0.85,0.9],
  'Electronic':[1.15,1.1,1.05,1.0,0.95,0.95,1.0,1.0,1.05,1.05,1.1,1.1],
  'Phonk':[0.5,0.55,0.6,0.7,0.85,1.1,1.4,1.45,1.3,1.15,1.0,0.95],
  'Hyperpop':[0.5,0.55,0.6,0.7,0.85,1.2,1.25,1.15,1.05,1.0,1.0,1.05],
  'Alternative':[1.0,1.0,1.0,1.0,1.0,1.05,1.05,1.05,1.1,1.1,1.1,1.1]
};

const MOODS = ['Агрессивное','Грустное','Романтичное','Танцевальное','Меланхоличное','Эйфоричное','Мрачное','Мотивирующее','Ностальгическое','Дерзкое'];

const BEAT_STYLES = {
  'Rap':['Boom Bap','Old School','Lo-Fi Rap','Orchestral Rap','Jazz Rap'],
  'Hip-Hop':['Classic Hip-Hop','Soul Sample','G-Funk','West Coast','Chill Hop'],
  'Trap':['Dark Trap','Melodic Trap','Rage','Plugg','Cloud Trap'],
  'Drill':['UK Drill','NY Drill','Melodic Drill','Jersey Drill','Sample Drill'],
  'Pop':['Dance Pop','Synth Pop','Ballad','Pop Rock','Afro Pop'],
  'R&B':['Slow Jam','Alt R&B','Neo Soul','Trap Soul','90s R&B'],
  'Rock':['Garage Rock','Pop Punk','Indie Rock','Hard Rock','Post-Punk'],
  'Electronic':['House','Techno','Drum & Bass','Future Bass','Deep House'],
  'Phonk':['Drift Phonk','Memphis Phonk','Brazilian Phonk','Cowbell Phonk','House Phonk'],
  'Hyperpop':['Glitch Pop','Digicore','Bubblegum Bass','Nightcore','Hyper Rage'],
  'Alternative':['Dream Pop','Shoegaze','Bedroom Pop','Art Pop','Emo Rap']
};

/* Источник бита: цена (₴), качество */
const BEAT_TIERS = [
  {id:'free',  name:'Бесплатный type beat', price:0,      q:22, note:'с YouTube, без прав'},
  {id:'mp3',   name:'Лизинг MP3',           price:1200,   q:36, note:'базовая лицензия'},
  {id:'wav',   name:'Лизинг WAV',           price:3500,   q:46, note:'стриминг до 500K'},
  {id:'unl',   name:'Безлимитный лизинг',   price:9000,   q:56, note:'без ограничений'},
  {id:'exc',   name:'Эксклюзив',            price:28000,  q:68, note:'бит только твой'},
  {id:'cust',  name:'Кастом под тебя',      price:90000,  q:80, note:'написан с нуля', minPop:30}
];

const PRODUCERS = [
  {id:'self',  name:'Сам (FL Studio)',         fee:0,       q:25, minPop:0},
  {id:'p1',    name:'Битмейкер с района',       fee:2000,    q:38, minPop:0},
  {id:'p2',    name:'DXNNY Beats',              fee:9000,    q:50, minPop:5},
  {id:'p3',    name:'Kyiv Sound Lab',           fee:25000,   q:60, minPop:15},
  {id:'p4',    name:'Nordic Wave',              fee:80000,   q:70, minPop:30},
  {id:'p5',    name:'Sasha Prod.',              fee:220000,  q:78, minPop:45},
  {id:'p6',    name:'Atlantic Hitmakers',       fee:900000,  q:87, minPop:60},
  {id:'p7',    name:'Golden Hands (легенда)',   fee:3500000, q:95, minPop:75}
];

const REC_STUDIOS = [
  {id:'home',  name:'Домашний микрофон',            price:0,      q:24, minPop:0},
  {id:'rep',   name:'Репетиционная точка',          price:800,    q:38, minPop:0},
  {id:'city',  name:'Городская студия',             price:3500,   q:54, minPop:0},
  {id:'pro',   name:'Профессиональная студия',      price:14000,  q:70, minPop:15},
  {id:'top',   name:'Топ-студия в Лос-Анджелесе',   price:90000,  q:90, minPop:50}
];

const MIX_OPTS = [
  {id:'self', name:'Сам, в наушниках',       price:0,      q:24},
  {id:'fr',   name:'Знакомый звукорежиссёр',  price:1500,   q:44},
  {id:'mm',   name:'Сведение + мастеринг',    price:6000,   q:60},
  {id:'top',  name:'Топ-инженер',             price:30000,  q:78},
  {id:'gr',   name:'Инженер с мировыми хитами',price:150000, q:93, minPop:55}
];

const COVER_STYLES = [
  {id:'gradient',name:'Градиент'},{id:'orbs',name:'Неоновые сферы'},{id:'lines',name:'Линии'},
  {id:'sun',name:'Закат'},{id:'grid',name:'Ретро-сетка'},{id:'wave',name:'Волны'},
  {id:'portrait',name:'Портрет'},{id:'city',name:'Ночной город'},{id:'mono',name:'Минимализм'}
];
const COVER_COLORS = [
  ['#7c3aed','#ec4899'],['#2563eb','#22d3ee'],['#111827','#a855f7'],['#be123c','#f97316'],
  ['#0f172a','#3b82f6'],['#581c87','#0ea5e9'],['#18181b','#e4e4e7'],['#831843','#facc15'],['#064e3b','#a3e635']
];

/* Уровни карьеры — по ежемесячным слушателям */
const LEVELS = [
  {name:'Начинающий',             ml:0},
  {name:'Локальный артист',       ml:2000},
  {name:'Перспективный исполнитель', ml:25000},
  {name:'Известный артист',       ml:150000},
  {name:'Звезда страны',          ml:800000},
  {name:'Международная звезда',   ml:4000000},
  {name:'Мировая суперзвезда',    ml:18000000},
  {name:'Легенда музыки',         ml:45000000, awards:3}
];

/* Страны: код, название, города, множитель затрат, множитель цены билета, валюта */
const COUNTRIES = [
  {c:'UA',n:'Украина',cities:['Киев','Львов','Харьков','Одесса','Днепр','Запорожье','Винница','Ивано-Франковск'],cost:1,price:1,pop:38},
  {c:'PL',n:'Польша',cities:['Варшава','Краков','Вроцлав','Гданьск'],cost:1.5,price:1.6,pop:37},
  {c:'DE',n:'Германия',cities:['Берлин','Мюнхен','Гамбург','Кёльн'],cost:2.2,price:2.6,pop:83},
  {c:'UK',n:'Великобритания',cities:['Лондон','Манчестер','Бирмингем','Глазго'],cost:2.5,price:2.8,pop:67},
  {c:'FR',n:'Франция',cities:['Париж','Лион','Марсель'],cost:2.2,price:2.5,pop:68},
  {c:'US',n:'США',cities:['Нью-Йорк','Лос-Анджелес','Майами','Атланта','Чикаго','Хьюстон'],cost:2.8,price:3.2,pop:333},
  {c:'CA',n:'Канада',cities:['Торонто','Ванкувер','Монреаль'],cost:2.4,price:2.7,pop:39},
  {c:'KZ',n:'Казахстан',cities:['Алматы','Астана','Шымкент'],cost:0.9,price:0.9,pop:20},
  {c:'GE',n:'Грузия',cities:['Тбилиси','Батуми'],cost:0.9,price:0.9,pop:4},
  {c:'BY',n:'Беларусь',cities:['Минск','Гомель','Брест'],cost:0.9,price:0.8,pop:9},
  {c:'RU',n:'Россия',cities:['Москва','Санкт-Петербург','Казань','Екатеринбург'],cost:1.1,price:1.1,pop:144},
  {c:'TR',n:'Турция',cities:['Стамбул','Анкара','Анталья'],cost:1.2,price:1.2,pop:85},
  {c:'AE',n:'ОАЭ',cities:['Дубай','Абу-Даби'],cost:2.6,price:3.0,pop:10},
  {c:'JP',n:'Япония',cities:['Токио','Осака'],cost:2.6,price:2.9,pop:125},
  {c:'BR',n:'Бразилия',cities:['Сан-Паулу','Рио-де-Жанейро'],cost:1.3,price:1.2,pop:214}
];
const CHART_REGIONS = [
  {c:'GLOBAL',n:'Мир',top:6500000},{c:'UA',n:'Украина',top:140000},{c:'US',n:'США',top:3200000},
  {c:'UK',n:'Великобритания',top:950000},{c:'DE',n:'Германия',top:850000},{c:'PL',n:'Польша',top:260000},
  {c:'KZ',n:'Казахстан',top:90000},{c:'BR',n:'Бразилия',top:1100000}
];

const VENUES = [
  {id:'bar',   name:'Маленький клуб',     cap:80,    rent:1500,    prod:500,     minLvl:0, sec:0},
  {id:'club',  name:'Ночной клуб',        cap:450,   rent:12000,   prod:6000,    minLvl:1, sec:0},
  {id:'hall',  name:'Концертный зал',     cap:1500,  rent:55000,   prod:30000,   minLvl:2, sec:1},
  {id:'theatre',name:'Театр',             cap:2600,  rent:110000,  prod:60000,   minLvl:3, sec:1},
  {id:'arena', name:'Арена',              cap:12000, rent:800000,  prod:600000,  minLvl:4, sec:1},
  {id:'mega',  name:'Огромная арена',     cap:22000, rent:1900000, prod:1500000, minLvl:5, sec:2},
  {id:'stadium',name:'Стадион',           cap:60000, rent:6000000, prod:5000000, minLvl:6, sec:2}
];

const HOMES = [
  {id:'parents', name:'Комната у родителей', buy:0, rent:0, energy:0, happy:0, media:0, desc:'Бесплатно, но тесно'},
  {id:'room',    name:'Однушка на окраине (аренда)', buy:0, rent:9000, energy:4, happy:4, media:0, desc:'Своё пространство'},
  {id:'center',  name:'Квартира в центре (аренда)', buy:0, rent:35000, energy:7, happy:8, media:2, desc:'Рядом студии и клубы'},
  {id:'flat',    name:'Квартира в новостройке', buy:3200000, rent:0, energy:8, happy:10, media:3, desc:'Своя недвижимость'},
  {id:'loft',    name:'Лофт с панорамными окнами', buy:9500000, rent:0, energy:10, happy:14, media:6, desc:'Отличный фон для контента'},
  {id:'house',   name:'Дом за городом', buy:16000000, rent:0, energy:12, happy:16, media:7, desc:'Тишина и бассейн'},
  {id:'penthouse',name:'Пентхаус', buy:38000000, rent:0, energy:13, happy:18, media:12, desc:'Вид на весь город'},
  {id:'villa',   name:'Вилла в Майами', buy:210000000, rent:0, energy:15, happy:24, media:20, desc:'Жизнь мировой звезды'}
];
const CARS = [
  {id:'lanos', name:'Daewoo Lanos (б/у)', price:110000, media:1, happy:2},
  {id:'golf',  name:'Volkswagen Golf', price:650000, media:2, happy:4},
  {id:'camry', name:'Toyota Camry', price:1500000, media:3, happy:5},
  {id:'m5',    name:'BMW M5', price:5800000, media:6, happy:8},
  {id:'g63',   name:'Mercedes-AMG G 63', price:9800000, media:9, happy:10},
  {id:'urus',  name:'Lamborghini Urus', price:15500000, media:12, happy:12},
  {id:'cull',  name:'Rolls-Royce Cullinan', price:24000000, media:15, happy:14},
  {id:'chiron',name:'Bugatti Chiron', price:140000000, media:25, happy:18}
];
const CLOTHES = [
  {id:'hoodie', name:'Худи с маркетплейса', price:900, media:0.5},
  {id:'sneak',  name:'Лимитированные кроссовки', price:12000, media:1.5},
  {id:'street', name:'Streetwear-дроп', price:28000, media:2},
  {id:'chain',  name:'Цепь с кулоном', price:85000, media:3},
  {id:'grillz', name:'Грилзы с камнями', price:160000, media:3.5},
  {id:'design', name:'Дизайнерский образ', price:260000, media:4},
  {id:'watch',  name:'Швейцарские часы', price:700000, media:5},
  {id:'couture',name:'Кутюрный сценический костюм', price:1800000, media:7}
];
const OWN_STUDIOS = [
  {id:'s1', name:'Домашняя студия', price:180000, q:52, desc:'Акустика, монитор, хороший микрофон'},
  {id:'s2', name:'Профессиональная студия', price:2200000, q:74, desc:'Live-room, аналоговый пульт'},
  {id:'s3', name:'Студия мирового уровня', price:18000000, q:92, desc:'Как у самых больших артистов'}
];
const TEAM = {
  manager:[
    {id:'m1',name:'Друг-менеджер',salary:5000,bonus:1,desc:'Пишет в директ промоутерам'},
    {id:'m2',name:'Профессиональный менеджер',salary:45000,bonus:2,desc:'Больше предложений, торг гонораров +15%',minLvl:2},
    {id:'m3',name:'Топ-менеджмент агентство',salary:300000,bonus:3,desc:'Международные сделки, +30% гонорары',minLvl:4}
  ],
  producer:[
    {id:'pr1',name:'Штатный битмейкер',salary:20000,q:55,desc:'Биты и продакшн бесплатно (кач. 55)'},
    {id:'pr2',name:'Хитмейкер в команде',salary:180000,q:78,desc:'Биты и продакшн бесплатно (кач. 78)',minLvl:3},
    {id:'pr3',name:'Легендарный продюсер',salary:900000,q:92,desc:'Биты и продакшн бесплатно (кач. 92)',minLvl:5}
  ],
  security:[
    {id:'sc1',name:'Охранник',salary:25000,lvl:1,desc:'Меньше риска скандалов на вечеринках и концертах'},
    {id:'sc2',name:'Служба безопасности',salary:160000,lvl:2,desc:'Полная безопасность на турах и больших шоу'}
  ],
  smm:[
    {id:'smm1',name:'SMM-менеджер',salary:15000,mul:1.25,desc:'+25% охвата публикаций'},
    {id:'smm2',name:'Digital-агентство',salary:120000,mul:1.6,desc:'+60% охвата публикаций',minLvl:3}
  ],
  pr:[
    {id:'pr_a',name:'PR-агент',salary:60000,rep:0.15,desc:'Смягчает скандалы, +медийность',minLvl:2},
    {id:'pr_b',name:'PR-агентство',salary:350000,rep:0.3,desc:'Интервью, обложки журналов',minLvl:4}
  ]
};
const TRIPS = [
  {id:'karp',name:'Карпаты',c:'UA',price:9000,happy:12},
  {id:'tbil',name:'Тбилиси',c:'GE',price:22000,happy:15},
  {id:'ist', name:'Стамбул',c:'TR',price:32000,happy:16},
  {id:'ber', name:'Берлин',c:'DE',price:55000,happy:17},
  {id:'par', name:'Париж',c:'FR',price:75000,happy:20},
  {id:'lon', name:'Лондон',c:'UK',price:90000,happy:20},
  {id:'dxb', name:'Дубай',c:'AE',price:130000,happy:24},
  {id:'mia', name:'Майами',c:'US',price:160000,happy:26},
  {id:'tok', name:'Токио',c:'JP',price:190000,happy:28}
];
const PARTIES = [
  {id:'home', name:'Квартирник с друзьями', price:3000, energy:15, rel:2, media:0.5, risk:0.02, minLvl:0},
  {id:'club', name:'Вечеринка в клубе', price:25000, energy:25, rel:4, media:1.5, risk:0.06, minLvl:1},
  {id:'release',name:'Релиз-пати', price:90000, energy:30, rel:6, media:3, risk:0.05, minLvl:2},
  {id:'star', name:'Звёздный афтерпати', price:400000, energy:35, rel:9, media:5, risk:0.1, minLvl:4},
  {id:'yacht',name:'Вечеринка на яхте', price:2500000, energy:40, rel:14, media:9, risk:0.12, minLvl:6}
];
const LESSONS = [
  {id:'yt', name:'Уроки вокала на YouTube', price:0, skill:0.6, energy:15},
  {id:'coach', name:'Занятие с вокальным педагогом', price:1500, skill:1.5, energy:20},
  {id:'pro', name:'Интенсив с топ-коучем', price:15000, skill:3.5, energy:30},
  {id:'stage', name:'Сценическое мастерство', price:6000, skill:2, energy:25}
];

/* Артисты для фитов: реальные имена как игровые персонажи (все события вымышлены) */
const ARTISTS = [
  // Украина
  {id:'jerry',n:'Jerry Heil',c:'UA',g:'Pop',t:3},
  {id:'alyona',n:'alyona alyona',c:'UA',g:'Rap',t:3},
  {id:'kalush',n:'KALUSH',c:'UA',g:'Hip-Hop',t:3},
  {id:'barskih',n:'MAX BARSKIH',c:'UA',g:'Pop',t:3},
  {id:'monatik',n:'MONATIK',c:'UA',g:'Pop',t:3},
  {id:'karol',n:'Tina Karol',c:'UA',g:'Pop',t:3},
  {id:'okean',n:'Океан Ельзи',c:'UA',g:'Rock',t:3},
  {id:'hardkiss',n:'The Hardkiss',c:'UA',g:'Rock',t:2},
  {id:'goa',n:'Go_A',c:'UA',g:'Electronic',t:2},
  {id:'pivovarov',n:'Artem Pivovarov',c:'UA',g:'Pop',t:3},
  {id:'klavdia',n:'Klavdia Petrivna',c:'UA',g:'Alternative',t:3},
  {id:'wellboy',n:'Wellboy',c:'UA',g:'Pop',t:2},
  {id:'skofka',n:'Skofka',c:'UA',g:'Rap',t:2},
  {id:'yaktak',n:'YAKTAK',c:'UA',g:'Pop',t:2},
  {id:'dorofeeva',n:'DOROFEEVA',c:'UA',g:'Pop',t:3},
  {id:'kola',n:'KOLA',c:'UA',g:'Pop',t:2},
  {id:'jamala',n:'Jamala',c:'UA',g:'R&B',t:3},
  {id:'melovin',n:'MÉLOVIN',c:'UA',g:'Electronic',t:2},
  {id:'positiff',n:'Positiff',c:'UA',g:'Rap',t:1},
  {id:'krutb',n:'KRUTЬ',c:'UA',g:'Alternative',t:1},
  // Россия / Казахстан
  {id:'oxxxy',n:'Oxxxymiron',c:'RU',g:'Rap',t:3},
  {id:'scripto',n:'Скриптонит',c:'KZ',g:'Hip-Hop',t:3},
  {id:'miyagi',n:'Miyagi & Andy Panda',c:'RU',g:'R&B',t:3},
  {id:'zivert',n:'Zivert',c:'RU',g:'Pop',t:3},
  {id:'basta',n:'Баста',c:'RU',g:'Rap',t:3},
  {id:'littlebig',n:'Little Big',c:'RU',g:'Electronic',t:3},
  {id:'imanbek',n:'Imanbek',c:'KZ',g:'Electronic',t:4},
  // США / Канада
  {id:'drake',n:'Drake',c:'CA',g:'Hip-Hop',t:5},
  {id:'travis',n:'Travis Scott',c:'US',g:'Trap',t:5},
  {id:'weeknd',n:'The Weeknd',c:'CA',g:'R&B',t:5},
  {id:'post',n:'Post Malone',c:'US',g:'Pop',t:5},
  {id:'doja',n:'Doja Cat',c:'US',g:'Pop',t:5},
  {id:'billie',n:'Billie Eilish',c:'US',g:'Alternative',t:5},
  {id:'kendrick',n:'Kendrick Lamar',c:'US',g:'Rap',t:5},
  {id:'lilbaby',n:'Lil Baby',c:'US',g:'Trap',t:4},
  {id:'future',n:'Future',c:'US',g:'Trap',t:5},
  {id:'sza',n:'SZA',c:'US',g:'R&B',t:5},
  {id:'carti',n:'Playboi Carti',c:'US',g:'Trap',t:4},
  {id:'icespice',n:'Ice Spice',c:'US',g:'Drill',t:4},
  {id:'olivia',n:'Olivia Rodrigo',c:'US',g:'Rock',t:5},
  {id:'skrillex',n:'Skrillex',c:'US',g:'Electronic',t:4},
  // Другие страны
  {id:'dua',n:'Dua Lipa',c:'UK',g:'Pop',t:5},
  {id:'cench',n:'Central Cee',c:'UK',g:'Drill',t:4},
  {id:'badbunny',n:'Bad Bunny',c:'US',g:'Pop',t:5},
  {id:'rosalia',n:'ROSALÍA',c:'FR',g:'Pop',t:4},
  {id:'stromae',n:'Stromae',c:'FR',g:'Electronic',t:4},
  {id:'maneskin',n:'Måneskin',c:'DE',g:'Rock',t:4},
  {id:'aya',n:'Aya Nakamura',c:'FR',g:'R&B',t:4},
  {id:'kordhell',n:'Kordhell',c:'UK',g:'Phonk',t:3},
  {id:'mrsuicide',n:'MC ORSEN',c:'BR',g:'Phonk',t:3}
];
const TIER_INFO = {
  1:{fee:15000,minPop:8,  label:'Локальный'},
  2:{fee:70000,minPop:22, label:'Национальный'},
  3:{fee:350000,minPop:38,label:'Звезда страны'},
  4:{fee:3000000,minPop:58,label:'Международный'},
  5:{fee:20000000,minPop:72,label:'Мировая звезда'}
};

/* Вымышленные артисты индустрии (чарты, новости, конфликты) */
const NPC_ARTISTS = [
  ['Nova Kai','Pop','US',5],['LUNAVERSE','Electronic','UK',4],['Тёмный Север','Rap','UA',2],['MIRRA','Pop','UA',3],
  ['Kid Orbit','Trap','US',5],['Sasha Vey','R&B','UA',2],['DELTA 9','Drill','UK',4],['Yung Prism','Hyperpop','US',3],
  ['Velvet June','Alternative','UK',4],['BLACKFIELD 22','Phonk','BR',3],['Арина Лис','Pop','UA',3],['Mark Sol','Hip-Hop','DE',3],
  ['Nightcrawl','Phonk','US',3],['ZERO GRAVITY','Rock','DE',3],['Ksenia Sky','Pop','PL',3],['Lil Ferro','Trap','PL',2],
  ['OXANA BLUE','R&B','UA',2],['DRIFTA','Phonk','KZ',3],['Marco Lune','Pop','FR',4],['SKYLR','Electronic','US',4],
  ['Sofi Marr','Pop','UA',3],['ВЕТЕР','Alternative','UA',2],['Rico Santos','Pop','BR',4],['Hanna Rei','Pop','DE',3],
  ['JAYDEE','Hip-Hop','US',5],['Big Mitch','Rap','US',4],['Ella Frost','Pop','UK',5],['K1NG ZAIR','Drill','UK',3],
  ['Мотылёк','Hyperpop','UA',1],['DAMIR','Hip-Hop','KZ',3],['Wiktoria','Pop','PL',3],['Gruppa 404','Rock','UA',2],
  ['Ivy Lane','R&B','US',4],['Soren','Electronic','DE',3],['FREAKY NICO','Trap','FR',3],['Ayla Mon','Pop','US',5],
  ['Vlad Rex','Rap','UA',2],['Paloma','Pop','BR',3],['Tokyo Neon','Electronic','US',3],['SAINT VOID','Alternative','US',4]
];
const NPC_SONG_WORDS = [
  ['Midnight','Golden','Broken','Electric','Silent','Neon','Lonely','Crazy','Velvet','Paper','Cold','Fast','Wild','Dangerous','Sweet','Lost'],
  ['Hearts','Lights','Money','Dreams','City','Summer','Ghost','Fire','Rain','Nights','Roses','Wave','Motion','Signal','Tears','Cars']
];
const RU_SONG_WORDS = [
  ['Ночной','Холодный','Последний','Неоновый','Пьяный','Летний','Тихий','Чужой','Бешеный','Вечный','Белый','Новый'],
  ['город','рассвет','пульс','танец','дождь','сон','район','космос','огонь','берег','океан','шторм']
];

const TITLE_IDEAS = ['Неон','Полночь','Без тормозов','Мой район','Холодно','Не отпускай','Пульс','Сто этажей','Первый раз','Шум города','Миллион причин','Звёзды над Киевом','Танцуй','Тишина','Огни','Ветер','Дым','Космос','Луна','Бит сердца','Высоко','Сквозь дождь','Последний трамвай','Back To Me','Night Drive','Gold','Mirage','Afterparty','Ghost','Run It Up','Satellite','Paradise'];

const BRANDS = ['Hype Energy','NeoWear','Pulse Audio','Zvuk Mobile','Volt Cola','Street Kicks','Nova Bank','Glow Cosmetics','FastFood X','Drive Taxi','GameZone','CryptoNest','Aqua Pure','Urban Watch','Sonic Headphones'];
const BLOGGERS = ['@vika_dance','@max.vlogs','@trend.hunter','@lera_tiktok','@dj_mike','@sasha.shorts','@music.reacts','@kyiv.street','@funny.bro','@nastya.style'];
const FEMALE_NAMES = ['Алина','Катя','Вероника','Соня','Мира','Ева','Лиза','Даша','Аня','Полина','Злата','Милана'];
const MALE_NAMES = ['Артём','Марк','Даниил','Олег','Влад','Максим','Тимур','Никита','Егор','Матвей','Денис','Роман'];
const USERNAMES_A = ['dark','lil','music','kyiv','neon','beat','night','sad','real','mr','miss','its','the','yung','baby','queen'];
const USERNAMES_B = ['fan','girl','boy','vibe','soul','wave','king','rose','star','fox','cat','wolf','moon','rap','pop','life'];

const COMMENTS = {
  pos:['Это шедевр','На репите весь день','Голос — мурашки','Лучший трек года, без шуток','Почему это не в топе?!','Наконец-то новое!','Слушаю в машине на полной','Этот бит просто разнос','Жду клип!','Ты растёшь с каждым релизом','Припев залип в голове','Кто здесь после TikTok?','Это будет хит, запомните','Сохранил в плейлист','Талант от бога','Звук стал намного лучше','Когда концерт в моём городе?','Скинула подруге — она тоже в шоке'],
  neu:['Неплохо, но прошлый был лучше','Интересный звук','Норм, послушаю ещё','Кто продюсер?','А где текст?','Сведение можно лучше','Мне больше зашёл второй куплет','Ждём альбом','Любопытно, куда дальше двинешься'],
  neg:['Какая-то вторичность','Раньше было лучше','Звук как с телефона','Не моё','Переоценено','Слишком похоже на других','Опять одно и то же','Текст слабый','Бит купил за 100 гривен?']
};
const FAN_DMS = ['Ты мой любимый артист! Спасибо за музыку','Можно фото на концерте?','Твоя песня помогла мне пережить тяжёлый период','Сделай концерт у нас в городе!','Я набила тату с твоей строчкой','Когда новый альбом?','Можно я сделаю кавер на твой трек?','Ты лучший, не слушай хейтеров','Мы с друзьями ставим твой трек на каждой вечеринке'];

const WALLPAPERS = [
  'radial-gradient(120% 80% at 20% 10%,#7c3aed 0%,transparent 55%),radial-gradient(120% 80% at 90% 90%,#ec4899 0%,transparent 50%),#09090f',
  'radial-gradient(100% 70% at 80% 0%,#2563eb 0%,transparent 60%),radial-gradient(90% 60% at 0% 100%,#22d3ee 0%,transparent 55%),#05070f',
  'linear-gradient(160deg,#1e1b4b 0%,#581c87 45%,#be185d 100%)',
  'radial-gradient(80% 50% at 50% 30%,#a855f7 0%,transparent 70%),linear-gradient(#020617,#0f172a)',
  'linear-gradient(200deg,#0f0f14 0%,#1f1f2e 60%,#3b0764 100%)',
  'conic-gradient(from 210deg at 60% 40%,#312e81,#7e22ce,#db2777,#1d4ed8,#312e81)'
];

const MONTHS_GEN = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
const MONTHS_SHORT = ['янв','фев','мар','апр','мая','июн','июл','авг','сен','окт','ноя','дек'];
const WEEKDAYS = ['Вс','Пн','Вт','Ср','Чт','Пт','Сб'];

/* Курсы: сколько гривен стоит 1 $ и 1 € в начале года */
const RATES = {
  2015:{USD:21.8,EUR:24.2},2016:{USD:25.5,EUR:28.3},2017:{USD:26.6,EUR:30.0},2018:{USD:27.2,EUR:32.1},
  2019:{USD:25.8,EUR:28.9},2020:{USD:27.0,EUR:30.8},2021:{USD:27.3,EUR:33.0},2022:{USD:32.3,EUR:34.0},
  2023:{USD:36.6,EUR:39.4},2024:{USD:40.2,EUR:43.5},2025:{USD:41.6,EUR:46.0},2026:{USD:42.3,EUR:48.6}
};
