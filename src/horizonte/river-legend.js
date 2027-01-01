import {roads,river,hash,clamp} from './geography.js';
// The crossing is calculated from the mapped bridge and river centreline.
function intersection(a,b,c,d){const u=[b[0]-a[0],b[1]-a[1]],v=[d[0]-c[0],d[1]-c[1]],p=[c[0]-a[0],c[1]-a[1]],k=u[0]*v[1]-u[1]*v[0];if(!k)return null;const t=(p[0]*v[1]-p[1]*v[0])/k,q=(p[0]*u[1]-p[1]*u[0])/k;return t>=0&&t<=1&&q>=0&&q<=1?[a[0]+u[0]*t,a[1]+u[1]*t]:null}
const crossings=roads.filter(r=>r.bridge).flatMap(r=>r.points.slice(1).flatMap((b,i)=>river.slice(1).map((d,j)=>intersection(r.points[i],b,river[j],d)).filter(Boolean)));
const bridge=crossings[0];if(!bridge)throw Error('Mapped crossing missing');
export const legendPoint={x:bridge[0],y:bridge[1]};
export const legendDuration=18;
export const createLegend=()=>({age:legendDuration,inside:false,seen:false,cooldown:0});
export function playLegend(s){s.age=0;s.seen=true;s.cooldown=legendDuration+2;return true}
export function advanceLegend(s,dt,{x,y,scale,enabled=true,night=true,day=0}){const inside=scale>=.65&&Math.hypot(x-legendPoint.x,y-legendPoint.y)<66;const entered=inside&&!s.inside;s.inside=inside;s.cooldown=Math.max(0,s.cooldown-dt);s.age=Math.min(legendDuration,s.age+dt);return enabled&&night&&day%3===0&&entered&&!s.cooldown?playLegend(s):false}
export function spiritPoses(age){if(age>=legendDuration||age<0)return [];return Array.from({length:9},(_,i)=>{const onset=.6+i*.37,u=(age-onset)/6.3;if(u<=0||u>=1)return null;const along=13+i*3.4,side=(i%3-1)*7+(hash(i,17)*3-1.5),drift=Math.sin(u*6+i)*1.6;return {x:legendPoint.x-along*.118+side+drift,y:legendPoint.y+along,z:1.0+u*14+i%3,alpha:Math.min(1,u*7,(1-u)*4)*(.68+hash(i,22)*.25),size:1.2+hash(i,23)*.6,phase:u}}).filter(Boolean)}
// Hand-built translucent pixel sprites, water rings, and lantern-like trails.
export function drawLegend(g,screen,scale,age,day){if(scale<.4)return;g.save();g.imageSmoothingEnabled=false;for(const p of spiritPoses(age)){const [x,y]=screen(p.x,p.y),z=y-p.z*scale*.866,px=Math.max(1,Math.round(scale*p.size/5)),cx=Math.round(x),cy=Math.round(z);g.globalAlpha=p.alpha*(day>.6?.58:.90);g.strokeStyle='#dcfff0';g.lineWidth=Math.max(1,scale*.12);g.beginPath();g.ellipse(x,y,Math.max(2,scale*(1.2+p.phase*3)),Math.max(1,scale*(.42+p.phase)),0,0,Math.PI*2);g.stroke();g.globalAlpha*=.37;for(let i=1;i<=4;i++){g.fillStyle='#aee9dd';g.fillRect(cx+Math.round(Math.sin(i+p.phase*5)*px)-px/2,cy+i*2*px,px,px)}g.globalAlpha=p.alpha*(day>.6?.66:1);g.fillStyle='#a6dfd6';g.fillRect(cx-2*px,cy-2*px,4*px,5*px);g.fillRect(cx-3*px,cy-px,6*px,4*px);g.fillStyle='#e1fff0';g.fillRect(cx-2*px,cy-2*px,4*px,3*px);g.fillRect(cx-3*px,cy-px,5*px,2*px);g.fillRect(cx-3*px,cy+2*px,px,2*px);g.fillRect(cx,cy+2*px,px,2*px);g.fillRect(cx+2*px,cy+2*px,px,px);g.fillStyle='#426b74';g.fillRect(cx-px,cy,px,px);g.fillRect(cx+px,cy,px,px)}g.restore()}

// Upstream follows the surveyed centreline in reverse (the river runs north).
const lengths=[0];for(let i=1;i<river.length;i++)lengths.push(lengths[i-1]+Math.hypot(river[i][0]-river[i-1][0],river[i][1]-river[i-1][1]));
let bridgeDistance=0,best=Infinity;
for(let i=1;i<river.length;i++){const a=river[i-1],b=river[i],dx=b[0]-a[0],dy=b[1]-a[1],t=clamp(((bridge[0]-a[0])*dx+(bridge[1]-a[1])*dy)/(dx*dx+dy*dy||1),0,1),d=Math.hypot(bridge[0]-a[0]-dx*t,bridge[1]-a[1]-dy*t);if(d<best){best=d;bridgeDistance=lengths[i-1]+t*(lengths[i]-lengths[i-1])}}
function riverAt(d){d=clamp(d,0,lengths.at(-1));const i=Math.max(1,lengths.findIndex(v=>v>=d)),a=river[i-1],b=river[i],t=(d-lengths[i-1])/(lengths[i]-lengths[i-1]||1);return {x:a[0]+(b[0]-a[0])*t,y:a[1]+(b[1]-a[1])*t,a:Math.atan2(a[1]-b[1],a[0]-b[0]),distance:d}}
export function phantomCanoe(age){if(age<0||age>=legendDuration)return null;const t=age/legendDuration;return {...riverAt(bridgeDistance+42-27*t),alpha:Math.min(1,t*5,(1-t)*5),bob:Math.sin(age*2.7)*.1}}
export function drawPhantomCanoe(g,screen,scale,age,day){const b=phantomCanoe(age);if(!b||scale<.4)return;const [x,y]=screen(b.x,b.y),[aheadX,aheadY]=screen(b.x+Math.cos(b.a),b.y+Math.sin(b.a));const a=Math.atan2(aheadY-y,aheadX-x);const u=Math.max(1,scale);g.save();g.translate(x,y);g.rotate(a);g.globalAlpha=b.alpha*(.82-.17*day);
 // Ripple trail downstream with a small, visibly empty wooden hull and its reflection.
 for(let i=1;i<=5;i++){g.strokeStyle='#c1e0dc';g.globalAlpha=b.alpha*(1-i/6)*.42;g.lineWidth=Math.max(.7,u*.075);g.beginPath();g.ellipse(-u*(2+i*1.1),0,u*(.4+i*.18),u*(.65+i*.21),0,0,Math.PI*2);g.stroke()}
 g.globalAlpha=b.alpha*.25;g.fillStyle='#a6e0de';g.beginPath();g.ellipse(0,u*.65,u*2.55,u*.75,0,0,Math.PI*2);g.fill();g.globalAlpha=b.alpha*.92;g.translate(0,b.bob*u);
 const hull=(fill)=>{g.fillStyle=fill;g.beginPath();g.moveTo(-u*2.7,0);g.lineTo(-u*1.5,-u*.78);g.lineTo(u*1.5,-u*.78);g.lineTo(u*2.7,0);g.lineTo(u*1.5,u*.78);g.lineTo(-u*1.5,u*.78);g.closePath();g.fill()};
 hull('#302f2b');g.scale(.91,.79);hull('#a17b54');g.scale(.86,.66);hull('#4b5550');g.fillStyle='#b8976d';for(const q of [-1.05,.65])g.fillRect(q*u,-u*.78,u*.24,u*1.56);g.restore();
 // Local mist is drawn in the plane of the water, not over the whole screen.
 if(scale>1){g.save();for(let i=0;i<4;i++){const mx=x+Math.sin(age*.4+i*2)*u*3,my=y+Math.cos(i*2)*u*1.6,r=u*(3+i*.65);const fog=g.createRadialGradient(mx,my,0,mx,my,r);fog.addColorStop(0,'rgba(198,222,217,'+(b.alpha*(.12-.035*day))+')');fog.addColorStop(1,'rgba(198,222,217,0)');g.fillStyle=fog;g.fillRect(mx-r,my-r,2*r,2*r)}g.restore()}
}

// Only guided visits open the historical introduction; incidental map exploration never does.
export const isRiverVisit=view=>view==='river'||view==='mystery-river';
export const shouldIntroduceRiver=(view,introduced)=>isRiverVisit(view)&&!introduced;
