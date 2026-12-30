// The logistics engine is reused, not forked. This orchestrator joins the
// indoor turn, receiving reserve and the independent last-mile trip lifecycle.
import * as cd from './parallel.js';
import {inboundAt,MANIFEST} from './inbound.js';
import {tripAt} from './city.js';
import {F_TO_N,SKUS} from './engine.js';
export const LABELS={...cd.LABELS,road:'Carga a caminho'};
export const activeOrder=cd.activeOrder,activeVolume=cd.activeVolume,volumeAt=cd.volumeAt,markDivergence=cd.markDivergence,recheck=cd.recheck;
export function createState(){return Object.assign(cd.createState(),{trips:[],outboundDone:false,receivedReserve:Object.fromEntries(SKUS.map(k=>[k,0])),receivedIds:[]});}
function synchronize(s){
 const inbound=inboundAt(s.t);
 for(let i=0;i<inbound.stored;i++){const id=MANIFEST[i];if(!s.receivedIds.includes(id)){s.receivedIds.push(id);s.receivedReserve[SKUS[i]]++;s.events.unshift({t:s.t,text:id+' armazenado · reserva recebida'});}}
 for(const o of s.orders)if(o.status==='shipped'&&!s.trips.some(r=>r.id===o.id)){s.trips.push({id:o.id,departedAt:s.t,volumes:o.volumes.length,qty:o.volumes.reduce((n,v)=>n+v.qty,0)});}
 for(const trip of s.trips)if(!trip.delivered&&tripAt(trip,s.t).phase==='delivered'){trip.delivered=true;s.events.unshift({t:s.t,text:trip.id+' chegou ao destino simulado'});}
 if(s.events.length>50)s.events.length=50;
}
export function step(s,dt){
 if(!Number.isFinite(dt)||dt<0)throw Error('Tempo inválido');
 // Bound scheduler synchronization intervals; the renderer uses 25 ms.
 let remain=dt;
 while(remain>1e-8&&s.phase!=='done'){
  const d=Math.min(remain,.025);remain-=d;
  if(!s.outboundDone){cd.step(s,d);if(s.phase==='done')s.outboundDone=true;}
  else s.t+=d;
  synchronize(s);
  if(s.outboundDone)s.phase=s.trips.every(x=>x.delivered)?'done':'road';
  if(s.phase==='blocked')break;
 }
 return s;
}
export function snapshot(s){
 const a=cd.snapshot(s),trips=s.trips.map(r=>tripAt(r,s.t)),receivedN=Object.values(s.receivedReserve).reduce((n,x)=>n+x*F_TO_N,0);
 return {...a,trips,receivedN,receivedReserve:{...s.receivedReserve},receivedCount:s.receivedIds.length,delivered:trips.filter(t=>t.phase==='delivered').length,inTransit:trips.filter(t=>t.phase==='transit').length,networkBalanced:a.balanced&&receivedN===s.receivedIds.length*F_TO_N&&new Set(s.receivedIds).size===s.receivedIds.length};
}
