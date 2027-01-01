import test from 'node:test';
import assert from 'node:assert/strict';
import {lightingProfile,cutawayPolygon,warehouseLights} from '../src/horizonte/lighting.js';
import {daylight} from '../src/horizonte/city-life.js';
import {ipeHouse,ipeContains,ipeDrive} from '../src/horizonte/ipe-house.js';
import {project,inLot,roadDistance,riverDistance,halfRiver} from '../src/horizonte/geography.js';
import {city} from '../src/horizonte/city-art.js';
test('Exterior and interior illumination remain distinct at dawn, day and night',()=>{
 assert.ok(daylight(6)>.65);assert.equal(daylight(12),1);assert.equal(daylight(0),0);
 for(const d of [0,.3,.6,1])for(const c of [0,.5,1]){const p=lightingProfile(d,c);assert.ok(p.exteriorShade<=.51+1e-8);assert.ok(p.interiorShade<=.09+1e-8);assert.ok(p.interiorShade<=p.exteriorShade+1e-8);assert.ok(p.streetGlow>=0)}
 assert.equal(warehouseLights.length,60);assert.ok(warehouseLights.every(l=>Math.abs(l.x)<125&&Math.abs(l.y)<80));
 const p=cutawayPolygon(project,1);assert.ok(p.length>=4);assert.ok(p.every(q=>q.every(Number.isFinite)));
});
test('Original neighbourhood house is off CD parcel and roads, with connected driveway',()=>{
 for(const x of [-13,0,13])for(const y of [-13,0,13]){const a=ipeHouse.x+x,b=ipeHouse.y+y;assert.ok(ipeContains(a,b));assert.ok(!inLot(a,b));assert.ok(roadDistance(a,b)>8);assert.ok(riverDistance(a,b)>halfRiver);assert.equal(city.at(a,b,1),undefined)}
 assert.ok(roadDistance(...ipeDrive[1])<0);
});
