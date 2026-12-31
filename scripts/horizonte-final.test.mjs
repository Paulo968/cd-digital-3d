import test from 'node:test';
import assert from 'node:assert/strict';
import {createWave,advanceWave,waveSnapshot,skuCatalog} from '../src/horizonte/order-engine.js';
import {command,supervisorMetrics,flowStudy} from '../src/horizonte/supervisor.js';
import {createDistribution,advanceDistribution,distributionSnapshot,dispatchRoute,dispatchGeometry,routePose,stores,purchase,requestRestocks} from '../src/horizonte/distribution.js';
import {createCityLife,advanceCity,lifeSnapshot,population,daylight} from '../src/horizonte/city-life.js';
const balance=w=>{const s=waveSnapshot(w).stock;assert.equal(Object.entries(s).filter(([k])=>k!=='total').reduce((n,[,v])=>n+v,0),s.total);assert.ok(Object.values(s).every(n=>n>=0))};
test('Supervisor suspends assignments, prioritizes and requires re-count for a discrepancy',()=>{
 const w=createWave(),o=w.orders[0],d=createDistribution();assert.ok(command(w,'auto',false));advanceWave(w,30);assert.equal(waveSnapshot(w).active,0);assert.ok(command(w,'priority',o.id));assert.equal(o.priority,'urgente');assert.ok(command(w,'inject',o.id));assert.ok(command(w,'cell',w.cells[0].id));assert.ok(command(w,'auto',true));advanceWave(w,30);assert.equal(o.status,'fila');assert.ok(command(w,'cell',w.cells[0].id));advanceWave(w,5000);assert.equal(o.status,'divergência');assert.equal(supervisorMetrics(w).divergences,1);advanceDistribution(d,w,12000);assert.equal(d.stores[0].received,0);assert.ok(command(w,'recount',o.id));assert.equal(o.status,'liberado');advanceDistribution(d,w,12000);assert.equal(distributionSnapshot(d).delivered,90);balance(w);
});
test('Flow Rack comparison uses common volume, scans and walking',()=>{const f=flowStudy();assert.equal(f.pieces,720);assert.equal(f.traditional.scans,f.intermediate.scans);assert.equal(f.traditional.walk,f.intermediate.walk);assert.ok(f.intermediate.touches<f.traditional.touches);assert.ok(f.savings>0)});
test('Six markets receive only checked cartons; purchases and replenishment preserve lot balance',()=>{
 const w=createWave(),d=createDistribution();advanceDistribution(d,w,1000);assert.equal(d.ships.length,0);advanceWave(w,5000);assert.equal(waveSnapshot(w).checked,30);advanceDistribution(d,w,1000,false);assert.equal(d.ships.length,0);
 for(let i=0;i<600&&!d.finished;i++){advanceDistribution(d,w,20);balance(w)}
 assert.ok(d.finished);assert.equal(distributionSnapshot(d).delivered,90);assert.equal(d.ships.length,6);assert.equal(new Set(d.ships.flatMap(s=>s.orders)).size,30);assert.ok(d.ships.every(s=>s.received>=s.departed));
 for(let i=0;i<stores.length;i++){assert.equal(purchase(d,w,i,skuCatalog[i].sku,12),12);balance(w)}
 assert.equal(requestRestocks(d,w),12);advanceWave(w,5000);for(let i=0;i<600&&!d.finished;i++){advanceDistribution(d,w,20);balance(w)}assert.ok(d.finished);assert.equal(distributionSnapshot(d).delivered,126);assert.equal(distributionSnapshot(d).sold,72);balance(w);assert.equal(waveSnapshot(w).stock.total,144);
});
test('All six dispatch paths have a clear machine and pallet envelope',()=>{
 for(let i=0;i<6;i++){const r=dispatchRoute(i);for(let j=1;j<r.length;j++){const a=r[j-1],b=r[j],d=Math.hypot(b[0]-a[0],b[1]-a[1]);assert.ok(dispatchGeometry.clear(a,b,1.1));if(d>0){const v=[(b[0]-a[0])/d*1.5,(b[1]-a[1])/d*1.5];assert.ok(dispatchGeometry.clear(a.map((n,k)=>n+v[k]),b.map((n,k)=>n+v[k]),.65))}}}
});
test('Thirty-six residents have distinct homes and schedules; time and demand are coherent',()=>{
 assert.equal(population.length,36);assert.equal(new Set(population.map(x=>x.home)).size,36);assert.equal(daylight(0),0);assert.equal(daylight(12),1);
 const w=createWave(),d=createDistribution(),l=createCityLife();advanceCity(l,0,d,w);assert.equal(lifeSnapshot(l).people.length,36);for(let i=0;i<80;i++)advanceCity(l,16,d,w);assert.equal(l.visits,36);assert.equal(l.shopping,0);assert.equal(d.stores.reduce((n,m)=>n+Object.values(m.demand).reduce((a,b)=>a+b,0),0),36);balance(w)
});
