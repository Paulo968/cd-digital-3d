import test from 'node:test';import assert from 'node:assert/strict';
import {GEO} from '../src/city-geo.js';
import {CAMPUS,MARKETS,BUILDINGS,TREES,TRAFFIC_ROUTES,PEDESTRIAN_PATHS,graph,reachable,ACCESS_NODE,ACCESS,toWorld,toGeo,roadRoute,roadDistance,riverDistance,routePose} from '../src/regional-layout.js';
import {createRegionalState,advanceRegional,regionalAt,trafficOverlap} from '../src/regional-sim.js';

test('the 250m x 160m campus and pilot use the regional metre coordinates',()=>{
 assert.equal(CAMPUS.w*CAMPUS.d,40000);assert.equal(CAMPUS.area,40000);
 assert.deepEqual(toWorld(...GEO.site),[0,70.5]);assert.deepEqual(toGeo(...toWorld(...GEO.towns.Ceres)),GEO.towns.Ceres);
 assert(reachable.size>3500);assert.deepEqual(ACCESS.at(-1),graph.get(ACCESS_NODE).p);
 assert(BUILDINGS.length>9000);assert(TREES.length>3000);assert.equal(TRAFFIC_ROUTES.length,52);assert(PEDESTRIAN_PATHS.length>80);
});
test('six fictional stores are placed off mapped roads and connected to campus by traversable graph paths',()=>{
 assert.equal(MARKETS.length,6);assert.equal(new Set(MARKETS.map(m=>m.id)).size,6);
 for(const m of MARKETS){assert(reachable.has(m.node));assert(m.route.length>1400);assert(roadDistance([m.x,m.z])>15);assert(riverDistance([m.x,m.z])>45);assert.deepEqual(m.route.points[0],ACCESS[0]);assert.deepEqual(m.route.points.at(-1),m.front);
  const path=roadRoute(ACCESS_NODE,m.node);for(let i=1;i<path.length;i++)assert(graph.get(path[i-1].join(',')).edges.has(path[i].join(',')));
  for(let d=0;d<m.route.length;d+=11){const p=routePose(m.route,d,3.2);assert([p.x,p.z,p.yaw].every(Number.isFinite))}
 }
});
test('continuous city ends one-hour simulated period with all stores supplied and conserved inventory',()=>{
 const s=createRegionalState();let last=0,seen=new Set();
 for(let t=0;t<3600;t+=5){advanceRegional(s,5);const f=regionalAt(s),r=f.region;
  assert(r.balanced,'inventory mismatch at '+t);assert.equal(r.balance,r.total);assert(r.reserve>=0);assert(r.markets.every(m=>m.stock>=0&&m.sold>=0&&m.received>=0));assert(r.deliveries>=last);assert(r.shipments>=r.deliveries);last=r.deliveries;
  for(const v of r.trucks){seen.add(v.id);if(v.phase==='return'||v.phase==='waiting-return')assert.equal(v.cargo,0);}
  for(let i=0;i<r.vehicles.length;i++)for(let j=0;j<i;j++)assert(!trafficOverlap(r.vehicles[i],r.vehicles[j]),'road overlap '+JSON.stringify([t,r.vehicles[i].id,r.vehicles[j].id]));
 }
 const f=regionalAt(s),r=f.region;
 assert.equal(f.inbound.stored,3);assert(f.n.networkBalanced);assert(f.pilotDone);assert(r.deliveries>=15);assert(r.markets.every(m=>m.received>0));assert(r.received>=360);assert(r.sold>500);assert(seen.has('DT 071')&&seen.has('DT 072'));
});
test('no store receipt precedes dispatch or unloading; stocks reset; clock remains active after pilot completion',()=>{
 const a=createRegionalState(),b=createRegionalState();advanceRegional(a,200);assert.equal(regionalAt(a).region.deliveries,0);advanceRegional(a,400);assert(regionalAt(a).region.deliveries>=1);
 advanceRegional(a,600);advanceRegional(b,1200);const ar=regionalAt(a),br=regionalAt(b);
 assert.deepEqual(ar.region.markets,br.region.markets);assert.equal(ar.region.deliveries,br.region.deliveries);assert.equal(ar.region.reserve,br.region.reserve);assert(ar.t>ar.pilotTime);assert(!ar.done);assert.equal(regionalAt(createRegionalState()).region.deliveries,0);
});
