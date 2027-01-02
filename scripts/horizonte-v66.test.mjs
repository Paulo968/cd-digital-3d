import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createStationMedia,stationAudioSource,syncStationMediaAge} from '../src/horizonte/station-media.js';
function mockAudio(){
 let resolve,reject,plays=0,pauses=0;const listeners={};
 const audio={currentTime:0,paused:true,muted:true,volume:0,readyState:4,setAttribute(){},addEventListener(k,fn){listeners[k]=fn},pause(){pauses++;this.paused=true},play(){plays++;this.paused=false;return new Promise((ok,fail)=>{resolve=ok;reject=fail})}};
 return {audio,resolve:()=>resolve(),reject:e=>reject(e),end:()=>listeners.ended(),get plays(){return plays},get pauses(){return pauses}};
}
test('station native playback starts synchronously and restores full output on replay',async()=>{
 const m=mockAudio(),player=createStationMedia(m.audio);assert.equal(m.audio.src,stationAudioSource);
 const p=player.start();assert.equal(m.plays,1);assert.equal(m.audio.muted,false);assert.equal(m.audio.volume,1);assert.equal(player.state,'starting');
 const scene={inside:true,age:12};syncStationMediaAge(scene,player,23);assert.equal(scene.age,0);
 m.resolve();assert.equal(await p,true);m.audio.currentTime=6.95;assert.equal(syncStationMediaAge(scene,player,23),6.95);
 m.audio.currentTime=13.1;assert.equal(syncStationMediaAge(scene,player,23),13.1);
 m.end();assert.equal(syncStationMediaAge(scene,player,23),23);
 player.stop();assert.equal(m.audio.currentTime,0);assert.equal(player.state,'idle');
});
test('autoplay rejection does not skip dialogue and an actual retry restarts playback',async()=>{
 const m=mockAudio(),player=createStationMedia(m.audio),s={inside:true,age:8};
 let result=player.start();m.reject(Object.assign(new Error('blocked'),{name:'NotAllowedError'}));assert.equal(await result,false);assert.equal(player.state,'blocked');assert.equal(player.needsGesture,true);
 assert.equal(syncStationMediaAge(s,player,23),0);
 result=player.start();assert.equal(m.plays,2);m.resolve();await result;assert.equal(player.state,'playing');assert.equal(player.needsGesture,false);
});
test('leaving while play promise is pending cannot restart the scene audio',async()=>{
 const m=mockAudio(),p=createStationMedia(m.audio),start=p.start();p.stop();m.resolve();assert.equal(await start,false);assert.equal(p.state,'idle');assert.equal(m.audio.paused,true);
});
test('station mix is packaged as native MP3 and only its media clock advances the explicit scene',()=>{
 const asset=readFileSync(new URL('../public/horizonte/station-07-v66.mp3',import.meta.url));assert.ok(asset.length>100000&&asset.length<400000);assert.equal(asset.subarray(0,3).toString(),'ID3');
 const world=readFileSync(new URL('../src/horizonte/world.js',import.meta.url),'utf8');
 assert.match(world,/pressMedia\.start\(\)/);assert.match(world,/syncStationMediaAge\(pressScene,pressMedia,pressDuration\)/);
 assert.doesNotMatch(world,/ambience\.reporterCue\(|ambience\.pressCue\(|ambience\.pressFx\(/);
 assert.match(world,/pressMedia\.stop\(\)/);
});
