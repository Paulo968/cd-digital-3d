// Original pixel characters and physical paths for the private family recital.
// All animation phases are driven by the native soundtrack, not by the city clock.
import {homeRecitalDuration,homeBowAt} from './night-life.js';
export const sauloTiming=Object.freeze({intro:1.4,musicEnd:1.4+homeRecitalDuration,embrace:1.4+homeRecitalDuration+4.15,end:1.4+homeRecitalDuration+6.2});
const clamp=(n)=>Math.max(0,Math.min(1,n));
const smooth=n=>{n=clamp(n);return n*n*(3-2*n)};
const mix=(a,b,t)=>a+(b-a)*t;
export function sauloPhase(t){
 return t<sauloTiming.intro?'prepare':t<sauloTiming.musicEnd?'recital':t<sauloTiming.musicEnd+.7?'finish':t<sauloTiming.embrace?'approach':t<sauloTiming.end?'embrace':'done';
}
export function sauloCamera(t,mobile=false){
 const q=smooth((t-.2)/3.2),r=smooth((t-sauloTiming.musicEnd)/3.5);
 return {zoom:mix(mobile?1.12:1.06,mobile?1.9:1.72,q)+r*.14,x:mix(365,371,q),y:mix(214,185,q)+r*10};
}
const family=[
 {seat:[3.38,6.03],route:[[3.38,5.55],[3.03,5.3],[3.03,3.5],[3.65,2.37]],size:.92,shirt:'#aa6379',shade:'#713d59',pants:'#555969',hair:'#563b2c',skin:'#d9a37d',light:'#f4c096',style:'long'},
 {seat:[4.46,6.03],route:[[4.46,5.55],[3.15,5.33],[3.2,3.64],[4.22,2.95]],size:.7,shirt:'#d1a04b',shade:'#9d6833',pants:'#394a65',hair:'#483229',skin:'#ca8b63',light:'#efb88a',style:'short'},
 {seat:[5.55,6.03],route:[[5.55,5.55],[6.36,5.35],[6.22,3.85],[5.43,2.46]],size:.64,shirt:'#9183c0',shade:'#61548f',pants:'#435875',hair:'#77513b',skin:'#e7b189',light:'#ffceaa',style:'bob',mirror:true}
];
export function familyPose(index,t){
 const o=family[index],age=t-sauloTiming.musicEnd-index*.12;
 if(age<.18)return {...o,x:o.seat[0],y:o.seat[1],z:.63,seated:true,facing:'saulo',walk:0,embrace:0};
 const rise=smooth((age-.18)/.47);
 if(age<.65)return {...o,x:o.seat[0],y:mix(o.seat[1],o.route[0][1],rise),z:.63*(1-rise),seated:false,rise,walk:0,embrace:0};
 const progress=clamp((age-.65)/3.0),segments=o.route.length-1,segment=Math.min(segments-1,Math.floor(progress*segments)),part=smooth(progress*segments-segment),a=o.route[segment],b=o.route[segment+1];
 return {...o,x:mix(a[0],b[0],part),y:mix(a[1],b[1],part),z:0,seated:false,walk:progress<1?Math.sin(age*13)*2.7:0,embrace:smooth((age-3.65)/.65)};
}
const saulo={size:1.1,shirt:'#517f86',shade:'#31525b',pants:'#344450',hair:'#302721',skin:'#c78d63',light:'#f3bd90',style:'short'};
// Instrument geometry uses a single local coordinate system. A bow stroke
// translates along its own axis; the hair stays on the strings throughout.
export function violinRig(t,hips=-23){
 const phase=sauloPhase(t),lower=phase==='finish'?smooth((t-sauloTiming.musicEnd)/.7):0;
 const stroke=phase==='recital'?homeBowAt(t-sauloTiming.intro):0;
 const x=3+lower*5,y=hips-19+lower*12,angle=-.06+lower*.78,c=Math.cos(angle),s=Math.sin(angle);
 const point=(a,b)=>[x+a*c-b*s,y+a*s+b*c];
 const along=(a,b)=>[a-b*.42,b*.9075];
 const at=(d,offset=0)=>{const [a,b]=along(8,d);return point(a+offset,b)};
 // Same bridge contact at d=0, frog at the near end, tip at the far end.
 const shift=stroke*8,near=18+shift,far=-23+shift;
 return {x,y,angle,point,bridge:at(0),neck:point(23,1.4),grip:at(near,-2.1),tip:at(far,-2.1),hairGrip:at(near),hairTip:at(far)};
}
// Each silhouette is articulated: head, neck, jacket, knees, shoes, hands,
// individually shaded, and rendered in pixel clusters rather than voxels.
export function drawFamilyPerson(g,p,o,t,player=false){
 const [sx,sy]=p(o.x,o.y,o.z||0),k=o.size,seated=o.seated,walk=o.walk||0,embrace=o.embrace||0,phase=sauloPhase(t);
 g.save();g.translate(Math.round(sx),Math.round(sy));g.scale((player&&['prepare','recital','finish'].includes(phase))||(o.mirror&&(embrace>.05||o.action==='play'))||o.lookLeft?-k:k,k);
 const f=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
 const poly=(pts,c)=>{g.fillStyle=c;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(Math.round(x),Math.round(y)):g.moveTo(Math.round(x),Math.round(y)));g.closePath();g.fill()};
 const limb=(a,b,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='square';g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()};
 const arm=(shoulder,elbow,hand)=>{limb(shoulder,elbow,o.shade,8);limb(shoulder,elbow,o.shirt,5);limb(elbow,hand,o.skin,5);f(hand[0]-2,hand[1]-2,5,5,o.light)};
 if(!seated){g.fillStyle='#211b2343';g.beginPath();g.ellipse(0,1,13,4,0,0,Math.PI*2);g.fill()}
 const hips=seated?-2:-23,head=hips-34+(player&&phase==='embrace'?4:0);
 // The couch faces the fireplace (-y in world space, upper-right on screen).
 // Draw the audience from behind, with their shoulders, head and knees all
 // oriented toward Saulo rather than merely mirroring a front-facing face.
 if(seated&&o.facing==='saulo'){
  const turn=o.style==='long'?1:o.style==='short'?2:0;
  // Thighs extend forward/right into the room; feet are mostly occluded by the backrest.
  poly([[-8,-5],[3,-8],[17,-5],[20,-1],[11,3],[1,4],[-8,1]],o.pants);
  limb([13,-2],[17,9],o.pants,6);limb([4,2],[8,13],'#35424c',6);
  f(16,7,6,4,'#352f30');f(7,11,6,4,'#352f30');
  // Far arm on lap, then the back and the near shoulder.
  arm([8,-22],[13,-15],[15,-6]);
  poly([[-12,-20],[-7,-25],[5,-26],[11,-21],[10,-5],[4,0],[-8,-2],[-13,-7]],'#3c302d');
  poly([[-11,-19],[-6,-24],[4,-25],[10,-21],[9,-6],[4,-1],[-8,-3],[-12,-7]],o.shirt);
  poly([[-10,-19],[-6,-23],[-4,-5],[-8,-3],[-12,-7]],o.shade);
  f(-3,-22,9,2,'#ffffff25');f(0,-13,2,8,'#ffffff16');f(-7,-4,12,1,o.shade);
  arm([-9,-18],[-5,-10],[7,-5]);
  // Nape, back of head and only the far-edge cheek are visible.
  f(-3,-29,8,6,o.skin);
  const hy=-35;
  if(o.style==='long')poly([[-12,hy-11],[-8,hy-18],[5,hy-18],[11,hy-13],[12,hy+2],[9,hy+14],[1,hy+18],[-10,hy+15],[-13,hy+6]],o.hair);
  poly([[-11,hy-10],[-7,hy-16],[4,hy-17],[10,hy-12],[12+turn,hy-6],[12+turn,hy-1],[15+turn,hy+1],[11+turn,hy+3],[8,hy+8],[-5,hy+8],[-11,hy+3]],o.skin);
  poly([[-12,hy-9],[-9,hy-16],[-4,hy-20],[6,hy-19],[11,hy-15],[13,hy-10],[10,hy-7],[7,hy-6],[7,hy+3],[3,hy+8],[-6,hy+9],[-12,hy+3]],o.hair);
  f(-8,hy-15,12,2,'#ffffff20');f(-9,hy-3,3,7,'#00000019');f(6,hy-3,4,5,o.skin);
  f(11+turn,hy-3,2,1,'#674a38'); // tiny edge profile, no front-facing eyes or smile
  if(o.style==='long')poly([[-10,hy+2],[-2,hy+5],[5,hy+2],[6,hy+15],[1,hy+18],[-10,hy+14]],o.hair);
  if(o.style==='bob')poly([[-11,hy-1],[-4,hy+1],[5,hy+1],[6,hy+10],[-6,hy+11],[-11,hy+6]],o.hair);
  g.restore();return;
 }

 if(seated){ // bend knees toward the floor, not standing on the sofa.
  poly([[-11,hips-3],[2,hips-3],[-9,hips+7],[-18,hips+5],[-18,hips+2]],o.pants);
  poly([[0,hips-2],[10,hips],[2,hips+8],[-8,hips+7]],'#293941');
  limb([-15,hips+5],[-13,hips+15],o.pants,7);limb([-2,hips+7],[1,hips+17],o.pants,7);
  f(-18,hips+14,9,4,'#312b2a');f(-3,hips+16,9,4,'#322b29');
 }else{
  limb([-6,hips+2],[-7-walk,-8],o.pants,9);limb([-7-walk,-8],[-6-walk,-2],'#293a44',7);
  limb([5,hips+2],[6+walk,-8],o.pants,9);limb([6+walk,-8],[7+walk,-2],'#283641',7);
  f(-12-walk,-4,12,5,'#302c29');f(2+walk,-4,12,5,'#2d2928');f(-12-walk,0,12,1,'#9f8979');f(2+walk,0,12,1,'#9f8979');
 }
 // Shaped knit sweater with neckline, light and folds.
 poly([[-12,hips-22],[-6,hips-25],[7,hips-25],[13,hips-20],[10,hips-4],[8,hips+1],[-9,hips+1],[-12,hips-5]],'#282529');
 poly([[-11,hips-21],[-5,hips-24],[6,hips-24],[11,hips-19],[9,hips-4],[7,hips],[-8,hips],[-10,hips-5]],o.shirt);
 poly([[5,hips-23],[11,hips-19],[9,hips-3],[6,hips]],o.shade);f(-8,hips-16,2,13,'#ffffff14');f(-6,hips-5,12,2,o.shade);f(-6,hips-1,11,1,'#f2ceab30');
 f(-4,hips-28,8,6,o.skin);poly([[-5,hips-24],[0,hips-20],[5,hips-24]],'#dad1b7');
 // Head, nose, ears, eyes, cheek, hairline and reflected amber highlights.
 const y=head;
 if(o.style==='long')poly([[-11,y-13],[9,y-13],[13,y-5],[13,y+12],[9,y+24],[3,y+22],[-6,y+15],[-13,y+20],[-14,y+1]],o.hair);
 poly([[-10,y-11],[-6,y-15],[7,y-15],[11,y-11],[12,y+2],[9,y+8],[3,y+11],[-4,y+10],[-10,y+4]],'#694438');
 poly([[-9,y-9],[-5,y-12],[7,y-12],[10,y-8],[10,y-1],[13,y+1],[10,y+3],[8,y+8],[2,y+10],[-4,y+8],[-8,y+4]],o.skin);
 f(-6,y-9,9,5,o.light);f(-8,y-2,4,6,o.skin);f(-10,y-1,3,4,o.light);f(1,y+5,7,2,o.light);f(3,y+1,4,2,'#a85e49');
 f(2,y-3,5,1,'#59413b');f(5,y-2,2,2,'#342b2a');f(5,y+5,4,1,'#6f4039');f(8,y+1,4,1,o.light);
 if(player){f(-2,y-3,2,2,'#49312c');f(-3,y+6,8,2,'#6e4b37');f(-5,y+7,11,1,'#72503e')}
 poly([[-11,y-10],[-9,y-16],[-5,y-19],[6,y-19],[10,y-16],[13,y-12],[11,y-7],[7,y-10],[2,y-9],[-2,y-12],[-6,y-8],[-9,y-4]],o.hair);
 f(-7,y-16,9,2,'#ffffff18');f(2,y-13,8,1,'#ffffff14');
 if(o.style==='bob'){f(-11,y-7,4,16,o.hair);f(9,y-7,3,10,o.hair)}
 if(player){
  const playing=phase==='recital',hold=phase==='prepare'||playing||phase==='finish',sway=playing?homeBowAt(t-sauloTiming.intro):0;const lower=phase==='finish'?smooth((t-sauloTiming.musicEnd)/.7):0;
  if(hold){

   // A compact violin resting under the jaw. All points are derived from one
   // rig: left hand wraps the fingerboard; the bow hair slides over its bridge.
   const rig=violinRig(t,hips),{neck,grip,tip,hairGrip,hairTip}=rig;
   arm([10,hips-20],[18,hips-9],neck);
   arm([-11,hips-19],[-17,hips-7],grip);
   g.save();g.translate(rig.x,rig.y);g.rotate(rig.angle);
   // Rounded, unequal lower & upper bouts, inward C-bouts and narrow neck.
   poly([[-8,-4],[-6,-7],[-2,-8],[2,-7],[4,-5],[4,-3],[7,-3],[7,-5],[10,-6],[13,-5],[15,-3],[15,3],[13,5],[10,6],[7,5],[7,3],[4,3],[4,5],[2,7],[-2,8],[-6,7],[-8,4]],'#45281f');
   poly([[-7,-4],[-5,-6],[-1,-7],[2,-6],[3,-4],[3,-2],[8,-2],[8,-4],[10,-5],[13,-4],[14,-2],[14,2],[13,4],[10,5],[8,4],[8,2],[3,2],[3,4],[2,6],[-1,7],[-5,6],[-7,4]],'#b56533');
   poly([[-6,-4],[-4,-6],[-1,-6],[2,-4],[2,4],[-1,6],[-4,5],[-6,3]],'#d88b48');
   f(-6,-3,4,6,'#3c2926'); // chin rest
   f(-2,-2,6,4,'#75472e'); // tailpiece
   f(4,-5,1,3,'#543126');f(4,3,1,2,'#543126'); // f holes
   f(8,-4,1,8,'#f2c186'); // bridge
   f(12,-2,15,4,'#6e4530');f(12,-1,15,2,'#41312b'); // narrow ebony fingerboard
   f(26,-3,4,6,'#683c26');f(25,-4,3,2,'#362720');f(28,3,3,2,'#362720');
   f(30,-2,2,4,'#b1713e'); // scroll
   for(let j=0;j<4;j++){g.strokeStyle=j%2?'#e2b58c':'#f8e0bd';g.lineWidth=.45;g.beginPath();g.moveTo(1,-1.1+j*.7);g.lineTo(29,-1.1+j*.7);g.stroke()}
   g.restore();
   // Hair and stick share the same geometry, and the hair crosses the bridge.
   limb(grip,tip,'#75492e',1.9);limb(hairGrip,hairTip,'#f1d9ae',1.1);
   limb(grip,hairGrip,'#3a2d26',2.7);limb(tip,hairTip,'#b68047',1.2);
   // Fingertips overlay the neck and frog, not the air beside them.
   f(neck[0]-2,neck[1]-1,4,3,o.light);f(grip[0]-2,grip[1]-2,4,4,o.light);

  }else{
   arm([-11,hips-20],[-16-5*embrace,hips-10],[-12-7*embrace,hips-4+1*embrace]);arm([11,hips-20],[17+4*embrace,hips-10],[12+8*embrace,hips-4+1*embrace]);
  }
 }else if(o.action==='cook'){
  // Apron and a spoon aligned with the pot on the stove.
  poly([[-6,hips-21],[5,hips-21],[8,hips-4],[-8,hips-4]],'#e5c89f');
  f(-5,hips-18,10,3,'#f3ddbd');f(-4,hips-10,8,4,'#bd9672');
  const [px,py]=p(8.44,.97,1.34),tx=(px-sx)/k,ty=(py-sy)/k,sw=Math.sin(t*5)*2.3;
  const hand=[tx-5,ty-6+sw];
  arm([-10,hips-20],[-5,hips-10],[6,hips-8]);
  arm([10,hips-20],[18,hips-21],hand);
  limb(hand,[tx+sw,ty+2],'#775036',2);f(hand[0]-2,hand[1]-2,4,4,o.light);
 }else if(o.action==='play'){
  const reach=2+Math.sin(t*4+o.x)*3;
  arm([-10,hips-20],[-13,hips-10],[-13-reach,hips-7]);
  arm([10,hips-20],[14,hips-12],[14+reach,hips-13]);
 }else if(o.action==='join'){
  arm([-10,hips-20],[-14,hips-11],[-18,hips-5]);
  arm([10,hips-20],[15,hips-11],[20,hips-5]);
 }else if(seated){arm([-10,hips-20],[-13,hips-10],[-10,hips]);arm([10,hips-20],[11,hips-9],[4,hips+1])}
 else if(embrace>.05){arm([-10,hips-20],[-6,hips-12],[7+8*embrace,hips-14]);arm([10,hips-20],[15,hips-16],[16+4*embrace,hips-18])}
 else{arm([-10,hips-20],[-11-walk,hips-10],[-11-walk,hips-5]);arm([10,hips-20],[11+walk,hips-9],[11+walk,hips-5])}
 g.restore();
}
export function drawSauloFamily(g,p,t){
 const phase=sauloPhase(t);
 const main={...saulo,x:4.77,y:2.47,z:0,embrace:smooth((t-sauloTiming.embrace)/.6)};
 const actors=[{...main,player:true},...family.map((_,i)=>familyPose(i,t))].sort((a,b)=>a.x+a.y-b.x-b.y);
 for(const o of actors)drawFamilyPerson(g,p,o,t,!!o.player);
}

// Separate, repeating day routine. No recital media or city clock required.
// The wife cooks and walks around the furniture to the children on the rug.
export const dayCycle=32;
const dayRoute=[[8.28,1.99],[7.8,2.2],[6.75,3.4],[6.8,5.35],[6.75,7.45],[4.8,7.85]];
function routeAt(q){
 const u=clamp(q)*(dayRoute.length-1),i=Math.min(dayRoute.length-2,Math.floor(u)),f=u-i;
 const a=dayRoute[i],b=dayRoute[i+1];return [mix(a[0],b[0],f),mix(a[1],b[1],f)];
}
export function sauloDayPose(time){
 const t=((time%dayCycle)+dayCycle)%dayCycle;
 const cooking=t<11,going=t>=11&&t<16,joining=t>=16&&t<26;
 const [x,y]=routeAt(cooking?0:going?(t-11)/5:joining?1:1-(t-26)/6);
 const actor={...family[0],size:.97,x,y,z:0,seated:false,action:cooking?'cook':joining?'join':'walk',lookLeft:joining&&Math.sin(t*.9)<0,walk:going||(!cooking&&!joining)?Math.sin(t*12)*2:0};
 const a={...family[1],x:3.23+.22*Math.sin(t*1.7),y:8.25+.15*Math.cos(t*2.5),z:0,seated:false,action:'play',walk:Math.sin(t*4)*.55};
 const b={...family[2],x:5.76+.22*Math.cos(t*1.7),y:8.4+.15*Math.sin(t*2.5),z:0,seated:false,action:'play',walk:Math.cos(t*4)*.55};
 // The ball passes from one child to the other, with a small bounce.
 const q=(Math.sin(t*2.1-Math.PI/2)+1)/2;
 const ball={x:mix(a.x+.37,b.x-.37,q),y:mix(a.y,b.y,q)-.03,z:.15+Math.sin(q*Math.PI)*.13};
 return {t,phase:cooking?'cook':going?'walk':joining?'play':'return',actors:[actor,a,b],ball};
}
export function sauloDayStatus(time){
 const phase=sauloDayPose(time).phase;
 return {cook:'Preparando o almoço · crianças brincando',walk:'Ela vai brincar com os filhos',play:'Brincadeira em família',return:'De volta à cozinha'}[phase];
}
export function drawSauloDay(g,p,time){
 const {actors,ball,t}=sauloDayPose(time);
 const [x,y]=p(ball.x,ball.y,ball.z),[sx,sy]=p(ball.x,ball.y,0);
 g.fillStyle='#523d3655';g.beginPath();g.ellipse(sx,sy,4,2,0,0,Math.PI*2);g.fill();
 g.fillStyle='#ae573c';g.beginPath();g.ellipse(x,y,5,5,0,0,Math.PI*2);g.fill();
 g.fillStyle='#edac65';g.fillRect(x-3,y-3,4,2);g.fillStyle='#c56b42';g.fillRect(x-3,y+1,7,2);
 for(const o of actors.sort((a,b)=>a.x+a.y-b.x-b.y))drawFamilyPerson(g,p,o,t);
}

export function sauloDayCamera(time,mobile=false){
 const t=((time%dayCycle)+dayCycle)%dayCycle;
 const q=smooth((t-12)/4)*(1-smooth((t-25)/6));
 return {zoom:mix(mobile?1.18:1.05,mobile?1.46:1.27,q),x:mix(365,303,q),y:mix(235,252,q)};
}
