import test from 'node:test';
import assert from 'node:assert/strict';
import {plot} from '../src/horizonte/geography.js';
import {building,parcel,sectors,sectorById,area,inside,world,local,docks,racks,slots,flows,benches,staging,obstacles,capacity,corridors,graphNodes,segmentBlocked,aisleClearance} from '../src/horizonte/cd-layout.js';
import {cdAtlas} from '../src/horizonte/cd-atlas.js';
import {parkedTrucks} from '../src/horizonte/cd-art.js';
const overlap=(a,b)=>Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0)>1e-7&&Math.min(a.y1,b.y1)-Math.max(a.y0,b.y0)>1e-7;
const contained=(a,b)=>inside(a,b.x0,b.y0,1e-8)&&inside(a,b.x1,b.y1,1e-8);
test('CD uses 40,000 square metres on the original site and disjoint sectors',()=>{
 assert.equal(area(building),40000);assert.equal(area(parcel),plot.lotWidth*plot.lotDepth);
 assert.ok(contained(parcel,building));assert.deepEqual(local(...world(23,-45)),[23,-45]);
 sectors.forEach((s,i)=>{assert.ok(contained(building,s));for(const t of sectors.slice(i+1))assert.ok(!overlap(s,t))});
});
test('24 doors and independent physical staging footprints',()=>{
 assert.equal(capacity.inbound,12);assert.equal(capacity.outbound,12);
 assert.equal(new Set(docks.map(d=>d.id)).size,24);
 for(const d of docks){assert.equal(d.y,building.y0);assert.ok(inside(building,d.x,d.y));assert.equal(staging.filter(p=>p.dock===d.id).length,6)}
 const objects=[...obstacles,...staging];
 for(let i=0;i<objects.length;i++){const a=objects[i];assert.ok(contained(sectorById[a.zone],a),a.id);for(const b of objects.slice(i+1))assert.ok(!overlap(a,b),a.id+' overlaps '+b.id)}
 for(const truck of parkedTrucks){assert.ok(contained(parcel,truck));assert.ok(!overlap(building,truck))}
});
test('Every pallet address has a unique physical slot on one of five levels',()=>{
 assert.equal(racks.length,680);assert.equal(slots.length,13600);assert.equal(new Set(slots.map(s=>s.id)).size,slots.length);
 const index=new Map(racks.map(r=>[r.id,r]));
 for(const s of slots){assert.ok(inside(index.get(s.rackId),s.x,s.y));assert.ok(s.z>=0&&s.z+1.6<building.eave);assert.equal(s.level*1.85,s.z)}
 assert.equal(new Set(slots.map(s=>[s.x,s.y,s.z].join(','))).size,slots.length);
 assert.equal(flows.length,112);assert.equal(capacity.flowLanes,1344);assert.equal(benches.length,20);
});
test('Corridor envelope is clear of structures and marked staging positions',()=>{
 for(const e of corridors){assert.ok(inside(building,...e.a));assert.ok(inside(building,...e.b));for(const o of [...obstacles,...staging])assert.ok(!segmentBlocked(e.a,e.b,o,aisleClearance),o.id+' blocks '+JSON.stringify(e))}
});
test('All graph nodes and dock approaches form one connected network',()=>{
 const map=new Map([...graphNodes()].map(k=>[k,[]]));
 for(const e of corridors){const a=e.a.join(','),b=e.b.join(',');map.get(a).push(b);map.get(b).push(a)}
 const visited=new Set(),stack=[map.keys().next().value];while(stack.length){const n=stack.pop();if(visited.has(n))continue;visited.add(n);stack.push(...map.get(n))}
 assert.equal(visited.size,map.size);for(const d of docks)assert.ok(visited.has([d.x,-77.5].join(',')));
});
test('Atlas crops stay in their cells and use a common world-scale pivot',()=>{
 assert.equal(cdAtlas.bounds.length,16);assert.equal(cdAtlas.ppm,8);
 for(const [x0,y0,x1,y1] of cdAtlas.bounds)assert.ok(x0>=0&&y0>=0&&x1<=cdAtlas.tile&&y1<=cdAtlas.tile&&x1>x0&&y1>y0)
});
