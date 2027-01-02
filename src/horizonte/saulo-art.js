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
 if(age<.18)return {...o,x:o.seat[0],y:o.seat[1],z:.63,seated:true,walk:0,embrace:0};
 const rise=smooth((age-.18)/.47);
 if(age<.65)return {...o,x:o.seat[0],y:mix(o.seat[1],o.route[0][1],rise),z:.63*(1-rise),seated:false,rise,walk:0,embrace:0};
 const progress=clamp((age-.65)/3.0),segments=o.route.length-1,segment=Math.min(segments-1,Math.floor(progress*segments)),part=smooth(progress*segments-segment),a=o.route[segment],b=o.route[segment+1];
 return {...o,x:mix(a[0],b[0],part),y:mix(a[1],b[1],part),z:0,seated:false,walk:progress<1?Math.sin(age*13)*2.7:0,embrace:smooth((age-3.65)/.65)};
}
const saulo={size:1.1,shirt:'#517f86',shade:'#31525b',pants:'#344450',hair:'#302721',skin:'#c78d63',light:'#f3bd90',style:'short'};
// Each silhouette is articulated: head, neck, jacket, knees, shoes, hands,
// individually shaded, and rendered in pixel clusters rather than voxels.
export function drawFamilyPerson(g,p,o,t,player=false){
 const [sx,sy]=p(o.x,o.y,o.z||0),k=o.size,seated=o.seated,walk=o.walk||0,embrace=o.embrace||0,phase=sauloPhase(t);
 g.save();g.translate(Math.round(sx),Math.round(sy));g.scale(o.mirror&&embrace>.05?-k:k,k);
 const f=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
 const poly=(pts,c)=>{g.fillStyle=c;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(Math.round(x),Math.round(y)):g.moveTo(Math.round(x),Math.round(y)));g.closePath();g.fill()};
 const limb=(a,b,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='square';g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()};
 const arm=(shoulder,elbow,hand)=>{limb(shoulder,elbow,o.shade,8);limb(shoulder,elbow,o.shirt,5);limb(elbow,hand,o.skin,5);f(hand[0]-2,hand[1]-2,5,5,o.light)};
 if(!seated){g.fillStyle='#211b2343';g.beginPath();g.ellipse(0,1,13,4,0,0,Math.PI*2);g.fill()}
 const hips=seated?-2:-23,head=hips-34+(player&&phase==='embrace'?4:0);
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
   const target=[22+sway*2-8*lower,hips-25+19*lower];arm([10,hips-20],[15,hips-10],target);
   // Violin silhouette: upper/lower bouts, narrow waist, bridge, strings, pegs.
   g.save();g.translate(-8+9*lower,hips-27+19*lower);g.rotate(-.23+lower*.85);
   poly([[-13,-6],[-8,-9],[-2,-9],[2,-5],[6,-5],[10,-7],[15,-4],[16,4],[11,7],[6,5],[2,5],[-2,9],[-9,9],[-13,5]],'#512d22');
   poly([[-11,-5],[-7,-7],[-2,-7],[2,-3],[6,-3],[10,-5],[14,-3],[14,3],[10,5],[6,3],[2,3],[-3,7],[-8,7],[-11,4]],'#b65d29');
   f(-8,-5,5,9,'#e29c50');f(-12,-2,24,2,'#dc863b');f(-4,-4,2,3,'#5c3023');f(-4,2,2,3,'#5c3023');f(0,-5,2,10,'#e7c083');f(-10,-4,4,8,'#3b2c29');
   f(9,-2,20,4,'#5a3828');f(24,-4,6,8,'#432e2a');f(23,-5,4,2,'#251f20');f(27,3,4,2,'#251f20');for(let j=0;j<4;j++)f(-6,-2+j,34,.55,j%2?'#dca875':'#ffd2a0');g.restore();
   const h=[-5+sway*12,hips-13+14*lower];arm([-11,hips-19],[-19,hips-8],h);
   const bowX=h[0]+1;limb([bowX-12,h[1]+16],[bowX+13,h[1]-29],'#704c35',2.2);limb([bowX-10,h[1]+16],[bowX+15,h[1]-29],'#f4e0c0',1.3);
  }else{
   arm([-11,hips-20],[-16-5*embrace,hips-10],[-12-7*embrace,hips-4+1*embrace]);arm([11,hips-20],[17+4*embrace,hips-10],[12+8*embrace,hips-4+1*embrace]);
  }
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
