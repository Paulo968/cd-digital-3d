import test from 'node:test';
import assert from 'node:assert/strict';
import {drawPauloHome,drawCamilaHome} from '../src/horizonte/paulo-home.js';
test('Interior draws on demand in day and night without network assets',()=>{
 let fills=0,glows=0;
 const ctx={beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){fills++},stroke(){},fillRect(){},createRadialGradient(){glows++;return{addColorStop(){}}}};
 const canvas={getContext:()=>ctx};
 drawPauloHome(canvas,true);assert.equal(canvas.width,720);assert.equal(canvas.height,530);assert.ok(fills>250);assert.equal(glows,0);
 drawPauloHome(canvas,false);assert.equal(glows,4); // three existing lamps plus the new fireplace
 glows=0;drawCamilaHome(canvas,true);assert.equal(glows,0);
 drawCamilaHome(canvas,false,2.8);assert.equal(glows,2); // radio and standing lamp
});
