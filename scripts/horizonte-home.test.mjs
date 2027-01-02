import test from 'node:test';
import assert from 'node:assert/strict';
import {drawPauloHome,drawCamilaHome} from '../src/horizonte/paulo-home.js';
test('Interior draws on demand in day and night without network assets',()=>{
 let fills=0,glows=0;
 const ctx={setTransform(){},translate(){},scale(){},save(){},restore(){},rotate(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){fills++},stroke(){},fillRect(){},createRadialGradient(){glows++;return{addColorStop(){}}}};
 const canvas={getContext:()=>ctx};
 drawPauloHome(canvas,true);assert.equal(canvas.width,1440);assert.equal(canvas.height,1060);assert.ok(fills>250);assert.equal(glows,0);
 drawPauloHome(canvas,false);assert.equal(glows,4); // three existing lamps plus the new fireplace
 glows=0;drawCamilaHome(canvas,true);assert.equal(glows,0);
 drawCamilaHome(canvas,false,2.8);assert.equal(glows,2); // radio and standing lamp
});

import {drawTheatreInterior} from '../src/horizonte/theatre-interior.js';
import {recitalTiming} from '../src/horizonte/recital-score.js';
test('Theatre canvas renders all recital phases without external art',()=>{
 let rects=0;const ctx={setTransform(){},translate(){},scale(){},rotate(){},save(){},restore(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){},stroke(){},arc(){},fillRect(){rects++},createRadialGradient(){return{addColorStop(){}}}};
 const canvas={getContext:()=>ctx};for(const t of [-1,0,3,recitalTiming.musicEnd+1,recitalTiming.applauseEnd+1,recitalTiming.curtainEnd+1])drawTheatreInterior(canvas,t);assert.ok(rects>1500);
});
