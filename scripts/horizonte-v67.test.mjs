import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {sauloPhase,sauloTiming,sauloCamera,familyPose} from '../src/horizonte/saulo-art.js';
import {createSauloMedia,sauloAudioSource} from '../src/horizonte/paulo-home.js';
test('recital timing uses existing tune length and transitions after the final note',()=>{
 assert.equal(sauloPhase(0),'prepare');
 assert.equal(sauloPhase(sauloTiming.intro+.1),'recital');
 assert.equal(sauloPhase(sauloTiming.musicEnd+.1),'finish');
 assert.equal(sauloPhase(sauloTiming.musicEnd+1),'approach');
 assert.equal(sauloPhase(sauloTiming.embrace+.1),'embrace');
 assert.equal(sauloPhase(sauloTiming.end),'done');
 for(let i=0;i<3;i++){const initial=familyPose(i,10),final=familyPose(i,sauloTiming.end);assert.ok(initial.seated);assert.equal(final.seated,false);assert.equal(final.z,0);assert.equal(final.embrace,1);assert.notEqual(initial.y,final.y)}
 assert.ok(sauloCamera(15,true).zoom>sauloCamera(0,true).zoom);
});
test('native home start is synchronous, recovers from blocked playback and stops on exit',async()=>{
 let reject,resolve,plays=0;
 const audio={currentTime:0,paused:true,muted:true,volume:0,setAttribute(){},addEventListener(){},pause(){this.paused=true},play(){plays++;this.paused=false;return new Promise((ok,no)=>{resolve=ok;reject=no})}};
 const media=createSauloMedia(audio);
 assert.equal(audio.id,'saulo-audio');assert.equal(audio.src,sauloAudioSource);
 let result=media.start();assert.equal(plays,1);assert.equal(audio.muted,false);assert.equal(audio.volume,1);
 reject(Object.assign(new Error('blocked'),{name:'NotAllowedError'}));assert.equal(await result,false);assert.equal(media.state,'blocked');
 result=media.start();resolve();assert.equal(await result,true);audio.currentTime=15;assert.equal(media.time,15);
 media.stop();assert.equal(audio.currentTime,0);assert.ok(audio.paused);
});
test('Saulo soundtrack is packaged and Camila remains on old radio mixer',()=>{
 const audio=readFileSync(new URL('../public/horizonte/saulo-violin-v67.mp3',import.meta.url));
 assert.equal(audio.subarray(0,3).toString(),'ID3');assert.ok(audio.length>100000&&audio.length<800000);
 const world=readFileSync(new URL('../src/horizonte/world.js',import.meta.url),'utf8');
 assert.match(world,/homeUI\.open&&homeUI\.view==='camila-home'&&homeUI\.playing/);
 assert.match(world,/if\(view==='ipe'\)dockUI\?\.close\(\)/);
 const home=readFileSync(new URL('../src/horizonte/paulo-home.js',import.meta.url),'utf8');
 assert.match(home,/media\.state==='playing'\?Math\.min\(media\.time,sauloTiming\.end\)/);
 assert.match(home,/querySelector\('#scene-enter'\)\.onclick=enter/);
});
