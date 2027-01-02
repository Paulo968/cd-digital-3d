// Niccolò Paganini, 24 Capricci per violino solo, Op.1, No.24, Finale.
// Transcribed from Ricordi first edition, Milan, ca.1818–1820, plate 403,
// printed p.46, PDF p.49; last four arpeggio measures and closing trills/chord.
// https://vmirror.imslp.org/files/imglnks/usimg/f/f8/IMSLP330985-PMLP03645-24capriccipervio00paga.pdf
// New synthesized interpretation; no recording or modern edition is sampled.
const arps=[
 [57,61,64,69,73,76,81,76,73,69,64,61],
 [57,61,64,69,73,76,81,85,81,76,73,69,64,61],
 [57,61,64,69,73,76,81,85,88,85,81,76,73,69,64,61],
 [57,61,64,69,73,76,81,85,88,93,88,85,81,76,73,69,64,61]
];
const notes=[];let at=0;
for(let i=0;i<arps.length;i++){const seq=arps[i],span=1.65+i*.05;seq.forEach((pitch,j)=>notes.push({at:at+j*span/seq.length,duration:span/seq.length*.96,pitches:[pitch],gain:.62+i*.09}));at+=span}
// Two written trills on A, followed by the four-note A-major closing chord.
for(let j=0;j<2;j++){for(let i=0;i<12;i++)notes.push({at:at+i*.11,duration:.108,pitches:[i%2?59:57],gain:.9});at+=1.4}
notes.push({at,duration:.64,pitches:[57,64,73,81],gain:1});at+=.86;
export const paganiniNotes=Object.freeze(notes),recitalDuration=at;
export const recitalTiming=Object.freeze({intro:1.6,musicEnd:1.6+recitalDuration,applauseEnd:1.6+recitalDuration+4.8,curtainEnd:1.6+recitalDuration+7});
export function recitalPhase(t){return t<recitalTiming.intro?'intro':t<recitalTiming.musicEnd?'playing':t<recitalTiming.applauseEnd?'applause':t<recitalTiming.curtainEnd?'curtain':'done'}
export function makeRecitalAudio(ctx,destination){
 let voices=[],bus=null;
 const stop=()=>{if(bus){try{bus.gain.cancelScheduledValues(ctx.currentTime);bus.gain.setTargetAtTime(0,ctx.currentTime,.025)}catch{}}
 for(const node of voices){try{node.stop(ctx.currentTime+.04)}catch{}}voices=[];bus=null};
 function play(){stop();bus=ctx.createGain();bus.gain.value=.86;bus.connect(destination);const output=bus,base=ctx.currentTime+.07;
  const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=5400;filter.Q.value=.6;filter.connect(output);
  const wave=ctx.createPeriodicWave(new Float32Array(11),Float32Array.from([0,1,.66,.44,.38,.28,.15,.12,.08,.06,.025]));
  for(const n of paganiniNotes)for(const p of n.pitches){const o=ctx.createOscillator(),v=ctx.createGain(),lfo=ctx.createOscillator(),depth=ctx.createGain(),t=base+recitalTiming.intro+n.at,d=n.duration,f=440*2**((p-69)/12);
   o.setPeriodicWave(wave);o.frequency.value=f;lfo.frequency.value=5.6;depth.gain.value=f*.0026;lfo.connect(depth).connect(o.frequency);const amp=.26*n.gain/Math.sqrt(n.pitches.length);
   v.gain.setValueAtTime(.001,t);v.gain.linearRampToValueAtTime(amp,t+Math.min(.026,d*.22));v.gain.setValueAtTime(amp*.76,t+d*.79);v.gain.exponentialRampToValueAtTime(.001,t+d+.035);o.connect(v).connect(filter);o.start(t);lfo.start(t);o.stop(t+d+.04);lfo.stop(t+d+.04);voices.push(o,lfo);
   o.onended=()=>{o.disconnect();v.disconnect();lfo.disconnect();depth.disconnect()};
  }
  // Independent synthesized crowd applause, no recording.
  const noise=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.09),ctx.sampleRate),b=noise.getChannelData(0);let seed=37;for(let i=0;i<b.length;i++){seed=(seed*1664525+1013904223)>>>0;b[i]=(seed/4294967296*2-1)*Math.exp(-i/(b.length*.18))}
  for(let i=0;i<94;i++){const t=base+recitalTiming.musicEnd+.15+i*.046+((i*37)%9)*.024,s=ctx.createBufferSource(),v=ctx.createGain(),f=ctx.createBiquadFilter();s.buffer=noise;f.type='bandpass';f.frequency.value=1300+(i*137)%1800;f.Q.value=.6;v.gain.value=.13*Math.min(1,(i+4)/20,(95-i)/18);s.connect(f).connect(v).connect(output);s.start(t);voices.push(s);s.onended=()=>{s.disconnect();f.disconnect();v.disconnect()}}
  const cleanup=()=>{if(bus===output){bus=null;voices=[]}try{output.disconnect()}catch{}};setTimeout(cleanup,(recitalTiming.curtainEnd+1)*1000);
 }
 return {play,stop};
}
