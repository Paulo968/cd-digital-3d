// Deterministic kinematics, in metres. Contact is evaluated on each animation step.
// The vehicle has a fixed heading; only its load and forks enter the truck.
export const STAGE={x:11,z:-3,y:0,yaw:Math.PI/2};
export const FORK={x:11,home:1.6,offset:1.85,drop:-8.75,rest:-.07,lift:.14,deck:.045};
export const clamp=t=>Math.max(0,Math.min(1,t));
export const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
export const mix=(a,b,t)=>a+(b-a)*t;
export function point(a,b,t){return a.map((v,i)=>mix(v,b[i],ease(t)))}
export function track(keys,t){t=clamp(t);for(let i=1;i<keys.length;i++){if(t<=keys[i][0])return point(keys[i-1][1],keys[i][1],(t-keys[i-1][0])/(keys[i][0]-keys[i-1][0]));}return keys.at(-1)[1].slice()}
export const boxSlot=i=>({x:(i%2-.5)*.58,y:.20+(i>=4?.432:0),z:((i/2|0)%2-.5)*.46});
export function slotWorld(i){const b=boxSlot(i);return [STAGE.x+b.z,b.y,STAGE.z-b.x]}
export function loading(p){
 const {home,offset,drop,rest,lift,deck}=FORK, engage=STAGE.z+offset;
 const z=track([[0,[home]],[.24,[engage]],[.36,[engage]],[.68,[drop]],[.78,[drop]],[1,[home]]],p)[0];
 const carriage=track([[0,[rest]],[.24,[rest]],[.36,[lift]],[.68,[lift]],[.78,[rest+deck]],[.86,[rest]],[1,[rest]]],p)[0];
 const pal=p<.24?[STAGE.x,0,STAGE.z]:p<.78?[STAGE.x,Math.max(0,carriage-rest),z-offset]:[STAGE.x,deck,drop-offset];
 return {x:FORK.x,z,carriage,pal,attached:p>=.24&&p<.78,delivered:p>=.78};
}
// Static broad-phase obstacles: each rectangle represents a solid floor footprint.
// Fork body and load/garfs are kept separate so forks may enter pallet slots / dock.
export const obstacles=[
 ...[-13.6,-10,-6.4].map(x=>({name:'porta-paletes',x,z:-4.4,hx:.85,hz:3.7})),
 ...[-2.7,.1].map(x=>({name:'flow rack',x,z:-6.93,hx:1.35,hz:1.04})),
 ...[-2.2,.5,4.4].map(x=>({name:'bancada',x,z:-3.3,hx:1,hz:.535})),
 {name:'esteira',x:1.1,z:-.52,hx:2.5,hz:.55},
 ...[5.8,9,9.4,12.6,13,16.2].map(x=>({name:'balizador',x,z:-7.75,hx:.10,hz:.10})),
 {name:'parede esquerda',x:-15.9,z:-3.7,hx:.12,hz:5.7},
 {name:'parede docas',x:-3.25,z:-9.35,hx:12.75,hz:.12},
 {name:'parede docas',x:14.25,z:-9.35,hx:1.75,hz:.12},
 {name:'lateral esquerda baú',x:9.75,z:-12.4,hx:.12,hz:2.4},
 {name:'lateral direita baú',x:12.25,z:-12.4,hx:.12,hz:2.4}
];
export const overlaps=(a,b)=>Math.abs(a.x-b.x)<a.hx+b.hx&&Math.abs(a.z-b.z)<a.hz+b.hz;
export const forkBody=q=>({x:q.x,z:q.z+.13,hx:.70,hz:1.33});
export const forkTines=q=>({x:q.x,z:q.z-1.86,hx:.59,hz:.68});
export function collision(q,extra=[]){for(const o of [...obstacles,...extra])if(overlaps(forkBody(q),o)||overlaps(forkTines(q),o))return o.name;return null}
// Sweep prevents tunnelling if speed increases or a frame is skipped.
export function sweep(a,b,extra=[]){const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.06));let safe=a;for(let i=1;i<=n;i++){const q={x:mix(a.x,b.x,i/n),z:mix(a.z,b.z,i/n)};const hit=collision(q,extra);if(hit)return{safe,hit};safe=q}return{safe,hit:null};}
// Each straight traverse is preceded and followed by a turn in place. The visible
// heading is the tangent of the route while moving, not an Euler blend of corners.
export const turn=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*ease(t);
export function walkTrack(keys,t){
 t=clamp(t);let dist=0;
 for(let i=1;i<keys.length;i++){
  const [ta,a]=keys[i-1],[tb,b]=keys[i],dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz);
  if(t>tb&&i<keys.length-1){dist+=d;continue}
  const f=clamp((t-ta)/(tb-ta)),h=Math.atan2(dx,dz);
  if(d<1e-5)return{x:a[0],z:a[1],yaw:turn(a[2],b[2],f),distance:dist,moving:false};
  const start=Math.abs(Math.atan2(Math.sin(h-a[2]),Math.cos(h-a[2])))>.04?.18:0;
  const end=Math.abs(Math.atan2(Math.sin(b[2]-h),Math.cos(b[2]-h)))>.04?.18:0;
  const p=ease((f-start)/(1-start-end));
  const yaw=f<start?turn(a[2],h,f/start):f>1-end?turn(h,b[2],(f-1+end)/end):h;
  return{x:mix(a[0],b[0],p),z:mix(a[1],b[1],p),yaw,distance:dist+d*p,moving:f>start&&f<1-end};
 }
}
