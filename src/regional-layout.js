// Original simulator geography. Meter coordinates are shared with the warehouse pilot.
// Geographic source: OpenStreetMap contributors, ODbL 1.0; see docs/geo-source.md.
import {GEO} from './city-geo.js';
export const CAMPUS={x:-125,z:-9.5,w:250,d:160,area:40000};
export const toWorld=(e,n)=>[e-GEO.site[0],n-GEO.site[1]+70.5];
export const toGeo=(x,z)=>[x+GEO.site[0],z+GEO.site[1]-70.5];
export const GEO_TOWNS=Object.fromEntries(Object.entries(GEO.towns).map(([k,p])=>[k,toWorld(...p)]));
const pairs=flat=>Array.from({length:flat.length/2},(_,i)=>toWorld(flat[i*2],flat[i*2+1]));
export const RIVER=pairs(GEO.river), PARKS=GEO.parks.map(pairs);
export const ROADWAYS=GEO.roads.map(([klass,bridge,flat])=>({klass,bridge,points:pairs(flat)}));
const key=p=>p.join(','), dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const rnd=(a,b=0)=>{let k=Math.imul(a+457,1597334677)^Math.imul(b+17,3812015801);return((k^(k>>>16))>>>0)/4294967296;};
export const roadWidth=k=>[3,6.5,8.5,11,14][k]||7;
export const inCampus=(x,z,pad=0)=>x>=-158-pad&&x<=143+pad&&z>=-65-pad&&z<=169+pad;
const CELL=100,segments=[],segmentGrid=new Map();
function cells(x0,z0,x1,z1){const keys=[];for(let x=Math.floor(x0/CELL);x<=Math.floor(x1/CELL);x++)for(let z=Math.floor(z0/CELL);z<=Math.floor(z1/CELL);z++)keys.push(x+','+z);return keys}
function index(grid,k,v){if(!grid.has(k))grid.set(k,[]);grid.get(k).push(v)}
function segmentDistance(p,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(p[0]-a[0]-dx*t,p[1]-a[1]-dz*t)}
export const graph=new Map();
function link(a,b,klass,bridge){const A=key(a),B=key(b),d=dist(a,b);if(d<.001)return;
 if(!graph.has(A))graph.set(A,{p:a,edges:new Map()});if(!graph.has(B))graph.set(B,{p:b,edges:new Map()});
 graph.get(A).edges.set(B,{d,klass,bridge});graph.get(B).edges.set(A,{d,klass,bridge});}
for(const r of ROADWAYS)for(let i=1;i<r.points.length;i++){const a=r.points[i-1],b=r.points[i],s={a,b,klass:r.klass,bridge:r.bridge,id:segments.length};segments.push(s);
 for(const k of cells(Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])))index(segmentGrid,k,s);
 if(r.klass>=1)link(a,b,r.klass,r.bridge);}
export function nearbySegments(rect){const set=new Set();for(const k of cells(rect.x0,rect.z0,rect.x1,rect.z1))for(const s of segmentGrid.get(k)||[])set.add(s);return [...set]}
export function roadDistance(p){let best=Infinity;for(const s of nearbySegments({x0:p[0]-80,x1:p[0]+80,z0:p[1]-80,z1:p[1]+80}))best=Math.min(best,segmentDistance(p,s.a,s.b)-roadWidth(s.klass)/2);return best}
export function riverDistance(p){let best=Infinity;for(let i=1;i<RIVER.length;i++)best=Math.min(best,segmentDistance(p,RIVER[i-1],RIVER[i]));return best}
export function nearestNode(p,allow=null){let best=null,d=Infinity;for(const [k,v] of graph){if(allow&&!allow.has(k))continue;const r=dist(p,v.p);if(r<d){d=r;best=k}}return best}
export const ACCESS_NODE=nearestNode(toWorld(...GEO.exit));
export const ACCESS=[[-26.2,-32],[-26.2,-48],[-153,-48],[-153,130.5],graph.get(ACCESS_NODE).p];
export const reachable=new Set([ACCESS_NODE]),queue=[ACCESS_NODE];
for(let i=0;i<queue.length;i++)for(const k of graph.get(queue[i]).edges.keys())if(!reachable.has(k)){reachable.add(k);queue.push(k)}
// Dijkstra with binary heap, weighted by illustrative speed. No live traffic or legal routing claims.
function heapPush(h,v){h.push(v);let i=h.length-1;while(i){let p=(i-1)>>1;if(h[p][0]<=h[i][0])break;[h[p],h[i]]=[h[i],h[p]];i=p}}
function heapPop(h){const top=h[0],tail=h.pop();if(h.length){h[0]=tail;let i=0;while(true){let a=2*i+1,b=a+1,j=i;if(a<h.length&&h[a][0]<h[j][0])j=a;if(b<h.length&&h[b][0]<h[j][0])j=b;if(j===i)break;[h[j],h[i]]=[h[i],h[j]];i=j}}return top}
const routeCache=new Map();
export function roadRoute(start,end){const cacheKey=start+'>'+end;if(routeCache.has(cacheKey))return routeCache.get(cacheKey);if(!graph.has(start)||!graph.has(end))return null;
 const best=new Map([[start,0]]),prev=new Map(),heap=[[0,start]];while(heap.length){const [d,k]=heapPop(heap);if(d!==best.get(k))continue;if(k===end)break;for(const [v,e] of graph.get(k).edges){const n=d+e.d/(e.klass>=3?1.4:1);if(n<(best.get(v)??Infinity)){best.set(v,n);prev.set(v,k);heapPush(heap,[n,v])}}}
 if(!best.has(end))return null;const path=[end];while(path.at(-1)!==start)path.push(prev.get(path.at(-1)));path.reverse();const result=path.map(k=>graph.get(k).p);routeCache.set(cacheKey,result);return result}
export function routePath(points){const clean=points.filter((p,i)=>!i||dist(p,points[i-1])>.01),lens=[0];for(let i=1;i<clean.length;i++)lens.push(lens.at(-1)+dist(clean[i],clean[i-1]));return{points:clean,lens,length:lens.at(-1)}}
function centerPose(path,d){d=Math.max(0,Math.min(path.length,d));let a=0,b=path.lens.length-1;while(b-a>1){const m=(a+b)>>1;if(path.lens[m]<=d)a=m;else b=m}
 const p=path.points[a],q=path.points[a+1]||p,len=dist(p,q)||1,f=(d-path.lens[a])/len;return [p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f]}
export function routePose(path,at,lane=0){const d=Math.max(0,Math.min(path.length,at)),p=centerPose(path,d),a=centerPose(path,d-5),b=centerPose(path,d+5),len=dist(a,b)||1,tx=(b[0]-a[0])/len,tz=(b[1]-a[1])/len, offset=lane*Math.min(1,d/12,(path.length-d)/12);
 return{x:p[0]+tz*offset,z:p[1]-tx*offset,yaw:Math.atan2(-tx,-tz)}}
const marketSpecs=[
 ['M01','Mercado Ipê','Ceres',-80,-100],['M02','Empório das Almas','Ceres',500,270],['M03','Super Ceres','Ceres',-520,-390],
 ['M04','Mercado Rialma','Rialma',50,20],['M05','Economiza','Rialma',420,430],['M06','Vila Nova','Rialma',-400,-360]
];
export const MARKETS=[];
const overlaps=(a,b,pad=0)=>Math.abs(a.x-b.x)<(a.w+b.w)/2+pad&&Math.abs(a.z-b.z)<(a.d+b.d)/2+pad;
for(const [i,[id,name,town,dx,dz]] of marketSpecs.entries()){
 const p=GEO_TOWNS[town],target=[p[0]+dx,p[1]+dz],candidates=segments.filter(s=>s.klass>=1&&!s.bridge&&reachable.has(key(s.a))&&dist(s.a,s.b)>24).sort((a,b)=>dist(target,a.a)-dist(target,b.a));
 let market;
 for(const s of candidates.slice(0,220)){const len=dist(s.a,s.b),tx=(s.b[0]-s.a[0])/len,tz=(s.b[1]-s.a[1])/len;for(const sign of [-1,1]){
   const curb=[s.a[0]+tx*Math.min(13,len/2),s.a[1]+tz*Math.min(13,len/2)],front=[curb[0]+tz*sign*13,curb[1]-tx*sign*13],center=[curb[0]+tz*sign*32,curb[1]-tx*sign*32],b={x:center[0],z:center[1],w:19,d:17};
   if(inCampus(...center,25)||riverDistance(center)<48||roadDistance(center)<16||MARKETS.some(m=>overlaps(b,m,42)))continue;
   if([[-9,-8],[9,-8],[-9,8],[9,8]].some(([x,z])=>roadDistance([b.x+x,b.z+z])<4))continue;
   const route=roadRoute(ACCESS_NODE,key(s.a));if(!route)continue;
   market={...b,id,name,town,h:6.6,tone:i%6,type:'market',node:key(s.a),curb,front,anchor:s.a,route:routePath([...ACCESS,...route.slice(1),curb,front])};break;
 }if(market)break}
 if(!market)throw Error('No reachable market '+id);MARKETS.push(market);
}
export const BUILDINGS=[],TREES=[],FIELDS=[];
const occupancy=new Map(),buildingGrid=new Map(),marketClear=b=>!MARKETS.some(m=>overlaps(b,m,20)||segmentDistance([b.x,b.z],m.curb,m.front)<Math.max(b.w,b.d)/2+6);
function addBuilding(x,z,w,d,h,seed,type='house'){const b={x,z,w,d,h,seed,tone:seed%6,type};
 if(inCampus(x,z,Math.max(w,d)/2+8)||riverDistance([x,z])<29+Math.max(w,d)/2||!marketClear(b))return;
 const corners=[[-w/2,-d/2],[-w/2,d/2],[w/2,-d/2],[w/2,d/2],[0,0]];
 if(corners.some(([dx,dz])=>roadDistance([x+dx,z+dz])<2.2))return;
 const keys=cells(x-w/2-3,z-d/2-3,x+w/2+3,z+d/2+3);
 if(keys.some(k=>(occupancy.get(k)||[]).some(o=>overlaps(b,o,3))))return;
 BUILDINGS.push(b);for(const k of keys)index(occupancy,k,b);index(buildingGrid,Math.floor(x/CELL)+','+Math.floor(z/CELL),b);
}
for(const [i,raw] of GEO.buildings.entries()){const p=pairs(raw),x=p.reduce((s,q)=>s+q[0],0)/p.length,z=p.reduce((s,q)=>s+q[1],0)/p.length;addBuilding(x,z,Math.min(40,Math.max(8,Math.max(...p.map(q=>q[0]))-Math.min(...p.map(q=>q[0])))),Math.min(35,Math.max(8,Math.max(...p.map(q=>q[1]))-Math.min(...p.map(q=>q[1])))),6+i%3,i)}
let seed=100;
for(const s of segments){if(s.klass<1||s.bridge)continue;const len=dist(s.a,s.b),tx=(s.b[0]-s.a[0])/len,tz=(s.b[1]-s.a[1])/len;if(len<12)continue;
 for(let q=9;q<len-4;q+=18+rnd(s.id,2)*7)for(const side of [-1,1]){seed++;const off=roadWidth(s.klass)/2+10+rnd(seed,5)*7,x=s.a[0]+tx*q+tz*off*side,z=s.a[1]+tz*q-tx*off*side,urban=Math.min(...Object.values(GEO_TOWNS).map(p=>dist([x,z],p))),r=rnd(seed,3);
 if(r>(urban<700?.95:urban<1700?.86:urban<2300?.5:.075))continue;
 const mixed=urban<650&&rnd(seed,9)<.23, type=mixed?(seed%5===0?'office':'shop'):'house';addBuilding(x,z,mixed?13+rnd(seed,4)*8:8+rnd(seed,4)*6,mixed?12+rnd(seed,7)*9:9+rnd(seed,7)*7,mixed?7+rnd(seed,8)*7:3.5+rnd(seed,8)*2.5,seed,type);
 }}
const [loE,loN,hiE,hiN]=GEO.bounds,[loX,loZ]=toWorld(loE,loN),[hiX,hiZ]=toWorld(hiE,hiN);
export const REGION_BOUNDS={x0:loX,z0:loZ,x1:hiX,z1:hiZ};
for(let i=0;i<7500;i++){const x=loX+rnd(i,14)*(hiX-loX),z=loZ+rnd(i,15)*(hiZ-loZ),p=[x,z],r=riverDistance(p),d=roadDistance(p);if(inCampus(x,z,5)||r<28||d<2||MARKETS.some(m=>overlaps({x,z,w:5,d:5},m,18)))continue;const k=Math.floor(x/CELL)+','+Math.floor(z/CELL);
 if((occupancy.get(k)||[]).some(b=>overlaps(b,{x,z,w:5,d:5},3)))continue;
 if(rnd(i,16)<(r<120?.9:d>60?.55:.22))TREES.push({x,z,seed:i,scale:1.15+rnd(i,6)*1.75});
}
for(let i=1;i<RIVER.length;i++){const a=RIVER[i-1],b=RIVER[i],len=dist(a,b),tx=(b[0]-a[0])/len,tz=(b[1]-a[1])/len;
 for(let q=5;q<len-4;q+=16)for(const sign of [-1,1]){
 const off=35+rnd(i,Math.round(q))*28,x=a[0]+tx*q+tz*off*sign,z=a[1]+tz*q-tx*off*sign;
 if(inCampus(x,z,6)||roadDistance([x,z])<4||riverDistance([x,z])<29||MARKETS.some(m=>overlaps({x,z,w:8,d:8},m,12)))continue;
 const k=Math.floor(x/CELL)+','+Math.floor(z/CELL);if((occupancy.get(k)||[]).some(b=>overlaps(b,{x,z,w:8,d:8},2)))continue;TREES.push({x,z,seed:10000+i*100+Math.round(q),scale:1.5+rnd(i,Math.round(q)+8)*1.8});
 }}
export function nearbyBuildings(rect){const b=[];for(const k of cells(rect.x0,rect.z0,rect.x1,rect.z1))b.push(...buildingGrid.get(k)||[]);return b}
export const PEDESTRIAN_PATHS=MARKETS.map(m=>{const [x,z]=m.front,dx=m.x-x,dz=m.z-z,l=Math.hypot(dx,dz),tx=dx/l,tz=dz/l;
 return routePath([[x+tx*3+tz*5,z+tz*3-tx*5],[x+tx*9+tz*5,z+tz*9-tx*5],[x+tx*9-tz*5,z+tz*9+tx*5],[x+tx*3-tz*5,z+tz*3+tx*5],[x+tx*3+tz*5,z+tz*3-tx*5]])});
// Sidewalk loops on local road verges, away from building footprints and river.
for(const s of segments){if(PEDESTRIAN_PATHS.length>=96)break;if(s.klass<1||s.klass>2||s.bridge||rnd(s.id,29)>.15||dist(s.a,s.b)<35)continue;
 const len=dist(s.a,s.b),tx=(s.b[0]-s.a[0])/len,tz=(s.b[1]-s.a[1])/len;
 const near=Math.min(...Object.values(GEO_TOWNS).map(t=>dist(t,s.a)));if(near>1250)continue;
 const offset=roadWidth(s.klass)/2+1.6;
 for(const sign of [-1,1]){const p=(q,o)=>[s.a[0]+tx*q+tz*sign*o,s.a[1]+tz*q-tx*sign*o],a=p(6,offset),b=p(len-6,offset),c=p(len-6,offset+.75),d=p(6,offset+.75);
  if([a,b,c,d,p(len/2,offset)].some(q=>inCampus(...q,3)||roadDistance(q)<.55||riverDistance(q)<29||MARKETS.some(m=>dist(q,[m.x,m.z])<28)))continue;
  PEDESTRIAN_PATHS.push(routePath([a,b,c,d,a]));break;}
}
// Neighbourhood journeys use separate local corridors rather than sending every
// vehicle down the same cross-city arterial. Freight still navigates the shared
// geographic graph. Corridor reservations reduce gridlock in this lightweight pilot.
export const TRAFFIC_ROUTES=[];
const reserved=new Set(), G=18;
const sampleKeys=(points,pad=0)=>{const result=new Set();for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],n=Math.max(1,Math.ceil(dist(a,b)/6));for(let j=0;j<=n;j++){const x=a[0]+(b[0]-a[0])*j/n,z=a[1]+(b[1]-a[1])*j/n;for(let dx=-pad;dx<=pad;dx++)for(let dz=-pad;dz<=pad;dz++)result.add((Math.floor(x/G)+dx)+','+(Math.floor(z/G)+dz))}}return result}
for(const m of MARKETS)for(const k of sampleKeys(m.route.points,1))reserved.add(k);
const central=[...reachable].filter(k=>{const p=graph.get(k).p;return !inCampus(...p,20)&&Math.min(...Object.values(GEO_TOWNS).map(t=>dist(t,p)))<1500});
for(let i=0;i<3600&&TRAFFIC_ROUTES.length<52;i++){
 const a=central[Math.floor(rnd(i,21)*central.length)],p=graph.get(a).p;
 const candidates=central.filter(k=>{const q=graph.get(k).p,d=dist(p,q);return d>95&&d<400});
 if(!candidates.length)continue;const b=candidates[Math.floor(rnd(i,22)*candidates.length)],r=roadRoute(a,b);if(!r||r.length<3)continue;
 const path=routePath(r);if(path.length>850||path.length<100)continue;
 const keys=sampleKeys(r,0);if([...keys].some(k=>reserved.has(k)))continue;
 for(const k of sampleKeys(r,1))reserved.add(k);TRAFFIC_ROUTES.push(path)
}
