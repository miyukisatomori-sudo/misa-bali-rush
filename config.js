/* Настройки первой главы. Все числа для баланса живут здесь. */
const CFG={
 speed:19.6,            // базовая скорость, м/с (общая для обеих гонщиц)
 nom0:320,lenA:450,lenM:240,lenF:400,lenB:930,   // общий старт, рынок, поля, участок после слияния
 marketV:13.6,          // естественная скорость в тесных рядах рынка
 villaEnd:172,          // граница виллы и Чангу
 laneRate:14.5,         // перестроение: 95% пути за ~0,2 с
 inv:1.5,wifi:4,        // защита после удара, щит Wi-Fi
 mult:{boost:1.5,dash:1.35,draft:1.3,edits:1.4,gold:1.35},  // не складываются, берётся сильнейшее
 boostT:1.9,dashT:2,draftT:1.4,goldT:2,
 draftNeed:1,draftMin:3,draftMax:16,
 shove:{cost:20,cd:5,slow:.6,near:3.4},
 lika:{start:62,ahead:24,
  normal:{k:.99,pad:.6,gold:.25,err:.95,side:.5},
  rematch:{k:.993,pad:.8,gold:.85,err:.25,side:.5,attack:1}},
 attack:{warn:1.2,cd:8,slow:.6,miss:.9},
 police:{heat:12,time:10,lastSec:12,need:2,cost:30,len:22,first:44,step:44,slow:1.1},
 tie:.15,quiet:62,signSec:4,events:2,medkit:205};
