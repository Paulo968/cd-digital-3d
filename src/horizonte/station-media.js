// The entire encounter uses one native media element. A real gesture calls play
// immediately (no Web Audio decode, asynchronous setup, or separate FX unlock).
export const stationAudioSource='./station-07-v66.mp3';
export function createStationMedia(audio=document.createElement('audio'),{id='station-07-audio',src=stationAudioSource}={}){
 audio.id=id;audio.hidden=true;audio.preload='auto';audio.volume=1;audio.muted=false;
 audio.setAttribute?.('playsinline','');audio.setAttribute?.('webkit-playsinline','');
 audio.src=src;
 let state='idle',attempt=0,reason='';
 audio.addEventListener('ended',()=>{if(state==='playing')state='ended'});
 audio.addEventListener('error',()=>{if(state==='playing'||state==='starting'){state='error';reason='media-error'}});
 function stop(){
  attempt++;state='idle';reason='';audio.pause();
  try{audio.currentTime=0}catch{}
 }
 function start(){
  stop();const token=attempt;state='starting';audio.muted=false;audio.volume=1;
  if(audio.error){try{audio.load()}catch{}}
  let result;
  // Call synchronously in the tap/click event: do not await anything before play().
  try{result=audio.play()}catch(e){state='blocked';reason=e?.name||'play-failed';return Promise.resolve(false)}
  return Promise.resolve(result).then(()=>{if(token!==attempt)return false;state='playing';return true}).catch(e=>{
   if(token!==attempt)return false;
   reason=e?.name||'play-failed';state=reason==='NotAllowedError'?'blocked':'error';return false;
  })
 }
 return {audio,start,stop,get state(){return state},get needsGesture(){return state==='blocked'||state==='error'||state==='idle'},get time(){return Math.max(0,Number(audio.currentTime)||0)},snapshot:()=>({state,reason,time:Number(audio.currentTime)||0,paused:audio.paused,muted:audio.muted,volume:audio.volume,readyState:audio.readyState})};
}
// Native time is the only clock when the encounter is active; no silent progress
// before playback permission, and no accumulated simulation/rendering drift.
export function syncStationMediaAge(scene,media,duration){
 if(!scene.inside)return scene.age;
 if(media.state==='playing')scene.age=Math.min(duration,Math.max(0,media.time));
 else if(media.state==='ended')scene.age=duration;
 else if(media.state==='starting'||media.state==='blocked'||media.state==='error'||media.state==='idle')scene.age=0;
 return scene.age;
}
