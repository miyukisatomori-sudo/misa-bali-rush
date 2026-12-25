'use strict';
/* MISA: Bali Rush. Часть 1: данные, сохранение, звук, рендер */
const $=id=>document.getElementById(id),clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)},rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const LANE=3.2,CAM=7,VIEW=262,FORK_ROUTE=300;
const fmt=t=>(t/60|0)+':'+String(t%60|0).padStart(2,'0');
/* ---------- уровни ---------- */
const Z=(name,g,bg)=>({name,g,bg});
const LEVELS=[
 {id:1,name:'Пять минут как в эфире',sub:'Гонка с Lana до KOPI. Кто вторая, с той завтрак',cafe:'Копи & Wi-Fi',len:3000,hard:0,tint:[1,1,1],haze:[[.80,.89,.88],[.66,.83,.95],[.60,.71,.78],[.68,.85,.96]],zones:[Z('ВИЛЛА','villa','villa'),Z('ЧАНГУ','canggu','canggu'),Z('РИСОВЫЕ ПОЛЯ','ubud','ubud'),Z('ПОБЕРЕЖЬЕ','coast','coast')]},
 {id:2,name:'Закат в Улувату',sub:'Презентация до захода солнца',cafe:'Копи & Wi-Fi',len:3000,hard:.35,tint:[1.06,.80,.78],haze:[[.93,.52,.40],[.93,.50,.40],[.86,.44,.42],[.95,.50,.40]],zones:[Z('ВИЛЛА','villa','sunset'),Z('ЧАНГУ','canggu','sunset'),Z('РИСОВЫЕ ПОЛЯ','ubud','sunset'),Z('УЛУВАТУ','coast','sunset')]},
 {id:3,name:'Ночной релиз',sub:'Прод упал. Заказчик не спит',cafe:'Копи & Wi-Fi',len:3000,hard:.7,tint:[.60,.55,.88],haze:[[.42,.20,.52],[.42,.20,.52],[.32,.18,.46],[.46,.20,.52]],zones:[Z('ВИЛЛА','villa','night'),Z('ЧАНГУ','canggu','night'),Z('РИСОВЫЕ ПОЛЯ','ubud','night'),Z('УЛУВАТУ','coast','night')]}];
const ZB=[0,500,1300,2300,3000];
/* ---------- магазин ---------- */
const SHOP={
 top:[{id:'noir',n:'Топ Noir',p:0},{id:'sakura',n:'Топ Sakura',p:100,c:[1,.50,.72]},{id:'lagoon',n:'Топ Lagoon',p:250,c:[.25,.82,.86]},{id:'sunset',n:'Топ Sunset',p:400,c:[1,.52,.25]},{id:'white',n:'Топ Milk',p:600,c:[.98,.95,.92],s:3}],
 helmet:[{id:'night',n:'Шлем Night',p:0},{id:'gold',n:'Шлем Gold',p:200,c:[1,.76,.2]},{id:'pink',n:'Шлем Bubble',p:350,c:[1,.45,.68]},{id:'aqua',n:'Шлем Aqua',p:350,c:[.3,.85,.9]},{id:'pearl',n:'Шлем Pearl',p:700,c:[1,.97,.95],s:4}],
 bike:[{id:'black',n:'NMAX Black',p:0},{id:'mint',n:'Retro Mint',p:300,c:[.48,.92,.76]},{id:'cherry',n:'Cherry',p:500,c:[.95,.25,.34]},{id:'violet',n:'Violet',p:700,c:[.62,.45,1]},{id:'goldb',n:'Senior Gold',p:1500,c:[1,.78,.3],s:6}],
 acc:[{id:'none',n:'Без аксессуара',p:0},{id:'flower',n:'Франжипани',p:150},{id:'ears',n:'Ушки',p:300},{id:'board',n:'Доска для сёрфа',p:600,s:3},{id:'charm',n:'Брелок-круассан',p:-1}]};
const COLL=['Дискета final_final2','Золотой курсор','Утёнок-дебаггер','Франжипани удачи','Веер оттенков'];
/* ---------- сохранение ---------- */
const KEY='misa-bali-rush-v2',DEF={v:2,money:0,best:0,far:0,owned:['noir','night','black','none'],eq:{top:'noir',helmet:'night',bike:'black',acc:'none'},stars:{},times:{},col:[0,0,0,0,0],sound:1,intro:0,imported:0,c1:{runs:0,fin:0,ach:{},rec:{},wins:{},last:null,lastId:'',goal:'grid',lastEv:[],seen:0}};
let SAVE=JSON.parse(JSON.stringify(DEF));
function load(){try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&s.v===2){SAVE={...SAVE,...s,eq:{...DEF.eq,...s.eq},c1:{...JSON.parse(JSON.stringify(DEF.c1)),...s.c1}};return}
  // первый запуск на том же домене: подхватываем числа старой версии
  for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!/misa|bali|rush/i.test(k))continue;const raw=localStorage.getItem(k);let o=null;try{o=JSON.parse(raw)}catch(e){}
   const walk=(q,p)=>{if(typeof q==='number'&&isFinite(q)&&q>=0){if(/money|coin|cash|bank|balance|wallet/i.test(p))SAVE.money=Math.max(SAVE.money,q|0);if(/best|record|high/i.test(p))SAVE.best=Math.max(SAVE.best,q|0)}else if(typeof q==='string'){for(const id of['sakura','gold','mint'])if(/own|bought|unlock|item|purch/i.test(p)&&q.toLowerCase().includes(id)&&!SAVE.owned.includes(id))SAVE.owned.push(id)}else if(q&&typeof q==='object')for(const n in q)walk(q[n],p+'.'+n)};walk(o,k)}
 }catch(e){}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(SAVE))}catch(e){}}
load();
const starsTotal=()=>Object.values(SAVE.stars).reduce((a,b)=>a+b,0);
/* ---------- звук ---------- */
const AU={ctx:null,on:!!SAVE.sound,step:0,next:0,mode:'menu',
 init(){if(this.ctx){if(this.ctx.state!=='running')this.ctx.resume();return}try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=this.ctx=new C();this.out=c.createGain();this.out.gain.value=this.on?.5:0;const cp=c.createDynamicsCompressor();this.out.connect(cp);cp.connect(c.destination);this.mus=c.createGain();this.mus.gain.value=.42;this.mus.connect(this.out);this.sfx=c.createGain();this.sfx.gain.value=.8;this.sfx.connect(this.out);
   const b=this.nb=c.createBuffer(1,c.sampleRate*.5,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
   this.eg=c.createGain();this.eg.gain.value=0;this.eo=c.createOscillator();this.eo.type='sawtooth';this.eo.frequency.value=50;const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=260;this.eo.connect(f);f.connect(this.eg);this.eg.connect(this.sfx);this.eo.start();this.next=c.currentTime+.05;c.resume()}catch(e){this.ctx=null}},
 set(v){this.on=v;SAVE.sound=v?1:0;save();if(this.ctx)this.out.gain.value=v?.5:0},
 tone(f,t,d,type,v,to,dst){const c=this.ctx;if(!c)return;const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(dst||this.sfx);o.start(t);o.stop(t+d+.02)},
 noise(t,d,v,fr,dst){const c=this.ctx;if(!c)return;const s=c.createBufferSource(),g=c.createGain(),f=c.createBiquadFilter();s.buffer=this.nb;s.loop=true;f.type=fr>3000?'highpass':'lowpass';f.frequency.value=fr;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(f);f.connect(g);g.connect(dst||this.sfx);s.start(t);s.stop(t+d)},
 play(n){if(!this.ctx||!this.on||this.ctx.state!=='running')return;const t=this.ctx.currentTime,T=(...a)=>this.tone(...a);
  ({coin(){T(988,t,.07,'square',.14);T(1319,t+.06,.16,'square',.14)},eat(){T(440,t,.08,'square',.14,660);T(880,t+.08,.14,'triangle',.25)},heart(){[523,659,784,1047].forEach((f,i)=>T(f,t+i*.07,.16,'triangle',.28))},
   hit:()=>{this.noise(t,.35,.55,900);T(180,t,.3,'sawtooth',.28,50)},lane(){T(300,t,.07,'triangle',.13,460)},power(){[392,523,659,784,1047].forEach((f,i)=>T(f,t+i*.045,.12,'square',.11))},
   msg(){T(1175,t,.09,'square',.13);T(1568,t+.1,.16,'square',.13)},near:()=>{this.noise(t,.25,.22,2400);T(700,t,.2,'sawtooth',.08,1400)},boost:()=>{this.noise(t,.6,.3,1600);T(120,t,.6,'sawtooth',.16,480)},
   low(){T(330,t,.13,'square',.13);T(247,t+.16,.2,'square',.13)},tick(){T(880,t,.05,'square',.09)},go(){T(1047,t,.35,'square',.16)},lose(){[392,349,311,196].forEach((f,i)=>T(f,t+i*.18,.28,'square',.14))},
   win(){[523,659,784,1047,784,1047,1319].forEach((f,i)=>T(f,t+i*.11,.24,'square',.13))},monkey(){[900,1200,800,1300].forEach((f,i)=>T(f,t+i*.07,.08,'sawtooth',.11,f*.7))},rare(){[784,988,1175,1568,1976].forEach((f,i)=>T(f,t+i*.06,.22,'triangle',.22))},click(){T(520,t,.05,'square',.1)},wifi(){[659,880,1109].forEach((f,i)=>T(f,t+i*.16,.22,'triangle',.25))},moto:()=>{T(70,t,.7,'sawtooth',.16,190);this.noise(t,.5,.12,700)},siren(){for(let i=0;i<2;i++){T(620,t+i*.42,.2,'square',.07,880);T(880,t+.21+i*.42,.2,'square',.07,620)}},cricket(){for(let i=0;i<6;i++)T(4200,t+i*.05,.03,'sine',.05)}}[n]||(()=>{}))()},
 // мажорная пентатоника с гамеланными колокольчиками, у каждой зоны своя тема
 songs:{menu:{b:104,m:[7,0,9,0,12,0,9,7,4,0,7,0,9,0,0,0,7,0,9,0,14,0,12,9,7,0,4,0,2,0,0,0],r:[0,0,-3,-3,5,5,-5,-5]},
  z0:{b:122,m:[0,4,7,0,9,7,4,0,2,4,7,0,4,0,0,0,0,4,7,0,12,9,7,0,9,7,4,2,0,0,0,0],r:[0,0,-3,-3,-7,-7,-5,-5]},z1:{b:132,m:[12,0,9,12,0,7,9,0,4,7,9,0,7,0,4,0,12,0,14,12,0,9,7,0,9,7,4,7,2,0,0,0],r:[0,-3,-7,-5,0,-3,5,-5]},
  z2:{b:126,m:[4,0,7,4,9,0,7,0,12,0,9,7,4,0,2,0,-3,0,0,2,4,0,7,0,9,7,4,2,0,0,0,0],r:[-3,-3,-7,-7,0,0,-5,-5]},z3:{b:138,m:[7,9,12,0,14,12,9,0,7,9,12,14,16,0,14,0,12,0,9,12,7,0,9,0,4,7,9,7,4,2,0,0],r:[0,5,-3,-5,0,5,-5,-5]},
  call:{b:96,m:[0,0,7,0,0,0,9,0,0,0,7,0,0,0,4,0,0,0,7,0,0,0,12,0,0,0,9,0,7,0,0,0],r:[0,0,-3,-3,-7,-7,-5,-5]}},
 tick(){const c=this.ctx;if(!c||c.state!=='running'||this.mode==='off')return;if(this.next<c.currentTime-.3)this.next=c.currentTime+.05;const s=this.songs[this.mode]||this.songs.menu,q=60/s.b/2;let n=0;while(this.next<c.currentTime+.14&&n++<6){const i=this.step%32,t=this.next,N=k=>523.25*Math.pow(2,k/12),M=this.mus;const m=s.m[i];
   if(m!==0||i%8===0){this.tone(N(m),t,q*1.7,'square',.10,0,M);this.tone(N(m)*2.01,t,.32,'sine',.09,0,M)}
   const r=s.r[(this.step/8|0)%8];if(i%2===0)this.tone(N(r)/4,t,q*1.5,'triangle',.34,0,M);if(i%4===2)for(const k of[0,4,7])this.tone(N(r+(r===-3&&k===4?3:k))/2,t,q*.9,'triangle',.06,0,M);
   if(this.mode!=='menu'&&this.mode!=='call'){if(i%8===0||i%8===5)this.tone(140,t,.14,'sine',.42,42,M);if(i%8===4)this.noise(t,.11,.16,1800,M)}this.noise(t,.03,i%2?.05:.025,7000,M);this.step++;this.next+=q}},
 engine(v,on){if(!this.ctx)return;const t=this.ctx.currentTime;this.eg.gain.setTargetAtTime(on?.10:0,t,.12);this.eo.frequency.setTargetAtTime(38+v*2.1,t,.1)}};
/* ---------- картинки ---------- */
const IM={};function loadAssets(cb){const k=Object.keys(ASSETS);let n=0;return Promise.all(k.map(id=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{IM[id]=i;cb(++n/k.length);ok()};i.onerror=()=>no(new Error('asset '+id));i.src=ASSETS[id]})))}
/* ---------- WebGL ---------- */
const cv=$('gl');let gl,R={dpr:1,scale:1,w:0,h:0};
const VS_G=`#version 300 es
in vec3 p;in vec2 l;in vec3 q;uniform vec4 uP;uniform vec2 uY;out vec2 vL;out vec3 vQ;out float vD;out vec2 vW;
void main(){float c=cos(uY.x),s=sin(uY.x);vec3 v=vec3(p.x*c-p.z*s,p.y,p.x*s+p.z*c);vL=l;vQ=q;vD=v.z;vW=p.xz;gl_Position=vec4(v.x*uP.x,v.y*uP.y+uP.z*v.z,(v.z*2.-300.)/300.*v.z,v.z);}`;
const FS_G=`#version 300 es
precision highp float;precision highp sampler2D;in vec2 vL;in vec3 vQ;in float vD;in vec2 vW;out vec4 o;uniform sampler2D a,b;uniform vec2 uOc;uniform vec3 uFog,uTint;uniform float uT,uWet,uBase;
float h(vec2 p){return fract(sin(dot(mod(p,97.),vec2(12.98,78.23)))*4375.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
vec3 water(vec2 p,vec3 d,vec3 c){vec2 k=floor(p*vec2(4.,3.))/vec2(4.,3.);float v=n(k*vec2(.35,.9)+vec2(uT*.25,uT*.5))*.6+n(k*vec2(1.2,2.6)-vec2(uT*.5,uT*.2))*.4;vec3 r=mix(d,c,floor(v*6.)/6.);return v>.70?mix(r,vec3(.93,1.,1.),.75):r;}
vec4 land(sampler2D t,float x,float v,vec2 gx,vec2 gy,float oc){float s=abs(x);float f=s<15.5?s:11.5+abs(mod(s-15.5,8.)-4.);vec4 c=textureGrad(t,vec2(sign(x)*f/32.+.5,-v/32.),gx,gy);
 if(oc>.5){float e=x-21.-1.6*n(vec2(v*.12,uT*.35));if(e>0.){c.rgb=water(vec2(x,v),vec3(.05,.42,.66),vec3(.22,.80,.86));if(e<.9)c.rgb=vec3(.96,1.,1.);else if(e<2.6)c.rgb=mix(vec3(.55,.92,.92),c.rgb,(e-.9)/1.7);}else if(e>-1.4)c.rgb*=.80;}return c;}
void main(){float x=abs(vL.x)<=abs(vL.y)?vL.x:vL.y;float v=vQ.x;vec2 gx=vec2(dFdx(vL.x),-dFdx(v))/32.*.8,gy=vec2(dFdy(vL.x),-dFdy(v))/32.*.8;
 float th=n(floor(vec2(x*1.5,v*1.5))*.35)*.7+h(floor(vec2(x*2.,v*2.)))*.3;vec3 c=(th<vQ.y?land(b,x,v,gx,gy,uOc.y):land(a,x,v,gx,gy,uOc.x)).rgb;float s=abs(x);float ty=floor(vQ.z+.5);
 float wet=uWet;
 if(ty==1.&&s>7.6){c=s<8.1?vec3(.42,.38,.46):water(vec2(x,v),vec3(.10,.36,.42),vec3(.32,.68,.62));if(s>8.1&&s<9.6)c*=.6;}
 if(ty==2.&&s>4.9){c=textureGrad(a,vec2(.462+mod(v,8.)*.0032,x/32.),gx.yx,gy.yx).rgb;float r=mod(v,8.);if(abs(r-4.)<.09&&mod(x,5.)<2.6)c=vec3(.9,.88,.84);}
 if(ty==3.&&s<4.7){float z=mod(x+.4,1.2);if(z<.68)c=mix(c,vec3(.95,.93,.88),.88);}
 if(ty==4.&&x>4.9&&x<28.){float g=h(floor(vec2(x*8.,v*8.)));c=vec3(.66,.60,.62)+(g-.5)*.05;if(mod(x,2.)<.07||mod(v,2.)<.07)c*=.82;if(mod(x-.4,2.9)<.14&&mod(v,8.)<5.)c=vec3(.97,.95,.9);if(x<5.5)c=vec3(.60,.56,.62);}
 // облака, мокрый асфальт и дымка
 float cl=smoothstep(.45,.72,n(vec2(vL.x,v)*.035+vec2(uT*.05,0.)));c*=1.-.17*cl;
 if(wet>0.&&s<5.){float st=n(vec2(x*2.2,v*.10));float fr=clamp(vD/70.,.12,.62);c=mix(c*(1.-.28*wet),uFog*1.05,wet*fr*(.35+.65*st));float dr=h(floor(vec2(x*5.,v*5.))+floor(uT*9.));if(dr>.985&&vD<40.)c+=.22*wet;}
 c*=uTint;float f=smoothstep(70.,262.,vD);c=mix(c,uFog,f*.93);o=vec4(c,1.);}`;
const VS_S=`#version 300 es
in vec3 p;in vec2 t;in vec4 c;in float k;uniform vec4 uP;uniform vec2 uY;out vec2 vT;out vec4 vC;out float vK,vD;
void main(){float a=cos(uY.x),s=sin(uY.x);vec3 v=vec3(p.x*a-p.z*s,p.y,p.x*s+p.z*a);vT=t;vC=c;vK=k;vD=v.z;float z=v.z-.35;gl_Position=vec4(v.x*uP.x,v.y*uP.y+uP.z*v.z,(z*2.-300.)/300.*v.z,v.z);}`;
const FS_S=`#version 300 es
precision mediump float;in vec2 vT;in vec4 vC;in float vK,vD;out vec4 o;uniform sampler2D a,b;uniform vec3 uFog,uTint;uniform highp float uTire;
void main(){vec4 c;if(vK>.5){vec2 t=vT;const vec2 Y=vec2(.2886,.3370);if(t.y>Y.x&&t.y<Y.y&&((t.x>.146&&t.x<.198)||(t.x>.478&&t.x<.530)))t.y=Y.x+mod(t.y-Y.x+uTire,Y.y-Y.x);c=texture(b,t,-.6);}else c=texture(a,vT,-.7);
 if(c.a<.02)discard;float f=smoothstep(70.,262.,vD)*.86;vec3 q=c.rgb*vC.rgb*(vK<-.5?vec3(1.):uTint);if(vC.r>1.5)q=vec3(c.a);q=mix(q,uFog*c.a,vK<-.5?0.:f);o=vec4(q,c.a)*vC.a;}`;
const VS_B=`#version 300 es
in vec2 p;out vec2 v;void main(){v=p;gl_Position=vec4(p,1.,1.);}`;
const FS_B=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D a,b,t;uniform vec4 uS;uniform vec3 uFog;uniform float uM,uA,uL;
vec4 bg(sampler2D s,vec2 q){return texture(s,q);}
void main(){float y=(v.y-uS.y)/uS.z;vec2 q=vec2(v.x*uA*uS.w*.25+uS.x,1.-clamp(y,.004,.996));vec3 c=mix(bg(a,q).rgb,bg(b,q).rgb,uM);if(y>1.)c=mix(c,c*.82,min(1.,(y-1.)*2.));
 c=mix(c,uFog,smoothstep(.34,.0,y)*.62);float ty=(v.y-uS.y+.005)/(uS.z*.26);if(ty>0.&&ty<1.){vec4 r=texture(t,vec2(v.x*uA*uS.w*.36+uS.x*2.6,1.-ty));c=mix(c,mix(r.rgb/max(r.a,.01)*uL,uFog,.46),r.a);}if(y<0.)c=uFog;o=vec4(c,1.);}`;
function prog(v,f,at){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)&&!gl.isContextLost())throw new Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}at.forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a]=gl.getUniformLocation(p,a)}return{p,u}}
const TX={};
function tex(id,src,o={}){const t=TX[id]||gl.createTexture();TX[id]=t;gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.generateMipmap(gl.TEXTURE_2D);const w=o.w||gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,o.h||gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,o.l?gl.LINEAR:gl.NEAREST);const e=gl.getExtension('EXT_texture_filter_anisotropic');if(o.a&&e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,o.a);return t}
let PG,PS,PB,bG,bS,bB,vG,vS,vB,iS;const MAXQ=3600,SF=10,sv=new Float32Array(MAXQ*4*SF),gv=new Float32Array(260*8*6);let qn=0;
function glInit(){gl=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});if(!gl)return false;for(const k in TX)delete TX[k];
 PG=prog(VS_G,FS_G,['p','l','q']);PS=prog(VS_S,FS_S,['p','t','c','k']);PB=prog(VS_B,FS_B,['p']);
 const va=(stride,list,data)=>{const v=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,gl.DYNAMIC_DRAW);let o=0;list.forEach((n,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,stride*4,o*4);o+=n});return[v,b]};
 [vG,bG]=va(8,[3,2,3],gv);[vS,bS]=va(SF,[3,2,4,1],sv);const ix=new Uint16Array(MAXQ*6);for(let i=0;i<MAXQ;i++)ix.set([i*4,i*4+1,i*4+2,i*4+2,i*4+1,i*4+3],i*6);iS=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,iS);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);
 [vB,bB]=va(2,[2],new Float32Array([-1,-1,3,-1,-1,3]));gl.bindVertexArray(null);
 tex('atlas',IM.atlas);for(const g of['villa','canggu','ubud','coast'])tex('g_'+g,IM['g_'+g],{h:gl.REPEAT,a:8});for(const b of['villa','canggu','ubud','coast','sunset','night'])tex('bg_'+b,IM['bg_'+b],{w:gl.MIRRORED_REPEAT});const tl=document.createElement('canvas');tl.width=1024;tl.height=128;tl.getContext('2d').drawImage(IM.treeline,0,0,1024,128);tex('tree',tl,{w:gl.REPEAT});
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthFunc(gl.LEQUAL);dress();return true}
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null});cv.addEventListener('webglcontextrestored',()=>glInit());
/* ---------- гардероб: перекраска исходного спрайта по маске ---------- */
const hero=document.createElement('canvas');hero.width=1024;hero.height=2048;const hx=hero.getContext('2d',{willReadFrequently:true});let hBase,hMask;
function px(g,x,y,rows,pal,s){rows.forEach((r,j)=>[...r].forEach((c,i)=>{if(pal[c]){g.fillStyle=pal[c];g.fillRect(x+i*s,y+j*s,s,s)}}))}
const EARS=['..k.......k..','.kpk.....kpk.','kppwk...kwppk','kpwwpk.kpwwpk','kpwwppkppwwpk','kkkkkkkkkkkkk'];
function dress(eq=SAVE.eq,target){if(!hBase){hx.clearRect(0,0,1024,2048);hx.drawImage(IM.mask,0,0);hMask=hx.getImageData(0,0,1024,1280).data;hx.clearRect(0,0,1024,2048);hx.drawImage(IM.hero,0,0);hBase=hx.getImageData(0,0,1024,1280)}
 const o=new ImageData(new Uint8ClampedArray(hBase.data),1024,1280),d=o.data,f=(c,i)=>SHOP[c].find(q=>q.id===i)||SHOP[c][0],T=f('top',eq.top).c,H=f('helmet',eq.helmet).c,B=f('bike',eq.bike).c;
 for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const c=hMask[i]>128?H:hMask[i+1]>128?T:hMask[i+2]>128?B:null;if(!c)continue;const l=Math.max(d[i],d[i+1],d[i+2])/255,q=hMask[i]>128?Math.min(1.05,.34+l*1.7):hMask[i+1]>128?Math.min(1.08,.18+l*3.1):Math.min(1.05,.16+l*1.95),s=Math.max(0,l-.55)*200;for(let k=0;k<3;k++)d[i+k]=c[k]*q*255+s}
 hx.clearRect(0,0,1024,2048);hx.putImageData(o,0,0);
 const pal={k:'#22121f',p:'#ff86bd',w:'#ffd9ea'};
 if(IM.lika)hx.drawImage(IM.lika,0,1290);if(eq.acc==='charm'&&IM.i_charm)for(const n of['misa','bike'])hx.drawImage(IM.i_charm,FR[n][0]+212,FR[n][1]+505,56,77);
 for(const[n,x,y]of[['misa',0,0],['stand_h',-52,0],['helmet',-96,0]]){const F=FR[n],X=F[0]+x,Y=F[1]+y;if(eq.acc==='ears')px(hx,X+104,Y,EARS,pal,9);if(eq.acc==='flower')hx.drawImage(IM.i_c3,X+184,Y+6,46,46)}
 if(eq.acc==='board')for(const n of['misa','bike']){const X=FR[n][0]+264,Y=FR[n][1]+262;hx.save();hx.translate(X+22,Y+150);hx.rotate(.10);for(const[a,b,c]of[[24,168,'#22121f'],[19,162,'#38cdd8'],[8,150,'#fff4dc'],[3,150,'#ff5aa0']]){hx.fillStyle=c;hx.beginPath();hx.ellipse(0,0,a,b,0,0,7);hx.fill()}hx.restore()}
 if(gl&&!target)tex('hero',hero,{l:1});return hero}
/* ---------- пакет спрайтов ---------- */
function vtx(o,x,y,z,u,v,r,g,b,a,k){sv[o]=x;sv[o+1]=y;sv[o+2]=z;sv[o+3]=u;sv[o+4]=v;sv[o+5]=r;sv[o+6]=g;sv[o+7]=b;sv[o+8]=a;sv[o+9]=k}
// спрайт стоит на точке (x,y,z) размером w*h
function spr(n,x,y,z,w,h,al=1,o={}){if(qn>=MAXQ||z<.6)return;const F=FR[n],he=o.k===1,W=he?1024:2048,H=2048,e=.4;let u0=(F[0]+e)/W,u1=(F[0]+F[2]-e)/W,v0=(F[1]+e)/H,v1=(F[1]+F[3]-e)/H;if(o.flip)[u0,u1]=[u1,u0];const c=o.c||WHITE,k=o.k||0,b=qn*4*SF,ro=o.rot||0;let xs=[-w/2,w/2,-w/2,w/2],ys=[h,h,0,0];
 for(let i=0;i<4;i++){let X=xs[i],Y=ys[i];if(ro){const py=o.py===undefined?0:h*o.py,q=Y-py,C=Math.cos(ro),S=Math.sin(ro);[X,Y]=[X*C+q*S,-X*S+q*C+py]}vtx(b+i*SF,x+X+(o.sh||0)*(ys[i]/h),y+Y,z,i&1?u1:u0,i>1?v1:v0,c[0],c[1],c[2],al,k)}qn++}
const WHITE=[1,1,1];
// плоский прямоугольник на дороге
function flat(n,x,z,w,d,al,c=WHITE,yo=.03,lat){if(qn>=MAXQ)return;const F=FR[n],e=.5,u0=(F[0]+e)/2048,u1=(F[0]+F[2]-e)/2048,v0=(F[1]+e)/2048,v1=(F[1]+F[3]-e)/2048,b=qn*4*SF,z1=z+d/2,z0=Math.max(.8,z-d/2);if(z1<1)return;const W=P.z-CAM,a1=P.rel(W+z1),a0=P.rel(W+z0),am=P.rel(W+z);const s1=a1.x-am.x,s0=a0.x-am.x;
 vtx(b,x-w/2+s1,a1.y+yo,z1,u0,v0,c[0],c[1],c[2],al,0);vtx(b+SF,x+w/2+s1,a1.y+yo,z1,u1,v0,c[0],c[1],c[2],al,0);vtx(b+2*SF,x-w/2+s0,a0.y+yo,z0,u0,v1,c[0],c[1],c[2],al,0);vtx(b+3*SF,x+w/2+s0,a0.y+yo,z0,u1,v1,c[0],c[1],c[2],al,0);qn++}
// вертикальная стенка вдоль дороги
function wall(n,A,B,h,al){if(qn>=MAXQ)return;const F=FR[n],u0=(F[0]+1)/2048,u1=(F[0]+F[2]-1)/2048,v0=(F[1]+.5)/2048,v1=(F[1]+F[3]-.5)/2048,b=qn*4*SF;vtx(b,A[0],A[1]+h,A[2],u0,v0,.94,.92,.98,al,0);vtx(b+SF,B[0],B[1]+h,B[2],u1,v0,.94,.92,.98,al,0);vtx(b+2*SF,A[0],A[1],A[2],u0,v1,.94,.92,.98,al,0);vtx(b+3*SF,B[0],B[1],B[2],u1,v1,.94,.92,.98,al,0);qn++}
// Миса на байке: сетка, в которой волосы и юбка живут отдельно
function misa(x,y,z,w,h,rot,sh,al,t,wind,flash){const F=FR.misa,NX=9,NY=14,C=Math.cos(rot),S=Math.sin(rot),c=flash?[2,2,2]:WHITE,pt=(i,j)=>{const u=i/NX,v=j/NY;let X=(u-.5)*w,Y=(1-v)*h;const hw=Math.exp(-Math.pow((u-.74)/.17,2)-Math.pow((v-.24)/.085,2)),sk=Math.exp(-Math.pow((v-.455)/.035,2))*Math.min(1,Math.abs(u-.5)*3.2)*(Math.abs(u-.5)<.34?1:0);
  X+=hw*(Math.sin(t*9+v*26+u*8)*.05+wind*.05)*w;Y+=hw*Math.sin(t*11+u*15)*.013*h+sk*(Math.sin(t*13+u*19)*.006+wind*.004)*h;if(v<.32)X+=(.32-v)*sh*h*.5;return[X*C+Y*S,-X*S+Y*C]};
 for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){if(qn>=MAXQ)return;const b=qn*4*SF;[[i,j],[i+1,j],[i,j+1],[i+1,j+1]].forEach(([a,d],q)=>{const p=pt(a,d);vtx(b+q*SF,x+p[0],y+p[1],z,(F[0]+.5+a/NX*(F[2]-1))/1024,(F[1]+.5+d/NY*(F[3]-1))/2048,c[0],c[1],c[2],al,1)});qn++}}
function resize(){const r=$('app').getBoundingClientRect();R.cw=r.width;R.ch=r.height;const d=Math.min(window.devicePixelRatio||1,2)*R.scale;const w=Math.max(2,r.width*d|0),h=Math.max(2,r.height*d|0);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}R.w=w;R.h=h}
addEventListener('resize',resize);
