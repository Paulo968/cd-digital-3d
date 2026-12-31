import test from 'node:test';
import assert from 'node:assert/strict';
import {lens,lensDistance,detailLevel} from '../src/horizonte/focus.js';
import {lotPlan,detailCacheStats,civicSpaces,civicFurniture,civicVegetation} from '../src/horizonte/city-detail.js';
import {city} from '../src/horizonte/city-art.js';
import {contains,overlap,crosses} from '../src/horizonte/urban.js';
import {nearbyRoadSegments,widthOf,distanceToSegment} from '../src/horizonte/geography.js';
test('Screen-space focus and distance LOD have a clear centre and cheaper periphery',()=>{
 const w=1024,h=700,{cx,cy}=lens(w,h);
 assert.equal(lensDistance(cx,cy,w,h),0);assert.ok(lensDistance(0,0,w,h)>1);
 assert.equal(detailLevel(.2,cx,cy,w,h),0);assert.equal(detailLevel(1,cx,cy,w,h),1);
 assert.equal(detailLevel(3,cx,cy,w,h),2);assert.equal(detailLevel(3,0,0,w,h),1);
 assert.equal(detailLevel(3,0,0,w,h,false),2);
});
test('Original props are deterministic, anchored to validated lots and capped in cache',()=>{
 const first=structuredClone(lotPlan(city.lots[0]));
 for(const l of city.lots){
  const p=lotPlan(l);
  for(const o of p.props)assert.ok(contains(l,o.x,o.y),'prop outside lot '+l.id);
  for(const o of p.fences)for(const a of [o.a,o.b])assert.ok(contains(l,...a),'fence outside lot '+l.id);
 }
 assert.deepEqual(lotPlan(city.lots[0]),first);assert.ok(detailCacheStats().lots<=768);
});
test('Illustrative public squares and their walking paths fit previously empty blocks',()=>{
 for(const p of civicSpaces){
  const box={...p,c:1,s:0};const r={x0:p.x-100,y0:p.y-100,x1:p.x+100,y1:p.y+100};
  for(const l of city.query(r)){
   assert.ok(!overlap(box,l,1.1),'square intersects '+l.id);
   assert.ok(!crosses(l,[p.x,p.y],p.access,1.1),'path intersects '+l.id);
  }
  const segs=nearbyRoadSegments(r);
  assert.ok(segs.some(s=>distanceToSegment(...p.access,...s.points)<.1));
  for(const s of segs)assert.ok(!crosses(box,...s.points,widthOf(s.kind)/2));
 }
 assert.ok([...civicFurniture,...civicVegetation].every(o=>civicSpaces.some(p=>Math.abs(o.x-p.x)<p.w/2&&Math.abs(o.y-p.y)<p.d/2)));
 const [a,b]=civicSpaces;
 for(const l of city.query({x0:a.x-30,y0:a.y-30,x1:b.x+30,y1:b.y+30}))assert.ok(!crosses(l,[a.x,a.y],[b.x,b.y],1.1));
});
