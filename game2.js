/* Часть 2: дорога, генератор мира, физика, события */
const PSTEP=2;
const P={z:0,forks:[],brid:[],cross:[],
 reset(){this.X=[0];this.Y=[0];this.H=[0];this.K=0;this.k0=0;this.k1=0;this.cz=0;this.cn=60;this.sg=Math.random()<.5?1:-1;this.forks=[];this.brid=[];this.cross=[];this.z=0;this.min=0},
 ext(z){const n=Math.ceil(z/PSTEP)+2;while(this.X.length<n){const i=this.X.length,w=i*PSTEP;if(w>=this.cz+this.cn){this.cz=w;this.cn=rnd(95,170);this.k0=this.k1;const q=zoneIdx(routeAt(w));this.sg=-this.sg;this.k1=Math.random()<.16?0:this.sg*rnd(.5,1)*[.0056,.0074,.0116,.0094][q]}
   const k=S&&S.c1?c1Curv(w):lerp(this.k0,this.k1,sm(0,.45,(w-this.cz)/this.cn)),h=this.H[i-1]+k*PSTEP;this.H.push(h);this.X.push(this.X[i-1]+h*PSTEP);const a=sm(40,160,w);this.Y.push(a*(4.4*Math.sin(w/44)+3.2*Math.sin(w/79+1)-2.6))}},
 off(d){return d<=0?0:d<60?.35*d*d/120:.35*(d-30)},doff(d){return d<=0?0:d<60?.35*d/60:.35},
 raw(A,z){if(z<0)return A===this.X?this.H[0]*z:A[0];const f=z/PSTEP,i=f|0;if(i+1>=A.length)this.ext(z+20);return A[i]+(A[i+1]-A[i])*(f-i)},
 px(z){let x=this.raw(this.X,z);for(const f of this.forks)if(f.s)x+=f.c1?c1At(f.G,f,z):f.s*this.off(z-f.z);return x},ph(z){let h=this.raw(this.H,z);for(const f of this.forks)if(f.s)h+=f.c1?c1At(f.H,f,z):f.s*this.doff(z-f.z);return h},py(z){return this.raw(this.Y,z)},
 frame(z){this.z=z;this.x0=this.px(z);this.h0=this.ph(z);this.y0=this.py(z)},
 rel(z){return{x:this.px(z)-this.x0-this.h0*(z-this.z),y:this.py(z)-this.y0}},
 br(b,f,z){if(!b||!f)return 0;if(f.c1)return c1Br(b,f,z);const o=this.off(z-f.z);return !f.s?b*o:b===f.s?0:-2*f.s*o},
 act(){const f=this.forks[this.forks.length-1];if(f&&f.c1)return f.z-this.z<VIEW+10&&(!f.s||this.z<f.end+12)?f:null;return f&&f.z-this.z<VIEW+10&&this.z-f.z<170?f:null}};
/* ---------- состояние заезда ---------- */
let S=null,UI={state:'menu'};
const zoneIdx=r=>{if(S&&S.c1)return c1ZoneI();if(S&&S.endless)r=r%3000;for(let i=3;i>0;i--)if(r>=ZB[i])return i;return 0};
function zoneMix(r){if(S&&S.c1)return c1Bg();if(S&&S.endless)r=((r%3000)+3000)%3000;for(let i=1;i<4;i++){const t=sm(ZB[i]-65,ZB[i]+65,r);if(t>0&&t<1)return[i-1,i,t]}if(S&&S.endless&&(r>2935||r<65)){const t=r>2935?sm(2935,3065,r):sm(-65,65,r);return[3,0,t]}const i=zoneIdx(r);return[i,i,0]}
function routeAt(z){if(!S)return z;let r=S.route,c=S.z;const f=S.branch;if(f&&z>c){const e=Math.min(z,f.end);if(e>c){r+=(e-c)*f.rate;c=e}}return r+(z-c)}
function newRun(level,endless,o){const L=LEVELS[level-1];S={L,level,endless,t:0,z:0,route:0,lat:0,lane:0,latV:0,v:0,lives:5,energy:100,score:0,money:0,items:0,combo:0,streak:0,maxCombo:1,inv:0,shield:0,magnet:0,boost:0,ent:[],fx:{},evT:0,evQ:[],evN:0,gen:{z:-16,row:{0:endless?150:120,'-1':0,'1':0},sc:0,lastFood:0,lastMed:0,lastRare:rnd(300,700),lastPad:200,stat:[]},lastLane:0,laneT:-9,slow:0,shake:0,flash:0,state:'ride',branch:null,forkDone:0,cafe:0,signs:{},part:[],revived:0,hits:0,near:0,lean:0,camX:0,yaw:0,wheel:0,rain:0,tired:0,chase:null,call:null,food:0,coll:0,tw:0,mount:0,cd:0,zoneSeen:-1,forkAt:endless?[1100]:[880+rnd(120)],dead:0,h:0,bz:0};P.reset();if(level===1&&!endless)c1Init(o||{});P.ext(S.c1?300:400);while(S.gen.z<VIEW)genSlot();P.frame(0);return S}
/* ---------- генератор ---------- */
const add=e=>(S.ent.push(e),e);
const OBS={cone:{w:1.7,h:2.1,sp:'cone',n:'дорожный конус'},bar:{w:3.1,h:2.1,sp:'barrier',n:'дорожные работы'},pud:{flat:1,sp:'puddle',w:3,h:2.4,n:'лужа'},tour:{w:1.95,h:2.95,sp:'tourist',n:'турист',walk:1},surf:{w:1.9,h:3.2,sp:'surfer1',n:'сёрфер',walk:1},bike:{w:1.75,h:3.5,sp:'biker',n:'скутер',k:.3},car:{w:3.05,h:2.7,sp:'car1',n:'машина',k:.3},truck:{w:3.15,h:3.35,sp:'truck',n:'грузовик',k:.24},monk:{w:2.5,h:2.45,sp:'monkey',n:'обезьяна'}};
const ZOBS=[['cone','cone','tour'],['tour','bike','bike','bar','car','cone'],['monk','pud','pud','bike','monk','cone'],['car','bike','truck','surf','bike','car']];
function obstacle(t,lane,z,b,f){const o=OBS[t],e={ty:'o',t,z,ze:z,lane,lat:lane*LANE,b,f,w:o.w,h:o.h,sp:o.sp,k:o.k||0,n:o.n,ph:rnd(9)};if(t==='bike')e.sp=pick(['biker','biker','biker2','biker3']);if(t==='car')e.sp=pick(['car1','car3']);if(t==='surf')e.sp=pick(['surfer1','surfer2']);if(o.walk)e.dir=lane<=0?-1:1;return add(e)}
const PICK={latte:{s:'p_latte'},croissant:{s:'p_croissant'},coconut:{s:'p_coconut'},money:{s:'p_money'},wifi:{s:'p_wifi'},med:{s:'p_med'},magnet:{s:'p_magnet'},figma:{s:'p_figma'}};
function pickup(t,lane,z,b=0,f=null,o={}){return add({ty:'p',t,z,lane,lat:lane*LANE,b,f,sp:o.sp||PICK[t].s,ph:rnd(6),...o})}
function genRow(b,f,zr){if(S.ent.some(e=>e.ty==='o'&&Math.abs(e.ze-zr)<20&&(e.b===b||!e.b||!b)))return 20;const g=S.gen,r=routeAt(zr),q=zoneIdx(r),hard=S.L.hard+(S.endless?Math.min(1.2,r/5000):0),danger=f&&f.id&&((f.s?f.s:b)===-1)&&zr>f.z,safe=f&&((f.s?f.s:b)===1)&&zr>f.z;
 let gap=[52,38,37,35][q]*(1-hard*.16);if(danger)gap*=.8;if(safe)gap*=1.55;if(!S.endless&&r<130)gap=40;
 const lanes=[-1,0,1].sort(()=>Math.random()-.5),two=Math.random()<([.0,.34,.34,.42][q]+hard*.2+(danger?.28:0)-(safe?.3:0)),t0=pick(ZOBS[q]);g.stat=g.stat.filter(s=>s.z>zr-86);
 const put=(t,l)=>{const o=OBS[t];if(o.k&&g.stat.some(s=>s.l===l&&s.b===b))t=q===2?'pud':q===3?'surf':'cone';if(!OBS[t].k)g.stat.push({z:zr,l,b});obstacle(t,l,zr,b,f)};
 let free;if(two){let t1=pick(ZOBS[q]);if(OBS[t0].k&&OBS[t1].k)t1=q===3?'surf':'cone';if(t0==='bar'||t1==='bar'){const s=pick([-1,1]);put('bar',0);put('bar',s);free=[-s];if(q===1)add({ty:'s',sp:'signWork',z:zr-20,lat:s*7.4,w:3.6,h:3,b,f})}else{put(t0,lanes[0]);put(t1,lanes[1]);free=[lanes[2]]}}else{put(t0,lanes[0]);free=[lanes[1],lanes[2]]}
 const fl=pick(free),z2=zr+gap*.5,meter=zr;
 // питание, помощь и бонусы
 if(meter-g.lastFood>105+(S.energy>70?25:0)-(S.energy<40?30:0)){g.lastFood=meter;pickup(pick(['latte','latte','croissant','croissant','coconut']),fl,z2,b,f)}
 else if(S.lives<5&&meter-g.lastMed>520){g.lastMed=meter;pickup('med',fl,z2,b,f)}
 else if(meter-g.lastRare>(danger?200:850)){g.lastRare=meter;const i=Math.random()*5|0;pickup('money',fl,z2,b,f,{t:'rare',sp:'p_c'+i,ci:i})}
 else if(Math.random()<.15)pickup(pick(['magnet','wifi']),fl,z2,b,f);
 else if(meter-g.lastPad>(safe?110:330)&&!danger&&r>200){g.lastPad=meter;add({ty:'pad',z:zr+13,lane:fl,lat:fl*LANE,b,f});for(let i=0;i<5;i++)pickup('money',fl,zr+24+i*7,b,f);return gap+70}
 else{const n=q===0?3:pick([2,3,3]),ln=fl;for(let i=0;i<n;i++)pickup('money',ln,zr+(i-(n-1)/2)*5.2+(gap>44?gap*.5:0),b,f)}
 return gap}
const SC=(sp,lat,z,w,h,b,f,o)=>add({ty:'s',sp,lat,z,w,h,b,f,...o});
const scenery2=(z,s,b,f,q)=>scenery(z,s,b,f,q);
function scenery(z,side,b,f,q0){const r=routeAt(z);let[a,c,t]=zoneMix(r);const q=q0!==undefined?q0:Math.random()<t?c:a,s=side,g=S.gen,R=Math.random();const n=g.sc;
 const br=P.brid.some(x=>z>x.a-7&&z<x.b+7),cr=P.cross.some(x=>z>x-7&&z<x+15);if(br){if(R<.4)SC('palm',s*rnd(26,34),z,8,8.6,b,f);return}if(cr){if(R<.5)SC('pole',s*8.6,z-5,3,8.6,b,f);return}
 const palm=(d=rnd(9.5,12))=>{const k=rnd(.85,1.15);SC('palm',s*d,z+rnd(-2,2),7.4*k,8*k,b,f,{sh:1,flip:Math.random()<.5})};
 if(q===0){if(n%2===(s>0?1:0)&&n%4<2)SC(pick(['villa1','villa2']),s*rnd(16.5,18.5),z+3,12.5,8.6,b,f,{sh:1});else if(R<.55)palm(rnd(10.5,13));else if(R<.75)SC('bougain',s*10.2,z,4.6,2.9,b,f,{sh:1});else SC('frangi',s*10.5,z,4.4,2.6,b,f);if(n%5===2)SC('penjor',s*8.2,z,3.6,8.4,b,f,{flip:s>0})}
 else if(q===1){if(n%3!==2)SC(pick(['shop1','shop2','shop3','warung']),s*14,z+3,10.6,8.4,b,f,{sh:1});else palm(rnd(9.4,11));if(n%5===(s>0?1:3))SC('pole',s*8.4,z-3,3,8.8,b,f,{flip:s>0});if(R<.24)SC('parked',s*8.8,z-3.5,4.6,2.6,b,f,{sh:1});else if(R<.5)add({ty:'amb',sp:pick(['tourist','surfer1','surfer2']),lat:s*6.6,z,w:1.8,h:2.75,b,f,ph:rnd(9),dir:pick([-1,1])})}
 else if(q===2){if(n%9===4)SC('meru',s*15,z+3,6.6,11.6,b,f,{sh:1});else if(n%9===(s>0?0:7))SC('gate',s*13.6,z+2,8.6,8.4,b,f,{sh:1});else if(R<.34)palm();else if(R<.5)SC('banana',s*rnd(9.5,11),z,5,6.3,b,f,{sh:1});else if(R<.62)SC('hut',s*rnd(16,19),z+2,8.6,7,b,f,{sh:1});else SC('fern',s*9.2,z,3.9,2.8,b,f);SC('rice',s*11.8,z+1,4.6,2,b,f);SC('rice',s*16.4,z-1,4.6,2,b,f)}
 else if(s<0){if(n%3===0)SC(pick(['warung','shop1','hut']),s*14.4,z+3,10.4,8.6,b,f,{sh:1});else if(R<.7)palm();else SC('frangi',s*10,z,4.4,2.6,b,f)}
 else{if(R<.3)palm(rnd(9,10.4));else if(R<.62)SC('umbrella',rnd(12.5,16),z,6.2,4.9,b,f,{sh:1});else if(R<.8)SC(pick(['surfer1','surfer2']),rnd(10,18),z,2,3.4,b,f,{sh:1});if(n%4===1)SC('boat',rnd(27,38),z+4,8,4.6,b,f,{bob:1});if(n%6===2)add({ty:'s',sp:pick(['surfer1','surfer2']),lat:rnd(24,30),z,w:1.9,h:3.2,b,f,wave:1,ph:rnd(9)})}}
function genSlot(){if(S.c1)return c1Slot();const g=S.gen,z=g.z;P.ext(z+40);const r=routeAt(z),q=zoneIdx(r),end=S.endless?1e9:S.L.len;g.sc++;
 // развилки по расписанию
 if(S.forkAt.length&&r>=S.forkAt[0]&&!P.act()){S.forkAt.shift();if(S.endless)S.forkAt.push(r+1500);else if(r>2150)S.forkAt=[];if(S.endless||r<2150)makeFork(z+48)}
 const f=P.forks[P.forks.length-1],live=f&&z>f.z-44&&z<f.end0?f:null,nearFork=live&&z<f.z+50;
 // мосты и перекрёстки
 if(!live&&z>90&&r<end-420){if(q===2&&z-(g.lb||0)>210&&r%3000>1380&&r%3000<2200){g.lb=z;const a=Math.ceil(z/8)*8+32;P.brid.push({a,b:a+24})}if(q===1&&z-(g.lc||0)>230&&r%3000>560&&r%3000<1200){g.lc=z;P.cross.push(Math.ceil(z/8)*8+32)}}
 if(!S.endless){if(!S.cafe&&r>=end-20){S.cafe=z+(end-r)}
  for(const[at,sp,w,h]of[[500,'signZ1',5.4,3.5],[1300,'signZ2',5.4,3.5],[2300,'signZ3',5.4,3.5],[end-300,'sign300',6.4,4.2],[end-150,'sign150',6.4,4.2],[end-50,'sign50',7,4.4]])if(!S.signs[at]&&r>=at){S.signs[at]=1;SC(sp,at===end-50?8.2:-8.6,z,w,h,0,null,{sh:1});if(at>=end-300&&at<end-50)SC(sp,8.6,z,w,h,0,null,{sh:1})}}
 const cz=S.cafe||(r>end-45?z+end-r:0),nearCafe=cz&&z>cz-24&&z<cz+44;
 if(g.sc%2===0)for(const s of[-1,1]){if(nearCafe&&s>0)continue;if(live&&z>f.z-6){if(!f.s){SC2(z,s,f)}else scenery(z,s,f.s,f)}else scenery(z,s,0,null)}
 if(cz&&!S.cafeBuilt&&z>=cz-4){S.cafeBuilt=1;SC('cafe',16.2,cz+8,17.6,11,0,null,{cafe:1});SC('parked',21.5,cz+1.5,5.4,3,0,null,{sh:1});SC('parked',22,cz-7,5.4,3,0,null,{sh:1});SC('palm',26.5,cz+7,7.6,8.2,0,null,{sh:1});SC('penjor',6.9,cz+6,4,9.2,0,null);SC('bougain',27,cz-3,4.6,2.9,0,null)}
 // стенки и перила
 if(!live){if(q===0&&!nearCafe&&r>12&&r<450&&g.sc%6!==0)for(const s of[-1,1])add({ty:'w',sp:'wall_villa',z,lat:s*8.6,h:1.7})}for(const b of P.brid)if(z>=b.a&&z<b.b)for(const s of[-1,1])add({ty:'w',sp:'wall_rail',z,lat:s*7.8,h:1.5});
 // препятствия
 if(!nearFork&&r<end-190){const bs=live&&z>f.z?(f.s?[f.s]:[-1,1]):[0];for(const b of bs){if(g.row[b]===undefined||g.row[b]<z-60)g.row[b]=z+4;while(g.row[b]<=z){const zr=g.row[b],nb=live&&f.s?0:b;if(nb===0)g.row[0]=zr;const st=genRow(live?b:0,live||null,zr);g.row[b]=zr+st;if(live&&f.s)g.row[0]=g.row[b]}}}else{g.row[0]=Math.max(g.row[0],z+6);if(live){g.row[-1]=Math.max(g.row[-1]||0,f.z+52);g.row[1]=Math.max(g.row[1]||0,f.z+58)}}
 g.z+=4}
function SC2(z,s,f){scenery(z,s,s,f);const d=2*P.off(z-f.z);if(d>26&&Math.random()<.8)add({ty:'s',sp:pick(['palm','fern','banana','palm']),lat:-s*(9+rnd(3)),z,w:6.5,h:7,b:s,f})}
function makeFork(z){z=Math.round(z/2)*2;const f={id:Math.random(),z,s:0,end0:z+280};P.forks.push(f);add({ty:'gantry',z:z+6,lat:0,f});for(const q of[-44,-20])for(const l of[-1,0,1])add({ty:'deco',sp:l<0?'arrL':'arrR',z:z+q,lat:l*LANE,w:2.2,d:9});S.nextFork=f;return f}
/* ---------- эффекты ---------- */
function sfx(n){AU.play(n)}
function fx(id,name,dur,color){S.fx[id]={name,t:dur,d:dur,c:color}}
const fxOn=id=>S.fx[id]&&S.fx[id].t>0;
function burst(lat,y,z,n,c,sp='dot',v=5){if(S.part.length>150)return;for(let i=0;i<n;i++)S.part.push({lat,y,z,a:rnd(-v,v),b:rnd(1,v*1.2),c:rnd(-v*.5,v*.5),l:rnd(.35,.8),m:.8,col:c,sp,s:rnd(.16,.42)})}
function hurt(e){if(S.inv>0||S.dead)return false;if(S.shield>0){S.shield=0;S.inv=1.2;delete S.fx.wifi;sfx('power');floatT('ЩИТ СПАС','#6ff0e4');burst(S.lat,2,S.z+1,16,[.3,.95,1]);return false}
 S.lives--;S.hits++;S.inv=S.c1?CFG.inv:2;S.slow=.7;S.shake=.5;S.flash=.18;S.combo=0;S.streak=0;sfx('hit');buzz(60);burst(S.lat,1.5,S.z+1,14,[1,.6,.25]);floatT('−1 СЕРДЦЕ','#ff7a8a');HUD.hit(S.lives);S.lastHit=e?e.n:'';
 if(S.lives<=0){lose('crash',e?'Столкновение: '+e.n:'');return true}return true}
const buzz=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
function eat(e){const t=e.t;if(S.c1)c1Eat(e);S.items++;S.streak++;const old=mult();S.combo=Math.min(16,S.combo+1);const m=mult();S.maxCombo=Math.max(S.maxCombo,m);if(m>old){floatT('КОМБО x'+m,'#ffd34d');sfx('power')}let pts=50,txt='',col='#ffe07a';const en=n=>{S.energy=Math.min(100,S.energy+n);txt='+'+n+'% ЭНЕРГИИ';col='#6ff0e4';HUD.en();sfx('eat')};
 if(t==='latte')en(10);else if(t==='croissant')en(20);else if(t==='coconut')en(30);
 else if(t==='money'){const v=(S.branch&&S.branch.s===-1&&S.z<S.branch.end?20:10);S.money+=v;txt='+$'+v;col='#8bea6a';sfx('coin')}
 else if(t==='med'){if(S.lives<5){S.lives++;HUD.up(S.lives-1);txt='+1 СЕРДЦЕ'}else{S.money+=50;txt='+$50'}col='#ff8a9a';sfx('heart')}
 else if(t==='wifi'){const w=S.c1?CFG.wifi:6;S.shield=w;fx('wifi','Защитный Wi-Fi',w,'#38cdf0');txt='ЩИТ '+w+' с';sfx('power')}
 else if(t==='magnet'){S.magnet=8;fx('mag','Магнит для денег',8,'#ff8a4a');txt='МАГНИТ 8 с';sfx('power')}
 else if(t==='figma'){S.money+=150;pts=300;txt='ИСХОДНИКИ СДАНЫ +$150';col='#c79bff';sfx('rare');S.ev=null;delete S.fx.figma}
 else if(t==='rare'){SAVE.col[e.ci]++;S.coll++;save();S.money+=100;pts=500;txt=COLL[e.ci]+' +$100';col='#ff9ade';sfx('rare')}
 S.score+=pts*m;floatT(txt,col);burst(S.lat,2,S.z+1,6,[1,.9,.4],'spark',3)}
const mult=()=>Math.min(5,1+(S.combo/3|0));
/* ---------- сообщения заказчика ---------- */
const EV={
 edits:{t:'Тут буквально пара правок',e:'Скорость x2 на 5 секунд',go(){fx('edits','Пара правок: скорость x2',5,'#ff7a4a');thin(2);sfx('boost')}},
 invert:{t:'А можно вернуть как было?',e:'Руль наоборот на 5 секунд',go(){fx('invert','Руль наоборот',5,'#c79bff');thin(2)}},
 call:{t:'Давайте созвонимся',e:'Успей до контрольной точки!',go(){const d=clamp(S.v*12,210,260);S.call={z:S.z+d,t:d/15.5+2.5};S.call.d=S.call.t;add({ty:'arch',sp:'arch',z:S.call.z,lat:0,w:16.4,h:7.8,b:0})}},
 paid:{t:'Оплатил',e:'Денежный дождь!',go(){fx('paid','Денежный дождь',6,'#8bea6a');thin(2);sfx('rare')}},
 canva:{t:'Мы решили сделать дизайн сами в Canva',e:'Режим ярости: круши всё',go(){fx('rage','Ярость: неуязвимость',7,'#ff4a6a');sfx('boost')}},
 figma:{t:'А исходники можно?',e:'Поймай папку Figma на дороге',go(){S.ev=pickup('figma',pick([-1,0,1]),S.z+100,0,null,{fig:1});fx('figma','Поймай папку Figma',9,'#b07aff')}},
 logo:{t:'Сделай логотип побольше',e:'Все предметы больше на 8 секунд',go(){fx('logo','Логотип побольше',8,'#ffd34d');sfx('power')}},
 tz:{t:'У нас поменялось ТЗ',e:'Впереди новая развилка',go(){regen(150,z=>makeFork(z));S.flash=.12;S.shake=.35;S.glitch=.5}},
 slow:{t:'Давайте после праздников',e:'Время замедляется на 6 секунд',go(){fx('slow','После праздников: время медленнее',6,'#6ff0e4');sfx('low')}}};
// перестроить дальний участок (новая развилка из-за ТЗ)
function regen(d,mk){const z=Math.ceil((S.z+d)/8)*8,cut=z-44;S.ent=S.ent.filter(e=>(e.ze||e.z)<cut||e.ty==='arch'||e.t==='figma');P.brid=P.brid.filter(b=>b.b<cut);P.cross=P.cross.filter(c=>c<cut);S.gen.z=Math.ceil(cut/4)*4;S.gen.row={0:cut+60,'-1':0,'1':0};S.gen.stat=[];mk(z)}
function thin(n){const by={};for(const e of S.ent)if(e.ty==='o'&&e.ze-S.z>75)by[e.ze]=1;Object.keys(by).map(Number).sort((a,b)=>a-b).forEach((z,i)=>{if(i%n)S.ent=S.ent.filter(e=>!(e.ty==='o'&&e.ze===z))})}
function canEvent(){const f=P.act();return S.state==='ride'&&!S.call&&!S.chase&&!S.ev&&!S.tired&&!Object.keys(S.fx).some(k=>k!=='wifi'&&k!=='mag')&&!(f&&f.z-S.z>-60)&&!(S.branch&&S.branch.end-S.z>0&&0)&&(S.endless||S.route<S.L.len-560)}
function fire(id){const E=EV[id];S.evN++;sfx('msg');showMsg(E.t,E.e);E.go()}
function nextEvent(){if(!S.evQ.length){const a=['invert','call','paid','canva','figma','logo','tz','slow'].sort(()=>Math.random()-.5);S.evQ=S.evN?a.concat('edits'):['edits',...a]}
 for(let i=0;i<S.evQ.length;i++){const id=S.evQ[i];if(id==='tz'&&((!S.endless&&S.route>2050)||S.branch&&S.branch.end>S.z||(S.forkAt[0]&&S.forkAt[0]-S.route<420)))continue;if(id==='call'&&!S.endless&&S.route>2150)continue;S.evQ.splice(i,1);return fire(id)}}
/* ---------- управление ---------- */
function steer(d){if(!S||UI.paused||S.dead||!['ride','approach'].includes(S.state)||S.cd>0&&S.mount)return;if(fxOn('invert'))d=-d;const n=clamp(S.lane+d,-1,1);if(n===S.lane){S.bump=d*.12;return}S.lastLane=S.lane;S.laneT=S.t;S.lane=n;sfx('lane');if(S.c1&&S.c1.draftR>0&&S.c1.draftT>=CFG.draftNeed*.8){S.draft=CFG.draftT;S.c1.draftR=S.c1.draftT=0;S.c1.drafts=(S.c1.drafts||0)+1;floatT('РЫВОК ИЗ СЛЕДА','#c8f4ff');sfx('boost')}}
/* ---------- шаг симуляции ---------- */
function step(dt0){const ts=fxOn('slow')?.55:1,dt=dt0*ts;S.t+=dt0;S.tw+=dt;
 if(S.cd>0){const a=Math.ceil(S.cd/.6);S.cd-=dt0;const b=Math.ceil(S.cd/.6);if(a!==b){big(b>0?b:'ПОЕХАЛИ');sfx(b>0?'tick':'go');if(b<=0)setTimeout(()=>big(''),550)}}
 const ride=S.state==='ride'||S.state==='approach',moving=ride&&!(S.cd>0)&&!S.dead&&!S.tired;
 // скорость
 const q=zoneIdx(S.route);let v=moving?[18.5,19.8,19.4,20.6][q]*(1+S.L.hard*.12)+(S.endless?Math.min(9,S.route/700):0):0;
 const left=S.endless?1e9:S.L.len-S.route;if(S.c1)v=moving?c1Speed():0;else if(moving){if(S.energy<25)v*=.72;if(fxOn('edits'))v*=2;if(S.boost>0)v*=1.5;if(S.slow>0)v*=.5;if(S.state==='approach')v=Math.min(v,lerp(10,17,clamp((left-20)/110,0,1)))}
 S.slow=Math.max(0,S.slow-dt0);if(ride||S.dead)S.v+=(v-S.v)*Math.min(1,dt0*(v>S.v?2.6:4));
 if(S.swoop>0)S.swoop=Math.max(0,S.swoop-dt0/1.7);if(S.state==='turn'||S.state==='enter'||S.state==='park'){if(S.c1)c1Park(dt0);return finishStep(dt0)}
 const z0=S.z;S.z+=S.v*dt/(S.c1?1-c1Cur()*clamp(S.lat,-4,4):1);S.wheel+=S.v*dt;const rate=S.branch&&S.z<S.branch.end?S.branch.rate:1;S.route+=S.v*dt*rate;S.score+=S.v*dt*mult()*.5;
 while(S.gen.z<S.z+VIEW)genSlot();
 // боковое движение: полоса занимает ~0,17 с
 const tx=S.lane*LANE,k=1-Math.exp(-dt0*CFG.laneRate),ol=S.lat;S.lat+=(tx-S.lat)*k+(S.bump||0);S.bump=0;const lv=(S.lat-ol)/Math.max(dt0,.001);S.lean+=(clamp(lv*.019,-.42,.42)+clamp(P.raw(P.H,S.z+6)-P.raw(P.H,S.z),-.05,.05)*2.2-S.lean)*Math.min(1,dt0*13);S.latV=lv;S.camX+=(S.lat*.5-S.camX)*(1-Math.exp(-dt0*6));
 // таймеры
 for(const n of['inv','shield','magnet','boost','flash'])S[n]=Math.max(0,S[n]-(n==='flash'?dt0:dt));S.shake=Math.max(0,S.shake-dt0);S.glitch=Math.max(0,(S.glitch||0)-dt0);
 for(const id in S.fx){const f=S.fx[id];f.t-=dt0;if(f.t<=0){delete S.fx[id];if(id==='figma'&&S.ev){S.ev=null;floatT('ИСХОДНИКИ УПУЩЕНЫ','#ff86bd')}}}
 if(moving){S.energy-=dt*(S.c1?.62:S.L.hard*.12+.92);if(S.energy<25&&!S.warn){S.warn=1;sfx('low');floatT('МИСА УСТАЛА','#ff9a7a')}if(S.energy>30)S.warn=0;if(S.energy<=0){S.energy=0;if(!S.c1){S.tired=1;sfx('low')}}}
 if(S.tired&&S.v<.6&&!UI.offer&&!S.dead){UI.offer=1;if(S.revived)lose('energy','Энергия закончилась');else offerEnergy()}
 // развилка
 const f=S.nextFork;if(f){const d=f.z-S.z;if(d<150&&d>0){f.pick=S.lane<0?-1:1}if(d<=0&&f.c1)c1Choose(f);else if(d<=0){f.s=f.pick||1;f.rate=f.s<0?1.25:.75;f.end=f.z+FORK_ROUTE/f.rate;S.branch=f;S.nextFork=null;S.forkDone++;S.gen.row[0]=S.gen.row[f.s]||S.gen.z;floatT(f.s<0?'РЫНОК: ДЕНЬГИ ×2':'РИСОВЫЕ ПОЛЯ: УСКОРЕНИЯ',f.s<0?'#ffc45a':'#6ff0e4');S.ent=S.ent.filter(e=>!(e.ty!=='s'&&e.b&&e.f===f&&e.b!==f.s))}}
 // созвон
 if(S.call){S.call.t-=dt0*ts;if(S.z>=S.call.z){S.call=null;S.score+=400*mult();S.money+=50;floatT('НА СВЯЗИ! +$50','#8bea6a');sfx('win')}else if(S.call.t<=0&&!S.dead){S.call=null;lose('call','Не успела к контрольной точке')}}
 // события
 if(!S.c1&&ride&&!(S.cd>0)){S.evT+=dt0;if(S.evT>(S.evN?12.5:10)&&S.route>(S.endless?150:210)&&canEvent()&&!S.dead){S.evT=0;nextEvent()}}
 if(fxOn('paid')&&(S.payT=(S.payT||0)-dt0)<0){S.payT=.17;const lst=S.c1&&S.fx.paid.t<.34&&!S.c1.lc;if(lst)S.c1.lc=1;pickup('money',lst?S.lane:pick([-1,0,1]),S.z+(lst?24:rnd(26,58)),0,null,{fall:rnd(9,14),mini:!lst,last:lst})}
 if(S.chase)chaseStep(dt,dt0);
 // объекты
 for(const e of S.ent){if(e.dead)continue;if(e.k&&!e.fly)e.z=e.ze-e.k*(e.ze-S.z);if(e.ty==='amb')e.z+=e.dir*1.3*dt;
  if(e.dir&&e.ty==='o'&&!e.fly){const d=e.ze-S.z;e.lat=e.lane*LANE+e.dir*clamp((d-14)*.045,0,3.2)}
  if(e.fall>0)e.fall=Math.max(0,e.fall-15*dt);
  if(e.fly){e.z+=e.vz*dt;e.lat+=e.vx*dt;e.y=(e.y||0)+e.vy*dt;e.vy-=26*dt;e.spin=(e.spin||0)+dt*9*Math.sign(e.vx);if(e.y<-2)e.dead=1;continue}
  if(e.ty==='s'||e.ty==='w'||e.ty==='amb'||e.ty==='arch'||e.ty==='deco'||e.ty==='gantry'||e.ty==='client'||e.lock||(e.hurt&&S.lives>=5))continue;if(e.ty==='gold'){if(!e.used&&e.z<S.z){e.used=1;c1Gate(e)}continue}
  const ec=e.b?P.br(e.b,e.f,e.z):0,d=e.z-S.z,dl=e.lat+ec-S.lat;
  if(e.ty==='p'){if(fxOn('logo'))e.big=Math.min(1,(e.big||0)+dt0*5);else if(e.big)e.big=Math.max(0,e.big-dt0*4);
   if(e.fig&&d<70&&d>16){e.sw=(e.sw||0)+dt;if(e.sw>1.5){e.sw=0;e.lane=clamp(e.lane+pick([-1,1]),-1,1)}e.lat+=(e.lane*LANE-e.lat)*Math.min(1,dt*7)}
   if(S.magnet>0&&e.t==='money'&&d<26&&d>-1){e.lat+=(S.lat-ec-e.lat)*Math.min(1,dt*9);if(d<16)e.z-=14*dt}
   if(d<1.1&&d>-1.6&&Math.abs(dl)<(e.big?2.6:1.75)&&(e.fall||0)<3){e.dead=1;eat(e)}else if(d<-1.7&&!e.miss){e.miss=1;if(e.fig&&S.ev===e){S.ev=null;delete S.fx.figma;floatT('ИСХОДНИКИ УПУЩЕНЫ','#ff86bd')}}}
  else if(e.ty==='pad'){if(d<.5&&d>-2.5&&Math.abs(dl)<1.7&&!e.used){e.used=1;const bt=S.c1?CFG.boostT:2.6;S.boost=bt;fx('boost','Ускорение',bt,'#ffb02a');sfx('boost');floatT('ТУРБО!','#ffb02a')}}
  else if(e.ty==='o'){if(d<.7&&d>-(1+S.v*dt)&&!e.done){if(Math.abs(dl)<1.62){e.done=1;
     if(fxOn('rage')&&S.c1&&(OBS[e.t].walk||e.k||e.t==='monk')){}
     else if(fxOn('rage')){knock(e);S.score+=120*mult();floatT('+'+120*mult(),'#ff7a5a');sfx('hit');S.shake=.18}
     else if(S.inv<=0&&!(S.c1&&c1Hit(e))){const real=hurt(e);if(!S.c1&&e.t==='monk'&&real&&!S.dead&&!S.chase)steal(e);else if(e.t!=='pud'&&!OBS[e.t].k&&e.t!=='bar'&&e.t!=='monk'&&e.t!=='cart'&&!(S.c1&&OBS[e.t].walk))knock(e)}}
    else if(d<0){e.done=1;if(e.t!=='pud'&&S.lastLane===e.lane&&S.t-S.laneT<.62&&Math.abs(dl)<4){S.near++;S.score+=150*mult();S.money+=10;floatT('ОПАСНЫЙ ОБГОН +$10','#ffb0e0');sfx('near')}}}}}
 S.ent=S.ent.filter(e=>!e.dead&&e.z>S.z-9);P.brid=P.brid.filter(b=>b.b>S.z-20);P.cross=P.cross.filter(c=>c>S.z-20);
 for(const p of S.part){p.l-=dt;p.lat+=p.a*dt;p.y+=p.b*dt;p.z+=(p.c+S.v*.55)*dt;p.b-=12*dt}S.part=S.part.filter(p=>p.l>0);
 // зоны, погода
 const zi=zoneIdx(S.route);if(zi!==S.zoneSeen){S.zoneSeen=zi;zoneT(S.L.zones[zi].name);AU.mode='z'+zi}const[za,zb,zt]=zoneMix(S.route),rt=S.c1?S.c1.rain||0:(za===2?1-zt:0)+(zb===2?zt:0);S.rain+=((rt>.5?1:0)-S.rain)*Math.min(1,dt0*.7);
 // финишная прямая
 if(S.c1){if(ride&&!S.dead)c1Step(dt,dt0,z0)}else if(!S.endless&&!S.dead){if(S.state==='ride'&&left<=150){S.state='approach';for(const k of['edits','invert','slow','rage'])delete S.fx[k];S.ent=S.ent.filter(e=>e.ty!=='o'||e.z<S.z+20);zoneT('КАФЕ РЯДОМ');sfx('wifi')}
  if(S.state==='approach'&&S.cafe&&S.cafe-S.z<21){S.state='turn';S.u=0;S.f0={z:S.z,lat:S.lat,v:S.v};S.lane=1;S.fx={};HUD.refresh()}}}
function knock(e){e.fly=1;e.vz=S.v*1.3+6;e.vx=(e.lat-S.lat||rnd(-1,1))*4+rnd(-3,3);e.vy=rnd(7,12);burst(e.lat,1.5,e.z,8,[1,.85,.5])}
/* обезьяна убегает с телефоном, её нужно догнать */
function steal(e){e.dead=1;sfx('monkey');S.chase={t:15,d:15,z:S.z+40,lane:pick([-1,0,1]),lat:0,sw:1.8};showMsg('Обезьяна украла телефон!','Догони её за 15 секунд','monkey');floatT('ТЕЛЕФОН!','#ff9a5a')}
function chaseStep(dt,dt0){const c=S.chase;c.t-=dt0;c.sw-=dt;const gap=c.z-S.z;c.z+=(S.v-(gap>7?5.6:3.6))*dt;if(c.sw<=0&&gap>8){c.sw=rnd(1.5,2.3);c.lane=c.lane===0?pick([-1,1]):0}c.lat+=(c.lane*LANE-c.lat)*Math.min(1,dt*6);if(gap<1.2&&Math.abs(c.lat-S.lat)<1.9){S.chase=null;S.score+=500*mult();S.money+=80;floatT('ТЕЛЕФОН ВЕРНУЛСЯ +$80','#8bea6a');sfx('win');burst(S.lat,2,S.z+2,18,[1,.8,.3],'spark')}else{if(gap<-.5){c.z=S.z+13;c.sw=1.6}if(c.t<=0&&!S.dead){S.chase=null;lose('phone','Телефон остался у обезьяны')}}}
/* ---------- поворот, парковка, вход ---------- */
function finishStep(dt){const f=S.f0,zE=S.cafe-1.2,xE=13;S.inv=0;S.shake=0;for(const p of S.part)p.l-=dt;S.part=S.part.filter(p=>p.l>0);
 if(S.state==='turn'){S.u+=dt/3.3;const u=clamp(S.u,0,1),e=1-Math.pow(1-u,1.9),ol=S.lat,oz=S.z,X=sm(.08,.92,e);S.z=f.z+(zE-f.z)*e;S.lat=lerp(f.lat,xE,X);S.wheel+=Math.hypot(S.z-oz,S.lat-ol);S.v=Math.hypot(S.z-oz,S.lat-ol)/Math.max(dt,.001);const l=(S.lat-ol)/Math.max(dt,.001);S.lean+=(clamp(l*.042,-.3,.34)*(1-sm(.75,1,u))-S.lean)*Math.min(1,dt*7);S.yaw+=(sm(.05,.4,u)*(1-sm(.55,1,u))*.16-S.yaw)*Math.min(1,dt*5);S.camX+=(lerp(S.lat*.5,S.lat+1.4,sm(.1,.8,u))-S.camX)*Math.min(1,dt*5);if(!S.c1)S.route=Math.min(S.L.len,S.L.len-(1-e)*20);else S.route=S.L.len;if(u>=1){S.state='park';S.pt=0;S.v=0;S.route=S.L.len;S.lean=0;sfx('go');HUD.refresh()}}
 else if(S.state==='park'){S.pt+=dt;S.lean+=(.05-S.lean)*dt*4;S.camX+=(S.lat+1.4-S.camX)*Math.min(1,dt*4);if(S.pt>.9){S.state='enter';S.et=0;HUD.refresh()}}
 else{S.et+=dt;S.camX+=(S.lat+2.2-S.camX)*Math.min(1,dt*2);if(S.et>1.35&&!S.hs){S.hs=1;sfx('lane')}if(S.et>(S.c1?2.3:5.9)&&!S.cutOn){S.cutOn=1;S.state='wifi';startFinal()}}}
/* ---------- отрисовка мира ---------- */
const BGH=.66;
const ROW=(()=>{const a=[];let z=0;while(z<60){a.push(z);z+=2}while(z<140){a.push(z);z+=4}while(z<=272){a.push(z);z+=8}return a})();
function render(t){if(!gl||!S)return;const asp=R.w/R.h;P.frame(S.z);const W0=S.z-CAM,sp=clamp((S.v-20)/20,0,1),sw0=S.swoop||0,sw=sw0*sw0*(3-2*sw0),fxv=(1.25-.12*sp)*(1+.95*sw),fy=fxv*asp,hz=.17-.22*sw,camH=.71*CAM/(1.25*asp)*(1-.62*sw),yaw=S.yaw+sw*.30;S.cw=fxv;let shx=0,shy=0;if(S.shake>0){const k=S.shake*.45;shx=Math.sin(t*71)*k;shy=Math.cos(t*83)*k*.6}
 const cx=S.camX+shx-sw*2.1,cyy=camH+shy-(P.py(S.z+30)-P.y0)*.10,L=S.L,[a,b,m]=zoneMix(S.route),fog=[0,1,2].map(i=>lerp(L.haze[a][i],L.haze[b][i],m)*(1-.12*S.rain)),tint=L.tint.map(x=>x*(1-.13*S.rain));
 gl.viewport(0,0,R.w,R.h);gl.disable(gl.DEPTH_TEST);const bind=(u,id,s)=>{gl.activeTexture(gl.TEXTURE0+s);gl.bindTexture(gl.TEXTURE_2D,TX[id]);gl.uniform1i(u,s)};
 // небо
 gl.useProgram(PB.p);bind(PB.u.a,'bg_'+L.zones[a].bg,0);bind(PB.u.b,'bg_'+L.zones[b].bg,1);bind(PB.u.t,'tree',2);const sy=hz-.02+(P.py(S.z+60)-P.y0)*.004;gl.uniform4f(PB.u.uS,-P.h0*-.32+cx*.0016+.46+yaw*.35,sy,BGH,1/BGH);gl.uniform3fv(PB.u.uFog,fog);gl.uniform1f(PB.u.uM,m);gl.uniform1f(PB.u.uA,asp);gl.uniform1f(PB.u.uL,(tint[0]+tint[1])/2);gl.bindVertexArray(vB);gl.drawArrays(gl.TRIANGLES,0,3);
 // земля
 const fk=P.act(),base=Math.floor(S.z/64)*64;let n=0;const z00=Math.floor((W0+1.2)/2)*2;const pts=[];for(const r of ROW){const w=Math.max(z00+r,W0+.9);const rl=P.rel(w),o=fk&&!fk.c1?P.off(w-fk.z):0;const X=rl.x-cx,HW=14+Math.abs(cx)+(w-W0)*1.05+Math.abs(rl.x);let c1=0,c2=999;if(fk&&o>0){if(!fk.s){c1=-o;c2=o}else c2=-2*fk.s*o}let mix,mr;if(S.c1){if(fk){const q=c1Roads(fk,w);c1=q[0];c2=q[1]}const q=c1Zone(w,S.z);mix=q.l===undefined?q.t:q.l;mr=q.l===undefined?q.t:q.r}else{const zm=zoneMix(routeAt(w));mix=zm[2];if(zm[0]===zm[1])mix=zm[0]===b&&a!==b?1:zm[0]===a?0:1;mr=mix}pts.push([w,rl.y-cyy,X,HW,c1,c2,mix,w-W0,mr])}
 const pv=(p,s)=>{const x=p[2]+s*p[3],l=s*p[3];gv[n++]=x;gv[n++]=p[1];gv[n++]=p[7];gv[n++]=l-p[4];gv[n++]=p[5]===999?999:l-p[5];gv[n++]=p[0]-base;gv[n++]=s<0?p[6]:p[8];gv[n++]=pv.t};
 for(let i=pts.length-2;i>=0;i--){const A=pts[i],B=pts[i+1],mid=(A[0]+B[0])/2;pv.t=0;for(const q of P.brid)if(mid>q.a&&mid<q.b)pv.t=1;for(const q of P.cross){if(mid>q&&mid<q+8)pv.t=2;else if((mid>q-4&&mid<q-1)||(mid>q+9&&mid<q+12))pv.t=3}if(S.cafe&&mid>S.cafe-(S.c1?22:18)&&mid<S.cafe+16)pv.t=4;pv(A,-1);pv(A,1);pv(B,-1);pv(B,-1);pv(A,1);pv(B,1)}
 gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(PG.p);bind(PG.u.a,'g_'+L.zones[a].g,0);bind(PG.u.b,'g_'+L.zones[b].g,1);gl.uniform4f(PG.u.uP,fxv,fy,hz,0);gl.uniform2f(PG.u.uY,yaw,0);gl.uniform2f(PG.u.uOc,a===3?1:0,b===3?1:0);gl.uniform3fv(PG.u.uFog,fog);gl.uniform3fv(PG.u.uTint,tint);gl.uniform1f(PG.u.uT,t%600);gl.uniform1f(PG.u.uWet,S.rain);gl.bindVertexArray(vG);gl.bindBuffer(gl.ARRAY_BUFFER,bG);gl.bufferSubData(gl.ARRAY_BUFFER,0,gv.subarray(0,n));gl.drawArrays(gl.TRIANGLES,0,n/8);
 // спрайты: от дальних к ближним
 qn=0;const list=S.ent.filter(e=>e.z-W0<VIEW+6).sort((x,y)=>y.z-x.z),gt=S.tw;let done=false;
 const hw=fxOn('logo');
 // сначала всё, что лежит на дороге
 for(const e of list){const dz=e.z-W0;if(dz<1||dz>150)continue;const rl=P.rel(e.z),x=rl.x+P.br(e.b,e.f,e.z)+e.lat-cx,al=clamp((150-dz)/40,0,1);if(e.ty==='o'&&e.t==='pud')flatC('puddle',x,dz,3.1,2.9,al*.92,cyy);else if(e.ty==='pad')flatC('boost',x,dz,2.6,5.4,al*(.82+.18*Math.sin(t*12)),cyy);else if(e.ty==='deco'){let c=WHITE;if(e.sp==='arrL'||e.sp==='arrR'){const f=S.nextFork,on=f&&(f.pick||1)===(e.sp==='arrL'?-1:1),g=on?.75+.5*Math.max(0,Math.sin(t*7-e.z*.12)):.5;c=[g,g,g]}flatC(e.sp,x,dz,e.w,e.d,al*(e.al||.95),cyy,c)}else if(e.ty==='gold')flatC('ring',x,dz,3.2,3.2,al*(e.used?.2:.6),cyy,[1,.8,.3]);else if((e.sh||e.ty==='o'||e.ty==='p'||e.ty==='amb'||e.ty==='client')&&!e.fly&&!(e.hurt&&S.lives>=5))flatC('shadow',x+e.w*.12||x,dz,(e.w||2)*1.12,e.ty==='s'?3.4:1.7,al*(e.fall?.4:.85),cyy)}
 if(S.c1)c1Flat(t,cx,cyy,W0);const me=()=>{done=true;drawMisa(t,cx,cyy)};let lk=S.c1&&S.c1.lika.on?c1LikaPos():null;const ld=()=>{const q=lk;lk=null;c1DrawLika(q,t,cx,cyy,W0)};
 for(const e of list){if(lk&&lk.z>S.z&&e.z<lk.z)ld();if(!done&&e.z<S.z){if(lk&&lk.z>S.z)ld();me()}if(lk&&e.z<lk.z)ld();if(e.hurt&&S.lives>=5)continue;const dz=e.z-W0;if(dz<.7)continue;const rl=P.rel(e.z),x=rl.x+(e.gore?0:P.br(e.b,e.f,e.z))+e.lat-cx;let y=rl.y-cyy+(e.y||0),al=clamp((VIEW-dz)/34,0,1);if(dz<5)al*=clamp((dz-1.4)/3,0,1);if(al<=0||Math.abs(x)>dz*1.0/fxv+(e.w||6)+4)continue;
  if(e.gore&&e.z-S.z<12)al*=clamp((e.z-S.z-4)/8,0,1);
  if(e.ty==='s'||e.ty==='arch'){if(e.bob)y+=Math.sin(t*1.6+e.z)*.14;let r=0;if(e.sp==='palm'||e.sp==='banana'||e.sp==='penjor')r=Math.sin(t*1.5+e.z*.7)*.022;if(e.wave){const w=Math.sin(t*.8+e.ph);y+=w*.3-.4;r=w*.16}spr(e.sp,x,y,dz,e.w,e.h,al,{flip:e.flip,rot:r})}
  else if(e.ty==='w'){const r2=P.rel(e.z+4.05);wall(e.sp,[x,y,dz],[r2.x+e.lat-cx,r2.y-cyy,dz+4.05],e.h,al)}
  else if(e.ty==='gold'){for(const q of[-1,1])spr('gold',x+q*1.75,y,dz,1.15,2.5,al*(e.used?.4:1))}
  else if(e.ty==='client'){spr('tourist',x,y,dz,e.w,e.h,al,{flip:1});const fl=Math.sin(t*2.6);if(fl>.93)spr('spark',x-1.1,y+1.9,dz-.1,1.6,1.6,al,{c:[1,1,.9],k:-1})}
  else if(e.ty==='gantry')c1Gantry(e,dz,x,y,t,cyy)
  else if(e.ty==='amb'){const st=Math.floor(t*4+e.ph)%2;spr(e.sp==='tourist'&&st?'tourist2':e.sp,x,y+(st?.08:0),dz,e.w,e.h,al,{flip:e.dir<0})}
  else if(e.ty==='p'){const k=(e.mini?.8:1)*(1+(e.big||0)*.9),b2=Math.sin(t*4+e.ph)*.13,sq=1;spr(e.sp,x,y+.45+b2+(e.fall||0),dz,2.25*k*sq,2.25*k,al)}
  else if(e.ty==='o'&&e.t!=='pud'){let sp=e.sp,o={flip:e.dir>0&&e.sp==='tourist'},w=e.w,h=e.h;if(OBS[e.t].walk){const st=Math.floor(t*6+e.ph)%2;if(sp==='tourist'&&st)sp='tourist2';y+=st?.1:0;o.rot=Math.sin(t*9+e.ph)*.03}if(e.k)o.rot=Math.sin(t*2.2+e.ph)*.025;if(e.t==='monk'){y+=Math.abs(Math.sin(t*6+e.ph))*.16;h*=1+Math.sin(t*12+e.ph)*.02}if(e.fly)o.rot=e.spin,o.py=.5;spr(sp,x,y,dz,w,h,al,o)}}
 if(!done)me();if(lk)ld();if(S.c1)c1Front(t,cx,cyy,W0);
 if(S.chase){const c=S.chase,rl=P.rel(c.z),dz=c.z-W0,x=rl.x+c.lat-cx,j=Math.abs(Math.sin(t*10));flatC('shadow',x,dz,2.6,1.6,.8,cyy);spr('monkey',x,rl.y-cyy+j*.7,dz,2.7,2.65,1,{rot:Math.sin(t*10)*.12,flip:1});spr('spark',x,rl.y-cyy+3.6+Math.sin(t*6)*.15,dz,1.1,-.8,1,{c:[1,.85,.2],k:-1})}
 for(const p of S.part){const dz=p.z-W0;if(dz>1){const rl=P.rel(p.z);spr(p.sp,rl.x+p.lat-cx,rl.y-cyy+p.y,dz,p.s,p.s,Math.min(1,p.l*2),{c:p.col,k:-1})}}
 if(S.rain>.05)for(let i=0;i<70;i++){const s=i*7.13,d=3+(i%9)*2.4,yy=(1-((t*(2.1+(i%5)*.2)+s*.37)%1))*d*2.1-d*1.15,xx=(((s*3.77+t*.35)%2)-1)*d*.95;spr('dot',xx,yy,d,.035,.62,.34*S.rain,{c:[.78,.90,1],k:-1})}
 if(sp>.25)for(let i=0;i<22;i++){const d=6+(i%6)*4,s=i*1.713,a2=s*2.4,r=d*(.42+.35*((t*2.4+s)%1));spr('dot',Math.cos(a2)*r,Math.sin(a2)*r*1.3-.2*d,d,.05,.05+.9*sp,.35*sp,{c:[1,1,1],k:-1,rot:Math.PI/2-a2})}
 gl.useProgram(PS.p);bind(PS.u.a,'atlas',0);bind(PS.u.b,'hero',1);gl.uniform4f(PS.u.uP,fxv,fy,hz,0);gl.uniform2f(PS.u.uY,yaw,0);gl.uniform3fv(PS.u.uFog,fog);gl.uniform3fv(PS.u.uTint,tint);gl.uniform1f(PS.u.uTire,-(S.wheel*.021)%.0484);gl.depthMask(false);gl.bindVertexArray(vS);gl.bindBuffer(gl.ARRAY_BUFFER,bS);gl.bufferSubData(gl.ARRAY_BUFFER,0,sv.subarray(0,qn*4*SF));gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,iS);gl.drawElements(gl.TRIANGLES,qn*6,gl.UNSIGNED_SHORT,0);gl.depthMask(true)}
function flatC(n,x,dz,w,d,al,cy,c){const q0=qn;flat(n,x,dz,w,d,al,c||WHITE,.03);if(qn>q0)for(let i=0;i<4;i++)sv[q0*4*SF+i*SF+1]-=cy}
function drawMisa(t,cx,cy){const dz=CAM,x=S.lat-cx,y=-cy;const W=1.8,H=3.8;
 if(S.state==='enter'||S.state==='wifi'){const e=S.et||9;flatC('shadow',x,dz,2.4,1.5,.9,cy);const T=clamp((e-2.3)/3.2,0,1),wx=x-1.7+lerp(0,3.6,sm(0,.9,T)),wz=dz+T*8.2,wy=y,fr=e<1.35?'stand_h':T>0&&T<1?(Math.floor(e*6)%2?'walk1':'walk2'):'stand';spr('bike',x,y,dz,W,H,1,{k:1});if(e>1.35){const u=clamp((e-1.35)/.6,0,1);spr('helmet',lerp(x-1.65,x,u),y+lerp(2.95,2.2,u)+Math.sin(u*3.14)*1.1,dz-.05,.72,.52,1,{k:1,rot:Math.sin(u*3.14)*.7,py:.5})}
  const sw=e>1.35&&e<2.3?Math.sin((e-1.35)*13)*.07*(2.3-e):0;if(e<5.8){flatC('shadow',wx,wz,1.5,1,.8*(1-sm(.92,1,T)),cy);spr(fr,wx,wy,wz,1.44,3.36,1-sm(.93,1,T),{k:1,sh:sw*4})}return}
 if(S.mount>0){const u=1-S.mount/1.5,j=Math.sin(clamp(u*1.5-.4,0,1)*3.14);flatC('shadow',x,dz,2.4,1.5,.9,cy);if(u<.75){spr('bike',x,y,dz,W,H,1,{k:1});spr('stand_h',lerp(x-1.75,x,sm(.25,.75,u)),y+j*.9+(u>.6?.5:0),dz-.02,1.44,3.36,1,{k:1});return}}
 flatC('shadow',x,dz,2.5,1.6,.95,cy);const rl=0,bob=Math.sin(S.wheel*.9)*.022*Math.min(1,S.v/10),flash=S.inv>0&&!(S.shield>0)&&Math.floor(t*14)%2===0,rage=fxOn('rage');
 if(S.boost>0||fxOn('edits')||rage)for(let i=0;i<9;i++){const u=((t*3.2+i/9)%1),z2=.42*(1-u);spr('dot',x+.42+Math.sin(i*7+t*20)*.10*(1+u*3)-S.lean*.5,y+.75-u*.35,dz-.1-u*1.6,z2,z2,.9*(1-u),{c:u<.35?[1,.95,.6]:u<.65?[1,.66,.2]:[.95,.3,.25],k:-1})}
 misa(x,y+bob+(S.shake>0?Math.abs(Math.sin(t*30))*S.shake*.35:0),dz,W,H,S.lean,clamp(S.latV*-.012,-.22,.22),flash?.45:1,t,clamp(S.v/24,0,1.5),flash&&S.inv>1.7);
 if(rage)spr('ring',x,y+.1,dz-.1,4.2+Math.sin(t*16)*.2,4.2,.6,{c:[1,.3,.35],k:-1});
 if(S.shield>0){const a=S.shield<1.5?.5+.5*Math.sin(t*18):1;spr('ring',x,y+.05,dz-.1,4.1+Math.sin(t*5)*.12,4.1,.85*a,{c:[.35,.95,1],k:-1});spr('ring',x,y+.35,dz-.1,3.5,3.5,.35*a,{c:[.7,1,1],k:-1})}
 if(S.magnet>0)spr('ring',x,y+1-((t*1.5)%1)*.8,dz-.1,2+((t*1.5)%1)*4,2+((t*1.5)%1)*4,.6*(1-(t*1.5)%1),{c:[1,.6,.3],k:-1})}
