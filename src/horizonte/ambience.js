export function makeAmbience(){
 let ctx=null,gain=null,wind=null,rain=null,thunder=null,lastBird=-100,lastBolt=0,enabled=false;
 function start(){
  if(!ctx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;ctx=new AC();gain=ctx.createGain();gain.gain.value=0;gain.connect(ctx.destination);
   const noise=(type,freq)=>{const src=ctx.createBufferSource(),buf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),d=buf.getChannelData(0);let v=0;for(let i=0;i<d.length;i++){v=.85*v+.15*(Math.random()*2-1);d[i]=v}src.buffer=buf;src.loop=true;const filter=ctx.createBiquadFilter();filter.type=type;filter.frequency.value=freq;const vol=ctx.createGain();vol.gain.value=0;src.connect(filter).connect(vol).connect(gain);src.start();return vol};
   wind=noise('lowpass',310);rain=noise('highpass',1200);thunder=noise('lowpass',96);
  }
  ctx.resume().catch(()=>{});enabled=true;gain.gain.setTargetAtTime(.25,ctx.currentTime,.15);return true
 }
 function stop(){enabled=false;if(ctx)gain.gain.setTargetAtTime(0,ctx.currentTime,.12)}
 function update(weather,day){
  if(!enabled||!ctx)return;
  const t=ctx.currentTime;wind.gain.setTargetAtTime(.11+weather.wind*.36,t,.2);rain.gain.setTargetAtTime(weather.rain*.85,t,.15);
  if(weather.bolt!==lastBolt){lastBolt=weather.bolt;thunder.gain.setValueAtTime(0,t);thunder.gain.linearRampToValueAtTime(.7,t+.5);thunder.gain.exponentialRampToValueAtTime(.001,t+3)}
  if(day>.6&&weather.rain<.35&&t-lastBird>5+Math.random()*3){lastBird=t;const o=ctx.createOscillator(),v=ctx.createGain();o.frequency.setValueAtTime(2100,t);o.frequency.exponentialRampToValueAtTime(3100,t+.12);o.frequency.exponentialRampToValueAtTime(1800,t+.27);v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(.045,t+.05);v.gain.exponentialRampToValueAtTime(.0001,t+.28);o.connect(v).connect(gain);o.start(t);o.stop(t+.3)}
 }
 return {start,stop,update,get enabled(){return enabled}};
}
