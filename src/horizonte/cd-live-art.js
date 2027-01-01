import {mesh} from './scenic-art.js';
import {personMesh,chair} from './tech-detail.js';
// Original articulated pixel-dimetric machinery. All mesh parts use world metres.
import {building,inside,world} from './cd-layout.js';
import {palletPose,bundlePose} from './cd-operation.js';
const colors={rubber:'#303b3c',tire:'#566260',metal:'#657476',fork:'#485759',orange:'#ed9a32',yellow:'#eed066',blue:'#366889',navy:'#304b64',skin:'#d7ae89',vest:'#c9d870',helmet:'#f2d16b',wood:'#b38b59'};
const shade=(c,f)=>'#'+[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(c.slice(i,i+2),16)*f))).toString(16).padStart(2,'0')).join('');
const face=(g,pts,c)=>{g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(Math.round(x),Math.round(y)):g.moveTo(Math.round(x),Math.round(y)));g.closePath();g.fillStyle=c;g.fill()};
function model(g,P,actor,scale){
 const a=actor.a||0,c=Math.cos(a),s=Math.sin(a),parts=[];
 const point=(x,y,z)=>[actor.x+x*c-y*s,actor.y+x*s+y*c,z+(actor.z||0)];
 function box(x,y,z,l,w,h,col){parts.push({x,y,z,l,w,h,col})}
 function draw(){const faces=[];for(const b of parts){const {x,y,z,l,w,h,col}=b;const v=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>point(x+i*l/2,y+j*w/2,z));const t=v.map(p=>[p[0],p[1],p[2]+h]);for(let i=0;i<4;i++){const j=(i+1)%4;const f=[v[i],v[j],t[j],t[i]];faces.push({f,c:shade(col,i%2?.78:.92),d:f.reduce((n,p)=>n+p[0]-p[1]+.816*p[2],0)/4})}faces.push({f:t,c:shade(col,1.14),d:t.reduce((n,p)=>n+p[0]-p[1]+.816*p[2],0)/4})}faces.sort((a,b)=>a.d-b.d);for(const f of faces)face(g,f.f.map(p=>P(...p)),f.c)}
 return {box,draw,point}
}
function person(box,x,y,z,col,walk=0,arms=false,seat=false,civilian=false,carrying=false){
 const step=Math.sin(walk)*.14,leg=seat?.34:.72;
 for(const k of [-1,1]){box(x+k*step,y+k*.105,z,.22,.17,.12,colors.rubber);box(x+k*step,y+k*.105,z+.12,.17,.16,leg-.12,colors.navy)}
 box(x,y,z+leg,.32,.40,.48,col);box(x,y,z+leg+.44,.27,.27,.29,colors.skin);
 box(x-.015,y,z+leg+.68,.34,.34,.12,civilian?'#493a33':colors.helmet);
 for(const k of [-1,1]){if(carrying){box(x+.10,y+k*.24,z+leg+.18,.18,.13,.28,col);box(x+.28,y+k*.24,z+leg+.24,.30,.13,.13,col);box(x+.43,y+k*.18,z+leg+.23,.15,.13,.13,colors.skin)}else{box(x+.06+(arms?.10:k*step*.6),y+k*.24,z+leg+.11,.18,.13,.34,col);box(x+.13+(arms?.10:0),y+k*.24,z+leg+.06,.15,.13,.13,colors.skin)}}
}
function shadow(g,P,a,l,w,scale){if(scale<.7)return;const c=Math.cos(a.a||0),s=Math.sin(a.a||0),pts=[[-l/2,-w/2],[l/2,-w/2],[l/2,w/2],[-l/2,w/2]].map(([x,y])=>P(a.x+x*c-y*s+.12,a.y+x*s+y*c-.10,0));face(g,pts,'#263b3a44')}
export function operationObjects(op){
 if(!op)return [];
 const out=[];for(const a of Object.values(op.actors)){if(a.hidden)continue;out.push({...a,layer:'actor',indoor:inside(building,a.x,a.y),time:op.moving===a.id||op.coupled&&a.id==='worker'&&op.moving==='cart'?op.time:0,stage:op.stage})}
 const p=palletPose(op);out.push({...p,a:p.a||0,kind:'pallet',layer:'cargo',indoor:inside(building,p.x,p.y)});
 for(const b of op.bundles){if(b.support==='truck')continue;const p=bundlePose(op,b);out.push({...p,a:p.a||0,kind:'cartons',layer:'cargo',indoor:inside(building,p.x,p.y),checked:b.checked,index:b.index,support:b.support})}
 return out;
}
export function drawOperationObject(g,screen,scale,o,vw,vh){
 const P=(x,y,z=0)=>{const p=screen(...world(x,y));return [p[0],p[1]-z*scale*Math.sqrt(3)/2]};
 const [sx,sy]=P(o.x,o.y,o.z||0),margin=Math.max(8,scale*(o.kind==='truck'?10:9));if(sx<-margin||sx>vw+margin||sy<-margin||sy>vh+margin)return;
 // At overview, small moving entities remain visible without scaling their physics.
 if(scale<.35){if(o.kind==='limousine'){g.fillStyle='#f5eddf';g.fillRect(Math.round(sx)-4,Math.round(sy)-1,8,3);return}if(o.layer==='actor'&&o.kind!=='truck'&&scale>.12){g.fillStyle=o.color||'#e6c86f';g.fillRect(Math.round(sx),Math.round(sy)-1,2,2)}if(o.kind==='truck'){g.fillStyle='#e5b457';g.fillRect(Math.round(sx)-2,Math.round(sy)-1,4,3)}return}
 const m=model(g,P,o,scale),b=m.box;
 if(o.kind==='trans'||o.kind==='reach'){
  const reach=o.kind==='reach',l=reach?1.9:1.65,w=reach?1.14:.87;shadow(g,P,o,l+1.5,w,scale);
  for(const x of [-.62,.64])for(const y of [-w*.41,w*.41])b(x,y,.04,.32,.18,.26,colors.rubber);
  b(0,0,.21,l,w,.20,colors.metal);b(reach?-.34:.10,0,.36,reach?1.12:.75,w,.75,colors.orange);b(-.67,0,.39,.52,w*.85,.07,colors.rubber);
  if(reach){b(-.42,0,1.18,.58,.54,.10,colors.rubber);person(b,-.48,0,.55,o.color||colors.blue,0,true,true);for(const j of [-1,1]){b(.64,j*.41,.42,.13,.12,Math.max(2.7,o.lift+1.6),colors.fork);b(-.77,j*.43,.4,.09,.09,2.25,colors.metal);b(-.09,j*.43,2.52,1.44,.09,.10,colors.metal)}b(.0,0,2.62,1.58,1.02,.12,colors.fork)}
  else{person(b,-.62,0,.38,o.color||colors.blue,0,true);b(.02,0,1.13,.10,.12,.65,colors.metal);b(-.10,0,1.7,.25,.46,.09,colors.fork)}
  const base=.7,tip=2.08+o.reach;for(const y of [-.31,.31])b((base+tip)/2,y,o.lift+.015,tip-base,.13,.075,colors.fork);b(.85+o.reach,0,o.lift+.03,.15,.9,.3,colors.metal);
  b(-.34,.02,reach?2.75:1.14,.17,.19,.11,colors.yellow);
 }else if(o.kind==='human'){
  shadow(g,P,o,.56,.43,scale);
  if(scale<1.8){person(b,0,0,0,o.color||'#5585a3',(o.moving===false?0:o.time*7),!o.civilian,!!o.seated,o.civilian,o.carrying);m.draw();return}
  const human=mesh(g,screen,scale,{x:world(o.x,o.y)[0],y:world(o.x,o.y)[1],z:o.z||0,a:o.a||0});
  if(o.seated&&!o.noChair)chair(human);
  personMesh(human,{seated:!!o.seated,moving:!o.seated&&o.moving!==false&&!!o.time&&!['scanner','broom','book','watering'].includes(o.tool),phase:o.time*7,gesture:o.gesture??o.time*3,color:o.color||'#5585a3',helmet:!o.civilian&&!o.manager});
  if(o.tool==='broom'){const sweep=Math.sin(o.time*6)*.18;human.box(.36,sweep,.03,.38,.25,.12,'#b9aa68');human.limb([.48,sweep,.12],[.2,.22,1.07],.065,'#aa936c')}else if(o.tool==='watering'){human.box(.30,.23,.82,.27,.22,.22,'#5798a2');human.limb([.35,.23,.9],[.72,.23,.70],.045,'#5798a2')}else if(o.tool==='book'){human.box(.28,0,.84,.27,.39,.055,'#e7d8b3')}else if(o.carrying){human.box(.36,.19,.78,.24,.25,.34,'#d6b781')}else if(o.tool==='scanner')human.box(.18,.24,1.02,.14,.11,.18,'#384e52');else if(o.tool==='tablet'){human.box(.18,-.18,1.04,.28,.36,.07,'#354f60');human.box(.20,-.16,1.11,.24,.30,.02,'#83c3cf')}human.flush();return;

 }else if(o.kind==='dog'){
  shadow(g,P,o,1.0,.48,scale);const stride=o.moving?Math.sin((o.time||0)*9)*.12:0;
  for(const k of [-1,1])for(const j of [-1,1])b(k*.32+j*k*stride,j*.16,.03,.14,.13,.35,'#8a603b');
  b(0,0,.30,.85,.35,.34,o.color||'#b78c59');b(.52,0,.42,.34,.33,.32,'#b78c59');b(.72,0,.42,.24,.24,.19,'#805b3d');
  for(const j of [-1,1])b(.44,j*.19,.48,.14,.09,.26,'#765234');b(-.5,Math.sin((o.time||0)*4)*.10,.49,.19,.12,.29,'#b78c59');
 }else if(o.kind==='ball'){
  const radius=Math.max(1,scale*.13);g.beginPath();g.arc(sx,sy,radius,0,Math.PI*2);g.fillStyle='#d28a40';g.fill();g.strokeStyle='#754b31';g.lineWidth=Math.max(.5,scale*.025);g.stroke();return;
 }else if(o.kind==='manager-desk'){
  for(const x of [-1,1])for(const y of [-.45,.45])b(x,y,0,.09,.09,.85,'#49635f');b(0,0,.82,2.4,1.2,.12,'#c5b58e');b(.42,0,.94,.12,.15,.18,'#3b515a');b(.42,0,1.12,.13,.64,.40,'#3b515a');b(.34,0,1.17,.025,.54,.28,'#83b7ae');b(-.18,0,.96,.21,.43,.04,'#4a5a5e');b(-.80,.28,.94,.22,.19,.11,'#e2d7b9');b(-.95,.15,.94,.46,.25,.045,'#577786');b(.81,-.28,.94,.25,.25,.18,'#dbd4b5');b(-.96,0,.1,.52,.95,.68,'#778d91');
 }else if(o.kind==='meeting-table'){for(const x of [-2,2])for(const y of [-.85,.85])b(x,y,0,.13,.13,.82,'#50666b');b(0,0,.82,5,2.2,.14,'#bdac83');for(const x of [-1.6,0,1.6]){b(x,.25,.97,.48,.34,.05,'#dbdec9');b(x,-.30,.98,.22,.18,.12,'#506369')}}else if(o.kind==='manager-board'){
  for(const x of [-1.10,1.10])b(x,0,0,.12,.20,1.95,'#445e5a');b(0,0,.8,2.5,.3,1.2,'#354c56');b(0,-.16,.9,2.26,.04,1.0,'#577d79');b(-.95,-.19,1.65,.28,.04,.14,o.alert?'#f29968':'#b9d899');b(0,-.19,1.35,2.0,.05,.12,'#34494b');if(o.ratio>0)b(-1+o.ratio,-.22,1.35,2*o.ratio,.05,.12,'#b4d782');for(const x of [-.65,0,.65])b(x,-.19,1.08,.4,.04,.11,'#a1b8aa');
 }else if(o.kind==='cart'){
  shadow(g,P,o,1.35,.85,scale);for(const x of [-.52,.52])for(const y of [-.30,.30])b(x,y,.025,.20,.13,.22,colors.rubber);
  b(0,0,.27,1.35,.82,.12,colors.metal);b(0,0,.40,1.23,.79,.18,colors.blue);for(const y of [-.38,.38])b(-.6,y,.45,.09,.08,.62,colors.metal);b(-.6,0,1.05,.10,.84,.09,colors.metal)
 }else if(o.kind==='pallet'){
  for(const y of [-.38,0,.38])b(0,y,0,1.18,.12,.12,colors.wood);for(const x of [-.46,-.23,0,.23,.46])b(x,0,.12,.16,.98,.065,'#d3b17d')
 }else if(o.kind==='inbound-stack'){
  const fill=o.quality==='quarentena'?'#d9a477':o.quality==='livre'?'#b8c292':'#cfb38c';for(let z=0;z<3;z++)for(const x of [-.265,.265])for(const y of [-.22,.22]){b(x,y,z*.29,.50,.41,.27,fill);b(x+.251,y,z*.29+.10,.014,.17,.08,'#eee2c8')}b(0,0,.89,1.11,.07,.035,o.quality==='quarentena'?'#da8054':o.quality==='livre'?'#8fc276':'#e3d6af');
 }else if(o.kind==='cartons'){
  for(let i=0;i<3;i++){const z=i===2?.28:0,x=i===2?0:(i-.5)*.25;b(x,0,z,.24,.33,.28,o.checked?'#d7ba87':'#ba9566');b(x+.122,0,z+.14,.012,.13,.08,'#ede7c9')}
 }else if(o.kind==='car'){
  shadow(g,P,o,4.5,1.9,scale);for(const x of [-1.35,1.4])for(const y of [-.83,.83])b(x,y,.05,.55,.25,.57,colors.rubber);
  b(0,0,.33,4.45,1.85,.58,o.color||'#b16e82');b(-.15,0,.91,2.22,1.6,.49,o.color||'#b16e82');b(.98,0,1.05,.07,1.35,.33,'#7eabb7');for(const y of [-.82,.82])b(-.15,y,1.04,1.72,.05,.34,'#72939e');for(const y of [-.67,.67])b(2.23,y,.64,.06,.32,.18,'#f9eabd');
 }else if(o.kind==='limousine'){
  // Original white stretch limousine; dark glass, chromed trim, six doors and
  // a glimpse of the fictional musical visitor in the rear passenger window.
  shadow(g,P,o,9.7,2.15,scale);
  for(const x of [-3.35,3.4])for(const y of [-.96,.96]){b(x,y,.035,.74,.32,.72,colors.rubber);b(x,y*1.065,.19,.40,.09,.40,'#a4aeab')}
  b(0,0,.38,9.35,2.05,.66,'#f0ebdb');b(-.25,0,1.04,6.4,1.83,.61,'#f9f6eb');
  b(3.03,0,.99,2.35,1.87,.10,'#fffbec');b(-4.03,0,1.03,1.1,1.85,.09,'#fff9ed');
  b(2.97,0,1.13,.09,1.72,.36,'#405b65');b(-3.47,0,1.13,.08,1.67,.36,'#405b65');
  for(const y of [-.925,.925])for(const x of [-2.67,-1.62,-.57,.48,1.53,2.45]){
   b(x,y,1.15,.91,.045,.36,'#425c65');b(x,y,1.12,.91,.055,.045,'#bdc9c6');
   b(x+.14,y*1.11,.83,.22,.04,.035,'#8d9a99');
  }
  for(const y of [-1.04,1.04]){b(0,y,.49,8.65,.045,.09,'#aab6b3');b(-2.66,y*.91,1.23,.21,.055,.18,'#dca77a');b(-2.66,y*.91,1.42,.24,.055,.12,'#9b6642');b(-2.66,y*.91,1.11,.30,.055,.14,'#bb7f93')}
  b(4.71,0,.50,.10,2.04,.15,'#aab6b3');b(-4.71,0,.50,.10,2.04,.15,'#aab6b3');
  for(const y of [-.75,.75]){b(4.69,y,.78,.06,.39,.17,'#ffefb1');b(-4.69,y,.78,.06,.37,.17,'#b2524d')}
 }else if(o.kind==='truck'){
  shadow(g,P,o,8,2.5,scale);for(const x of [-2.75,2.6])for(const y of [-1.00,1.00]){b(x,y,.08,.65,.36,.85,colors.rubber);b(x,y*1.09,.27,.31,.09,.30,colors.metal)}
  b(0,0,.94,7.9,2.35,o.inbound?.18:.25,colors.fork);if(o.inbound){b(-1.35,-1.18,1.12,5.1,.10,.34,'#b4c5b8');b(-1.35,1.18,1.12,5.1,.10,.34,'#b4c5b8');b(1.2,0,1.12,.12,2.40,1.4,'#688680')}else b(-1.30,0,1.12,5.15,2.48,2.60,'#d5d8c9');
  if(!o.inbound)b(-1.25,0,2.25,5.05,2.51,.16,'#67938b');b(2.65,0,1.15,2.4,2.42,2.3,o.inbound?o.color:'#dca149');b(3.87,0,2.43,.055,2.15,.61,'#587a86');
  for(const y of [-1.23,1.23])b(2.73,y,2.43,1.4,.06,.63,'#62828a');b(3.88,0,1.16,.12,2.4,.18,colors.fork);
  for(const y of [-.80,.80])b(3.94,y,1.45,.065,.35,.18,'#f9eabd')
 }
 m.draw();
}
