import test from 'node:test';
import assert from 'node:assert/strict';
import {violinRig,familyPose,sauloTiming} from '../src/horizonte/saulo-art.js';
test('audience faces Saulo while seated and leaves the sofa after the final note',()=>{
 for(let i=0;i<3;i++){
  const pose=familyPose(i,sauloTiming.intro+2);
  assert.equal(pose.facing,'saulo');assert.equal(pose.seated,true);assert.ok(pose.y>2.47);
  assert.equal(familyPose(i,sauloTiming.end).seated,false);
 }
});
test('bow hair stays on the bridge at every phase of every stroke',()=>{
 for(let t=sauloTiming.intro;t<sauloTiming.musicEnd;t+=.13){
  const r=violinRig(t),[x,y]=r.hairGrip,[u,v]=r.hairTip,[a,b]=r.bridge;
  const dx=u-x,dy=v-y;
  assert.ok(Math.abs((a-x)*dy-(b-y)*dx)<1e-8);
  const q=((a-x)*dx+(b-y)*dy)/(dx*dx+dy*dy);
  assert.ok(q>0&&q<1);
  assert.ok(Math.hypot(r.neck[0]-a,r.neck[1]-b)>10);
 }
});
