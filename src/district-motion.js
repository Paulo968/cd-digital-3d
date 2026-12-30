// A directed neighborhood loop, rounded at each corner, with fixed safe
// headways. Metres, seconds and the CD clock are shared. No teleports.
import {collider} from './physics.js';
const arc=(cx,cz,a,b,r)=>Array.from({length:19},(_,i)=>{const t=a+(b-a)*i/18;return [cx+r*Math.cos(t),cz+r*Math.sin(t)];});
const loop=(left,right,top,bottom,r)=>[
 ...arc(right-r,top+r,-Math.PI/2,0,r),
 ...arc(right-r,bottom-r,0,Math.PI/2,r),
 ...arc(left+r,bottom-r,Math.PI/2,Math.PI,r),
 ...arc(left+r,top+r,Math.PI,Math.PI*1.5,r)
];
export const STREET_LOOP=loop(-37.35,37.35,-122.35,-67.65,4.5);
const WALK_LOOP=loop(8.3,18.7,-117.6,-102.4,1.35);
function path(points){
 const segments=points.map((a,i)=>{const b=points[(i+1)%points.length],len=Math.hypot(b[0]-a[0],b[1]-a[1]);return {a,b,len};});
 const total=segments.reduce((n,s)=>n+s.len,0);return {segments,total};
}
const street=path(STREET_LOOP),walk=path(WALK_LOOP);
export const CAR_COUNT=6,PEDESTRIAN_COUNT=4;
const wrap=(x,n)=>(x%n+n)%n;
function at(route,distance){
 let d=wrap(distance,route.total);for(const {a,b,len} of route.segments){if(d<=len){const f=d/len,dx=b[0]-a[0],dz=b[1]-a[1];return {x:a[0]+f*dx,z:a[1]+f*dz,yaw:Math.atan2(dx,dz),distance};}d-=len;}throw Error('trajeto vazio');
}
export const districtTraffic=t=>({
 cars:Array.from({length:CAR_COUNT},(_,i)=>({id:'carro bairro '+i,...at(street,t*4.2+i*street.total/CAR_COUNT)})),
 people:Array.from({length:PEDESTRIAN_COUNT},(_,i)=>({id:'pedestre bairro '+i,...at(walk,t*1.12+i*walk.total/PEDESTRIAN_COUNT)}))
});
export function districtBodies(traffic){
 return [...traffic.cars.map(q=>collider(q.id,q.x,-.36,q.z,.88,.64,2.02,q.yaw,q.id,'urban-car')),
 ...traffic.people.map(q=>collider(q.id,q.x,-.07,q.z,.23,.84,.19,q.yaw,q.id,'urban-person'))];
}
