import {makeHomeMusic} from './night-life.js';
import {makeVisitorMusic} from './visitor-music.js';
import {alienVoice} from './alien-voice.js';
import {reporterVoice} from './reporter-voice.js';
import {fisherVoice} from './fisher-voice.js';
import {legendVoice} from './legend-voice.js';
import {driverVoice} from './driver-voice.js';
export function makeAmbience(){
 let homeMusic=null,visitorMusic=null,ctx=null,gain=null,wind=null,rain=null,thunder=null,lastBird=-100,lastBolt=0,enabled=false,water=null,waterBuffer=null,speechBuffer=null,reporterBuffer=null,speechReady=null,reporterReady=null,speechSource=null,pressToken=0,ufoBus=null,fisherBuffer=null,fisherReady=null,fisherSource=null,fisherToken=0,legendBuffer=null,legendReady=null,legendSource=null,legendToken=0,driverBuffer=null,driverReady=null,driverSource=null,driverToken=0;
 function start(){
  if(!ctx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;ctx=new AC();gain=ctx.createGain();gain.gain.value=0;gain.connect(ctx.destination);homeMusic=makeHomeMusic(ctx,gain);visitorMusic=makeVisitorMusic(ctx,gain);
   const noise=(type,freq)=>{const src=ctx.createBufferSource(),buf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),d=buf.getChannelData(0);let v=0;for(let i=0;i<d.length;i++){v=.85*v+.15*(Math.random()*2-1);d[i]=v}src.buffer=buf;src.loop=true;const filter=ctx.createBiquadFilter();filter.type=type;filter.frequency.value=freq;const vol=ctx.createGain();vol.gain.value=0;src.connect(filter).connect(vol).connect(gain);src.start();return vol};
   wind=noise('lowpass',310);rain=noise('highpass',1200);thunder=noise('lowpass',96);water=noise('bandpass',510);waterBuffer=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);const wd=waterBuffer.getChannelData(0);for(let i=0;i<wd.length;i++)wd[i]=Math.random()*2-1;
  }
  const decode=clip=>ctx.decodeAudioData(Uint8Array.from(atob(clip),v=>v.charCodeAt(0)).buffer);
  if(!speechReady)speechReady=decode(alienVoice).then(b=>{speechBuffer=b}).catch(()=>{});
  if(!reporterReady)reporterReady=decode(reporterVoice).then(b=>{reporterBuffer=b}).catch(()=>{});
  if(!fisherReady)fisherReady=decode(fisherVoice).then(b=>{fisherBuffer=b}).catch(()=>{});
  if(!legendReady)legendReady=decode(legendVoice).then(b=>{legendBuffer=b}).catch(()=>{});
  if(!driverReady)driverReady=decode(driverVoice).then(b=>{driverBuffer=b}).catch(()=>{});
  ctx.resume().catch(()=>{});enabled=true;gain.gain.setTargetAtTime(.25,ctx.currentTime,.15);return true
 }
 function silencePress(){pressToken++;if(speechSource){try{speechSource.stop()}catch{}speechSource=null}if(ufoBus){const old=ufoBus;ufoBus=null;try{old.gain.cancelScheduledValues(ctx.currentTime);old.gain.setTargetAtTime(.0001,ctx.currentTime,.035);setTimeout(()=>{try{old.disconnect()}catch{}},180)}catch{}}}
 // Both voices share the Web Audio mixer; same user gesture unlocks both.
 function playPressVoice(kind,offset=0){
  if(!enabled||!ctx)return;
  silencePress();const token=pressToken,requestedAt=ctx.currentTime,isReporter=kind==='reporter';
  const play=()=>{const buffer=isReporter?reporterBuffer:speechBuffer;
   if(!enabled||!buffer||token!==pressToken)return;
   const elapsed=Math.max(0,offset+ctx.currentTime-requestedAt);
   if(elapsed>=buffer.duration)return;
   const src=ctx.createBufferSource(),v=ctx.createGain();src.buffer=buffer;v.gain.value=isReporter?2.7:2.4;src.connect(v).connect(gain);speechSource=src;src.onended=()=>{if(speechSource===src)speechSource=null};src.start(0,elapsed);
  };
  if(isReporter?reporterBuffer:speechBuffer)play();else (isReporter?reporterReady:speechReady)?.then(play);
 }
 function reporterCue(offset=0){playPressVoice('reporter',offset)}
 function silenceFishing(){fisherToken++;if(fisherSource){try{fisherSource.stop()}catch{}fisherSource=null}}
 function playFisher(level){silenceFishing();const token=fisherToken,at=ctx.currentTime;const play=()=>{if(!enabled||!fisherBuffer||token!==fisherToken)return;const offset=ctx.currentTime-at;if(offset>=fisherBuffer.duration)return;const src=ctx.createBufferSource(),vol=ctx.createGain();src.buffer=fisherBuffer;vol.gain.value=2.6*level;src.connect(vol).connect(gain);fisherSource=src;src.onended=()=>{if(fisherSource===src)fisherSource=null};src.start(0,offset)};if(fisherBuffer)play();else fisherReady?.then(play)}
 function silenceLegend(){legendToken++;if(legendSource){try{legendSource.stop()}catch{}legendSource=null}}
 function narrateLegend(offset=0){if(!enabled||!ctx)return;silenceLegend();const token=legendToken,at=ctx.currentTime;const play=()=>{if(!enabled||!legendBuffer||token!==legendToken)return;const elapsed=Math.max(0,offset+ctx.currentTime-at);if(elapsed>=legendBuffer.duration)return;const src=ctx.createBufferSource(),vol=ctx.createGain();src.buffer=legendBuffer;vol.gain.value=2.9;src.connect(vol).connect(gain);legendSource=src;src.onended=()=>{if(legendSource===src)legendSource=null};src.start(0,elapsed)};if(legendBuffer)play();else legendReady?.then(play)}
 function silenceVisitorShow(){driverToken++;if(driverSource){try{driverSource.stop()}catch{}driverSource=null}visitorMusic?.stop()}
 function showCue(id,offset=0){if(!enabled||!ctx)return;const t=ctx.currentTime+.012;if(id==='driver'){silenceVisitorShow();const token=driverToken,at=ctx.currentTime;const play=()=>{if(!enabled||!driverBuffer||token!==driverToken)return;const elapsed=Math.max(0,offset+ctx.currentTime-at);if(elapsed>=driverBuffer.duration)return;const src=ctx.createBufferSource(),vol=ctx.createGain();src.buffer=driverBuffer;vol.gain.value=2.7;src.connect(vol).connect(gain);driverSource=src;src.onended=()=>{if(driverSource===src)driverSource=null};src.start(0,elapsed)};if(driverBuffer)play();else driverReady?.then(play)}else if(id==='camera'){burst(t,.07,2800,.14,'highpass');burst(t+.11,.055,2100,.09,'highpass')}else if(id==='door'){burst(t,.16,420,.19,'lowpass');burst(t+.09,.08,1300,.09)}else if(id==='brake'){burst(t,.48,720,.16,'bandpass')}else if(id==='balloons'||id==='lift'){burst(t,.70,680,.14,'bandpass');burst(t+.35,.4,1050,.07,'highpass')}}
 function stop(){homeMusic?.stop();silenceVisitorShow();enabled=false;silenceLegend();silenceFishing();silencePress();if(ctx)gain.gain.setTargetAtTime(0,ctx.currentTime,.12)}
 function update(weather,day,nearRiver=0,legendQuiet=0){
  if(!enabled||!ctx)return;
  const t=ctx.currentTime,duck=1-.78*Math.max(0,Math.min(1,legendQuiet));water.gain.setTargetAtTime(nearRiver*.42*duck,t,.35);wind.gain.setTargetAtTime((.11+weather.wind*.36)*duck,t,.35);rain.gain.setTargetAtTime(weather.rain*.85*duck,t,.35);
  if(weather.bolt!==lastBolt){lastBolt=weather.bolt;thunder.gain.setValueAtTime(0,t);thunder.gain.linearRampToValueAtTime(.7,t+.5);thunder.gain.exponentialRampToValueAtTime(.001,t+3)}
  if(day>.6&&legendQuiet<.1&&weather.rain<.35&&t-lastBird>5+Math.random()*3){lastBird=t;const o=ctx.createOscillator(),v=ctx.createGain();o.frequency.setValueAtTime(2100,t);o.frequency.exponentialRampToValueAtTime(3100,t+.12);o.frequency.exponentialRampToValueAtTime(1800,t+.27);v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(.045,t+.05);v.gain.exponentialRampToValueAtTime(.0001,t+.28);o.connect(v).connect(gain);o.start(t);o.stop(t+.3)}
 }
 // Short original sound effects, synthesized only on cue crossings.
 function burst(at,duration,freq,volume,type='bandpass'){
  const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),v=ctx.createGain();src.buffer=waterBuffer;filter.type=type;filter.frequency.setValueAtTime(freq,at);filter.frequency.exponentialRampToValueAtTime(Math.max(80,freq*.48),at+duration);filter.Q.value=.9;v.gain.setValueAtTime(.0001,at);v.gain.exponentialRampToValueAtTime(volume,at+.018);v.gain.exponentialRampToValueAtTime(.0001,at+duration);src.connect(filter).connect(v).connect(gain);src.start(at);src.stop(at+duration+.02);
 }
 function tone(at,duration,freq,end,volume,type='triangle'){const o=ctx.createOscillator(),v=ctx.createGain();o.type=type;o.frequency.setValueAtTime(freq,at);o.frequency.exponentialRampToValueAtTime(end,at+duration);v.gain.setValueAtTime(.0001,at);v.gain.exponentialRampToValueAtTime(volume,at+.015);v.gain.exponentialRampToValueAtTime(.0001,at+duration);o.connect(v).connect(gain);o.start(at);o.stop(at+duration+.02)}
 function fishingCue(id,level=1){if(!enabled||!ctx||level<=0)return;const t=ctx.currentTime+.012;
  if(id==='joke'){playFisher(level)}
  else if(id==='hat'||id==='hat-return'){burst(t,.16,1200,.12*level,'bandpass');burst(t+.11,.10,650,.10*level,'lowpass')}
  else if(id==='shake'){for(let i=0;i<4;i++)burst(t+i*.12,.15,850+i*140,.13*level)}
  else if(id==='bark'){// short noisy glottal pulses and descending resonances for a small dog
   tone(t,.19,310,145,.27*level,'sawtooth');burst(t,.18,960,.42*level);burst(t+.025,.19,1850,.30*level);
  }else if(id==='splash'){burst(t,.82,1250,.9*level);burst(t,.45,255,.7*level,'lowpass');for(let i=0;i<6;i++)burst(t+.12+i*.09,.14,1800-i*130,.12*level)}
  else if(id==='fish'||id==='bite'){burst(t,.28,1250,.32*level);tone(t,.14,520,190,.12*level);if(id==='fish')burst(t+.25,.2,1800,.24*level)}
  else if(id==='reel'){for(let i=0;i<10;i++)burst(t+i*.095,.045,1600,.15*level)}
  else if(id==='swim'||id==='climb'){burst(t,.38,1050,.37*level);burst(t+.2,.24,650,.16*level)}
  else if(id==='cast'){burst(t,.32,1500,.21*level);tone(t+.21,.12,450,180,.08*level)}
 }
 // A quiet supernatural breath, not music or a jumpscare. Only after user enables sound.
 function legendCue(){silenceLegend();if(!enabled||!ctx)return;const t=ctx.currentTime+.03;burst(t,1.6,360,.11,'bandpass');burst(t+.8,1.25,520,.07,'lowpass')}
 // Original nonmusical spacecraft sound design, on the same unlocked mixer.
 // A separate gain bus lets replay/exit cancel every still-running effect.
 function pressFx(id,offset=0){if(!enabled||!ctx||ctx.state!=='running')return;
  const duration=id==='arrival'?1.9:id==='beam'?3.48:1.7;if(offset>=duration)return;
  if(!ufoBus){ufoBus=ctx.createGain();ufoBus.gain.value=.85;ufoBus.connect(gain)}
  const at=ctx.currentTime+.01,d=Math.max(.05,duration-offset);
  const sweep=(f0,f1,vol,type,rate)=>{const o=ctx.createOscillator(),amp=ctx.createGain(),mod=ctx.createOscillator(),depth=ctx.createGain();o.type=type;mod.type='sine';mod.frequency.value=rate;depth.gain.value=id==='beam'?9:18;mod.connect(depth).connect(o.frequency);const f=f0*(f1/f0)**(offset/duration);o.frequency.setValueAtTime(f,at);o.frequency.exponentialRampToValueAtTime(f1,at+d);amp.gain.setValueAtTime(.0001,at);amp.gain.exponentialRampToValueAtTime(vol,at+Math.min(.22,d*.3));amp.gain.exponentialRampToValueAtTime(.0001,at+d);o.connect(amp).connect(ufoBus);o.start(at);mod.start(at);o.stop(at+d+.03);mod.stop(at+d+.03)};
  if(id==='arrival'){sweep(52,115,.32,'sine',5.2);sweep(260,115,.14,'triangle',7.3)}
  else if(id==='beam'){sweep(106,148,.29,'sine',9);sweep(495,780,.11,'triangle',13)}
  else{sweep(115,47,.25,'sine',11);sweep(180,1250,.17,'triangle',8)}
 }
 function pressCue(offset=0){if(!enabled||!ctx)return;playPressVoice('visitor',offset);const t=ctx.currentTime;for(let i=0;i<4;i++)burst(t+i*.48,.09,2500,.12,'highpass')}
 return {start,stop,update,quietExterior:()=>{if(ctx)for(const v of [wind,rain,water,thunder]){v.gain.cancelScheduledValues(ctx.currentTime);v.gain.setTargetAtTime(0,ctx.currentTime,.12)}},updateVisitor:(level,show=false)=>{if(enabled&&ctx?.state==='running')visitorMusic?.update(level,show);else visitorMusic?.stop()},updateHome:source=>{if(enabled&&ctx?.state==='running')homeMusic?.update(source);else homeMusic?.stop()},showCue,silenceVisitorShow,fishingCue,silenceFishing,legendCue,narrateLegend,silenceLegend,reporterCue,pressCue,pressFx,silencePress,get enabled(){return enabled},get audible(){return enabled&&ctx?.state==='running'}};
}


