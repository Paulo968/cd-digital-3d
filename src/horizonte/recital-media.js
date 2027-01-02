// Native media playback is deliberately independent of the city's Web Audio mixer.
// Score: the public-domain Ricordi edition transcribed in recital-score.js.
import {paganiniNotes,recitalTiming} from './recital-score.js';
export function renderRecitalPCM(sampleRate=24000){
 const out=new Float32Array(Math.ceil((recitalTiming.curtainEnd+.12)*sampleRate));
 const harmonics=[1,.46,.31,.22,.16,.11,.08,.045];
 const add=(at,duration,pitches,gain)=>{
  const start=Math.round(at*sampleRate),count=Math.ceil((duration+.035)*sampleRate);
  for(const pitch of pitches){
   const hz=440*2**((pitch-69)/12),amp=.22*gain/Math.sqrt(pitches.length);
   for(let i=0;i<count&&start+i<out.length;i++){
    const t=i/sampleRate,env=Math.min(1,t/.013)*Math.min(1,Math.max(0,(duration+.035-t)/.035));
    const phase=2*Math.PI*hz*t+.20*Math.sin(2*Math.PI*5.6*t);
    let wave=0;for(let h=1;h<=harmonics.length&&h*hz<sampleRate*.44;h++)wave+=harmonics[h-1]*Math.sin(h*phase);
    out[start+i]+=amp*wave*env/(1.7);
   }
  }
 };
 for(const note of paganiniNotes)add(recitalTiming.intro+note.at,note.duration,note.pitches,note.gain);
 // A soft, short room reflection for the unaccompanied violin.
 const musicEnd=Math.round(recitalTiming.musicEnd*sampleRate);
 for(let i=musicEnd-1;i>=Math.round(.075*sampleRate);i--)out[i]+=out[i-Math.round(.075*sampleRate)]*.17;
 // Deterministic crowd claps with a quick transient and room tail.
 let seed=37;
 for(let clap=0;clap<102;clap++){
  const start=Math.round((recitalTiming.musicEnd+.08+clap*.042+((clap*37)%9)*.021)*sampleRate);
  const count=Math.round(.115*sampleRate),amp=.18*Math.min(1,(clap+6)/15,(103-clap)/18);
  let low=0;for(let j=0;j<count&&start+j<out.length;j++){
   seed=(seed*1664525+1013904223)>>>0;const noise=seed/4294967296*2-1;low=.74*low+.26*noise;
   out[start+j]+=amp*(noise-low)*Math.min(1,j/35)*Math.exp(-j/(sampleRate*.022));
  }
 }
 // Conservative peak normalization makes the recital audible without clipping.
 let peak=0;for(const x of out)peak=Math.max(peak,Math.abs(x));const normalization=peak>0?.86/peak:1;
 for(let i=0;i<out.length;i++)out[i]*=normalization;
 return out;
}
export function encodeRecitalWav(samples,sampleRate=24000){
 const bytes=new ArrayBuffer(44+samples.length*2),v=new DataView(bytes);
 const str=(at,s)=>{for(let i=0;i<s.length;i++)v.setUint8(at+i,s.charCodeAt(i))};
 str(0,'RIFF');v.setUint32(4,bytes.byteLength-8,true);str(8,'WAVE');str(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sampleRate,true);v.setUint32(28,sampleRate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);str(36,'data');v.setUint32(40,samples.length*2,true);
 for(let i=0;i<samples.length;i++)v.setInt16(44+i*2,Math.round(Math.max(-1,Math.min(1,samples[i]))*32767),true);
 return bytes;
}
// TimGM6mb, GM program 40 (sampled solo violin). The MP3 is our own rendering
// of the historical score, not a commercial recording. The PCM renderer remains
// available as a fallback on browsers that cannot load or decode the asset.
export function createRecitalMedia(){
 const audio=document.createElement('audio');audio.id='theatre-audio';audio.preload='none';audio.hidden=true;audio.volume=1;audio.muted=false;
 let source=null,fallbackUrl=null;
 const prepare=()=>{if(!source){source='./paganini-violin.mp3?v=46';audio.src=source;audio.load()}};
 function useFallback(){if(!fallbackUrl){fallbackUrl=URL.createObjectURL(new Blob([encodeRecitalWav(renderRecitalPCM())],{type:'audio/wav'}))}source=fallbackUrl;audio.src=source;audio.load()}
 const stop=()=>{audio.pause();if(audio.readyState>0)audio.currentTime=0};
 function play(){prepare();if(audio.error&&source!==fallbackUrl)useFallback();stop();audio.muted=false;audio.volume=1;return audio.play()}
 return {audio,prepare,play,stop,useFallback};
}
