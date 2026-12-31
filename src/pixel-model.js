// The pixel pilot shares the V12 logistics schedules and inventory rules.
// Coordinates in this module are illustrative metres, not a surveyed facility.
import {createState,step,snapshot,activeOrder,volumeAt} from './network.js';
import {putawayAt, PUTAWAY_END} from './putaway.js';
export const PILOT={minX:-65,maxX:-19,minZ:-9,maxZ:50,area:46*59};
export const CREW=[
 {id:'inbound',name:'Lúcia',role:'Conferente de recebimento',color:'#448a70'},
 {id:'rider',name:'Rafael',role:'Transpaleteiro',color:'#307b9e'},
 {id:'reach',name:'Marcos',role:'Operador de retrátil',color:'#407e8d'},
 {id:'picker',name:'Ana',role:'Separadora',color:'#bd7550'},
 {id:'checker',name:'Davi',role:'Conferente de expedição',color:'#657ab0'}
];
export const createPixelState=()=>createState();
export const advancePixel=(state,dt)=>step(state,dt);
const progress=j=>j?Math.min(1,j.elapsed/j.duration):0;
const mix=(a,b,t)=>a+(b-a)*Math.max(0,Math.min(1,t));
function route(keys,t){
 for(let i=1;i<keys.length;i++){const a=keys[i-1],b=keys[i];if(t<=b[0]){const f=(t-a[0])/(b[0]-a[0]),dx=b[1]-a[1],dz=b[2]-a[2];return {x:mix(a[1],b[1],f),z:mix(a[2],b[2],f),yaw:dx||dz?Math.atan2(dx,dz):b[3]||0,walking:!!(dx||dz)};}}
 const q=keys.at(-1);return{x:q[1],z:q[2],yaw:q[3]||0,walking:false};
}
const workLabel=(p,fallback)=>p?.state||fallback;
export function pixelAt(s){
 const inbound=putawayAt(s.t),n=snapshot(s),L=s.lanes,t=s.t;
 const p=L.pick, f=L.feed, c=L.conference, r=L.receive, b=L.transport;
 const picker=p?route([[0,-31.5,5.9,0],[.28,-33.3,5.9,0],[.66,-33.3,5.9,0],[1,-31.5,5.9,0]],progress(p)):
  f?route([[0,-31.5,5.9,0],[.65,-29.5,7.2,0],[1,-31.5,5.9,0]],progress(f)):{x:-31.5,z:5.9,yaw:0,walking:false};
 const checker=r?route([[0,-24.0,7.1,0],[.5,-26.5,7.1,0],[1,-24.0,7.1,0]],progress(r)):{x:-24,z:7.1,yaw:0,walking:false};
 const get=id=>inbound.pallets.find(p=>p.id===id);
 const actors=[
 {id:'inbound',...inbound.inspector,task:inbound.inspector.scanning?'Conferindo palete':inbound.checked===3?'Conferência concluída':'Aguardando conferência',done:inbound.checked},
 {id:'rider',...inbound.rider,task:inbound.rider.carrying?'Transferindo '+inbound.rider.job:inbound.rider.moving?'Em deslocamento':'Disponível',done:inbound.pallets.filter(p=>['Na rua · aguardando retrátil','Em armazenagem','Armazenado'].includes(p.state)).length},
 {id:'reach',...inbound.reach,task:inbound.reach.carrying?'Armazenando '+inbound.reach.job:inbound.reach.moving?'Em deslocamento':'Disponível',address:inbound.reach.carrying?get(inbound.reach.job)?.address:null,done:inbound.stored},
 {id:'picker',...picker,task:p?'Separando '+(volumeAt(s,p.i)?.id||''):f?'Alimentando esteira':L.replenish?'Aguardando reabastecimento':'Disponível',done:n.picked,carrying:!!f},
 {id:'checker',...checker,task:c?'Conferindo '+(volumeAt(s,c.i)?.id||''):r?'Retirando volume':s.blockedVolume!==null?'Aguardando reconferência':'Disponível',done:n.checked,scanning:!!c}
 ].map((p,i)=>({...CREW[i],...p}));
 const parcelA=p?{position:[mix(-33.3,-31.5,progress(p)),.88,7.2]}:f?{position:[mix(-31.5,-28.8,progress(f)),.9,8.3]}:null;
 const parcelB=b?{position:[mix(-28.8,-25.7,progress(b)),.9,8.3]}:r?{position:[mix(-25.7,-24,progress(r)),.9,8.3]}:c?{position:[-24,.95,8.3]}:s.beltVolume!==null?{position:[-25.7,.9,8.3]}:null;
 const dock=L.dock,phase=dock?.phase;
 // The outbound truck follows the existing dock job; its road movement is a visual preview.
 let truck={x:-26.2,z:-17.5,yaw:0,visible:s.phase!=='done'};
 if(phase==='depart')truck={...truck,z:mix(-17.5,-32,progress(dock))};
 if(phase==='arrive')truck={...truck,z:mix(-32,-17.5,progress(dock))};
 if(s.outboundDone)truck.visible=false;
 return {t,actors,inbound,n,parcelA,parcelB,truck,phase:s.phase,done:s.phase==='done'&&inbound.complete,activeOrder:activeOrder(s)?.id||'—',putawayEnd:PUTAWAY_END};
}
