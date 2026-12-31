import test from 'node:test';import assert from 'node:assert/strict';
import {createPixelState,advancePixel,pixelAt,CREW} from '../src/pixel-model.js';
import {project} from '../src/pixel-art.js';
import {createPhysicalInbound,advancePhysical,physicalContacts,toggleInterdiction,planRoute} from '../src/pixel-operations.js';
import {collider} from '../src/physics.js';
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
