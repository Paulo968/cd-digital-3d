import test from 'node:test';
import assert from 'node:assert/strict';
import {renderRecitalPCM,encodeRecitalWav,createRecitalMedia} from '../src/horizonte/recital-media.js';
import {recitalTiming} from '../src/horizonte/recital-score.js';
test('Recital PCM contains audible violin and applause at the expected times, without clipping',()=>{
 const sr=24000,pcm=renderRecitalPCM(sr);
 function rms(a,b){let e=0;const n=Math.floor(b*sr)-Math.floor(a*sr);for(let i=Math.floor(a*sr);i<Math.floor(b*sr);i++)e+=pcm[i]**2;return Math.sqrt(e/n)}
 assert.equal(rms(0,1),0);
 assert.ok(rms(recitalTiming.intro+.2,recitalTiming.intro+1.5)>.05);
 assert.ok(rms(recitalTiming.musicEnd+.5,recitalTiming.musicEnd+2.5)>.025);
 assert.equal(rms(recitalTiming.applauseEnd+.2,recitalTiming.curtainEnd),0);
 assert.ok(pcm.every(n=>Number.isFinite(n)&&Math.abs(n)<.99));
 const wav=encodeRecitalWav(pcm,sr),d=new DataView(wav);
 assert.equal(d.getUint32(24,true),sr);assert.equal(d.getUint16(34,true),16);assert.equal(d.getUint32(40,true),pcm.length*2);
});
test('Native player calls play immediately, is unmuted and can restart or stop',async()=>{
 let loads=0,plays=0,pauses=0;
 const audio={readyState:1,currentTime:8,load(){loads++},play(){plays++;return Promise.resolve()},pause(){pauses++}};
 const original=globalThis.document;globalThis.document={createElement:()=>audio};
 try{const p=createRecitalMedia();const result=p.play();assert.equal(plays,1);assert.equal(audio.muted,false);assert.equal(audio.volume,1);assert.match(audio.src,/paganini-violin\.mp3/);assert.equal(audio.currentTime,0);await result;await p.play();assert.equal(plays,2);assert.equal(loads,1);p.stop();assert.ok(pauses>=3);p.useFallback();assert.match(audio.src,/^blob:/);URL.revokeObjectURL(audio.src)}finally{globalThis.document=original}
});

import {performerPose,drawPaganiniSprite} from '../src/horizonte/paganini-sprite.js';
test('Score-driven sprite changes bow strokes and bows to the audience',()=>{
 const t=recitalTiming.intro;
 assert.notDeepEqual(performerPose(t+.01,'playing'),performerPose(t+.07,'playing'));
 assert.ok(performerPose(recitalTiming.musicEnd+1,'applause').bowing>.5);
 let shapes=0;const ctx={save(){},restore(){},translate(){},scale(){},rotate(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){shapes++},stroke(){shapes++},fillRect(){shapes++}};
 for(const [time,phase] of [[t+1,'playing'],[recitalTiming.musicEnd+1,'applause']])drawPaganiniSprite(ctx,time,phase);
 assert.ok(shapes>180);
});
