import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mappedLandmarks,landmarkCenter,landmarkExcludes,visibleLandmarks,drawLandmark} from '../src/horizonte/landmark-art.js';
import {createMysteries,stationIncident,confirmStation,advanceGhost,ghostObject,ghostBridge,ghostDuration} from '../src/horizonte/logistics-mysteries.js';
import {plot} from '../src/horizonte/geography.js';
test('both mapped churches are rendered even without WebGL',()=>{
 assert.equal(mappedLandmarks.length,2);
 for(const l of mappedLandmarks){const [x,y]=landmarkCenter(l);assert.ok(landmarkExcludes(x,y));assert.ok(visibleLandmarks({x0:x-10,x1:x+10,y0:y-10,y1:y+10}).includes(l));let fills=0;const g={save(){},restore(){},beginPath(){},moveTo(a,b){assert.ok(Number.isFinite(a+b))},lineTo(a,b){assert.ok(Number.isFinite(a+b))},closePath(){},fill(){fills++},stroke(){}};drawLandmark(g,(a,b)=>[a+b,a-b],5,l);assert.ok(fills>30)}
});
test('Doca 07 is a standalone incident, deduplicated by activation and reopenable after manual check',()=>{
 const s=createMysteries();assert.equal(stationIncident(s,1),true);assert.equal(stationIncident(s,1),false);assert.equal(s.stationVisits,1);assert.equal(s.stationPending,true);confirmStation(s);assert.equal(s.stationPending,false);stationIncident(s,2);assert.equal(s.stationPending,true);assert.equal(s.stationVisits,2);assert.equal('stock' in s,false);assert.equal('orders' in s,false)
});
test('BR-153 truck only appears in the early hours, crosses the mapped bridge and fades without OT',()=>{
 const s=createMysteries(),near={...ghostBridge};advanceGhost(s,1,{...near,hour:12});assert.equal(ghostObject(s),null);advanceGhost(s,1,{...near,hour:2});let crossed=false;
 for(let i=0;i<Math.ceil(ghostDuration);i++){const o=ghostObject(s);if(o){assert.equal('ot' in o,false);if(Math.hypot(o.x+plot.x-near.x,o.y+plot.y-near.y)<13)crossed=true}advanceGhost(s,1,{...near,hour:2})}
 assert.ok(crossed);assert.equal(ghostObject(s),null);assert.equal(s.ghostReport,true);advanceGhost(s,1,{...near,hour:2});assert.equal(ghostObject(s),null);advanceGhost(s,1,{...near,hour:12});advanceGhost(s,1,{...near,hour:2});assert.ok(ghostObject(s))
});
test('menu closes through independent backdrop and Escape capture, not map pointerdown',()=>{
 const js=readFileSync(new URL('../src/horizonte/menu-dock.js',import.meta.url),'utf8');assert.match(js,/backdrop\.addEventListener\('click'/);assert.doesNotMatch(js,/root\.addEventListener\('pointerdown'/);assert.match(js,/stopImmediatePropagation/);
});
