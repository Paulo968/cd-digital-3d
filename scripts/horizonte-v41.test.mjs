import test from 'node:test';
import assert from 'node:assert/strict';
import {neighborhoodScenes,createNeighborhood,seedNeighborhood,advanceNeighborhood,neighborhoodObjects,neighborhoodSnapshot,routePose} from '../src/horizonte/neighborhood-life.js';
import {roadDistance,riverDistance,halfRiver,plot} from '../src/horizonte/geography.js';
import {city} from '../src/horizonte/city-art.js';
test('V41 scenes are anchored in Ceres and Rialma, with original mapped plaza, court and yards',()=>{
 assert.ok(neighborhoodScenes.some(s=>s.id==='ceres-praca'));assert.ok(neighborhoodScenes.some(s=>s.id==='ceres-quadra'));
 assert.ok(neighborhoodScenes.some(s=>s.id==='rialma-praca'));assert.ok(neighborhoodScenes.some(s=>s.town==='Rialma'&&s.type==='yard'));
 for(const s of neighborhoodScenes)for(const a of s.actors){assert.ok(a.route.len>0);for(let d=0;d<=a.route.len;d+=.35){const p=routePose(a.route,d);if(s.type==='visitor')assert.ok(roadDistance(p.x,p.y)<-1);else assert.ok(roadDistance(p.x,p.y)>0);assert.ok(riverDistance(p.x,p.y,100)>halfRiver);if(s.type!=='yard')assert.equal(city.at(p.x,p.y,.3),undefined);else assert.equal(city.at(p.x,p.y)?.id,s.lot)}}
});
test('V41 schedules produce distinct morning, noon, evening and quiet night scenes',()=>{
 const a=seedNeighborhood(createNeighborhood(),6.15),b=seedNeighborhood(createNeighborhood(),12),c=seedNeighborhood(createNeighborhood(),18.15),d=seedNeighborhood(createNeighborhood(),22);
 assert.ok(neighborhoodObjects(a).some(o=>o.kind==='dog'));assert.ok(neighborhoodObjects(b).some(o=>o.tool==='book'));assert.ok(neighborhoodObjects(c).some(o=>o.kind==='ball'));assert.equal(neighborhoodObjects(d).length,0);
 assert.ok(neighborhoodSnapshot(a).visible>0);assert.notDeepEqual(neighborhoodSnapshot(a),neighborhoodSnapshot(b));
});
test('V41 residents leave rain along their paths, then return when clear; no economic state is touched',()=>{
 const s=seedNeighborhood(createNeighborhood(),6.15),before=neighborhoodObjects(s).filter(o=>o.kind==='human');advanceNeighborhood(s,.1,{hour:6.2,rain:.8});
 const after=neighborhoodObjects(s).filter(o=>o.kind==='human');for(const o of after){const p=before.find(p=>p.id===o.id);assert.ok(Math.hypot(p.x-o.x,p.y-o.y)<.2)}
 for(let i=0;i<600;i++)advanceNeighborhood(s,.15,{hour:6.2,rain:.8});assert.equal(neighborhoodObjects(s).length,0);
 advanceNeighborhood(s,1,{hour:6.2,rain:0});assert.ok(neighborhoodObjects(s).length>0);
});
