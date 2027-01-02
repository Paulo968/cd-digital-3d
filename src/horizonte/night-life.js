// Night activity and distance attenuation share the city's clock and sound preference.
export function homeNight(hour,mode='auto'){return mode==='night'||(mode!=='day'&&(hour>=19||hour<5.5))}
export function homeGain(x,y,home,scale){
 if(scale<.5)return 0;
 return Math.max(0,Math.min(1,1-Math.hypot(x-home.x,y-home.y)/48))*Math.min(1,scale/2)*.36;
}
export function homeSource({night,view,dialog,preview,x,y,scale,saulov,camila}){
 if(dialog)return preview?(view==='camila-home'?{id:'radio',level:1}:{id:'violin',level:1}):null;
 if(!night)return null;
 const a=homeGain(x,y,saulov,scale),b=homeGain(x,y,camila,scale);
 return Math.max(a,b)>.005?(a>=b?{id:'violin',level:a}:{id:'radio',level:b}):null;
}
// BETHANY, Lowell Mason (1856), melody only: New Christian Hymn and Tune Book (1882), #575.
// https://hymnary.org/hymn/NCHT1882/575 — public-domain tune, own transposition and arrangement.
const hymn=[[71,2],[69,1],[67,1],[67,1.5],[64,.5],[64,2],[62,2],[67,1],[71,1],[69,4],[71,2],[69,1],[67,1],[67,1.5],[64,.5],[64,2],[62,1],[67,1],[66,1],[69,1],[67,4],[74,2],[76,1],[74,1],[74,1.5],[71,.5],[74,2],[74,2],[76,1],[74,1],[74,1.5],[71,.5],[69,2],[71,2],[69,1],[67,1],[67,1.5],[64,.5],[64,2],[62,1],[67,1],[66,1],[69,1],[67,4]];
export const homeRecitalDuration=hymn.reduce((s,n)=>s+n[1],0)*.79+.15;
// Alternating bow direction at the existing melody's actual note boundaries.
export function homeBowAt(seconds){
 let elapsed=Math.max(0,seconds);
 for(let i=0;i<hymn.length;i++){const d=hymn[i][1]*.79;if(elapsed<=d){const q=Math.max(0,Math.min(1,elapsed/d));return (i%2?1:-1)*(2*q-1)}elapsed-=d}
 return 0;
}
// Original chamber miniature "Luzes de Rialma", independent of any commercial track.
const radio=[[69,1],[72,.5],[76,1.5],[74,1],[71,2],[67,1],[66,1],[69,2],[74,.75],[77,.25],[76,1],[72,1],[71,1],[64,2],[68,1],[71,1],[69,2.5],[65,.5],[72,1],[74,1],[76,2],[71,.5],[74,.5],[72,1],[69,3]];
export function makeHomeMusic(ctx,destination){
 const bus=ctx.createGain();bus.gain.value=0;bus.connect(destination);
 const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=4300;filter.connect(bus);
 let token=null,id=null,next=0,index=0,voices=new Set();
 const clear=()=>{for(const o of voices){try{o.stop()}catch{}}voices.clear();index=0;next=ctx.currentTime+.04};
 const stop=()=>{if(id!==null){id=null;bus.gain.setTargetAtTime(0,ctx.currentTime,.13);clear()}};
 function note(p,at,d){
  const f=440*2**((p-69)/12),o=ctx.createOscillator(),v=ctx.createGain(),vib=ctx.createOscillator(),depth=ctx.createGain();
  o.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(9),Float32Array.from([0,1,.55,.32,.22,.13,.09,.05,.03])));
  o.frequency.value=f;vib.frequency.value=5.4;depth.gain.value=f*.0037;vib.connect(depth).connect(o.frequency);
  v.gain.setValueAtTime(0,at);v.gain.linearRampToValueAtTime(.29,at+Math.min(.14,d*.24));v.gain.setValueAtTime(.25,at+d*.8);v.gain.linearRampToValueAtTime(0,at+d+.065);
  o.connect(v).connect(filter);voices.add(o);o.onended=()=>{voices.delete(o);o.disconnect();v.disconnect();vib.disconnect();depth.disconnect()};o.start(at);vib.start(at);o.stop(at+d+.075);vib.stop(at+d+.075);
 }
 function update(source){
  if(!source){stop();return}
  const t=ctx.currentTime;if(id!==source.id||token!==source.token){clear();id=source.id;token=source.token;filter.frequency.setTargetAtTime(id==='radio'?2200:4300,t,.08)}
  bus.gain.setTargetAtTime(source.level*.68,t,.1);
  if(next<t-.3)next=t+.03;
  const notes=id==='radio'?radio:hymn,beat=id==='radio'?.62:.79;
  while(next<t+.23){const [p,d]=notes[index++%notes.length];note(p,next,d*beat*.94);next+=d*beat;if(index%notes.length===0)next+=1.7}
 }
 return {update,stop};
}


