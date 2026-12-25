/* Глава 1. Пять минут как в эфире: раскладка трассы, Lana, контакт, патруль, результат */
const rng32=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const C1E={paid:'Оплатил',edits:'Тут буквально пара правок',back:'Верните как было',canva:'Мы сами в Canva',moved:'У меня всё съехало',variant:'Можно ещё один вариант?'};
const ACH={grid:['Всё по сетке','Финиш без столкновений и толчков'],lastpx:['В последний пиксель','Обойти Lana на последних 100 м и выиграть пари'],escape:['Уже подключаюсь','Уйти от патруля и финишировать'],tie:['Бранч за счёт клиента','Фотофиниш: разница до 0,15 с'],two:['Два пути в прод','Выиграть и через рынок, и через поля'],full:['Полный заказ','Латте, круассан и Wi-Fi в одном заезде']};
/* ---------- раскладка по сиду: одинаковый сид даёт одинаковую трассу ---------- */
function c1Plan(seed){const r=rng32(seed),pk=a=>a[r()*a.length|0],A=[],M=[],F=[],B=[],L=(a,t,d,l,o)=>a.push({t,d,l,...o});
 const row=(a,d,list)=>{const ls=[-1,0,1].sort(()=>r()-.5);list.forEach((t,i)=>L(a,t,d,ls[i],{o:1}));return ls.slice(list.length)};
 const coins=(a,d,l,n=3,st=5.4)=>{for(let i=0;i<n;i++)L(a,'money',d+i*st,l)};
 // вилла: две свободные полосы, цепочка латте
 const l0=pk([-1,0]);L(A,'latte',44,l0);L(A,'latte',52,l0);L(A,'latte',60,l0);let f=row(A,98,['cone']);coins(A,112,pk(f));f=row(A,142,['cone']);coins(A,154,pk(f));
 // Чангу
 f=row(A,190,['tour',pk(['cone','bike'])]);coins(A,202,f[0]);L(A,'pad',222,pk([-1,1]));f=row(A,250,['bike']);L(A,'croissant',262,pk(f));
 // окно события 286-350, дальше знаки и развилка
 coins(A,366,0,3);
 // рынок: теснее и прибыльнее
 let d=54;const mk=[['cart'],['tour','cart'],['cart','bike'],['tour'],['cart','cone']].sort(()=>r()-.5);for(const m of mk){f=row(M,d,m);const l=pk(f);coins(M,d+8,l,3,4.6);d+=32}
 if(r()<.6)L(M,'rare',206,pk([-1,0,1]),{ci:r()*5|0});L(M,'latte',214,pk([-1,0,1]));
 // поля: свободно, две цепочки ускорений
 const p1=pk([-1,0,1]),p2=pk([-1,0,1]);coins(F,56,p1,3);L(F,'pad',84,p1);L(F,'pad',118,p1);f=row(F,150,[pk(['monk','cone'])]);L(F,'coconut',164,pk(f));f=row(F,196,['bike']);coins(F,204,pk(f),2);L(F,'pad',240,p2);L(F,'pad',276,p2);f=row(F,346,[pk(['cone','bike'])]);coins(F,354,pk(f),3);
 // после слияния
 f=row(B,44,['cone']);L(B,'wifi',56,pk(f)); // окно события 92-168
 f=row(B,186,['tour',pk(['cone','bike'])]);const mdl=f[0]===0?pk([-1,1]):f[0];L(B,'med',CFG.medkit,mdl,{hurt:1});f=row(B,232,['bike']);coins(B,240,pk(f));L(B,'magnet',262,pk([-1,0,1]));
 f=row(B,300,['pud']);coins(B,308,pk(f));L(B,'monk',344,pk([-1,0,1]),{o:1,phone:1});L(B,'latte',368,pk([-1,0,1]));
 // мост 400-424 свободен
 f=row(B,462,['pud','pud']);L(B,'croissant',476,f[0]);f=row(B,508,[pk(['car','bike'])]);coins(B,516,pk(f));f=row(B,556,['surf',pk(['cone','bike'])]);L(B,'pad',572,f[0]);
 f=row(B,612,['bar2']);f=row(B,656,[pk(['bike','surf'])]);coins(B,664,pk(f));
 // последняя дуга: внешняя полоса с метками, внутренняя короче и свободна
 const bend=pk([-1,1]);for(const q of[716,752,788])L(B,'gold',q,-bend);L(B,'cone',736,0,{o:1});L(B,pk(['bike','cone']),774,0,{o:1});coins(B,812,bend,3);
 const cv=[[24,70,.0042*pk([-1,1])],[104,120,.0070*pk([-1,1])],[262,130,.0066*pk([-1,1])]],bv=[[30,150,.0076*pk([-1,1])],[190,150,.0084*pk([-1,1])],[470,170,.0074*-bend],[690,180,.0118*bend]];
 for(const a of[A,M,F,B])a.sort((x,y)=>x.d-y.d);
 return{A,M,F,B,bend,cv,bv,likaS:r()<.5?-1:1,padR:r(),ev:c1Events(r)}}
function c1Events(r){const k=Object.keys(C1E),last=SAVE.c1.lastEv||[],a=[];while(a.length<CFG.events){const id=k[r()*k.length|0];if(!a.includes(id)&&!last.includes(id))a.push(id)}return a}
const c1Curv=w=>{const c=S.c1;let a=c.plan.cv,z=w;if(w>=CFG.lenA){if(!c.f||!c.f.s)return 0;z=w-c.f.end;if(z<0)return 0;a=c.plan.bv}for(const[s,l,k]of a)if(z>s&&z<s+l){const u=(z-s)/l;return k*sm(0,.25,u)*sm(1,.75,u)}return 0};
/* ветка как одна непрерывная кривая: раздвоение, середина с виражами, слияние */
function c1Branch(f){const L=f.s<0?CFG.lenM:CFG.lenF,hold=.35,R=60,mid=f.s<0?64:120;const H=new Float32Array(L+2),G=new Float32Array(L+2);for(let i=0;i<=L;i++){let h;if(i<R)h=hold*i/R;else if(i<(L-mid)/2)h=hold;else if(i<(L+mid)/2)h=hold*(1-2*(i-(L-mid)/2)/mid);else if(i<L-R)h=-hold;else h=-hold*(L-i)/R;
   if(f.s<0){const w=sm(56,84,i)*sm(L-56,L-84,i);h+=.21*w*Math.sin((i-56)/(L-112)*Math.PI*4)}H[i]=h*f.s;G[i]=i?G[i-1]+(H[i]+H[i-1])/2:0}
 // точное замыкание: остаток площади раздаём плавно, чтобы стык совпал и по месту, и по направлению
 const e=G[L];for(let i=0;i<=L;i++){const u=i/L;G[i]-=e*u*u*(3-2*u);H[i]-=e*6*u*(1-u)/L}G[L+1]=0;H[L+1]=0;f.G=G;f.H=H;f.L=L;f.end=f.z+L;f.rate=(S.c1.nom)/L}
const c1At=(A,f,z)=>{const d=z-f.z;if(d<=0||d>=f.L)return 0;const i=d|0;return A[i]+(A[i+1]-A[i])*(d-i)};
/* ---------- старт ---------- */
function c1Init(o){const seed=o.seed||(Math.random()*1e9|0)+1;const c=S.c1={seed,rematch:!!o.rematch,id:Date.now().toString(36)+(Math.random()*1e6|0).toString(36),nom:CFG.nom0,t:0,f:null,ptr:{A:0,M:0,F:0,B:0},z4:0,shoves:0,contacts:0,got:{},msgs:{},gate:0,gateN:0,goldUsed:0,draftT:0,draftR:0,shoveCd:0,lastShove:-99,passClean:0,lastPass:1e9,phone:0,evOn:null,evWait:0,evSlot:0,split:{},gap:null,tP:0,tL:0,pol:{heat:-99,used:0,on:0,pend:0,ok:0,co:[],dash:0,esc:0,cop:0},cut:0,cmp:o.cmp||null};
 S.L={...S.L,len:CFG.lenA+c.nom+CFG.lenB};c.plan=c1Plan(seed);if(SAVE.c1.runs===0)c.plan.likaS=1;if(o.ev)c.plan.ev=o.ev;if(o.likaS)c.plan.likaS=o.likaS;S.cd=0;S.forkAt=[];S.inv=0;c.f={z:CFG.lenA,s:0,id:1,c1:1,pick:1};P.forks=[c.f];S.nextFork=c.f;
 c.lika=new Lika(c.rematch?CFG.lika.rematch:CFG.lika.normal,c.plan)}
const c1Loc=z=>{const f=S.c1.f;return z<f.z?['A',z]:!f.s?['?',z-f.z]:z<f.end?[f.s<0?'M':'F',z-f.z]:['B',z-f.end]};
const c1Left=()=>{const c=S.c1;return S.L.len-S.route};
const c1ZoneI=()=>{const[s,d]=c1Loc(S.z);return s==='A'?(d<CFG.villaEnd?0:1):s==='M'||s==='?'?1:s==='F'?2:d<560?2:3};
/* ---------- генерация слота 4 м ---------- */
function c1Slot(){const g=S.gen,z=g.z,c=S.c1,f=c.f;P.ext(z+12);g.sc++;const put=(seg,b)=>{const d0=b||z>=f.z?(seg==='B'?z-f.end:z-f.z):z,a=c.plan[seg];while(c.ptr[seg]<a.length&&a[c.ptr[seg]].d<d0+4){const i=a[c.ptr[seg]++];c1Spawn(i,z+(i.d-d0),b,b?f:null,seg)}};
 const[seg,d]=c1Loc(z);
 if(seg==='A'){put('A',0);if(g.sc%2===0)for(const s of[-1,1])c1Scene(z,s,0,null,d<CFG.villaEnd-6?0:1,d);if(d<CFG.villaEnd-24&&z>10&&g.sc%6!==0)for(const s of[-1,1])if(!(s>0&&z>72&&z<108))add({ty:'w',sp:'wall_villa',z,lat:s*8.6,h:1.7});
  if(d>=CFG.lenA-44&&!c.arr){c.arr=1;for(const q of[-44,-20])for(const l of[-1,0,1])add({ty:'deco',sp:l<0?'arrL':'arrR',z:f.z+q,lat:l*LANE,w:2.2,d:9});add({ty:'gantry',z:f.z+6,lat:0,f})}}
 else if(seg==='?'){for(const b of[-1,1]){const Lb=b<0?CFG.lenM:CFG.lenF;if(d<Lb){put(b<0?'M':'F',b);if(g.sc%2===0){c1Scene(z,b,b,f,b<0?4:2,d);if(2*P.off(d)>27)c1Scene(z,-b,b,f,b<0?4:2,d)}}}if(d>20&&2*P.off(d)>9&&2*P.off(d)<27&&g.sc%3===0)add({ty:'s',sp:'palm',lat:0,z,w:6.6,h:7.4,b:0,mid:f,sh:1})}
 else if(seg==='M'||seg==='F'){const s=f.s,toE=f.end-z;put(seg,s);if(g.sc%2===0)for(const q of[-1,1]){if(q===-s&&toE<62)continue;if(q===-s&&toE<118){if(g.sc%6===0)SC('palm',q*9.8,z,7,7.8,s,f,{sh:1});continue}c1Scene(z,q,s,f,s<0?4:2,d)}}
 else{const fin=CFG.lenB;put('B',0);if(!c.fin){c.fin=f.end+fin;S.cafe=c.fin+38;add({ty:'deco',sp:'checker',z:c.fin,lat:0,w:9.8,d:2.2});add({ty:'arch',sp:'kopiarch',z:c.fin+1.4,lat:0,w:17.2,h:8.2,b:0})}
  if(d>=400&&!c.br){c.br=1;P.brid.push({a:z,b:z+24});SC('signZ3',-8.8,z+44,5.4,3.5,0,null,{sh:1})}for(const b of P.brid)if(z>=b.a&&z<b.b)for(const s of[-1,1])add({ty:'w',sp:'wall_rail',z,lat:s*7.8,h:1.5});
  const cz=S.cafe;if(g.sc%2===0)for(const s of[-1,1]){if(s>0&&z>cz-26&&z<cz+44)continue;if(d>5)c1Scene(z,s,0,null,d<556?2:3,d)}
  if(!S.cafeBuilt&&z>=cz-4){S.cafeBuilt=1;SC('cafe',16.2,cz+8,17.6,11,0,null,{cafe:1});SC('parked',22.6,cz+2,5.4,3,0,null,{sh:1});SC('palm',26.5,cz+7,7.6,8.2,0,null,{sh:1});SC('penjor',6.9,cz+6,4,9.2,0,null);SC('bougain',27,cz-3,4.6,2.9,0,null)}
  for(const[at,sp]of[[630,'sign300'],[780,'sign150']])if(d>=at&&!S.signs[sp]){S.signs[sp]=1;SC(sp,-8.8,z,6.4,4.2,0,null,{sh:1})}}
 if(seg==='F'||seg==='?'){const q=d;if(q>=300&&q<324&&f.s>0){if(!c.canal){c.canal=1;P.brid.push({a:z,b:z+24})}for(const s of[-1,1])add({ty:'w',sp:'wall_rail',z,lat:s*7.8,h:1.5,b:1,f})}}
 g.z+=4}
function c1Spawn(i,z,b,f,seg){const c=S.c1;if(i.t==='bar2'){const s=c.plan.bend;for(const l of[0,s]){const e=obstacle('bar',l,z,b,f);e.c1=1}SC('signWork',s*7.6,z-20,3.6,3,b,f);return}
 if(i.o){const t=i.t==='cart'?'cart':i.t,e=obstacle(t,i.l,z,b,f);e.phone=i.phone;if(e.k&&seg==='M')e.k=.18;return e}
 if(i.t==='pad')return add({ty:'pad',z,lane:i.l,lat:i.l*LANE,b,f});if(i.t==='gold')return add({ty:'gold',z,lane:i.l,lat:i.l*LANE,b:0,n:c.gateN++});
 if(i.t==='rare')return pickup('money',i.l,z,b,f,{t:'rare',sp:'p_c'+i.ci,ci:i.ci});return pickup(i.t,i.l,z,b,f,{hurt:i.hurt,x2:seg==='M'})}
OBS.cart={w:3.1,h:3,sp:'cart1',n:'тележка с фруктами'};
function c1Scene(z,s,b,f,q,d){const g=S.gen,R=Math.random(),n=g.sc>>1;
 if(q===0){const t=S.route;if(s>0&&z>70&&z<108){if(z<76||z>102)SC('penjor',s*8.8,z,3.6,8.4,b,f);return}if(n%4===(s>0?1:3))SC(pick(['villa1','villa2']),s*rnd(16.5,18),z+3,12.5,8.6,b,f,{sh:1});else if(R<.6)SC('palm',s*rnd(10.4,12.6),z,7.4,8,b,f,{sh:1,flip:R<.3});else SC(pick(['bougain','frangi']),s*10.3,z,4.5,2.8,b,f,{sh:1});return}
 if(q===1){if(s<0&&!S.c1.cl&&d>=326){S.c1.cl=1;SC('warung',-14.4,z+4,10.6,8.4,b,f,{sh:1});SC('ad',-8.9,z+1,4.6,5.8,b,f,{sh:1});add({ty:'client',lat:-6.7,z:z-4,w:2.05,h:3.1,b,f});return}if(s<0&&d>316&&d<346)return;
  if(n%3!==2)SC(pick(['shop1','shop2','shop3','warung']),s*14,z+3,10.6,8.4,b,f,{sh:1});else SC('palm',s*9.8,z,7.2,7.8,b,f,{sh:1});if(n%5===(s>0?1:3))SC('pole',s*8.4,z-3,3,8.8,b,f,{flip:s>0});else if(R<.22)SC('parked',s*8.8,z-3.5,4.6,2.6,b,f,{sh:1});return}
 if(q===4){SC(pick(['tent1','tent2','tent3']),s*(R<.5?11.6:12.4),z+1,9,6.9,b,f,{sh:1});if(R<.28)add({ty:'amb',sp:pick(['tourist','surfer2']),lat:s*6.7,z:z-2,w:1.8,h:2.75,b,f,ph:rnd(9),dir:pick([-1,1])});return}
 scenery2(z,s,b,f,q)}
/* ---------- Lana: та же физика, свои привычки ---------- */
class Lika{constructor(k,plan){Object.assign(this,{k,zo:0,v:0,lat:13,lane:1,s:0,on:0,boost:0,gold:0,slow:0,err:0,lean:0,wheel:0,think:0,draft:0,sig:0,atk:4,aim:0,fin:0,t:0,tFin:0,seen:{},gates:0,done:0,park:0,r:rng32((plan.padR*1e9)|0),blink:0,ap:0})}
 clone(){const o=Object.assign(Object.create(Lika.prototype),this);o.ghost=1;o.seen={...this.seen};return o}
 // положение в координатах дороги игрока
 at(){const f=S.c1.f,d=this.zo-f.z;if(d<=0)return{z:this.zo,b:0,road:'c'};const s=this.s;if(!f.s)return{z:this.zo,b:s,road:'c'};const Lo=s<0?CFG.lenM:CFG.lenF;if(d>=Lo)return{z:f.end+d-Lo,b:0,road:'c'};if(s===f.s)return{z:this.zo,b:s,road:'c'};return d<Lo/2?{z:this.zo,b:s,road:'o'}:{z:f.end-(Lo-d),b:s,road:'o'}}
 finZ(){const Lo=this.s<0?CFG.lenM:CFG.lenF;return CFG.lenA+Lo+CFG.lenB}
 step(dt){const c=S.c1,k=this.k,f=c.f;if(!this.on){if(S.z<CFG.lika.start)return;this.on=1;this.zo=S.z+CFG.lika.ahead;this.v=11;this.lat=13;this.lane=1;if(!this.ghost)sfx('moto')}
  this.t+=dt;const zf=f.z;if(!this.s&&this.zo>zf-70){this.s=c.plan.likaS;this.lane=this.s;this.blink=4}this.blink=Math.max(0,this.blink-dt);
  const d=this.zo-zf,Lo=this.s<0?CFG.lenM:CFG.lenF,seg=d<0?'A':d<Lo?(this.s<0?'M':'F'):'B',q=seg==='A'?this.zo:seg==='B'?d-Lo:d,p=this.at(),same=p.road==='c';
  // характер: одна читаемая ошибка после моста, притормаживает у варунга
  if(seg==='B'&&q>448&&!this.err){this.err=1;if(k.err>.4){this.slow=k.err;this.wide=1}}if(seg==='A'&&q>296&&!this.look){this.look=1;this.slow=k.attack?.3:.75}
  // ускорения и метки берёт не всегда, вероятность зависит от сложности
  const a=c.plan[seg];for(let i=0;i<a.length;i++){const e=a[i],id=seg+i;if(e.t!=='pad'&&e.t!=='gold')continue;if(q>=e.d&&q-this.v*dt<e.d+.01&&!this.seen[id]){this.seen[id]=1;if(e.t==='pad'){if(this.r()<k.pad){this.boost=CFG.boostT;this.lane=e.l}}else{if(this.r()<k.gold){this.gates++;if(this.gates===2&&!this.gu){this.gu=1;this.gold=CFG.goldT}}else this.gates=0}}}
  // выбор полосы
  let brake=1;this.think-=dt;if(same&&!this.fin){const near=S.ent;if(this.think<=0){this.think=.16;let best=this.lane,bs=1e9;for(const l of[-1,0,1]){let w=Math.abs(l-this.lane)*5;for(const e of near){if(e.ty!=='o'||e.fly||e.dead||(e.b&&e.b!==p.b))continue;const g=(e.k?e.z:e.ze)-p.z;if(g>-1&&g<30)if(e.lane===l)w+=200-g*4;else if(Math.abs(e.lane-this.lane)<Math.abs(l-this.lane)&&g<7)w+=90}
     const dz=S.z-p.z;if(Math.abs(dz)<5&&l===S.lane)w+=70;const kp=P.ph(p.z+8)-P.ph(p.z);if(Math.abs(kp)>.03&&l===-Math.sign(kp))w-=3.5;if(!this.on2&&this.t<2.2&&l!==1)w+=60;if(seg==='A'&&zf-this.zo<66&&l!==this.s)w+=150;if(w<bs-.01){bs=w;best=l}}this.lane=best}
   for(const e of near){if(e.ty!=='o'||e.fly||e.dead||(e.b&&e.b!==p.b))continue;const g=(e.k?e.z:e.ze)-p.z;if(e.lane===this.lane&&Math.abs(this.lat-e.lat)<1.7&&g>0&&g<8)brake=.6;if(g<.6&&g>-1.2&&Math.abs(this.lat-e.lat)<1.35&&!e.lk&&!this.ghost){e.lk=1;this.slow=Math.max(this.slow,.7);if(!OBS[e.t].flat)knock(e)}}}
  // скорость: те же правила, что у Мисы
  for(const n of['boost','gold','slow','draft'])this[n]=Math.max(0,this[n]-dt);const M=CFG.mult;let v=CFG.speed*k.k;if(seg==='M')v=Math.min(v,c1Market(q));v*=Math.max(1,this.boost>0?M.boost:1,this.gold>0?M.gold:1,this.draft>0?M.draft:1);if(this.slow>0)v*=.55;v*=brake;
  if(this.fin)v=Math.max(3,this.v-9*dt);this.v+=(v-this.v)*Math.min(1,dt*(v>this.v?2.6:4));
  const cur=same?clamp((P.ph(p.z+3)-P.ph(p.z))/3,-.02,.02):0,ol=this.lat;const z0=this.zo;this.zo+=this.v*dt/(1-cur*clamp(this.lat,-4,4));this.wheel+=this.v*dt;this.lat+=(this.lane*LANE+(this.wide&&this.slow>0?-Math.sign(this.lane||1)*.5:0)-this.lat)*(1-Math.exp(-dt*(this.t<1.6?2.6:CFG.laneRate*.8)));if(this.slow<=0)this.wide=0;
  this.lean+=(clamp((this.lat-ol)/dt*.02,-.4,.4)+cur*4-this.lean)*Math.min(1,dt*10);
  const F=this.finZ();if(!this.fin&&this.zo>=F){this.fin=1;this.tFin=c.t-dt*(this.zo-F)/Math.max(.001,this.zo-z0)}
  if(this.ghost||this.fin)return;
  // пакости в реванше: предупреждает за 1,2 с
  this.atk-=dt;const dz=p.z-S.z,al=same&&Math.abs(dz)<3&&Math.abs(Math.abs(this.lat-S.lat)-LANE)<1.3&&(!p.b||p.b===f.s);if(k.attack&&S.state==='ride'){if(!this.sig&&this.atk<=0&&al&&!c.pol.on&&c1Left()>90&&!(this.zo>zf-90&&this.zo<zf+30)){this.sig=CFG.attack.warn;this.aim=S.lane;sfx('low');floatT(this.lat>S.lat?'◄ Lana ТЕСНИТ':'Lana ТЕСНИТ ►','#ff9a7a')}
   if(this.sig>0){this.sig-=dt;if(this.sig<=0){this.sig=0;this.atk=CFG.attack.cd;if(S.lane===this.aim&&Math.abs(p.z-S.z)<4.5){S.slow=CFG.attack.slow;S.shake=.3;sfx('hit');floatT('Lana ПОТЕСНИЛА','#ff9a7a')}else{this.slow=CFG.attack.miss;this.miss=1;floatT('МИМО! Lana ТЕРЯЕТ ТЕМП','#8bea6a');sfx('near')}}}}}}
const c1Market=q=>lerp(CFG.speed,CFG.marketV,sm(6,40,q)*sm(CFG.lenM-6,CFG.lenM-40,q));
/* ---------- правила скорости Мисы ---------- */
function c1Speed(){const c=S.c1,M=CFG.mult;let v=CFG.speed;const[s,d]=c1Loc(S.z);if(s==='M')v=Math.min(v,c1Market(d));v*=Math.max(1,S.boost>0?M.boost:1,S.dash>0?M.dash:1,S.draft>0?M.draft:1,fxOn('edits')?M.edits:1,S.gold>0?M.gold:1);if(S.energy<25)v*=.86;if(S.slow>0)v*=.5;return v}
const c1Cur=()=>clamp((P.ph(S.z+3)-P.ph(S.z))/3,-.02,.02);
/* ---------- шаг главы ---------- */
const c1Say=(id,who,t,e)=>{const c=S.c1;if(c.msgs[id])return;c.msgs[id]=1;showMsg(t,e||'',who);sfx('msg')};
function c1Step(dt,dt0,z0){const c=S.c1,L=c.lika,f=c.f,pl=c.pol;c.t+=dt0;for(const n of['dash','draft','gold'])S[n]=Math.max(0,(S[n]||0)-dt);c.shoveCd=Math.max(0,c.shoveCd-dt0);
 // пересечение линии: момент уточняем внутри шага
 if(c.fin&&S.z>=c.fin&&!c.tP){c.tP=c.t-dt0*(S.z-c.fin)/Math.max(.001,S.z-z0);L.step(dt);c1Line();return}
 L.step(dt);const p=L.at(),same=L.on&&p.road==='c'&&(!p.b||!f.s||p.b===f.s)&&!(p.b&&!f.s&&0),dz=p.z-S.z,[seg,d]=c1Loc(S.z);
 c.same=same;c.dz=dz;if(same){const o=c.gap;c.gap=dz/Math.max(8,(S.v+L.v)/2);if(o!==null&&o>0&&dz<=0&&L.on){c.passN=(c.passN||0)+1;c.lastPass=c1Left();const clean=c.t-c.lastShove>4;floatT(clean?'ЧИСТЫЙ ОБГОН':'ВПЕРЕДИ Lana','#8bea6a');sfx('near');S.score+=200*mult();if(clean&&c.phone===1){c.phone=2;S.money+=80;S.score+=500;floatT('ТЕЛЕФОН ВЕРНУЛСЯ +$80','#ffd34d');sfx('win')}}else if(o!==null&&o<=0&&dz>0)c.lastPass=1e9}
 // мягкий контакт колесо в колесо
 if(same&&dz>0&&dz<2.7&&Math.abs(L.lat-S.lat)<1.5&&S.v>L.v)S.v=L.v;
 // воздушный след
 const air=same&&dz>CFG.draftMin&&dz<CFG.draftMax&&Math.abs(L.lat-S.lat)<1.3&&!L.fin;c.draftT=air?Math.min(CFG.draftNeed,c.draftT+dt):Math.max(0,c.draftT-dt*2);c.draftR=air&&c.draftT>=CFG.draftNeed?.9:Math.max(0,c.draftR-dt);if(c.draftR>.88&&!c.dh){c.dh=1;floatT('СЛЕД ПОЙМАН: СВАЙП В СТОРОНУ','#c8f4ff')}if(!air&&c.draftR<=0)c.dh=0;
 // реплики привязаны к месту
 if(seg==='A'){if(d>14)c1Say('wifi','misa','Дома опять нет сети. В KOPI ловит');if(d>198&&L.on)c1Say('bet','lika','Я тоже проспала. Кто вторая, с той завтрак')}
 if(seg==='B'&&d>4&&same&&!pl.on){if(c.gap>0)c1Say('merge','lika','Тебе как обычно, с лососем?');else c1Say('merge','lika','Эй, у меня вообще-то открыта карта')}
 for(const[id,sg,at]of[['fork','A',CFG.lenA-1],['merge','B',1],['bridge','B',424]])if(!c.split[id]&&seg===sg&&d>=at){c.split[id]=+c.t.toFixed(2);if(c.cmp&&c.cmp.split&&c.cmp.split[id]&&c.cmp.route===(f.s||c.cmp.route)){const q=c.split[id]-c.cmp.split[id];floatT((q<0?'−':'+')+Math.abs(q).toFixed(1).replace('.',',')+' с к прошлому',q<0?'#8bea6a':'#ffb0a0')}}
 // события заказчика: предупреждение за секунду
 const slot=[['A',262],['B',62]][c.evSlot];if(slot&&seg===slot[0]&&d>=slot[1]){const id=c.plan.ev[c.evSlot++];if(id&&!pl.on&&d<slot[1]+20&&!S.tired){showMsg(C1E[id],{paid:'Пять секунд дождя из денег',edits:'Короткий разгон, держись стрелок',back:'Впереди старая разметка с монетами',canva:'Четыре секунды ярости и магнита',moved:'Монеты сейчас уедут на другую полосу',variant:'Слева латте, справа деньги'}[id]);sfx('msg');c.evId=id;c.evWait=1;c.evN=(c.evN||0)+1}}
 if(c.evWait>0){c.evWait-=dt0;if(c.evWait<=0)c1Event(c.evId)}
 // дождь
 c.rain=seg==='B'&&d>236&&d<452?1:0;
 c1Police(dt,dt0,seg,d);if(c.moved)c1Moved(dt);
 // подсказка испытания один раз за заезд
 if(seg==='B'&&d>236&&!c.gm&&!pl.on){c.gm=1;const g=SAVE.c1.goal;if(ACH[g])floatT(ACH[g][0]+': '+c1Prog(g),'#ffd34d')}
 if(d>=CFG.lenB-150&&seg==='B'&&S.state==='ride'){S.state='approach';for(const k of['edits','invert','slow'])delete S.fx[k]}}
function c1Prog(g){const c=S.c1;return g==='grid'?(c.contacts||c.shoves?'сорвано':'чисто'):g==='full'?['latte','croissant','wifi'].filter(k=>c.got[k]).length+' из 3':g==='escape'?(c.pol.esc?'ушла':'патруля нет'):g==='two'?Object.keys(SAVE.c1.wins).length+' из 2':g==='lastpx'?'жди последние 100 м':'разница до 0,15 с'}
function c1Event(id){const c=S.c1,z=S.z,free=(l,a,b)=>!S.ent.some(e=>e.ty==='o'&&e.lane===l&&e.ze>a&&e.ze<b),r=rng32(c.seed+c.evSlot*77),pl=[-1,0,1].sort(()=>r()-.5);
 if(id==='paid')fx('paid','Денежный дождь',5,'#8bea6a');
 if(id==='edits'){fx('edits','Пара правок: разгон',3.2,'#ff7a4a');sfx('boost');for(let q=14;q<76;q+=8){const l=pl.find(l=>free(l,z+q-12,z+q+18));if(l!==undefined)add({ty:'deco',sp:'boost',z:z+q,lat:l*LANE,w:1.5,d:3,al:.7})}}
 if(id==='back'){const l=pl.find(l=>free(l,z+24,z+100))??pl[0];for(let q=0;q<12;q++){add({ty:'deco',sp:'oldline',z:z+28+q*5.5,lat:l*LANE-1.4,w:.5,d:3,al:.9});add({ty:'deco',sp:'oldline',z:z+28+q*5.5,lat:l*LANE+1.4,w:.5,d:3,al:.9})}for(let q=0;q<8;q++)pickup('money',l,z+32+q*7)}
 if(id==='canva'){fx('rage','Ярость: Миса сама в Canva',4,'#ff4a6a');S.magnet=4;c.eye=4;sfx('boost')}
 if(id==='moved'){const a=pl[0],b=a===0?pl[1]:0;c.moved={t:0,a,b,e:[]};for(let q=0;q<6;q++)c.moved.e.push(pickup('money',a,z+44+q*6,0,null,{lock:1}))}
 if(id==='variant'){for(let q=0;q<2;q++)pickup('latte',-1,z+44+q*10,0,null,{vr:1});for(let q=0;q<4;q++)pickup('money',1,z+44+q*7,0,null,{vr:1})}}
function c1Moved(dt){const m=S.c1.moved;m.t+=dt;const u=sm(.15,.95,m.t);for(const e of m.e){e.lat=lerp(m.a,m.b,u)*LANE+Math.sin(u*Math.PI*5)*.25*(1-u);if(u>=1){e.lat=m.b*LANE;e.lane=m.b;e.lock=0}}if(u>=1)S.c1.moved=null}
/* ---------- толчок ---------- */
function c1CanShove(){const c=S&&S.c1;if(!c||S.dead||!['ride','approach'].includes(S.state)||c.fin&&S.z>c.fin-CFG.quiet||c.f.z-S.z<40&&c.f.z>S.z)return false;const L=c.lika,q=Math.abs(L.lat-S.lat);return c.same&&L.on&&!L.fin&&Math.abs(c.dz)<CFG.shove.near&&q>1.9&&q<4.7}
function shove(){const c=S&&S.c1;if(!c||UI.paused||UI.offer||!c1CanShove()||c.shoveCd>0)return'no';const L=c.lika,s=Math.sign(L.lat-S.lat),n=L.lane+s,z=L.at().z;const bad=S.ent.some(e=>(e.ty==='o'&&!e.fly&&e.lane===n&&e.ze>z-4&&e.ze<z+24));if(Math.abs(n)>1||bad){floatT(bad?'ТАМ ПРЕПЯТСТВИЕ':'СБОКУ НЕТ МЕСТА','#ffd0a0');sfx('low');return'room'}
 if(S.energy<CFG.shove.cost){floatT('НУЖНО 20 ЭНЕРГИИ','#ff9a7a');sfx('low');return'energy'}
 S.energy-=CFG.shove.cost;c.shoveCd=CFG.shove.cd;c.shoves++;L.lane=n;L.think=.5;L.slow=Math.max(L.slow,CFG.shove.slow);L.sig=0;c.lastShove=c.t;S.lean+=s*.22;S.shake=.18;sfx('hit');buzz(30);floatT('ПЛЕЧОМ!','#ffb0e0');HUD.en();
 const pl=c.pol;if(c.t-pl.heat<CFG.police.heat)c1Call();else if(!pl.used)floatT('ЕЩЁ РАЗ, И ПРИЕДЕТ ПАТРУЛЬ','#9fc8ff');pl.heat=c.t;return'ok'}
/* ---------- патруль ---------- */
const c1Sec=()=>{const c=S.c1,f=c.f,rest=c.fin?c.fin-S.z:f.s?f.end+CFG.lenB-S.z:f.z-S.z+CFG.lenF+CFG.lenB;return rest/CFG.speed};
function c1Call(){const pl=S.c1.pol;if(pl.used||pl.on||pl.pend)return;pl.pend=1}
function c1Police(dt,dt0,seg,d){const c=S.c1,pl=c.pol,K=CFG.police;pl.cop=Math.max(0,pl.cop-dt);
 if(pl.pend&&!pl.on){if(c1Sec()<K.lastSec+K.time*.0||c1Sec()<K.lastSec){pl.pend=0;return}const forky=(seg==='A'&&d>CFG.lenA-190)||seg==='?'||seg==='M'||seg==='F';if(!forky){pl.pend=0;pl.used=1;pl.on=1;pl.t=K.time;pl.ok=0;pl.dash=0;pl.i=0;pl.co=[];for(let i=0;i<3;i++){const a=S.z+K.first+i*K.step,b=a+K.len;let best=null;for(const l of[0,-1,1].sort(()=>Math.random()-.5))if(!S.ent.some(e=>e.ty==='o'&&e.lane===l&&e.ze>a-5&&e.ze<b+5)){best=l;break}if(best===null){best=0;S.ent=S.ent.filter(e=>!(e.ty==='o'&&e.lane===0&&e.ze>a-5&&e.ze<b+5))}pl.co.push({a,b,l:best,good:1})}showMsg('За вами выехали. И это не доставка','Пройди 2 из 3 светлых коридоров. Свайп вверх: рывок','cop');sfx('siren');c.evWait=0}}
 if(!pl.on)return;pl.t-=dt0;pl.sir=(pl.sir||0)-dt0;if(pl.sir<=0){pl.sir=1.1;sfx('siren')}
 for(const q of pl.co)if(!q.done&&S.z>q.a+5){if(Math.abs(S.lat-q.l*LANE)>1.9)q.good=0;if(S.z>=q.b){q.done=1;if(q.good){pl.ok++;floatT('КОРИДОР '+pl.ok+' ИЗ '+K.need,'#fff0a0');sfx('power')}}}
 if(pl.ok>=K.need){pl.on=0;pl.esc=1;floatT('ОТОРВАЛАСЬ!','#8bea6a');sfx('win');S.score+=600}
 else if(pl.t<=0||pl.co.every(q=>q.done)){pl.on=0;pl.cop=1.5;pl.caught=1;S.slow=K.slow;S.combo=0;floatT('ДОГНАЛИ. КОМБО СГОРЕЛО','#9fc8ff');sfx('low')}}
function dash(){const c=S&&S.c1;if(!c||!c.pol.on||UI.paused||S.dead)return;const pl=c.pol;if(pl.dash){return}if(S.energy<CFG.police.cost){floatT('НУЖНО 30 ЭНЕРГИИ','#ff9a7a');sfx('low');return}pl.dash=1;S.energy-=CFG.police.cost;S.dash=CFG.dashT;pl.ok++;sfx('boost');floatT('РЫВОК! ЗАСЧИТАН КОРИДОР','#fff0a0');HUD.en()}
/* столкновение: возвращает true, если событие уже обработано */
function c1Hit(e){const c=S.c1,L=c.lika;c.contacts++;if(e.t==='monk'&&e.phone&&!c.phone&&!c.pol.on&&c.same&&c.dz>2&&c.dz<60&&!L.fin){c.contacts--;e.dead=1;c.phone=1;S.inv=1;sfx('monkey');showMsg('Обезьяна уехала с Lana. И с твоим телефоном','Чистый обгон вернёт телефон','monkey');return true}
 if(e.t!=='pud'&&e.t!=='cone'&&e.t!=='bar'&&e.t!=='cart')c1Call();return false}
function c1Eat(e){const c=S.c1;if(e.t in{latte:1,croissant:1,wifi:1})c.got[e.t]=1;if(e.vr&&!c.vr){c.vr=1;setTimeout(()=>{if(S&&S.c1===c)floatT('Первый был лучше','#fff0c0')},450)}if(e.last)setTimeout(()=>floatT('ОСТАЛЬНОЕ ПОСЛЕ СОГЛАСОВАНИЯ','#fff0c0'),60)}
function c1Gate(e){const c=S.c1;if(c.goldUsed)return;if(Math.abs(S.lat-e.lat)<1.5){c.gate=c.gateLast===e.n-1&&c.gate?c.gate+1:1;c.gateLast=e.n;floatT(c.gate>=2?'ДВЕ МЕТКИ ПОДРЯД!':'МЕТКА','#ffd34d');sfx(c.gate>=2?'boost':'coin');S.score+=100;if(c.gate>=2){c.goldUsed=1;S.gold=CFG.goldT}}else c.gate=0}
/* ---------- линия финиша и результат ---------- */
function c1Decide(tP,tL){const d=tP-tL;if(Math.abs(d)<=CFG.tie+1e-6)return'tie';return d<0?'misa':'lika'}
function c1Line(){const c=S.c1,L=c.lika;S.fx={};S.magnet=S.boost=S.dash=S.draft=S.gold=S.shield=0;c.pol.on=0;c.pol.pend=0;
 if(L.fin)c.tL=L.tFin;else{const g=L.clone();if(!g.on){g.on=1;g.zo=S.z;g.v=CFG.speed}const t0=c.t;let n=0;while(!g.fin&&n++<120*90){c.t+=1/120;g.step(1/120)}c.tL=g.fin?g.tFin:c.t;c.t=t0}
 c.win=c1Decide(c.tP,c.tL);c.gapF=c.tP-c.tL;S.state='turn';S.u=0;S.f0={z:S.z,lat:S.lat,v:S.v};S.lane=1;c1Settle();HUD.refresh();floatT(c.win==='tie'?'ФОТОФИНИШ':c.win==='misa'?'ПЕРВАЯ У KOPI!':'Lana УЖЕ ТАМ','#ffd34d');sfx('go')}
/* запись результата ровно один раз на заезд */
function c1Settle(){const c=S.c1,Q=SAVE.c1;if(c.settled||Q.lastId===c.id)return;c.settled=1;Q.lastId=c.id;const rt=c.f.s<0?'m':'f',st=[true,S.lives>=3,S.maxCombo>=4];c.stars=st;c.nStars=st.filter(Boolean).length;c.firstFin=!Q.fin;c.prev=Q.last;S.money+=c.nStars*50;bank();
 SAVE.stars[1]=Math.max(SAVE.stars[1]||0,c.nStars);SAVE.times[1]=Q.fin?Math.min(SAVE.times[1]||1e9,+c.tP.toFixed(2)):+c.tP.toFixed(2);Q.fin++;if(c.win==='misa')Q.wins[rt]=1;
 const got=[];const un=(k,v)=>{if(v&&!Q.ach[k]){Q.ach[k]=1;got.push(k)}};un('grid',!c.contacts&&!c.shoves);un('lastpx',c.lastPass<=100&&c.win==='misa');un('escape',c.pol.esc);un('tie',c.win==='tie');un('two',Q.wins.m&&Q.wins.f);un('full',c.got.latte&&c.got.croissant&&c.got.wifi);c.newAch=got;
 const payer=c.win==='misa'?'lika':c.win==='lika'?'misa':'client',id=rt+'-'+payer;c.rid=id;c.newRec=!Q.rec[id];if(c.newRec)Q.rec[id]={t:+c.tP.toFixed(2),n:Object.keys(Q.rec).length+1};if(Object.keys(Q.rec).length>=3&&!SAVE.owned.includes('charm')){SAVE.owned.push('charm');c.newCharm=1}
 c.gag=c.phone===1?'monkey':c.pol.used?'cop':c.win==='misa'&&!c.contacts&&!c.shoves?'grid':'';
 Q.last={seed:c.seed,route:c.f.s,time:+c.tP.toFixed(2),gap:+c.gapF.toFixed(2),win:c.win,split:c.split,rematch:c.rematch,ev:c.plan.ev,likaS:c.plan.likaS};if(!ACH[Q.goal]||Q.ach[Q.goal])Q.goal=Object.keys(ACH).find(k=>!Q.ach[k])||'';save()}
/* ---------- парковка ---------- */
function c1Park(dt){const c=S.c1,L=c.lika;c.t+=dt;if(!L.fin&&L.on)L.step(dt);if(L.fin&&L.park<1){L.park=Math.min(1,L.park+dt/3)}}
/* ---------- выбор ветки и геометрия двух дорог ---------- */
function c1Choose(f){f.s=f.pick||1;const o=f.s;c1Curve(f);f.G=o<0?f.GL:f.GR;f.H=o<0?f.HL:f.HR;f.L=o<0?CFG.lenM:CFG.lenF;f.end=f.z+f.L;f.rate=S.c1.nom/f.L;S.branch=f;S.nextFork=null;S.forkDone++;S.ent=S.ent.filter(e=>!(e.b&&e.f===f&&e.b!==o&&(e.ty!=='s'||e.z-f.z>74))&&!(e.mid&&e.z-f.z>64)&&!(e.b===o&&e.z>=f.end));const g=S.gen;g.z=Math.min(g.z,Math.floor(f.end/4)*4);const n=Math.floor((f.z+190)/PSTEP);for(const k of['X','Y','H'])P[k].length=Math.min(P[k].length,n);floatT(o<0?'РЫНОК: ДЕНЬГИ ×2':'РИСОВЫЕ ПОЛЯ: УСКОРЕНИЯ',o<0?'#ffc45a':'#6ff0e4');S.c1.split.fork=S.c1.split.fork||+S.c1.t.toFixed(2)}
function c1Curve(f){if(f.GL)return;for(const s of[-1,1]){const q={z:f.z,s};c1Branch(q);if(s<0){f.GL=q.G;f.HL=q.H}else{f.GR=q.G;f.HR=q.H}}}
const c1G=(f,b,z)=>{const G=b<0?f.GL:f.GR,L=b<0?CFG.lenM:CFG.lenF,d=z-f.z;if(d<=0||d>=L)return 0;const i=d|0;return G[i]+(G[i+1]-G[i])*(d-i)};
function c1Br(b,f,z){c1Curve(f);if(!f.s)return z<f.z?0:c1G(f,b,z);return b===f.s?0:c1G(f,b,z)-c1G(f,f.s,z)}
/* смещения асфальта относительно кривой игрока: [основная, вторая] */
function c1Roads(f,w){c1Curve(f);if(!f.s){if(w<=f.z)return[0,999];const d=w-f.z;return[d<CFG.lenM?c1G(f,-1,w):-60,c1G(f,1,w)]}
 const d=w-f.z;if(d<=0||w>=f.end)return[0,999];if(d<100)return[0,c1G(f,-f.s,w)-c1G(f,f.s,w)];const r=f.end-w;if(r<100)return[0,-f.s*P.off(r)-c1G(f,f.s,w)];return[0,999]}
function c1Bg(){const c=S.c1,f=c.f,z=S.z,q=c1Zone(z,z);if(q.l===undefined)return[q.a,q.b,q.t];return[1,2,!f.s?0:f.s>0?sm(f.z+8,f.z+110,z):sm(f.end-90,f.end-6,z)]}
function c1Zone(z,cam){const c=S.c1,f=c.f,B0=560;if(cam<CFG.villaEnd+42)return{a:0,b:1,t:sm(CFG.villaEnd-32,CFG.villaEnd+32,z)};if(f.s&&cam-f.end>4)return{a:2,b:3,t:sm(B0-55,B0+55,z-f.end)};
 let r=sm(f.z-6,f.z+44,z),l=0;const e=f.s?sm(f.end-70,f.end-4,z):0;if(f.s<0)r*=1-sm(f.z+64,f.z+104,z);if(f.s>0)l=sm(f.z+64,f.z+104,z);return{a:1,b:2,t:0,l:Math.max(l,e),r:Math.max(r,e)}};
/* ---------- отрисовка главы ---------- */
function c1LikaPos(){const c=S.c1,L=c.lika,f=c.f,p=L.at();let x=L.lat;if(p.road==='o'){const near=p.z-f.z<CFG.lenM/2&&p.z<f.z+110;x+=near?c1Br(p.b,f,p.z):-f.s*P.off(f.end-p.z)-c1G(f,f.s,p.z)}else if(p.b)x+=c1Br(p.b,f,p.z);let z=p.z;if(L.park>0){const u=sm(0,1,L.park),F=c.fin;z=lerp(L.pz||(L.pz=p.z),S.cafe-3.2,u);x=lerp(L.px||(L.px=L.lat),17.4,sm(.1,.95,u))}return{z,x,o:p.road==='o'}}
function c1DrawLika(q,t,cx,cyy,W0){const L=S.c1.lika,dz=q.z-W0;if(dz<1.2||dz>VIEW)return;const rl=P.rel(q.z),x=rl.x+q.x-cx,y=rl.y-cyy,al=clamp((VIEW-dz)/40,0,1)*clamp((dz-1.2)/2.4,0,1);flatC('shadow',x,dz,2.5,1.6,.9*al,cyy);
 spr('lika',x,y+Math.sin(L.wheel*.9)*.02,dz,1.8,3.8,al,{k:1,rot:L.lean+(L.wide&&L.slow>0?Math.sin(t*22)*.10:0)});const S2=Math.max(1,dz/26);
 if(L.blink>0&&Math.sin(t*16)>0)spr('dot',x+L.s*.72,y+1.0,dz-.1,.55*S2,.55*S2,al,{c:[1,.68,.15],k:-1});
 if(L.sig>0){const b=Math.sin(t*26)>0?1:.4,s=Math.sign(S.lat-L.lat);spr('spark',x,y+4.0,dz-.1,1.5,1.5,b,{c:[1,.4,.2],k:-1});spr('dot',x+s*.8,y+2.6,dz-.1,.5,.5,b,{c:[1,.4,.2],k:-1})}
 if(S.c1.phone===1){spr('monkey',x+.05,y+1.7,dz-.05,1.35,1.3,al,{rot:Math.sin(t*9)*.10})}
 if(L.boost>0||L.gold>0)for(let i=0;i<5;i++){const u=(t*3+i/5)%1;spr('dot',x+.4,y+.7-u*.3,dz-.1-u*1.3,.36*(1-u),.36*(1-u),.8*(1-u)*al,{c:[.5,1,.85],k:-1})}
 if(dz>40&&!q.o)spr('spark',x,y+4.4,dz,.05*dz*.4,.05*dz*.4,.8,{c:[.55,1,.85],k:-1});
 if(c1CanShove()&&S.c1.shoveCd<=0)spr('ring',x,y+.1,dz-.1,3.9+Math.sin(t*10)*.2,3.9,.75,{c:[1,.62,.85],k:-1})}
function c1Flat(t,cx,cyy,W0){const pl=S.c1.pol;if(pl.on)for(const q of pl.co)if(!q.done)for(let z=q.a+2;z<q.b;z+=4){const dz=z-W0;if(dz<1.5||dz>150)continue;const rl=P.rel(z);flatC('strip',rl.x+q.l*LANE-cx,dz,2.9,3.9,(q.good?.8:.2)+.18*Math.sin(t*9-z*.4),cyy);if(q.good)for(const s of[-1,1])spr('dot',rl.x+q.l*LANE+s*1.55-cx,rl.y-cyy,dz,.22,3.4,.42+.2*Math.sin(t*9-z*.4),{c:[1,.95,.55],k:-1})}}
function c1Front(t,cx,cyy,W0){const c=S.c1,x=S.lat-cx,y=-cyy;if(S.state!=='ride'&&S.state!=='approach')return;
 if(c.draftT>.12||c.draftR>0){const k=Math.min(1,c.draftT/CFG.draftNeed);for(let i=0;i<8;i++){const u=(t*2.2+i/8)%1,s=i%2?1:-1;spr('dot',x+s*(1.0+.25*(i%3)),y+.6+(i%4)*.75,CAM+5-u*6.5,.07,.07+1.1*k,.75*k*(1-u*.5),{c:[.75,.97,1],k:-1,rot:1.35*s*(.4+u*.6)})}}
 const pl=c.pol;if(pl.cop>0){const u=1-pl.cop/1.5,dz=CAM-3.5+sm(0,.35,u)*3.6-sm(.7,1,u)*4,sx=S.lat>1?-2.6:2.6;if(dz>1.4){flatC('shadow',x+sx,dz,2.4,1.5,.8,cyy);spr('cop',x+sx,y,dz,1.85,3.8,clamp((dz-1.4)/2,0,1));const b=Math.sin(t*22)>0;spr('dot',x+sx-.62,y+1.95,dz-.1,.8,.8,b?.9:.2,{c:[.3,.6,1],k:-1});spr('dot',x+sx+.62,y+1.95,dz-.1,.8,.8,b?.2:.9,{c:[1,.3,.35],k:-1})}}}
function c1Gantry(e,dz,x,y,t,cyy){if(dz>128)return;const f=e.f,W=S.cw||1.25,a=clamp((128-dz)/18,0,1)*clamp((dz-7.5)/4,0,1);if(a<=0)return;const u=dz/W,X=clamp(x/dz*W,-.06,.06)*u,w=.93*u,h=w*170/430,yB=.185*u*W/(W*R.w/R.h)-(1-sm(0,1,clamp((128-dz)/18,0,1)))*.25*u,p=S.nextFork===f?(f.pick||1):f.s;
 const Y=yB,top=Y+h*1.02;for(const s of[-1,1]){spr('beam',X+s*.965*u,y,dz+.05,.03*u,top-y+.02*u,a)}spr('beam',X,top-.012*u,dz+.05,1.97*u,.035*u,a);
 for(const s of[-1,1]){const on=p===s,g=on?1.06+.12*Math.max(0,Math.sin(t*6)):.62,k=on?1.02:.97;spr(s<0?'signL':'signR',X+s*.475*u,Y+(1-k)*h*.5,dz,w*k,h*k,a,{c:[g,g,g],k:-1});if(on){const q=(t*1.1)%1;spr('dot',X+s*.475*u+(s<0?-.33:.33)*w+(s*(q-.5))*.12*w,Y+h*(.18+.6*q),dz-.05,.05*w,.05*w,.85*Math.sin(q*3.14)*a,{c:[1,1,.8],k:-1})}}}
