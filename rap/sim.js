// Правила мира: без интерфейса, чтобы баланс можно было проверить отдельно
let S=null;
const cl=(x,a,b)=>Math.min(b,Math.max(a,x)),R=Math.random,rnd=(a,b)=>a+R()*(b-a),pick=a=>a[Math.floor(R()*a.length)],uid=()=>Date.now().toString(36)+Math.floor(R()*1e6).toString(36);
const gauss=()=>(R()+R()+R()+R()-2)*1.2;
const fmt=n=>{n=Math.floor(n||0);const f=(x,s)=>(x<10?x.toFixed(1).replace('.0','').replace('.',','):Math.floor(x))+s;return n>=1e9?f(n/1e9,' млрд'):n>=1e6?f(n/1e6,' млн'):n>=1e4?f(n/1e3,' тыс.'):n.toLocaleString('ru-RU')};
const UAH=40,usd=n=>{const v=Math.abs(n)*UAH;return(n<0&&v>=.5?'−':'')+(v>=1e6?fmt(v):Math.round(v).toLocaleString('ru-RU'))+'\u00a0₴'};
const plu=(n,a,b,c)=>{n=Math.abs(Math.floor(n));const m=n%100,k=n%10;return m>10&&m<20?c:k==1?a:k>1&&k<5?b:c};
const dateOf=(d=S.day)=>new Date(Date.UTC(S.year,0,1+d)),dstr=(d,o={day:'numeric',month:'short',year:'numeric'})=>dateOf(d).toLocaleDateString('ru-RU',{...o,timeZone:'UTC'}),ymd=()=>dateOf().toISOString().slice(0,10),yr=()=>S.year+S.day/365.25;
const done=i=>!!(i.p.beat&&i.p.text&&i.p.voice&&i.p.mix);
// Длина трека в секундах: короткие чаще переслушивают, длинные лучше превращают слушателя в фаната
const len=i=>i.len||130,mmss=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0'),lenS=i=>cl(1+(130-len(i))/330,.72,1.2),lenF=i=>cl(1+(len(i)-130)/260,.78,1.4);
const Q=i=>{const w={beat:.25,text:.25,voice:.3,mix:.2};let a=0,b=0;for(const k in w)if(i.p[k]){a+=i.p[k]*w[k];b+=w[k]}return cl((b?a/b:0)+(i.feat?5:0),1,100)};
const trend=(g,y=yr())=>{const G=GENRES[g];return .7+.65*Math.exp(-(((y-G.peak)/G.w)**2))};
const gearV=k=>SHOP.find(x=>x.id==k).lv[S.gear[k]][2];
const item=id=>S.items.find(i=>i.id==id),album=id=>S.albums.find(a=>a.id==id);
const war=()=>S.real&&ymd()>='2022-02-24',closed=(a,b)=>war()&&((a=='UA'&&b=='RU')||(a=='RU'&&b=='UA'));
function newGame(o){return{v:1,name:o.name,age:o.age,av:o.av,cc:o.cc,city:o.city,genre:o.genre,year:o.year,real:!!o.real,day:0,money:60,energy:100,hype:0,fans:3,pf:{sp:0,am:0,ym:0,sc:2,yt:3,ig:41,tt:8},sk:{text:8,flow:8,beat:8,mix:4,stage:4},gear:{mic:0,pc:0,mon:0,home:0,bike:0,car:0,cloth:0},items:[],albums:[],sched:[],posts:[],vids:[],shows:[],route:[],tours:0,msgs:[],rel:{},goal:0,label:null,inc:{},spent:0,earned:0,hist:[],played:{},boost:{},prs:[],team:{},merch:[],ts:Date.now()}}
const earn=(n,k)=>{S.money+=n;if(n>0){S.earned+=n;S.inc[k]=(S.inc[k]||0)+n}else S.spent-=n};
const learn=(k,n)=>S.sk[k]=cl(S.sk[k]+n*(1-S.sk[k]/104),0,100);
const STAGE={beat:{n:'Бит',sk:'beat',g:'pc',e:20},text:{n:'Текст',sk:'text',g:null,e:15},voice:{n:'Голос',sk:'flow',g:'mic',e:20},mix:{n:'Сведение',sk:'mix',g:'mon',e:20}};
function doStage(it,k,bonus=.5){const s=STAGE[k],g=s.g?gearV(s.g):S.sk[s.sk],v=Math.round(cl(S.sk[s.sk]*.62+g*.22+rnd(4,12)+bonus*12+(S.team.prod?6:0),3,100)),old=it.p[k]||0;it.p[k]=Math.max(old,v);learn(s.sk,1.5+bonus);return{v,old}}
// Новые фанаты приходят с дневным пределом: чем больше аудитория, тем медленнее относительный рост
function addF(n,v=1){const B=(12+S.fans**.86*.042)*v,g=n*B/(B+(S.gd||0)+n)*Math.max(0,1-S.fans/6e7);S.gd=(S.gd||0)+g/v;S.fans+=g;return g}
const addP=(p,n)=>S.pf[p]+=n*Math.max(.03,1-S.pf[p]/(S.fans*2+1500));
const LIM={ig:'Instagram',tt:'TikTok',yt:'YouTube Shorts',ch:'SnippetHub'};
function promo(app,it,kind){const q=it?Q(it):40,n=it?(it.sp[app]||0):0,b={tt:260,ig:70,yt:110,ch:90}[app],f=S.pf[app]||0;let reach=b*Math.exp(gauss()*1.1)*(q/40)**1.7*(1+S.hype/30)*(it?trend(it.g):.6)*(1+gearV('cloth')/250)/(1+n*.8);let viral=false;if(it&&virPost(q)){reach=Math.max(reach,virViews(q));viral=true}if(S.real&&S.cc=='RU'){if(app=='ig'&&ymd()>='2022-03-14')reach*=.6;if(app=='tt'&&ymd()>='2022-03-06')reach*=.6}
const views=Math.round(f*rnd(.2,.6)+reach),nf=views*(kind=='snippet'?.014:.004)*(.4+q/80)+(kind=='snippet'?1:0);const got=addF(nf*.45,viral?4:1);if(app!='ch')addP(app,views*.018+got*.6);S.hype=cl(S.hype+Math.log10(views+10)*1,0,100);if(it){it.buzz+=views*(it.rel!=null?.07:.03);it.sp[app]=n+1}const p={id:uid(),app,kind,it:it?.id||null,day:S.day,views,left:0,h:[],ad:0,rep:[],k:0,viral,f:Math.round(got),art:Math.floor(R()*1e6)};p.k=nf/Math.max(1,views);p.left=views*(viral?.22:.55);p.views=Math.round(views*(viral?.78:.45));if(viral)p.f+=Math.round(boomAdd('v',it,p.views,p.id));p.h=[p.views];S.posts.unshift(p);if(S.posts.length>60)S.posts.pop();return p}
function releaseItem(it,plats,al){const first=it.rel==null||it.plats.length<2;it.plats=[...new Set([...it.plats,...plats])];if(first||it.rel==null)it.rel=S.day;it.pot=it.pot??R();if(first&&it.hot>=S.day)it.buzz+=it.hv*.12;it.buzz+=S.fans*(al?.1:.22)+S.hype*(al?4:9)+20*Q(it)/40+(it.feat&&!it.fb?FEAT_BUZZ[ARTISTS.find(a=>a.id==it.feat)?.l||1]*.12:0);it.fb=1;S.hype=cl(S.hype+(al?1.2:4),0,100)}
function releaseAlbum(a){a.rel=S.day;for(const id of a.ids){const i=item(id);if(i)releaseItem(i,a.plats,1)}}
const PW={sp:.36,am:.26,ym:.26,sc:.12},PAY={sp:.0034,am:.0062,ym:.0028,sc:.0022};
function say(from,text,opts,data){S.msgs.unshift({id:uid(),from,text,day:S.day,opts:opts||null,data:data||{},done:!opts,read:false});if(S.msgs.length>40)S.msgs.pop()}
function tick(){S.day++;virRoll();S.hype*=.965;const rel=S.items.filter(i=>i.rel!=null).sort((a,b)=>b.rel-a.rel);let tot=0,roy=0,nf=0,raw=0;const top=S.fans*1.1+4000,sat=top/(top+(S.raw||0));
rel.forEach((i,k)=>{const age=S.day-i.rel,q=Q(i),fr=.1+.9*Math.exp(-age/24);let s=(S.fans*.55*fr/Math.sqrt(1+k*.7)+i.buzz)*(q/60)**1.5*trend(i.g)*lenS(i)*(1+S.hype/160)*rnd(.85,1.15);raw+=s;s*=sat;if(i.vir>1){const v=i.vir*.5;i.vir-=v;s+=v/Math.max(.1,i.plats.reduce((a,p)=>a+(PW[p]||0),0))}let day=0;for(const p of i.plats){if(S.real&&S.cc=='RU'&&p=='sp'&&ymd()>='2022-04-11'){const v=s*PW.sp*.15;i.str[p]=(i.str[p]||0)+v;day+=v;roy+=v*PAY[p];continue}const v=s*(PW[p]||0);i.str[p]=(i.str[p]||0)+v;day+=v;roy+=v*PAY[p]}i.today=day;i.tot+=day;tot+=day;nf+=day*.024*(.3+q/75)*lenF(i);i.buzz=Math.min(4e6,i.buzz*(.85+.12*q/100+(i.pot||0)*.09-(age>35?.05:0)))});
for(const v of S.vids){const i=item(v.it);if(!i)continue;const age=S.day-v.day,s=(S.pf.yt*.5*Math.exp(-age/18)+S.fans*.12*Math.exp(-age/25)+v.buzz)*(Q(i)/60)*rnd(.8,1.2)/Math.sqrt(1+S.vids.indexOf(v)*.6);v.today=s;v.views+=s;(v.h??=[]).push(Math.round(s));if(v.h.length>21)v.h.shift();v.buzz*=.95;addP('yt',s*.006);nf+=s*.004;roy+=S.pf.yt>1000?s*.0016:0;i.buzz+=s*.01}
S.gd=0;nf=addF(nf);daily();const lost=S.fans*(rel.length&&S.day-rel[0].rel<60?.0004:.0018);S.fans=Math.max(3,S.fans-lost);for(const p of['sp','am','ym','sc'])S.pf[p]+=nf*PW[p]*.8;S.pf.ig+=nf*.4;S.pf.tt+=nf*.25;
S.raw=raw;if(S.label){roy*=.7;if(S.day>=S.label.until){say(S.label.n,'Контракт закончился. Права на новые релизы снова полностью твои.');S.label=null}}
if(roy)earn(roy,'Стриминг');S.today={s:tot,m:roy,f:nf-lost};if(S.day%3==0){S.hist.push([S.day,Math.round(S.fans),Math.round(tot)]);if(S.hist.length>150)S.hist=S.hist.filter((_,i)=>i%2)}
if(S.day%30==0){const r=SHOP.find(x=>x.id=='home').lv[S.gear.home][3];if(r){earn(-r,'Аренда');if(S.money<0&&S.gear.home){S.gear.home--;say('Арендодатель','Аренда не оплачена. Пришлось переехать в жильё попроще.')}}}
for(const x of S.sched.filter(x=>x.day<=S.day)){if(x.k=='a'){const a=album(x.id);if(a)releaseAlbum(a);say('Дистрибьютор','Альбом вышел на всех выбранных площадках.')}else{const i=item(x.id);if(i)releaseItem(i,x.plats);say('Дистрибьютор','Трек вышел на всех выбранных площадках.')}}S.sched=S.sched.filter(x=>x.day>S.day);for(const x of S.sched){S.hype=cl(S.hype+.5,0,100);(x.k=='a'?album(x.id)?.ids||[]:[x.id]).forEach(id=>{const i=item(id);if(i)i.buzz+=S.fans*.006+3})}
S.energy=cl(82+gearV('home')*.6+rnd(-4,4),60,100);events();while(GOALS[S.goal]&&GOALS[S.goal][1](S)){earn(GOALS[S.goal][2],'Цели');say('Цели','Готово: «'+GOALS[S.goal][0]+'». Награда '+usd(GOALS[S.goal][2])+'.');S.goal++}}
function events(){const a=(d,f)=>{if(S.day==d)f()};
a(1,()=>say('Мама','Опять до ночи музыку делаешь? Перевела тебе 1 600 гривен, купи поесть.',[['Спасибо!','mom']]));
if(S.real){const D=ymd();if(D=='2022-02-24')say('Новости','Началась полномасштабная война России против Украины. Концерты и фиты между двумя странами закрыты.');if(S.cc=='RU'&&D=='2022-03-14')say('Новости','Instagram заблокирован в России. Охваты там упали.');if(S.cc=='RU'&&D=='2022-04-11')say('Новости','Spotify прекратил работу в России. Остались только слушатели из других стран.')}
if(S.msgs.some(m=>!m.done&&S.day-m.day<4)||R()>.13)return;const f=S.fans,raw=S.items.filter(i=>i.rel==null&&i.p.voice),out=S.items.filter(i=>i.rel!=null),L=[];
const c=Math.round(20+f**.72*.5);if(f>30&&out.length)L.push(()=>say('Блогер '+pick(FAKE),`Сниму видео под твой трек за ${usd(c)}. Аудитория живая.`,[['Заплатить '+usd(c),'blog'],['Не сейчас','no']],{c,it:pick(out).id}));
if(raw.length)L.push(()=>say('Друг',`Кто-то слил «${pick(raw).t}» в SnippetHub. Люди уже спрашивают, когда релиз.`,[['Пусть слушают','leak'],['Удалить слив','no']],{it:pick(raw).id}));
if(f>4000&&!S.label)L.push(()=>{const v=Math.round(f**.86*1.1);say('Лейбл «Высотка»',`Предлагаем контракт на год: аванс ${usd(v)} и продвижение, взамен 30% со стриминга.`,[['Подписать','label'],['Остаться независимым','no']],{v})});
if(f>1500)L.push(()=>{const v=Math.round(f**.7*1.3);say('Рекламное агентство',`Бренд кроссовок даёт ${usd(v)} за пост. Хайп немного просядет.`,[['Взять '+usd(v),'ad'],['Отказаться','no']],{v})});
if(f>200)L.push(()=>say('Подкаст «После студии»','Зовём на интервью. Денег не платим, зато услышат новые люди.',[['Прийти','talk'],['Отказаться','no']]));
if(out.length)L.push(()=>{const i=pick(out);i.buzz+=30+S.fans*.12;say('Редактор плейлистов',`«${i.t}» попал в редакторский плейлист. Прослушивания пойдут вверх.`)});
if(f>800){const n=pick(ARTISTS.filter(x=>FEAT_FANS[x.l]<f*2&&!closed(S.cc,x.cc)));if(n)L.push(()=>say('Менеджер '+n.n,`${n.n} ищет артиста на куплет. Тебя готовы взять.`,[['Записать куплет','guest'],['Нет времени','no']],{a:n.id}))}
L.push(()=>{S.energy=55;say('Организм','Ночь без сна. Сегодня сил меньше обычного.')});pick(L)()}
const ANS={mom:()=>{earn(40,'Семья');return'Плюс '+usd(40)},no:()=>'Ответ отправлен',
blog:d=>{if(S.money<d.c)return null;earn(-d.c,'Реклама');const i=item(d.it),v=Math.round(d.c*rnd(25,75));if(i)i.buzz+=v*.05;addF(v*.006,2);S.hype=cl(S.hype+5,0,100);return'Видео набрало '+fmt(v)+' просмотров'},
leak:d=>{const i=item(d.it);if(i){i.buzz+=40+S.fans*.1;i.leak=1}S.hype=cl(S.hype+6,0,100);return'Ожидание релиза растёт'},
label:d=>{S.label={n:'Лейбл «Высотка»',until:S.day+365};earn(d.v,'Лейбл');S.hype=cl(S.hype+12,0,100);addF(S.fans*.08+100,5);return'Контракт подписан'},
ad:d=>{earn(d.v,'Реклама');S.hype*=.85;return'Плюс '+usd(d.v)},talk:()=>{if(S.energy<20)return null;S.energy-=20;S.hype=cl(S.hype+10,0,100);addF(S.fans*.02+20,2);return'Интервью вышло, фанатов стало больше'},
guest:d=>{if(S.energy<30)return null;S.energy-=30;const a=ARTISTS.find(x=>x.id==d.a);S.rel[a.id]=cl((S.rel[a.id]||0)+30,0,100);const n=FEAT_FANS[a.l]*.02+30;addF(n,4);const m=FEAT_COST[a.l]*.25;earn(m,'Фиты');learn('flow',2);return`+${fmt(n)} фанатов и ${usd(m)}`}};
// Концерты
const venues=(cc,c)=>{const o=CC[cc].c.find(x=>x.n==c),p=o?.p||10,v=VENUES.filter(x=>x.cc==cc&&x.c==c).map(x=>({n:x.n,cap:x.cap,real:1})),g=[['Бар',80,0],['Клуб',400,15],['Дом культуры',1200,40],['Концертный зал',3000,180],['Дворец спорта',9000,350],['Городской стадион',25000,600]];for(const[n,cap,m]of g)if(p>=m&&!v.some(x=>Math.abs(Math.log(x.cap/cap))<.35))v.push({n,cap});return v.sort((a,b)=>a.cap-b.cap)};
const fansIn=(cc,c)=>{const p=CC[cc].c.find(x=>x.n==c)?.p||5,cis=CIS.includes(S.cc),w=.08+.3*Math.min(1,S.fans/2e7);let n;if(cc==S.cc)n=S.fans*(cis?.92-w-.22:.95-w)*p/CC[cc].sum;else if(cis&&CIS.includes(cc))n=S.fans*.22*p/(SUM_CIS-CC[S.cc].sum);else n=S.fans*w*2.5*p/SUM_ALL;if(cc==S.cc&&c==S.city)n+=S.fans*.2;return n+(S.boost[cc+':'+c]||0)};
const fair=()=>4+S.fans**.27;
function demand(cc,c,price){const last=S.played[cc+':'+c],cd=last==null?1:cl((S.day-last)/75,.1,1);return(12+fansIn(cc,c)*.17)*Math.min(1.5,(fair()/price)**1.25)*(.75+S.hype/110)*cd*(1+S.sk.stage/250)}
const rent=cap=>Math.round(cap**1.09*1.25),travel=(cc,c)=>c==S.city&&cc==S.cc?0:Math.round((cc==S.cc?30:260)*(1+S.fans**.3/9)*(S.gear.car&&cc==S.cc?.6:1));
function playShow(cc,c,v,price,score,tour){const d=demand(cc,c,price)*(tour?1.12:1)*rnd(.88,1.12),sold=Math.floor(Math.min(v.cap,d)),q=S.sk.stage*.45+score*55,merch=sold*rnd(.6,1.6)*(S.fans>1e3?1+S.fans**.1*.4:.4),rev=(sold*price+merch)*(S.team.man?1.12:1),cost=rent(v.cap)+travel(cc,c),nf0=sold*(.05+q/260);earn(rev,'Концерты');earn(-cost,'Организация');const nf=addF(nf0,3);S.boost[cc+':'+c]=(S.boost[cc+':'+c]||0)+nf*.6;S.hype=cl(S.hype+3+sold/v.cap*6+Math.log10(sold+1)*1.6,0,100);learn('stage',2.5+score*2);S.played[cc+':'+c]=S.day;const r={cc,c,v:v.n,cap:v.cap,sold,net:rev-cost,q:Math.round(q),day:S.day,nf:Math.round(nf)};S.shows.unshift(r);if(S.shows.length>60)S.shows=[...S.shows.slice(0,50),...S.shows.slice(50).filter(x=>x.sold>=5000)];return r}
// Чарт: сколько прослушиваний в день у трека на каждом месте
const chartAt=(k,sc)=>sc*620000/(k**.62);
function chart(){const w=Math.floor(S.day/7)+S.year*53,sc=cl(CC[S.cc].p/143000,.03,2.4),r=rng(w*97),L=ARTISTS.filter(a=>a.l>=3),rows=Array.from({length:50},(_,i)=>{const o=rng(Math.floor((w+i*3)/9)*131+i*17),a=L[Math.floor(o()*L.length)],t=CHART_T[Math.floor(o()*CHART_T.length)];return{t,a:a.n,g:a.g,seed:hash(a.n+t),n:chartAt(i+1,sc)*(.95+r()*.1)}});for(const i of S.items)if(i.rel!=null&&i.today>0)rows.push({t:i.t,a:S.name,me:i.id,g:i.g,seed:i.cov,n:i.today});return rows.sort((a,b)=>b.n-a.n)}
