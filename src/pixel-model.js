// Shared V12 inventory/picking engine, with independent physical inbound scheduler.
import {createState,step,snapshot,activeOrder,volumeAt} from './network.js';
import {createPhysicalInbound,advancePhysical,physicalInbound} from './pixel-operations.js';
export const PILOT={minX:-65,maxX:-19,minZ:-9,maxZ:50,area:46*59};
export const CREW=[
 {id:'inbound',name:'Lúcia',role:'Conferente de recebimento',color:'#448a70'},
 {id:'rider',name:'Rafael',role:'Transpaleteiro',color:'#307b9e'},
 {id:'reach',name:'Marcos',role:'Operador de retrátil',color:'#407e8d'},
 {id:'picker',name:'Ana',role:'Separadora',color:'#bd7550'},
 {id:'checker',name:'Davi',role:'Conferente de expedição',color:'#657ab0'}
];
export const createPixelState=()=>Object.assign(createState(),{physical:createPhysicalInbound()});
export function advancePixel(s,dt){
 // Network uses a fixed internal simulation slice. Inbound has real task-dependent
 // movement; it can complete earlier or later and never mutates the picking ledger.
 let rem=dt;while(rem>1e-8){const d=Math.min(.05,rem);rem-=d;if(s.phase!=='done')step(s,d);else if(!s.physical.complete)s.t+=d;else break;if(!s.physical.complete)advancePhysical(s.physical,d);}
 return s;
}
const progress=j=>j?Math.min(1,j.elapsed/j.duration):0;
const mix=(a,b,t)=>a+(b-a)*Math.max(0,Math.min(1,t));
const clamp=t=>Math.max(0,Math.min(1,t));
function route(keys,t){
 for(let i=1;i<keys.length;i++){const a=keys[i-1],b=keys[i];if(t<=b[0]){const f=clamp((t-a[0])/(b[0]-a[0])),dx=b[1]-a[1],dz=b[2]-a[2];return {x:mix(a[1],b[1],f),z:mix(a[2],b[2],f),yaw:dx||dz?Math.atan2(dx,dz):b[3]||0,walking:!!(dx||dz)};}}
 const q=keys.at(-1);return{x:q[1],z:q[2],yaw:q[3]||0,walking:false};
}
const PICK_HOME=[-31.5,7.2,0],CHECK_HOME=[-24,7.2,0];
const pickPath=[[0,...PICK_HOME],[.13,-31.5,5.9,Math.PI],[.30,-33.93,5.9,-Math.PI/2],[.40,-33.93,5.9,-Math.PI/2],[.63,-31.5,5.9,Math.PI/2],[.83,...PICK_HOME],[1,...PICK_HOME]];
const feedPath=[[0,...PICK_HOME],[.18,...PICK_HOME],[.65,-28.55,7.48,Math.PI/2],[.80,-28.55,7.48,0],[1,...PICK_HOME]];
const recvPath=[[0,...CHECK_HOME],[.35,-26.0,7.48,-Math.PI/2],[.47,-26.0,7.48,0],[.81,...CHECK_HOME],[1,...CHECK_HOME]];
const standing=([x,z,yaw])=>({x,z,yaw,walking:false});
const hand=(v,h=.98)=>[v.x+Math.sin(v.yaw)*.48,h,v.z+Math.cos(v.yaw)*.48];
function supportedCarry(actor,t,from,to,pick,drop){
 // A carried carton is transformed from the worker's grip, not a separate moving track.
 const raise=clamp((t-pick+.08)/.08),lower=clamp((t-drop+.08)/.08);
 if(t<pick-.08)return{position:from,owner:null,support:'origem'};
 if(t>=drop)return{position:to,owner:null,support:'destino'};
 const pos=hand(actor,1.05);
 if(t<pick)return{position:from.map((v,i)=>mix(v,pos[i],raise)),owner:'grip',support:null};
 if(t>drop-.08)return{position:pos.map((v,i)=>mix(v,to[i],lower)),owner:'grip',support:null};
 return{position:pos,owner:'grip',support:null};
}
export function pixelAt(s){
 const inbound=physicalInbound(s.physical),n=snapshot(s),L=s.lanes,t=s.t;
 const p=L.pick,f=L.feed,c=L.conference,r=L.receive,b=L.transport;
 const picker=p?route(pickPath,progress(p)):f?route(feedPath,progress(f)):standing(PICK_HOME);
 const checker=r?route(recvPath,progress(r)):standing(CHECK_HOME);
 const get=id=>inbound.pallets.find(p=>p.id===id);
 const pickFrom=[-34.25,.96,5.9],pickTo=[-31.5,.98,7.96],beltStart=[-28.55,.98,8.33],beltEnd=[-25.88,.98,8.33],checkTo=[-24,.98,7.96];
 const pa=p?supportedCarry(picker,progress(p),pickFrom,pickTo,.40,.92):f?supportedCarry(picker,progress(f),pickTo,beltStart,.18,.80):s.readyVolume!==null?{position:pickTo,owner:null,support:'bancada'}:null;
 const pb=b?{position:[mix(beltStart[0],beltEnd[0],progress(b)),.98,8.33],owner:null,support:'esteira'}:r?supportedCarry(checker,progress(r),beltEnd,checkTo,.47,.94):c?{position:checkTo,owner:null,support:'bancada'}:s.beltVolume!==null?{position:beltEnd,owner:null,support:'esteira'}:null;
 const actors=[
 {...inbound.inspector,id:'inbound',task:inbound.inspector.scanning?'Conferindo palete':inbound.checked===3?'Conferência concluída':'Deslocando para conferência',done:inbound.checked},
 {...inbound.rider,id:'rider',task:inbound.rider.blocked?'Parado · obstáculo':inbound.rider.carrying?'Transferindo '+inbound.rider.job:inbound.rider.job?'Coletando '+inbound.rider.job:'Disponível',done:inbound.rider.done},
 {...inbound.reach,id:'reach',task:inbound.reach.blocked?'Parado · obstáculo':inbound.reach.carrying?'Armazenando '+inbound.reach.job:inbound.reach.job?'Coletando '+inbound.reach.job:'Disponível',address:inbound.reach.job?get(inbound.reach.job)?.address:null,done:inbound.reach.done},
 {id:'picker',...picker,task:p?'Separando '+(volumeAt(s,p.i)?.id||''):f?'Alimentando esteira':L.replenish?'Aguardando reabastecimento':'Disponível',done:n.picked,carrying:pa?.owner==='grip'},
 {id:'checker',...checker,task:c?'Conferindo '+(volumeAt(s,c.i)?.id||''):r?'Retirando volume':s.blockedVolume!==null?'Aguardando reconferência':'Disponível',done:n.checked,scanning:!!c,carrying:pb?.owner==='grip'}
 ].map((a,i)=>({...CREW[i],...a}));
 let truck={x:-26.2,z:-17.5,yaw:0,visible:s.phase!=='done'};
 const dock=L.dock,phase=dock?.phase;if(phase==='depart')truck={...truck,z:mix(-17.5,-32,progress(dock))};if(phase==='arrive')truck={...truck,z:mix(-32,-17.5,progress(dock))};if(s.outboundDone)truck.visible=false;
 return {t,actors,inbound,n,parcelA:pa,parcelB:pb,truck,phase:s.phase,done:s.phase==='done'&&inbound.complete,activeOrder:activeOrder(s)?.id||'—'};
}
