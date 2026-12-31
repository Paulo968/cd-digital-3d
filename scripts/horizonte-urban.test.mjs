import test from 'node:test';
import assert from 'node:assert/strict';
import {generateLots,makeLot,indexLots,validTerrain,overlap,contains,styles} from '../src/horizonte/urban.js';
import {roads,distanceToSegment,project} from '../src/horizonte/geography.js';
import {architectureAtlas as atlas} from '../src/horizonte/architecture-atlas.js';
const rows=generateLots(),city=indexLots(rows);
test('deterministic urban plan, meaningful residential and commercial mix',()=>{
 assert.deepEqual(generateLots(),rows);assert.equal(rows.length,7152);
 assert.equal(city.lots.filter(l=>l.kind==='mercado').length,25);
 assert.ok(city.lots.some(l=>l.kind==='comércio'));assert.ok(city.lots.filter(l=>l.rear>0).length>2000)
});
test('all lots clear roads, river, parks, CD and each other; yards remain within validated lots',()=>{
 for(const l of city.lots){assert.ok(validTerrain(l),'invalid terrain '+l.id);assert.ok(contains(l,l.hx,l.hy),'pivot outside lot');
  const r=Math.hypot(l.w,l.d)/2+24;
  for(const b of city.query({x0:l.x-r,y0:l.y-r,x1:l.x+r,y1:l.y+r}))if(b.id>l.id)assert.ok(!overlap(l,b,.64),'overlap '+l.id+' '+b.id)
 }
});
test('each lot retains a road anchor and same house pivot independently of yard extension',()=>{
 for(const l of city.lots){const r=roads[l.roadId];assert.ok(r&&!r.bridge);
 assert.ok(r.points.slice(1).some((b,i)=>distanceToSegment(l.roadX,l.roadY,r.points[i],b)<.15));
 assert.deepEqual([l.px,l.py],project(l.hx,l.hy));
 }
});
test('128 cropped frames in two original atlas pages with common scale and pivot',()=>{
 assert.equal(atlas.ppm,10);assert.deepEqual(atlas.pivot,[120,156]);assert.equal(atlas.pages.length,2);assert.deepEqual(atlas.bounds,atlas.pages[0]);
 for(const page of atlas.pages){assert.equal(page.length,styles.length);for(const row of page){assert.equal(row.length,8);for(const b of row)assert.ok(b[0]>0&&b[1]>0&&b[2]<atlas.tile&&b[3]<atlas.tile&&b[2]>b[0]&&b[3]>b[1])}}
});
