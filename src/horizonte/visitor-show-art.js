import {mesh} from './scenic-art.js';
import {personMesh} from './tech-detail.js';
import {plot,hash} from './geography.js';
function stroke(g,a,b,c,w){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()}
function shadow(g,screen,s,o){const [x,y]=screen(o.x+plot.x,o.y+plot.y);g.save();g.globalAlpha=.24/(1+(o.z||0)*.12);g.fillStyle='#263938';g.beginPath();g.ellipse(x,y,Math.max(1,s*.46),Math.max(1,s*.21),0,0,Math.PI*2);g.fill();g.restore()}
export function drawVisitorShowActor(g,screen,s,o){
 if(s<.5)return;const t=o.time||0,at={x:o.x+plot.x,y:o.y+plot.y,z:o.z||0,a:o.a||0};
 shadow(g,screen,s,o);g.save();g.globalAlpha=o.fade??1;const m=mesh(g,screen,s,at),b=m.box,L=m.limb;
 if(o.kind==='visitor-performer'){
  // Original retro-costumed tourist: teal trousers, apricot jacket, cream panels.
  const dance=o.dance||0,beat=t*8.6,step=(o.walking?.17:dance*.33)*Math.sin(beat),hips=.83+(o.flying?.03:.04*Math.abs(Math.sin(beat))*dance),skin='#dba67d',jacket='#dc8350',trim='#f0d4a1',denim='#426b83';
  for(const side of [-1,1]){const fx=side*step,fy=side*(.20+dance*.08);L([0,side*.16,hips],[fx*.58,fy,.45],.22,denim);L([fx*.58,fy,.45],[fx,fy,.10],.32,denim);b(fx-.16,fy-.17,.03,.36,.34,.12,'#dcd9be');b(fx+.09,fy-.18,.02,.16,.36,.12,'#b86745')}
  b(-.23,-.31,hips,.46,.62,.57,jacket);b(.231,-.135,hips+.05,.035,.27,.43,trim);b(-.25,-.32,hips+.40,.5,.64,.12,'#b96242');b(-.12,-.14,hips+.54,.25,.28,.14,skin);
  const headZ=hips+.66;b(-.21,-.235,headZ,.46,.47,.35,skin);b(-.24,-.26,headZ+.26,.54,.52,.17,'#483026');b(-.25,-.27,headZ+.08,.17,.54,.22,'#483026');
  for(const yy of [-.205,.04])b(.256,yy,headZ+.16,.033,.17,.105,'#29333a');b(.26,-.045,headZ+.195,.037,.09,.035,'#29333a');b(.26,-.07,headZ+.055,.025,.14,.035,'#985c47');
  const wave=(o.flying?.30: dance*.30)*Math.sin(t*6),right=[.33,-.44,hips+.31+(o.balo?.56:wave)],left=[.22,.47,hips+.14+wave];
  for(const [side,hand] of [[-1,right],[1,left]]){const elbow=[.05,side*.39,hips+.24+(side===-1&&o.balo?.28:0)];L([-.01,side*.29,hips+.44],elbow,.22,jacket);L(elbow,hand,.18,jacket);b(hand[0]-.08,hand[1]-.075,hand[2]-.05,.16,.15,.15,skin)}
  m.flush();
  if(o.balo>.01){
   const hand=m.point(right),colors=['#e55f73','#f2af52','#6eabc9','#b485d1','#f0d467','#70baa2','#d96e7c','#de9e69','#8fb8e7','#ed7d9a','#72b1a2','#f4ce75','#b59bdf'];
   const knots=colors.map((color,i)=>{const a=i*2.39996,r=.35+Math.sqrt(i/13)*1.16,sz=(.37+hash(i,11)*.15)*o.balo;const bx=.30+Math.cos(a)*r*o.balo+Math.sin(t*1.8+i)*.09,by=-.35+Math.sin(a)*r*o.balo,bz=right[2]+(1.05+(i%4)*.40+hash(i,31)*.33)*o.balo;return {color,sz,xy:m.point([bx,by,bz]),knot:m.point([bx,by,bz-sz*.95]),i}}).sort((a,b)=>a.xy[1]-b.xy[1]);
   for(const q of knots)stroke(g,hand,q.knot,'#eee4c3aa',Math.max(.65,s*.045));
   for(const q of knots){const [x,y]=q.xy,r=Math.max(1,s*q.sz);g.fillStyle='#26343d70';g.fillRect(Math.round(x-r*.7),Math.round(y-r*.78),Math.max(1,Math.round(r*1.4)),Math.max(1,Math.round(r*1.65)));g.fillStyle=q.color;g.beginPath();for(const [i,j] of [[-.60,-1],[.60,-1],[1,-.55],[1,.40],[.53,.93],[-.50,.93],[-1,.40],[-1,-.55]]){const px=Math.round(x+i*r*.76),py=Math.round(y+j*r);g.lineTo(px,py)}g.closePath();g.fill();g.fillStyle='#ffffff70';g.fillRect(Math.round(x-r*.42),Math.round(y-r*.68),Math.max(1,Math.round(r*.26)),Math.max(1,Math.round(r*.50)));g.fillStyle=q.color;g.fillRect(Math.round(q.knot[0]-.12*s),Math.round(q.knot[1]),Math.max(1,s*.2),Math.max(1,s*.10))}
  }
 }else{
  const driver=o.kind==='visitor-driver',phone=o.phone&&!driver,raise=driver?o.gesture:phone?1:o.up?.65:0,handTargets=phone?[[.42,-.21,1.52],[.42,.21,1.52]]:raise?[[.21,-.48,1.12+raise*.59],[.20,.46,1.1+raise*.28]]:null;
  personMesh(m,{color:driver?'#3e4b58':o.color||'#8c9899',skin:driver?'#c18b62':['#d9a578','#ae7959','#e0b691'][Math.abs(Math.round(o.x))%3],hair:driver?'#49413a':'#543b30',gesture:t*3,moving:o.walking||(!driver&&o.q<.94),phase:t*7,handTargets});
  if(driver){b(-.18,-.24,1.62,.42,.48,.11,'#374653');b(.18,-.21,1.62,.18,.42,.055,'#29323a');if(o.talking)b(.16,-.065,1.40,.04,.13,.04+.04*Math.abs(Math.sin(t*18)),'#50312c')}
  if(phone){b(.44,-.095,1.44,.055,.19,.27,'#303b3d');b(.50,-.06,1.48,.015,.12,.19,'#a4d0ca')}
  m.flush();
  if(phone&&(t*1.7+o.y*.23)%1<.07){const [x,y]=m.point([.50,0,1.65]);g.fillStyle='#fff1cd';g.fillRect(x-1,y-1,Math.max(2,s*.17),Math.max(2,s*.17))}
 }
 g.restore();
}