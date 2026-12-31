import test from 'node:test';
import assert from 'node:assert/strict';
import {project,unproject,fit,zoomAt,plot,access,roads,nearbyRoadSegments,distanceToSegment,river,riverDistance,cellRange} from '../src/horizonte/geography.js';
import {terrainColor,treeCandidates} from '../src/horizonte/terrain.js';
test('projection preserves positions, 2:1 axes, and zoom point',()=>{
 const p=[-1522,851];assert.ok(unproject(...project(...p)).every((v,i)=>Math.abs(v-p[i])<1e-8));
 const a=project(1,0);assert.equal(a[0],a[1]*2);
 const c=fit([-3000,-1800,2500,1100],900,500,20),next=zoomAt(c,1.7,225,305,900,500);
 assert.ok(Math.abs(c.u+(225-450)/c.scale-(next.u+(225-450)/next.scale))<1e-8);
});
test('new lot is 40,000 m² for warehouse, no mapped road within the property',()=>{
 assert.equal(plot.width*plot.depth,40000);assert.ok(plot.lotWidth*plot.lotDepth>plot.area);
 const r={x0:plot.x-plot.lotWidth/2-8,x1:plot.x+plot.lotWidth/2+8,y0:plot.y-plot.lotDepth/2-8,y1:plot.y+plot.lotDepth/2+8};
 const intersects=(a,b)=>{let lo=0,hi=1;for(const [k,min,max] of [[0,r.x0,r.x1],[1,r.y0,r.y1]]){const d=b[k]-a[k];if(!d){if(a[k]<min||a[k]>max)return false;continue}const m=(min-a[k])/d,n=(max-a[k])/d;lo=Math.max(lo,Math.min(m,n));hi=Math.min(hi,Math.max(m,n));if(lo>hi)return false}return true};
 assert.ok(!nearbyRoadSegments(r).some(s=>intersects(...s.points)),'mapped road in property');
 assert.ok(nearbyRoadSegments({x0:access[0][0]-20,x1:access[0][0]+20,y0:access[0][1]-20,y1:access[0][1]+20}).some(s=>distanceToSegment(...access[0],...s.points)<.1));
 assert.equal(access.at(-1)[1],plot.y-plot.lotDepth/2);assert.ok(riverDistance(plot.x,plot.y,500)>250);
});
test('real geometry reused intact; only terrain and site are fictional',()=>{assert.equal(roads.length,1130);assert.ok(roads.some(r=>r.bridge));assert.ok(river.length>25)});
test('terrain and grounded vegetation are deterministic across reloads and chunks',()=>{
 const a=terrainColor(511.9,117),b=terrainColor(512.1,117);assert.ok(a.every((v,i)=>Math.abs(v-b[i])<25));assert.deepEqual(terrainColor(1000,500),terrainColor(1000,500));
 const t=treeCandidates(4,-3);assert.deepEqual(t,treeCandidates(4,-3));assert.ok(t.every(v=>v.x>=2048&&v.x<2560&&v.y>=-1536&&v.y< -1024));assert.equal(cellRange({x0:0,x1:510,y0:0,y1:510}).length,1);
});
