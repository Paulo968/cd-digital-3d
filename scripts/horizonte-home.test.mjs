import test from 'node:test';
import assert from 'node:assert/strict';
import {drawPauloHome,drawCamilaHome} from '../src/horizonte/paulo-home.js';
test('Interior draws on demand in day and night without network assets',()=>{
 let fills=0,glows=0;
 const ctx={setTransform(){},translate(){},scale(){},save(){},restore(){},rotate(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){fills++},stroke(){},fillRect(){},ellipse(){},createRadialGradient(){glows++;return{addColorStop(){}}}};
 const canvas={getContext:()=>ctx};
 drawPauloHome(canvas,true);assert.equal(canvas.width,1440);assert.equal(canvas.height,1060);assert.ok(fills>250);assert.equal(glows,0);
 drawPauloHome(canvas,false);assert.equal(glows,6); // four lamps, reflected firelight and vignette
 glows=0;drawPauloHome(canvas,false,15,true);assert.equal(canvas.width,1080);assert.equal(canvas.height,1200);assert.equal(glows,6);
 glows=0;drawPauloHome(canvas,false,57,true);assert.equal(glows,6);
 glows=0;drawCamilaHome(canvas,true);assert.equal(glows,0);
 drawCamilaHome(canvas,false,2.8);assert.equal(glows,2); // radio and standing lamp
});

import {drawTheatreInterior} from '../src/horizonte/theatre-interior.js';
import {recitalTiming} from '../src/horizonte/recital-score.js';
test('Theatre canvas renders all recital phases with local depth-tested art',()=>{
 let rects=0,frames=0,visible=0;
 const ctx={setTransform(){},translate(){},scale(){},rotate(){},save(){},restore(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){},stroke(){},arc(){},ellipse(){},rect(){},clip(){},fillRect(){rects++},drawImage(){frames++},createRadialGradient(){return{addColorStop(){}}}};
 const raster={createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)}},putImageData(image){visible=0;for(let i=3;i<image.data.length;i+=4)if(image.data[i])visible++;assert.ok(visible>1500)}};
 const original=globalThis.document;globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>raster})};
 try{for(const [width,height] of [[960,600],[640,720]]){const canvas={width,height,getContext:()=>ctx};for(const t of [-1,0,3,recitalTiming.musicEnd+1,recitalTiming.applauseEnd+1,recitalTiming.curtainEnd+1])drawTheatreInterior(canvas,t)}assert.ok(rects>1500);assert.equal(frames,12)}finally{globalThis.document=original}
});

