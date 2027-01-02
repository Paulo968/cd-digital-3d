import {mesh} from './scenic-art.js';
import {personMesh} from './tech-detail.js';
import {plot,hash} from './geography.js';
function stroke(g,a,b,c,w){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()}
function shadow(g,screen,s,o){const [x,y]=screen(o.x+plot.x,o.y+plot.y);g.save();g.globalAlpha=.24/(1+(o.z||0)*.12);g.fillStyle='#263938';g.beginPath();g.ellipse(x,y,Math.max(1,s*.46),Math.max(1,s*.21),0,0,Math.PI*2);g.fill();g.restore()}
export function drawVisitorShowActor(g,screen,s,o){
 if(s<.5)return;const t=o.time||0,at={x:o.x+plot.x,y:o.y+plot.y,z:o.z||0,a:o.a||0};
 shadow(g,screen,s,o);g.save();g.globalAlpha=o.fade??1;const m=mesh(g,screen,s,at),b=m.box,L=m.limb;
 if(o.kind==='visitor-performer'){
  // Hand-drawn, 3/4-view pixel character. Independent illustrated silhouette,
  // deliberately more expressive than the generic voxel residents.
  const dance=o.dance||0,beat=t*8.6,step=Math.sin(beat)*(o.walking?4:dance*6),bounce=o.flying?0:Math.abs(Math.sin(beat))*dance*2;
  const [px,py]=m.point([0,0,0]),unit=s*1.90/64,lean=Math.sin(t*4.3)*dance*2;
  const skin='#e1ad81',shade='#b67b57',light='#f5cca1',hair='#30231f',jacket='#ad416b',purple='#574d8b',denim='#375d83';
  const rightX=-16+(o.flying?0:Math.sin(t*6)*dance*4),rightY=o.balo?-38:-23+Math.sin(t*6)*dance*7,leftX=16,leftY=-22-Math.sin(t*6)*dance*8;
  g.save();g.translate(px,py-bounce*unit);g.scale(unit,unit);
  const poly=(color,points)=>{g.fillStyle=color;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()};
  const rect=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  // Segmented denim with pronounced bell bottoms, seams and separate sneakers.
  for(const side of [-1,1]){
   const hip=side*6+lean,knee=side*7+step*side*.45,foot=side*9+step*side;
   poly('#283e5b',[[hip-5,-30],[hip+5,-30],[knee+4,-15],[foot+9,-3],[foot+8,0],[foot-8,0],[foot-9,-3],[knee-4,-15]]);
   poly(denim,[[hip-4,-29],[hip+4,-29],[knee+3,-15],[foot+8,-3],[foot-7,-3],[knee-3,-15]]);
   poly('#6484a5',[[hip-3,-28],[hip-1,-28],[knee-1,-15],[foot-4,-4],[foot-7,-4],[knee-3,-15]]);
   poly('#d7d9c9',[[foot-7,-3],[foot+5,-3],[foot+9,-1],[foot+9,2],[foot-8,2],[foot-9,0]]);
   rect('#9b4951',foot-6,0,13,2);rect('#f3edda',foot-5,-2,8,1);
  }
  // Arm sleeves follow the dance or extend to the balloon strings.
  function arm(side,hx,hy){
   const ax=side*10+lean,ex=(ax+hx)/2+side*3,ey=(-42+hy)/2+3;
   poly('#393459',[[ax-3,-44],[ax+3,-45],[ex+3,ey-3],[hx+3,hy-3],[hx+3,hy+3],[ex-3,ey+3],[ax-4,-38]]);
   poly(purple,[[ax-2,-43],[ax+2,-44],[ex+2,ey-2],[hx+2,hy-2],[hx+2,hy+1],[ex-2,ey+2],[ax-3,-39]]);
   poly(jacket,[[hx-3,hy-3],[hx+3,hy-3],[hx+3,hy],[hx-3,hy]]);
   rect(shade,hx-3,hy,6,5);rect(skin,hx-2,hy,4,4);rect(light,hx-1,hy,2,2);
  }
  arm(-1,rightX,rightY);arm(1,leftX,leftY);
  // Rounded bomber jacket with color blocking, zipper, collar and pockets.
  poly('#58304f',[[lean-10,-47],[lean+9,-47],[lean+13,-43],[lean+12,-32],[lean+10,-28],[lean-10,-28],[lean-13,-32],[lean-13,-43]]);
  poly(jacket,[[lean-10,-45],[lean+10,-45],[lean+11,-41],[lean+10,-31],[lean+8,-29],[lean-9,-29],[lean-11,-32],[lean-11,-42]]);
  poly(purple,[[lean-10,-46],[lean+10,-46],[lean+12,-42],[lean+10,-39],[lean+2,-41],[lean-2,-41],[lean-11,-39],[lean-12,-42]]);
  poly('#ce6489',[[lean-9,-39],[lean-4,-40],[lean-4,-32],[lean-8,-31],[lean-10,-33]]);
  rect('#e5b76b',lean,-45,1,14);rect('#ead9b8',lean+1,-44,1,3);rect('#703b68',lean-8,-32,5,1);rect('#703b68',lean+4,-32,5,1);
  rect('#413a59',lean-10,-29,20,2);rect('#63466c',lean-5,-47,10,3);
  // Head: shaped jaw, ears, nose, fringe, highlights and unmistakable narrow shades.
  const hx=lean*.65,hy=-48;g.save();g.translate(hx,hy);
  rect(shade,-4,-2,8,5);rect(skin,-3,-2,6,4);
  poly(shade,[[-8,-16],[-5,-20],[6,-20],[9,-16],[10,-8],[7,-3],[4,0],[-3,0],[-7,-3],[-10,-8]]);
  poly(skin,[[-7,-15],[-4,-19],[5,-19],[8,-15],[8,-7],[5,-2],[-3,-1],[-6,-4],[-8,-8]]);
  rect(shade,-10,-11,3,5);rect(skin,8,-11,3,5);rect(light,-5,-13,2,4);rect(light,1,-8,2,3);rect(shade,3,-7,2,2);
  // Rounded sculpted fringe: a stepped silhouette, not a cube.
  poly(hair,[[-11,-12],[-12,-17],[-10,-22],[-7,-25],[-2,-26],[5,-25],[10,-22],[12,-18],[11,-13],[8,-14],[5,-13],[-5,-13],[-9,-12]]);
  poly('#4b3427',[[-10,-19],[-7,-23],[-2,-24],[5,-23],[9,-21],[10,-19],[5,-21],[-3,-21],[-8,-18]]);
  poly('#251e1c',[[-10,-15],[-7,-16],[8,-16],[11,-15],[9,-13],[-8,-13]]);
  // Saturated slim sunglasses with visible bridge, lens glints and temples.
  rect('#a63547',-10,-12,21,2);poly('#24232c',[[-8,-11],[-1,-11],[-2,-8],[-6,-8],[-8,-9]]);
  poly('#24232c',[[2,-11],[9,-11],[8,-9],[6,-8],[3,-8]]);rect('#dd5860',-8,-12,7,1);rect('#dd5860',2,-12,7,1);
  rect('#b9c6c3',-6,-11,2,1);rect('#b9c6c3',4,-11,2,1);rect('#7b463b',-2,-4,5,1);rect(light,0,-3,2,1);
  g.restore();g.restore();
  const hand=[px+rightX*unit,py+(rightY+2-bounce)*unit];
  if(o.balo>.01){
   const colors=['#e55f73','#f2af52','#6eabc9','#b485d1','#f0d467','#70baa2','#d96e7c','#de9e69','#8fb8e7','#ed7d9a','#72b1a2','#f4ce75','#b59bdf'];
   const knots=colors.map((color,i)=>{const a=i*2.39996,r=.35+Math.sqrt(i/13)*1.16,sz=(.37+hash(i,11)*.15)*o.balo;const bx=.30+Math.cos(a)*r*o.balo+Math.sin(t*1.8+i)*.09,by=-.35+Math.sin(a)*r*o.balo,bz=(1.05+(i%4)*.40+hash(i,31)*.33)*o.balo;const xy=[hand[0]+(bx-.3)*s,hand[1]-bz*s+by*s*.18];return {color,sz,xy,knot:[xy[0],xy[1]+sz*s*.95],i}}).sort((a,b)=>a.xy[1]-b.xy[1]);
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
