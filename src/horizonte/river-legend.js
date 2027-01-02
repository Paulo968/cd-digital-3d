import {roads,river,hash,clamp} from './geography.js';
// The crossing is calculated from the mapped bridge and river centreline.
function intersection(a,b,c,d){const u=[b[0]-a[0],b[1]-a[1]],v=[d[0]-c[0],d[1]-c[1]],p=[c[0]-a[0],c[1]-a[1]],k=u[0]*v[1]-u[1]*v[0];if(!k)return null;const t=(p[0]*v[1]-p[1]*v[0])/k,q=(p[0]*u[1]-p[1]*u[0])/k;return t>=0&&t<=1&&q>=0&&q<=1?[a[0]+u[0]*t,a[1]+u[1]*t]:null}
const crossings=roads.filter(r=>r.bridge).flatMap(r=>r.points.slice(1).flatMap((b,i)=>river.slice(1).map((d,j)=>intersection(r.points[i],b,river[j],d)).filter(Boolean)));
const bridge=crossings[0];if(!bridge)throw Error('Mapped crossing missing');
export const legendPoint={x:bridge[0],y:bridge[1]};
export const legendDuration=18,legendNarrationAt=2.4;
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
export const legendCaptionLines=Object.freeze([[0,2.25,'Conta uma lenda de Ceres que'],[2.25,6.49,'canoas vazias subiam o Rio das Almas...'],[6.49,8.4,'contra a correnteza.'],[8.4,11.6,'Como se fossem conduzidas por almas.']]);
export function legendDialogue(age){const t=age-legendNarrationAt;const line=legendCaptionLines.find(([from,to])=>t>=from&&t<to);return line?line[2]:null}
export function legendAtmosphere(age){if(age<0||age>=legendDuration)return 0;return smooth(age/2.5)*(1-smooth((age-14.3)/(legendDuration-14.3)))}
export function legendPhase(age){return age>=legendDuration?'O rio voltou ao silêncio.':age<2.8?'A névoa se aproxima…':age<13.8?'Uma canoa sem tripulação sobe o rio…':age<16.7?'A canoa desaparece na neblina…':'Os sons da noite retornam…'}
export const createLegend=()=>({age:legendDuration,inside:false,seen:false,cooldown:0});
export function playLegend(s){s.age=0;s.seen=true;s.cooldown=legendDuration+2;return true}
export function advanceLegend(s,dt,{x,y,scale,enabled=true,night=true,day=0}){const inside=scale>=.65&&Math.hypot(x-legendPoint.x,y-legendPoint.y)<66;const entered=inside&&!s.inside;s.inside=inside;s.cooldown=Math.max(0,s.cooldown-dt);if(!inside){s.age=legendDuration;return false}if(!enabled)return false;s.age=Math.min(legendDuration,s.age+dt);return night&&day%3===0&&entered&&!s.cooldown?playLegend(s):false}
export function spiritPoses(age){if(age>=legendDuration||age<0)return [];return Array.from({length:9},(_,i)=>{const onset=.6+i*.37,u=(age-onset)/6.3;if(u<=0||u>=1)return null;const along=13+i*3.4,side=(i%3-1)*7+(hash(i,17)*3-1.5),drift=Math.sin(u*6+i)*1.6;return {x:legendPoint.x-along*.118+side+drift,y:legendPoint.y+along,z:1.0+u*14+i%3,alpha:Math.min(1,u*7,(1-u)*4)*(.68+hash(i,22)*.25),size:1.2+hash(i,23)*.6,phase:u}}).filter(Boolean)}
// Quiet, distant glimmers rather than cartoon ghosts. All geometry remains anchored in the river.
export function drawLegend(g,screen,scale,age,day){if(scale<.4||age>=legendDuration)return;const atmosphere=legendAtmosphere(age);g.save();for(const p of spiritPoses(age).filter((_,i)=>i%2===0)){const [x,y]=screen(p.x,p.y),z=y-p.z*scale*.866,r=Math.max(2,scale*(.35+p.size*.28));g.globalAlpha=p.alpha*atmosphere*.40;const glow=g.createRadialGradient(x,z,0,x,z,r*3);glow.addColorStop(0,'#d9fff0c0');glow.addColorStop(1,'#c5e9e000');g.fillStyle=glow;g.fillRect(x-3*r,z-3*r,6*r,6*r);g.fillStyle='#e3fff2';g.fillRect(Math.round(x-r*.28),Math.round(z-r*.45),Math.max(1,r*.56),Math.max(1,r*.9));g.strokeStyle='#bde8df';g.lineWidth=Math.max(1,scale*.045);g.globalAlpha*=.6;g.beginPath();g.ellipse(x,y,Math.max(2,scale*(1+p.phase*2)),Math.max(1,scale*(.3+p.phase*.4)),0,0,Math.PI*2);g.stroke()}g.restore()}

// Upstream follows the surveyed centreline in reverse (the river runs north).
const lengths=[0];for(let i=1;i<river.length;i++)lengths.push(lengths[i-1]+Math.hypot(river[i][0]-river[i-1][0],river[i][1]-river[i-1][1]));
let bridgeDistance=0,best=Infinity;
for(let i=1;i<river.length;i++){const a=river[i-1],b=river[i],dx=b[0]-a[0],dy=b[1]-a[1],t=clamp(((bridge[0]-a[0])*dx+(bridge[1]-a[1])*dy)/(dx*dx+dy*dy||1),0,1),d=Math.hypot(bridge[0]-a[0]-dx*t,bridge[1]-a[1]-dy*t);if(d<best){best=d;bridgeDistance=lengths[i-1]+t*(lengths[i]-lengths[i-1])}}
function riverAt(d){d=clamp(d,0,lengths.at(-1));const i=Math.max(1,lengths.findIndex(v=>v>=d)),a=river[i-1],b=river[i],t=(d-lengths[i-1])/(lengths[i]-lengths[i-1]||1);return {x:a[0]+(b[0]-a[0])*t,y:a[1]+(b[1]-a[1])*t,a:Math.atan2(a[1]-b[1],a[0]-b[0]),distance:d}}
export function phantomCanoe(age){if(age<0||age>=legendDuration)return null;const t=clamp((age-1.3)/15.5,0,1),enter=smooth((age-2.2)/3.1),exit=1-smooth((age-12.8)/3.9);return {...riverAt(bridgeDistance+42-27*t),alpha:enter*exit,bob:Math.sin(age*2.7)*.10}}
export function drawPhantomCanoe(g,screen,scale,age,day){const b=phantomCanoe(age);if(!b||scale<.4)return;const [x,y]=screen(b.x,b.y),[aheadX,aheadY]=screen(b.x+Math.cos(b.a),b.y+Math.sin(b.a));const a=Math.atan2(aheadY-y,aheadX-x);const u=Math.max(1,scale)*1.18,atmosphere=legendAtmosphere(age);if(atmosphere>0){g.save();for(let i=0;i<8;i++){const q=riverAt(clamp(b.distance+(i-3.5)*4.6,0,lengths.at(-1))),[mx,my]=screen(q.x,q.y),r=u*(5.5+hash(i,73)*2);g.save();g.translate(mx+Math.sin(age*.34+i)*u*1.4,my);g.scale(1,.54);const fog=g.createRadialGradient(0,0,0,0,0,r);fog.addColorStop(0,'rgba(191,222,216,'+(atmosphere*(.15+.06*hash(i,31)))+')');fog.addColorStop(.6,'rgba(149,190,193,'+(atmosphere*.08)+')');fog.addColorStop(1,'rgba(149,190,193,0)');g.fillStyle=fog;g.fillRect(-r,-r,2*r,2*r);g.restore()}g.restore()}g.save();g.translate(x,y);g.rotate(a);g.globalAlpha=b.alpha*(.82-.17*day);
 // Ripple trail downstream with a small, visibly empty wooden hull and its reflection.
 for(let i=1;i<=5;i++){g.strokeStyle='#c1e0dc';g.globalAlpha=b.alpha*(1-i/6)*.42;g.lineWidth=Math.max(.7,u*.075);g.beginPath();g.ellipse(-u*(2+i*1.1),0,u*(.4+i*.18),u*(.65+i*.21),0,0,Math.PI*2);g.stroke()}
 g.globalAlpha=b.alpha*.25;g.fillStyle='#a6e0de';g.beginPath();g.ellipse(0,u*.65,u*2.55,u*.75,0,0,Math.PI*2);g.fill();g.globalAlpha=b.alpha*.92;g.translate(0,b.bob*u);
 const hull=(fill)=>{g.fillStyle=fill;g.beginPath();g.moveTo(-u*2.7,0);g.lineTo(-u*1.5,-u*.78);g.lineTo(u*1.5,-u*.78);g.lineTo(u*2.7,0);g.lineTo(u*1.5,u*.78);g.lineTo(-u*1.5,u*.78);g.closePath();g.fill()};
 hull('#b4d2c3');g.scale(.96,.92);hull('#302f2b');g.scale(.91,.79);hull('#a17b54');g.scale(.86,.66);hull('#3b4c49');g.fillStyle='#c8ae83';for(const q of [-1.05,.65])g.fillRect(q*u,-u*.78,u*.24,u*1.56);g.restore();
 // Local mist is drawn in the plane of the water, not over the whole screen.
 if(scale>1){g.save();for(let i=0;i<4;i++){const mx=x+Math.sin(age*.4+i*2)*u*3,my=y+Math.cos(i*2)*u*1.6,r=u*(3+i*.65);const fog=g.createRadialGradient(mx,my,0,mx,my,r);fog.addColorStop(0,'rgba(198,222,217,'+(atmosphere*(.15-.035*day))+')');fog.addColorStop(1,'rgba(198,222,217,0)');g.fillStyle=fog;g.fillRect(mx-r,my-r,2*r,2*r)}g.restore()}
}

// Only guided visits open the historical introduction; incidental map exploration never does.
export const isRiverVisit=view=>view==='river'||view==='mystery-river';
export const shouldIntroduceRiver=(view,introduced)=>isRiverVisit(view)&&!introduced;
