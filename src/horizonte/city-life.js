// Original residents live in actual illustrative homes; their daily shopping
// routines traverse mapped street verges, not a second fictional road network.
import {stores,purchase} from './distribution.js';
import {city} from './city-art.js';
import {roads,widthOf,distanceToSegment,hash,plot,riverDistance,halfRiver} from './geography.js';
import {shortest,projection} from './cd-route.js';
import {crosses} from './urban.js';
import {skuCatalog} from './order-engine.js';
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),lerp=(a,b,t)=>a+(b-a)*t;
const names=['Alice','Bento','Clara','Davi','Elisa','Felipe','Gabriela','Heitor','Isabela','João','Laura','Miguel','Nina','Otávio','Paula','Raul','Sofia','Tiago','Vera','Yuri','Luna','Caio','Bruna','Ivo','Lia','Noah','Rita','Tomás','Ari','Célia','Lúcio','Maya','Nuno','Olívia','Ravi','Zara'];
const colors=['#c59257','#6392a8','#ad687d','#82a06c','#bba07b','#7182aa'];
const residents=[];
const roadSegments=roads.filter(q=>q.kind>=1).flatMap(q=>q.points.slice(1).map((p,i)=>({a:q.points[i],b:p,kind:q.kind})));
function side(l,road){const a=road.points.slice(1).map((b,i)=>({a:road.points[i],b,d:distanceToSegment(l.roadX,l.roadY,road.points[i],b)})).sort((a,b)=>a.d-b.d)[0];const dx=a.b[0]-a.a[0],dy=a.b[1]-a.a[1];return Math.sign(dx*(l.hy-l.roadY)-dy*(l.hx-l.roadX))||1}
function routeFor(l,m){
 const r=roads[m.roadId],snap=h=>{const z=[h.roadX,h.roadY],rr=roads[h.roadId];return rr.points.slice(1).map((p,i)=>projection(z,rr.points[i],p).p).sort((a,b)=>dist(a,z)-dist(b,z))[0]},a=snap(l),b=snap(m);
 const edges=roadSegments.filter(e=>Math.min(dist(e.a,b),dist(e.b,b),distanceToSegment(...b,e.a,e.b))<500);
 const pts=shortest(edges.map(e=>[e.a,e.b]),a,b);if(!pts||pts.length<2)return;
 const first=pts[1],last=pts.at(-2),sg=Math.sign((first[0]-a[0])*(l.hy-a[1])-(first[1]-a[1])*(l.hx-a[0]))||1;
 const endSide=Math.sign((b[0]-last[0])*(m.hy-b[1])-(b[1]-last[1])*(m.hx-b[0]))||1;
 
 const dir=(p,q)=>{let d=dist(p,q)||1;return [(q[0]-p[0])/d,(q[1]-p[1])/d]};
 const walk=pts.map((p,i)=>{const u=dir(pts[Math.max(0,i-1)],pts[Math.min(pts.length-1,i+1)]),e=edges.filter(e=>distanceToSegment(...p,e.a,e.b)<.2),off=(i===0?widthOf(roads[l.roadId].kind):i===pts.length-1?widthOf(r.kind):Math.min(...e.map(e=>widthOf(e.kind)),10))/2+.6,sign=i===pts.length-1?endSide:sg;return [p[0]-u[1]*off*sign,p[1]+u[0]*off*sign]});
 // Start/end on each property's front access rather than teleport from the house center.
 const gate=h=>[h.hx+h.s*(h.houseD/2+.6),h.hy-h.c*(h.houseD/2+.6)];
 const path=[gate(l),...walk,gate(m)],len=path.slice(1).reduce((n,p,i)=>n+dist(p,path[i]),0);
 if(len<16||len>420)return;
 for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],query=city.query({x0:Math.min(a[0],b[0])-15,y0:Math.min(a[1],b[1])-15,x1:Math.max(a[0],b[0])+15,y1:Math.max(a[1],b[1])+15});for(const h of query){if(crosses({...h,x:h.hx,y:h.hy,w:h.houseW,d:h.houseD},a,b,.3))return}
  for(let n=0;n<=1;n+=.25)if(riverDistance(lerp(a[0],b[0],n),lerp(a[1],b[1],n),100)<halfRiver+1)return;
 }
 return {path,len}
}
for(let i=0;i<stores.length;i++){
 const m=stores[i].market,candidates=city.lots.filter(l=>l.kind==='residencial'&&dist([l.hx,l.hy],[m.hx,m.hy])<380&&!residents.some(r=>r.home===l.id)).sort((a,b)=>dist([a.hx,a.hy],[m.hx,m.hy])-dist([b.hx,b.hy],[m.hx,m.hy]));
 let n=0;for(const l of candidates.slice(0,90)){const r=routeFor(l,m);if(!r)continue;
  const id=residents.length;residents.push({id:'morador-'+id,name:names[id%names.length],home:l.id,store:i,sku:skuCatalog[i].sku,...r,depart:7.2+n*.35+i*.11,color:colors[id%colors.length]});if(++n>=6)break;
 }
}
// Reserve time on shared pedestrian paths. Analytic closest approach on each
// overlapping pair of linear legs avoids both face-to-face and following overlap.
const WALK_SPEED=1.25,MIN_GAP=.85;
function walkingLegs(r,depart){
 const out=[];let t=depart*120;
 for(const direction of [r.path,r.path.slice().reverse()]){
  for(let i=1;i<direction.length;i++){const a=direction[i-1],b=direction[i],dt=dist(a,b)/WALK_SPEED;if(dt<1e-8)continue;
   out.push({id:r.id,a,b,start:t,end:t+dt,v:[(b[0]-a[0])/dt,(b[1]-a[1])/dt]});t+=dt}
  t+=.45*120;
 }
 return out;
}
function gap(a,b){
 const start=Math.max(a.start,b.start),end=Math.min(a.end,b.end);if(start>end)return Infinity;
 const d=[a.a[0]+a.v[0]*(start-a.start)-b.a[0]-b.v[0]*(start-b.start),a.a[1]+a.v[1]*(start-a.start)-b.a[1]-b.v[1]*(start-b.start)],v=[a.v[0]-b.v[0],a.v[1]-b.v[1]];
 const t=Math.max(0,Math.min(end-start,-(d[0]*v[0]+d[1]*v[1])/(v[0]*v[0]+v[1]*v[1]||1)));return Math.hypot(d[0]+v[0]*t,d[1]+v[1]*t);
}
const reserved=[];let delayed=0;
for(const r of residents){
 const initial=r.depart;let legs=walkingLegs(r,r.depart);
 while(legs.some(a=>reserved.some(b=>gap(a,b)<MIN_GAP))){r.depart+=.075;legs=walkingLegs(r,r.depart)}
 if(r.depart>initial)delayed++;
 reserved.push(...legs);
}
export const pedestrianReservations={minimumGap:MIN_GAP,delayed,legs:reserved,gap};
export const population=residents;
export function createCityLife(){return {time:0,day:0,hour:6,visits:0,shopping:0,lastDay:{},people:[]}}
function at(path,d){for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],v=dist(a,b);if(d<=v||i===path.length-1){const t=Math.max(0,Math.min(1,d/(v||1)));return [lerp(a[0],b[0],t),lerp(a[1],b[1],t),Math.atan2(b[1]-a[1],b[0]-a[0])]}d-=v}return [...path[0],0]}
export function daylight(hour){const sun=Math.sin((hour-6)*Math.PI/12);return Math.max(0,Math.min(1,(sun+.32)/.45))}
export function advanceCity(s,dt,distribution,wave){
 if(!Number.isFinite(dt)||dt<0)return;
 const previous=6+s.time/120;s.time+=dt;const absolute=6+s.time/120;s.day=Math.floor((6+s.time/120)/24);s.hour=(6+s.time/120)%24;s.people=[];
 const visits=[];for(const r of residents){const walkHours=r.len/WALK_SPEED/120,depart=r.depart,arrive=depart+walkHours,leave=arrive+.45,end=leave+walkHours;
  // Every crossed arrival is recorded exactly once, including across midnight.
  for(let day=Math.max(0,Math.floor(previous/24));day<=s.day;day++){const event=day*24+arrive;if(event>previous&&event<=absolute&&(s.lastDay[r.id]??-1)<day)visits.push({event,day,r})}
  let status='Em casa',pos=null;
  if(s.hour>=depart&&s.hour<arrive){status='Indo ao mercado';pos=at(r.path,(s.hour-depart)/walkHours*r.len)}
  else if(s.hour>=arrive&&s.hour<leave)status='No mercado';
  else if(s.hour>=leave&&s.hour<end){status='Voltando para casa';pos=at(r.path,(1-(s.hour-leave)/walkHours)*r.len);pos[2]+=Math.PI}
  s.people.push({id:r.id,name:r.name,home:r.home,store:stores[r.store].name,status,pos,color:r.color});
 }
 for(const {day,r} of visits.sort((a,b)=>a.event-b.event)){s.lastDay[r.id]=day;s.visits++;s.shopping+=purchase(distribution,wave,r.store,r.sku,1)}
 return s;
}
export function residentObjects(s){return s.people.filter(r=>r.pos).map(r=>({id:r.id,name:r.name,x:r.pos[0]-plot.x,y:r.pos[1]-plot.y,z:0,a:r.pos[2],kind:'human',layer:'actor',indoor:false,color:r.color,time:s.time,civilian:true,moving:r.moving!==false,carrying:r.status==='Voltando para casa'}))}
export const lifeSnapshot=s=>({day:s.day,hour:s.hour,population:residents.length,walking:s.people.filter(p=>p.pos).length,visits:s.visits,shopping:s.shopping,people:s.people.map(({pos,...p})=>p)});

// Runtime weather-aware routine. Residents walk the existing validated routes;
// they never teleport into shelter when rain begins.
export function advanceCityWeather(s,dt,distribution,wave,weather){
 if(!Number.isFinite(dt)||dt<0)return s;
 s.routines??=Object.create(null);s.rainShelter??=false;
 if(weather.rain>.26||weather.storm>.45)s.rainShelter=true;
 else if(weather.rain<.11&&weather.storm<.15)s.rainShelter=false;
 s.time+=dt;s.day=Math.floor((6+s.time/120)/24);s.hour=(6+s.time/120)%24;s.people=[];
 for(const r of residents){
  const st=s.routines[r.id]??=( {distance:0,day:-1,wait:0,returning:false,shelter:null} );
  if(st.day!==s.day&&st.distance===0){st.day=s.day;st.wait=0;st.returning=false;st.shelter=null}
  const daytime=s.hour>=r.depart&&s.hour<18.3,visited=(s.lastDay[r.id]??-1)===s.day;
  let target=st.distance,status='Em casa',moving=false;
  if(s.rainShelter){
   if(st.shelter===null)st.shelter=st.distance>r.len*.55?'mercado':'casa';
   target=st.shelter==='mercado'?r.len:0;
   status=target===0?'Buscando abrigo em casa':'Buscando abrigo no mercado';
  }else{
   st.shelter=null;
   if(!daytime||st.returning)target=0;
   else if(!visited)target=r.len;
   else if(st.distance===r.len&&st.wait<54){st.wait+=dt;target=r.len}
   else {st.returning=true;target=0}
   status=target===0?'Voltando para casa':'Indo ao mercado';
  }
  const old=st.distance,delta=target-old;
  if(Math.abs(delta)>1e-6){
   const step=Math.min(Math.abs(delta),dt*WALK_SPEED*(s.rainShelter?1.12:1));
   st.distance=old+Math.sign(delta)*step;moving=true;
  }
  if(Math.abs(st.distance-target)<1e-6)st.distance=target;
  if(st.distance===r.len&&!s.rainShelter&&daytime&&!visited){
   s.lastDay[r.id]=s.day;s.visits++;s.shopping+=purchase(distribution,wave,r.store,r.sku,1);st.wait=0;
  }
  let pos=null;if(st.distance>0&&st.distance<r.len){pos=at(r.path,st.distance);if(delta<0)pos[2]+=Math.PI}
  else if(st.distance===0)status=s.rainShelter?'Em casa · abrigado':'Em casa';
  else status=s.rainShelter?'No mercado · abrigado':'No mercado';
  s.people.push({id:r.id,name:r.name,home:r.home,store:stores[r.store].name,status,pos,color:r.color,moving});
 }
 return s;
}
