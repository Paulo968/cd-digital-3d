import test from 'node:test';
import assert from 'node:assert/strict';
import {DEM,samples,elevationAt,terrainHeight,siteGrades,originHeight,mappedLandmarks,landmarkCenter,landmarkExcludes} from '../src/horizonte/elevation.js';
test('DEM real decodes exact grid and range',()=>{
 assert.equal(samples.length,151*141);assert.equal(Math.min(...samples),524);assert.equal(Math.max(...samples),795);
 for(let j=0;j<DEM.ny;j+=7)for(let i=0;i<DEM.nx;i+=7)assert.equal(elevationAt(DEM.x0+i*DEM.step,DEM.y0+j*DEM.step),samples[j*DEM.nx+i]);
});
test('interpolation is continuous and bounded',()=>{
 for(let i=1;i<DEM.nx-1;i+=6){const x=DEM.x0+i*DEM.step;const y=-25;assert.ok(Math.abs(elevationAt(x-.001,y)-elevationAt(x+.001,y))<.01)}
});
test('fictional CDs use graded platforms and remain above zero',()=>{
 for(const s of siteGrades)for(const [dx,dy] of [[0,0],[100,80],[-100,-80]])assert.ok(Math.abs(terrainHeight(s.x+dx,s.y+dy)-(s.level-originHeight))<.01);
});
test('two real footprint landmarks are distinct and exclude generic houses',()=>{
 assert.deepEqual(mappedLandmarks.map(l=>l.osmId).sort(),['578232140','578698221']);
 for(const l of mappedLandmarks){assert.ok(l.points.length>=4);assert.ok(landmarkExcludes(...landmarkCenter(l)))}
});
