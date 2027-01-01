// Estrada de Domingo: original short instrumental for the fictional visitor.
export const tempo=112;
const beat=60/tempo;
export const phrase=Object.freeze([
 [0,55,.3],[.75,62,.22],[1.5,58,.34],[2.75,65,.23],[3.5,60,.35],
 [4,57,.32],[4.5,64,.2],[5.75,67,.4],[6.5,62,.24],[7.25,59,.4],
 [8,60,.22],[8.5,67,.25],[9.25,64,.3],[10.5,69,.28],[11.25,62,.32],
 [12,53,.42],[13,60,.21],[13.5,65,.28],[14.75,58,.18],[15.25,55,.4]
]);
const bass=[43,43,45,45,48,48,41,41],hz=n=>440*2**((n-69)/12);
export function makeVisitorMusic(ctx,master){
 const bus=ctx.createGain(),filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=1600;bus.gain.value=0;bus.connect(filter).connect(master);
 let next=0,step=0,active=false;
 const tone=(t,n,d,vol,type='triangle')=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=hz(n);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.018);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(bus);o.start(t);o.stop(t+d+.02)};
 const kick=t=>{const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(115,t);o.frequency.exponentialRampToValueAtTime(43,t+.15);g.gain.setValueAtTime(.075,t);g.gain.exponentialRampToValueAtTime(.0001,t+.17);o.connect(g).connect(bus);o.start(t);o.stop(t+.18)};
 function update(level){const t=ctx.currentTime,volume=Math.max(0,Math.min(1,level));bus.gain.setTargetAtTime(volume*.72,t,.1);
  if(volume<.015){active=false;return}if(!active){active=true;next=t+.04;step=0}
  if(next<t-.1){next=t+.025}
  while(next<t+.18){const i=step%64,barBeat=i/4;if(i%8===0)tone(next,bass[Math.floor(i/8)],beat*.62,.075,'sine');if(i%16===0||i%16===10)kick(next);if(i%8===4)tone(next,79,.055,.012,'square');for(const [at,n,d] of phrase)if(at===barBeat)tone(next,n,d*beat,.047,'triangle');next+=beat/4;step++}
 }
 return{update,stop:()=>{active=false;bus.gain.setTargetAtTime(0,ctx.currentTime,.06)}}
}
