import test from 'node:test';
import assert from 'node:assert/strict';
import {lightingProfile,atmosphereProfile,solarShadow,windowLit,cutawayPolygon,warehouseLights} from '../src/horizonte/lighting.js';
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

test('V40 distinguishes blue hour, day, dusk, night and clouds without darkening cutaways',()=>{
 const dawn=atmosphereProfile(6.15,.04),noon=atmosphereProfile(12,.04),dusk=atmosphereProfile(18.15,.04),night=atmosphereProfile(22,.04),storm=atmosphereProfile(18.15,.89);
 assert.ok(dawn.twilight>.20&&dusk.twilight>.20&&noon.twilight<.01);assert.notEqual(dawn.warmSide,dusk.warmSide);
 assert.ok(night.exteriorShade>.45&&night.windowGlow>.8&&night.streetGlow>.8);assert.ok(night.interiorShade<.08);
 assert.ok(storm.twilight<dusk.twilight&&storm.haze>dusk.haze);assert.equal(atmosphereProfile(24).hour,0);
 for(let h=0;h<24;h+=.25)for(const c of [0,.5,1]){const p=atmosphereProfile(h,c);for(const k of ['day','night','exteriorShade','interiorShade','twilight','streetGlow','windowGlow','riverGlow'])assert.ok(p[k]>=0&&p[k]<=1)}
});
test('V40 shadows follow sunlight, are cloud-limited and use quantized cache keys',()=>{
 assert.ok(solarShadow(8).x<0&&solarShadow(16).x>0);assert.ok(Math.abs(solarShadow(8).x)>Math.abs(solarShadow(12).x));
 assert.ok(solarShadow(8,1).opacity<solarShadow(8,0).opacity);assert.equal(solarShadow(22).x,0);assert.equal(solarShadow(8.01).key,solarShadow(8.12).key);
 assert.equal(windowLit(23,2,20),windowLit(23,2,20));assert.ok(Array.from({length:50},(_,i)=>windowLit(i,0,20)).some(Boolean));assert.ok(Array.from({length:50},(_,i)=>windowLit(i,0,20)).some(v=>!v));
});
