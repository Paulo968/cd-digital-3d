// Shared route graph, measured in metres. The first two routes use the CD
// gate and a road junction; the same graph can later be extended with blocks.
import {ease,clamp} from './motion.js';
export const NODES={gate:[11,-20],approach:[11,-32],west:[3,-40],east:[19,-40],local:[0,-53],regional:[31,-40]};
const arc=(side)=>Array.from({length:13},(_,i)=>{const a=i/12*Math.PI/2;return [11+side*8*(1-Math.cos(a)),-32-8*Math.sin(a)];});
const route=(side,end)=>[NODES.gate,NODES.approach,...arc(side).slice(1),NODES[end]];
// Smooth S through the existing junction into the neighborhood access.
const localAccess=[NODES.gate,[11,-31],...Array.from({length:24},(_,i)=>{const t=(i+1)/24;return [11*(1-ease(t)),-31-18*t];}),NODES.local];
export const ROUTES=Object.freeze({
 'DT 071':{destination:'Bairro Horizonte · acesso',points:localAccess,duration:34},
 'DT 072':{destination:'Rota regional',points:route(1,'regional'),duration:30}
});
export function routePose(points,progress){
 const lengths=points.slice(1).map((b,i)=>Math.hypot(b[0]-points[i][0],b[1]-points[i][1]));
 const total=lengths.reduce((a,b)=>a+b,0),distance=ease(clamp(progress))*total;
 let remain=distance;for(let i=0;i<lengths.length;i++){
  const len=lengths[i];if(remain<=len||i===lengths.length-1){const [x,z]=points[i],[xx,zz]=points[i+1],p=clamp(remain/len);return {x:x+(xx-x)*p,z:z+(zz-z)*p,yaw:Math.atan2(x-xx,z-zz),distance};}remain-=len;
 }
 throw Error('Rota sem segmentos');
}
export function tripAt(trip,time){
 const route=ROUTES[trip.id],progress=clamp((time-trip.departedAt)/route.duration);
 return {...trip,destination:route.destination,progress,phase:progress>=1?'delivered':'transit',...routePose(route.points,progress)};
}
