import test from 'node:test';import assert from 'node:assert/strict';
import {createPixelState,advancePixel,pixelAt,CREW} from '../src/pixel-model.js';
import {project,unproject} from '../src/pixel-art.js';
import {CHUNK,CORE,OUTER_HOMES,riverAxis,riverHalf,bankRoad,terrainColor,canopyAt,coreContains,roadDistance,worldRect,visibleChunkKeys} from '../src/pixel-world.js';
import {createPhysicalInbound,advancePhysical,physicalContacts,toggleInterdiction,planRoute} from '../src/pixel-operations.js';
import {collider,intersects} from '../src/physics.js';
import {DISTRICT_BUILDINGS,DISTRICT_BOUNDS,RIVER,districtTrafficAt} from '../src/pixel-district.js';
import {GEO} from '../src/city-geo.js';
import {cityTrafficAt,CITY_ROUTE_LENGTH} from '../src/pixel-city.js';

test('pixel operations complete the shared picking ledger and independent physical manifest',()=>{
 const s=createPixelState();assert.equal(pixelAt(s).actors.length,5);
 for(let k=0;k<520&& !pixelAt(s).done;k++){advancePixel(s,1);const f=pixelAt(s);
  assert.equal(f.actors.length,5);assert.equal(new Set(f.actors.map(a=>a.id)).size,5);
  for(const a of f.actors)assert([a.x,a.z,a.yaw].every(Number.isFinite));
  for(const parcel of [f.parcelA,f.parcelB])if(parcel)assert(parcel.position.every(Number.isFinite));
 }
 const f=pixelAt(s);assert.equal(f.inbound.stored,3);assert.equal(f.n.loaded,f.n.total);assert.equal(f.n.checked,f.n.total);assert(f.n.networkBalanced);assert.equal(f.done,true);
 assert.equal(pixelAt(createPixelState()).inbound.stored,0);
});
function runPhysical(withBarrier){
 const o=createPhysicalInbound();if(withBarrier)assert.deepEqual(toggleInterdiction(o),{enabled:true,accepted:true});
 let samples=0,overlap=false;
 while(!o.complete&&o.time<210){
  advancePhysical(o,.025);samples++;assert.deepEqual(physicalContacts(o),[],'collision at '+o.time);
  overlap ||= o.rider.carrying&&o.reach.carrying;
  for(const p of o.pallets){
   if(p.owner){const v=o[p.owner];assert.equal(v.job,p.id);assert(v.carrying);
    assert(Math.abs(p.position[0]-(v.x+Math.sin(v.yaw)*v.offset))<1e-6);
    assert(Math.abs(p.position[1]-v.lift)<1e-6);
    assert(Math.abs(p.position[2]-(v.z+Math.cos(v.yaw)*v.offset))<1e-6);
   }
   if(p.status==='stored'){assert.equal(p.owner,null);assert.deepEqual(p.position,[p.slotX,p.levelY,p.slotZ]);}
  }
 }
 assert(o.complete);assert.equal(o.attachments,6);assert.equal(o.placements,6);assert(o.replans>=12);assert(o.moves>3000);assert(overlap);assert(samples>5000);
 return o;
}
test('inbound equipment and pallets have no unauthorized overlap across the complete cycle at 25ms samples',()=>runPhysical(false));
test('interdicted aisle remains navigable and all pallets reach exact rack level/slot',()=>{const o=runPhysical(true);assert.deepEqual(toggleInterdiction(o),{enabled:false,accepted:true});});
test('A* detours around an obstacle with swept clearance and refuses a fully blocked corridor',()=>{
 const barrier=collider('b',-52,1,8,.65,1,.35);const a=[-52,2],b=[-52,14];
 const p=planRoute(a,b,[barrier],1.91);assert(p.length>1);assert.deepEqual(p.at(-1),b);
 assert(p.some(q=>Math.abs(q[0]+52)>2.5));
 const solid=collider('wall',-51.5,1,8,10,1,.35);assert.equal(planRoute(a,b,[solid],1.91),null);
});
test('city road data preserves real relative geography, bridge segments and connected river',()=>{
 assert(GEO.roads.length>=1000);assert(GEO.roads.filter(r=>r[1]).length>1);
 assert(GEO.towns.Ceres[0]<GEO.towns.Rialma[0]);assert(GEO.site[0]>GEO.towns.Rialma[0]);
 for(let i=2;i<GEO.river.length;i+=2)assert(Math.hypot(GEO.river[i]-GEO.river[i-2],GEO.river[i+1]-GEO.river[i-1])<600);
 assert(CITY_ROUTE_LENGTH>3000&&CITY_ROUTE_LENGTH<7000);
 assert.deepEqual(GEO.traffic.at(-1),GEO.site);
});
test('city traffic follows continuous two-way paths including turnarounds, with finite poses',()=>{
 const loop=2*(CITY_ROUTE_LENGTH+Math.PI*7),period=loop/15;
 for(let t=0;t<period;t+=.15){
  const a=cityTrafficAt(t),b=cityTrafficAt(t+.025);assert.equal(a.length,10);
  for(let i=0;i<a.length;i++){assert([a[i].e,a[i].n,a[i].heading].every(Number.isFinite));assert(Math.hypot(a[i].e-b[i].e,a[i].n-b[i].n)<2.0);}
 }
 assert(Math.hypot(cityTrafficAt(0)[0].e-cityTrafficAt(period)[0].e,cityTrafficAt(0)[0].n-cityTrafficAt(period)[0].n)<1e-5);
});
test('pixel projection is orthographic, consistent and gives upward displacement to elevated loads',()=>{
 const a=project(-47.5,33.2,0),b=project(-47.5,33.2,4);assert.equal(a[0],b[0]);assert(b[1]<a[1]);assert.equal(CREW.length,5);
});

test('integrated district original buildings remain outside the operational CD and river',()=>{
 assert(DISTRICT_BUILDINGS.length>=20);assert(DISTRICT_BOUNDS.x< -65&&DISTRICT_BOUNDS.x+DISTRICT_BOUNDS.w>30);
 for(const b of DISTRICT_BUILDINGS){assert(!(b.x< -19&&b.x+b.w> -65&&b.z<50&&b.z+b.d> -9));assert(b.z+b.d<=RIVER.z0||b.z>=RIVER.z1);}
});
const urbBody=v=>collider(v.id,v.x,.9,v.z,v.type==='truck'?1.25:v.type==='bus'?1:.78,.9,v.type==='truck'?6.05:v.type==='bus'?3.6:1.87,v.yaw);
test('local district traffic and pedestrians clear original building footprints and other traffic over sampled routes',()=>{
 const solids=DISTRICT_BUILDINGS.map(b=>collider(b.name||b.type,b.x+b.w/2,2,b.z+b.d/2,b.w/2,2,b.d/2));
 for(let i=0;i<=1600;i++){
  const t=i*.15,{vehicles,walkers}=districtTrafficAt(t);
  assert.equal(vehicles.length,14);assert.equal(walkers.length,25);
  for(const v of vehicles){const q=urbBody(v);assert(!solids.some(b=>intersects(q,b)));assert(v.z<=RIVER.z0||v.z>=RIVER.z1||RIVER.bridges.some(([a,b])=>v.x>a&&v.x<b));}
  for(const p of walkers){assert(!solids.some(b=>intersects(collider(p.id,p.x,.8,p.z,.23,.8,.23,p.yaw),b)));}
  for(let a=0;a<vehicles.length;a++)for(let b=0;b<a;b++)assert(!intersects(urbBody(vehicles[a]),urbBody(vehicles[b])));
 }
});
test('actual dispatched DTs have distinct visible freight in the same district and only reach destinations after dispatch',()=>{
 const s=createPixelState();let seen=new Set(),last=new Map();
 const solids=DISTRICT_BUILDINGS.map(b=>collider(b.name||b.type,b.x+b.w/2,2,b.z+b.d/2,b.w/2,2,b.d/2));
 while(!pixelAt(s).done){
  advancePixel(s,.25);const f=pixelAt(s),traffic=districtTrafficAt(f.t,f.n.trips),v=traffic.freight;
  assert.equal(v.length,f.n.trips.length);
  for(const q of v){seen.add(q.id);assert(!solids.some(b=>intersects(urbBody(q),b)));assert(!traffic.vehicles.some(c=>intersects(urbBody(q),urbBody(c))));assert(!traffic.walkers.some(p=>intersects(urbBody(q),collider(p.id,p.x,.8,p.z,.23,.8,.23,p.yaw))));if(q.z>RIVER.z0&&q.z<RIVER.z1)assert(RIVER.bridges.some(([a,b])=>q.x>a&&q.x<b));
  if(last.has(q.id))assert(Math.hypot(q.x-last.get(q.id).x,q.z-last.get(q.id).z)<2);else{assert(Math.abs(q.x+26.2)<.6&&Math.abs(q.z+32)<.8);}last.set(q.id,q);}
 }
 assert.equal(seen.size,2);assert([...last.values()].every(q=>q.delivered));assert(pixelAt(s).n.networkBalanced);
});

test('infinite-feeling terrain is addressable in world chunks regardless of camera position including outside the old rectangle',()=>{
 for(const p of [[-42,12],[250,-310],[-450,600],[0,0]]){const q=unproject(...project(...p));assert(Math.hypot(q[0]-p[0],q[1]-p[1])<1e-8);}
 const a=worldRect({left:-1100,right:1100,top:-600,bottom:600},unproject);
 const b=worldRect({left:6500,right:8500,top:-3200,bottom:-1800},unproject);
 const first=visibleChunkKeys(a),next=visibleChunkKeys(b);
 assert(first.length>0&&next.length>0);assert(next.some(([x,z])=>!first.some(([a,b])=>a===x&&b===z)));
 assert(next.some(([x,z])=>!coreContains(x*CHUNK,z*CHUNK)));
 for(const [x,z] of next){assert.equal(terrainColor(x*CHUNK,z*CHUNK),terrainColor(x*CHUNK,z*CHUNK));assert.equal(canopyAt(x*CHUNK,z*CHUNK),canopyAt(x*CHUNK,z*CHUNK));}
});
test('continuous river and arterial curves meet original district exactly without abrupt jumps',()=>{
 for(const x of [CORE.x0,CORE.x1,-20,0]){assert.equal(riverAxis(x),-45.75);assert.equal(riverHalf(x),7.25);assert.equal(bankRoad(x,1),-34);assert.equal(bankRoad(x,-1),-61.5);}
 for(let x=-920;x<=920;x++){assert(Math.abs(riverAxis(x+1)-riverAxis(x))<1.2);assert(riverHalf(x)>=7.25);assert(bankRoad(x,1)-riverAxis(x)>riverHalf(x));}
 assert(Math.abs(riverAxis(-220)+45.75)>1);assert(Math.abs(riverAxis(220)+45.75)>1);
});
test('new residential clusters are separate from the original simulation and clear the road and river',()=>{
 assert(OUTER_HOMES.length>=80);
 for(const b of OUTER_HOMES){
  const points=[[b.x,b.z],[b.x+b.w,b.z],[b.x,b.z+b.d],[b.x+b.w,b.z+b.d],[b.x+b.w/2,b.z+b.d/2]];
  for(const [x,z] of points){assert(!coreContains(x,z,1));assert(Math.abs(z-riverAxis(x))>=riverHalf(x)+3);assert(roadDistance(x,z)>=3.5);}
 }
 for(let i=0;i<OUTER_HOMES.length;i++)for(let j=0;j<i;j++){const a=OUTER_HOMES[i],b=OUTER_HOMES[j];assert(!(a.x<b.x+b.w&&a.x+a.w>b.x&&a.z<b.z+b.d&&a.z+a.d>b.z));}
});
