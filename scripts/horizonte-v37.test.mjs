import test from 'node:test';
import assert from 'node:assert/strict';
import {riverDistance} from '../src/horizonte/geography.js';
import {phantomCanoe,legendDuration,createLegend,advanceLegend,legendPoint} from '../src/horizonte/river-legend.js';
import {regionalTrees,terrainColor} from '../src/horizonte/terrain.js';
import {createDistribution,replenishmentStatus,requestRestocks} from '../src/horizonte/distribution.js';
import {createWave} from '../src/horizonte/order-engine.js';
import {liveProcessMetrics} from '../src/horizonte/process-lab.js';
test('Phantom canoe stays on the river centreline, travels upstream and dissolves',()=>{
 let last=Infinity;for(let t=.1;t<legendDuration;t+=.2){const p=phantomCanoe(t);assert.ok(p.distance<last);last=p.distance;assert.ok(riverDistance(p.x,p.y)<.01);assert.ok(p.alpha>=0&&p.alpha<=1)}
 assert.equal(phantomCanoe(legendDuration),null);
});
test('Automatic apparition is rare at night; manual access remains separate',()=>{
 const loc={...legendPoint,scale:3},s=createLegend();
 assert.equal(advanceLegend(s,1,{...loc,night:false,day:0}),false);
 advanceLegend(s,1,{...loc,x:loc.x+100});assert.equal(advanceLegend(s,1,{...loc,night:true,day:1}),false);
 advanceLegend(s,1,{...loc,x:loc.x+100});assert.equal(advanceLegend(s,1,{...loc,night:true,day:3}),true);
});
test('Rural landscape is continuous and deterministic; regional trees remain off the river',()=>{
 for(const [x,y] of [[511.9,900],[-512.1,-1200],[1024.2,1400]]){const a=terrainColor(x,y);assert.deepEqual(a,terrainColor(x,y));assert.ok(a.every(v=>v>=0&&v<=255));assert.ok(a.every((v,i)=>Math.abs(v-terrainColor(x+.2,y)[i])<25))}
 for(let x=-2;x<3;x++)for(let y=-2;y<3;y++)assert.ok(regionalTrees(x,y).every(p=>riverDistance(p.x,p.y)>=31));
});
test('Observed lost sales raise the store reorder point without fabricating stock or duplicating pending orders',()=>{
 const w=createWave(),d=createDistribution(),sku=w.cells[0].sku;d.stores[0].stock[sku]=5;
 assert.equal(replenishmentStatus(d,w,0).batches,0);d.stores[0].demand[sku]=6;assert.equal(replenishmentStatus(d,w,0).batches,2);
 d.finished=w.finished=true;for(let i=1;i<6;i++)d.stores[i].stock[w.cells[i].sku]=15;
 assert.equal(requestRestocks(d,w),2);assert.equal(requestRestocks(d,w),0);assert.equal(replenishmentStatus(d,w,0).pending,6);
 assert.equal(d.stores[0].stock[sku],5);assert.equal(w.cells[0].lots[0].pick,6);
});
test('WMS process indicators distinguish reserve and quarantine',()=>{
 const w=createWave(),m=liveProcessMetrics(w);assert.ok(m.cells.every(c=>c.reserve===15&&c.quarantine===3&&c.pick===6));
});
