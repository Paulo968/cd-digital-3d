// Independent resource lanes with finite buffers. One staging pallet and dock are
// retained from the original CD; the next DT is released after truck replacement.
import {createState as base,F_TO_N,SKUS,TIMES,LABELS as OLD_LABELS,snapshot as totals} from './engine.js';
export const LABELS={...OLD_LABELS,feed:'Alimentando esteira',transport:'Volume na esteira',receive:'Retirando da esteira',wait:'Aguardando conferência',parallel:'Operação simultânea'};
const duration={replenish:TIMES.replenish,pick:TIMES.pick,feed:5.6,transport:3.3,receive:5.5,conference:TIMES.conference,consolidate:TIMES.consolidate,staging:TIMES.staging,load:TIMES.load,depart:TIMES.depart,arrive:TIMES.arrive};
export const laneNames=['replenish','pick','feed','transport','receive','conference','dock'];
const log=(s,text)=>{s.events.unshift({t:s.t,text});if(s.events.length>50)s.events.length=50};
export const activeOrder=s=>s.orders[s.order]??null;
export const volumeAt=(s,i)=>activeOrder(s)?.volumes[i]??null;
export function createState(){const s=base();s.lanes=Object.fromEntries(laneNames.map(k=>[k,null]));Object.assign(s,{next:0,readyVolume:null,beltVolume:null,blockedVolume:null,released:false,peakParallel:0,waitSeconds:0});return s}
const job=(phase,i=null,sku=null)=>({phase,i,sku,elapsed:0,duration:duration[phase]});
const free=(s,...lanes)=>lanes.every(k=>!s.lanes[k]);
function launch(s,lane,phase,i=null,sku=null){s.lanes[lane]=job(phase,i,sku);if(i!==null)log(s,LABELS[phase]+' · '+volumeAt(s,i).id);else if(phase==='replenish')log(s,'Reposição 210 → 211 · '+sku);else log(s,LABELS[phase]+' · '+activeOrder(s).id);}
function schedule(s){
 if(s.phase==='done'||!s.released||s.lanes.dock)return;
 const o=activeOrder(s),L=s.lanes;
 // Downstream first: a full buffer cannot be overwritten by an upstream worker.
 if(s.beltVolume!==null&&!L.conference&&!L.receive&&s.blockedVolume===null){const i=s.beltVolume;s.beltVolume=null;launch(s,'receive','receive',i)}
 if(s.readyVolume!==null&&free(s,'feed','transport','receive')&&s.beltVolume===null){const i=s.readyVolume;s.readyVolume=null;launch(s,'feed','feed',i)}
 const v=o.volumes[s.next];if(v){
  const active=L.pick?volumeAt(s,L.pick.i):null,available=s.pick[v.sku]-(active?.sku===v.sku?active.qty:0);
  if(available<v.qty&&!L.replenish&&s.reserve[v.sku]>0)launch(s,'replenish','replenish',null,v.sku);
  if(!L.pick&&!L.feed&&s.readyVolume===null&&s.pick[v.sku]>=v.qty){launch(s,'pick','pick',s.next);s.next++;}
 }
 if(o.volumes.every(v=>v.status==='checked')&&laneNames.every(k=>!L[k]))launch(s,'dock','consolidate');
}
function finish(s,lane){
 const j=s.lanes[lane],o=activeOrder(s),v=volumeAt(s,j.i);s.lanes[lane]=null;
 switch(j.phase){
 case 'replenish':if(s.reserve[j.sku]<1)throw Error('Reserva insuficiente');s.reserve[j.sku]--;s.pick[j.sku]+=F_TO_N;s.replenishments++;log(s,'211 recebeu 24 N · '+j.sku);break;
 case 'pick':if(s.pick[v.sku]<v.qty)throw Error('Saldo de picking insuficiente');s.pick[v.sku]-=v.qty;v.status='picked';s.readyVolume=j.i;log(s,v.id+' separado');break;
 case 'feed':launch(s,'transport','transport',j.i);break;
 case 'transport':s.beltVolume=j.i;break;
 case 'receive':launch(s,'conference','conference',j.i);break;
 case 'conference':
  if(j.reject){v.status='blocked';s.blockedVolume=j.i;s.blocked=true;log(s,'Divergência · '+v.id+' aguardando reconferência');}
  else{v.status='checked';log(s,v.id+' conferido e aprovado');}break;
 case 'consolidate':if(o.volumes.some(v=>v.status!=='checked'))throw Error('Consolidação incompleta');o.volumes.forEach(v=>v.status='staged');o.status='staging';launch(s,'dock','staging');break;
 case 'staging':launch(s,'dock','load');break;
 case 'load':o.volumes.forEach(v=>v.status='loaded');o.status='loaded';launch(s,'dock','depart');break;
 case 'depart':o.volumes.forEach(v=>v.status='shipped');o.status='shipped';s.completed++;log(s,o.id+' expedida');if(s.order+1>=s.orders.length){s.phase='done';return;}s.order++;s.next=0;s.released=false;launch(s,'dock','arrive');break;
 case 'arrive':o.status='active';s.released=true;log(s,o.id+' liberada');break;
 }
}
function update(s){if(s.phase==='done')return;const jobs=Object.values(s.lanes).filter(Boolean);s.peakParallel=Math.max(s.peakParallel,jobs.length);const j=s.lanes.dock||s.lanes.conference||s.lanes.receive||s.lanes.transport||s.lanes.feed||s.lanes.pick||s.lanes.replenish;s.phase=j?.phase||(s.blockedVolume!==null?'blocked':s.released?'wait':'queue');s.elapsed=j?.elapsed||0;s.volume=j?.i??s.blockedVolume??s.next;}
export function step(s,dt){
 if(!Number.isFinite(dt)||dt<0)throw Error('Tempo inválido');let rem=dt,guard=0;
 while(rem>1e-8&&s.phase!=='done'&&guard++<20000){
  if(!s.released&&!s.lanes.dock){const d=Math.min(rem,Math.max(0,2-s.t));s.t+=d;rem-=d;if(s.t>=2){s.released=true;s.orders[s.order].status='active';}else break;}
  schedule(s);const active=laneNames.filter(k=>s.lanes[k]);if(!active.length){update(s);break;}
  // Decide divergence at launch/scan start; never interrupt a carried carton mid-route.
  const c=s.lanes.conference;if(c&&c.elapsed<.30*c.duration&&s.inject&&!c.reject){c.reject=true;s.inject=false;}
  const d=Math.min(rem,...active.map(k=>s.lanes[k].duration-s.lanes[k].elapsed));
  if(s.beltVolume!==null)s.waitSeconds+=d;s.t+=d;rem-=d;for(const k of active)s.lanes[k].elapsed+=d;
  for(const k of active){const j=s.lanes[k];if(j&&j.elapsed>=j.duration-1e-8)finish(s,k);}
  schedule(s);update(s);
 }
 return s;
}
export function markDivergence(s){if(s.phase==='done'||s.blockedVolume!==null||s.inject)return false;s.inject=true;log(s,'Divergência solicitada para próxima conferência');return true;}
export function recheck(s){if(s.blockedVolume===null||s.lanes.conference||s.lanes.receive)return false;const i=s.blockedVolume;volumeAt(s,i).status='picked';s.blockedVolume=null;s.blocked=false;launch(s,'conference','conference',i);update(s);return true}
export function activeVolume(s){const j=s.lanes.conference||s.lanes.receive||s.lanes.transport||s.lanes.feed||s.lanes.pick;return volumeAt(s,j?.i??s.blockedVolume);}
export function snapshot(s){
 const a=totals(s),jobs=Object.entries(s.lanes).filter(([,j])=>j).map(([lane,j])=>({lane,phase:j.phase,id:j.i===null?j.sku||activeOrder(s)?.id:volumeAt(s,j.i)?.id,progress:j.elapsed/j.duration,elapsed:j.elapsed}));
 const j=s.lanes.dock||s.lanes.conference||s.lanes.receive||s.lanes.transport||s.lanes.feed||s.lanes.pick||s.lanes.replenish;
 return {...a,progress:j?j.elapsed/j.duration:0,active:jobs,activeCount:jobs.length,peakParallel:s.peakParallel,buffers:{separation:s.readyVolume!==null?1:0,conveyor:s.beltVolume!==null?1:0,blocked:s.blockedVolume!==null?1:0},waitSeconds:s.waitSeconds};
}
