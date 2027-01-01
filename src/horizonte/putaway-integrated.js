// V14: move the actual V13 receipts, never mint a second pallet or a second lot.
// A serialized reach-truck route keeps inbound/putaway/outbound traffic distinct.
import {slots} from './cd-layout.js';
import {receivingLanes,receivingPrograms} from './receiving.js';
import {orderTemplates} from './order-engine.js';
import {motionPlan,sampleMotion,offset,handlingPlan,sampleHandling,pose} from './motion-plan.js';
const PI=Math.PI,N=PI/2,S=-N,W=PI,E=0;
const aisle=-73.9,home=[-120,-54],liftTravel=.18;
const eligible=[0,2,3,4];
export const integratedSlots=eligible.map((n,i)=>slots.find(s=>s.id==='A05-'+String(2+i*2).padStart(2,'0')+'-D-3-1'));
export const integratedRackIds=new Set(integratedSlots.map(s=>s.rackId));
const byIndex=n=>integratedSlots[eligible.indexOf(n)];
const lerp=(a,b,t)=>a+(b-a)*t;
const q=(p)=>[p.x,p.y];
export const putawayTargets=eligible.map(n=>({n,slot:byIndex(n),stage:{x:n===0?87.25:orderTemplates[n].output.x,y:-5.5,z:0,a:S},reserve:orderTemplates[n].reserve}));
function build(n){
 const lane=receivingLanes[n%3],target=receivingPrograms[n%3][Math.floor(n/3)].target,t=putawayTargets.find(t=>t.n===n),slot=t.slot;
 const pick=pose(target.x-1.5,target.y,0,E),rack=pose(aisle,slot.y,0,W),stage=pose(t.stage.x,t.stage.y+1.5,0,S);
 const actions=[];let elapsed=0,m=pose(...home,0,E),lift=0,reach=0;
 const add=(dt,kind,extra={})=>{actions.push({start:elapsed,end:elapsed+dt,kind,...extra});elapsed+=dt};
 const go=(pts,opts={})=>{const plan=motionPlan([q(m),...pts],{speed:2.2,startAngle:m.a,...opts});add(plan.duration,'motion',{plan});m=plan.end};
 const adjust=(z,r=reach)=>{add(Math.max(Math.abs(z-lift)/1.1,Math.abs(r-reach)/.8)+.25,'adjust',{from:{lift,reach},to:{lift:z,reach:r}});lift=z;reach=r};
 const rackReach=aisle-slot.x-1.5;
 // Pickup from the exact physical inbound staging position.
 go([[pick.x,-54],q(pick)],{endAngle:E});add(.5,'attach-inbound');adjust(liftTravel);
 go([[lane.x,target.y]],{reverse:true,endAngle:E,speed:.65});
 go([[lane.x,-54],[aisle,-54],[aisle,-46],[aisle,9],q(rack)],{endAngle:W});
 adjust(slot.z);adjust(slot.z,rackReach);add(.5,'store');adjust(slot.z,0);adjust(0,0);
 add(10,'inventory'); // dwell at real address: visible inventory confirmation
 adjust(slot.z,rackReach);add(.5,'retrieve');adjust(slot.z,0);adjust(liftTravel,0);
 // Aerial -> 210 ground transfer for unitary case; same pallet, no duplication.
 if(n===0){const intermediate=pose(aisle,9-3,0,S);
  // Stop in a dedicated clear 210 aisle, physically set down and reattach.
  go([[aisle,9],[aisle,intermediate.y+1.5]],{endAngle:S});adjust(0);add(.5,'drop-210');add(4,'scan-210');add(.5,'attach-210');adjust(liftTravel);
  go([[aisle,9]],{reverse:true,endAngle:S});
 }
 go([[aisle,9],[stage.x,9],q(stage)],{endAngle:S});adjust(0);add(.5,'drop-local');
 go([[stage.x,9]],{reverse:true,endAngle:S});go([[aisle,9],[aisle,-54],home],{endAngle:E});
 // Four physical batches of 3 cartons from the pallet to the local reserve.
 const handlers=[];for(let j=0;j<4;j++){
  const from=pose(t.stage.x+(j%2-.5)*.44,t.stage.y+(Math.floor(j/2)-.5)*.40,.185,S);
  const dest=t.reserve;
  const start=[t.stage.x-1.1,t.stage.y],end=[dest.x,dest.y+.46];
  const points=[start,[start[0],-8.5],[dest.x,-8.5],end];
  const plan=handlingPlan(from,dest,points,{speed:1.3,initialAngle:E,finalAngle:S});
  handlers.push({plan,start:elapsed,end:elapsed+plan.duration,index:j});add(plan.duration,'handle',{plan,index:j});add(.15,'commit',{index:j});
 }
 return {n,t,target,actions,duration:elapsed,handlers,stage};
}
export const putawayPrograms=eligible.map(build);
export function createPutaway(){return {time:0,active:null,jobs:[],audit:[],paused:false,inventory:[],done:false}}
const event=(s,j,msg)=>{s.audit.push({time:s.time,receipt:j.receipt,msg});if(s.audit.length>100)s.audit.shift()};
function begin(s,r){
 const o=r.appointments.find((o,n)=>o.approved&&o.departedAt!==null&&eligible.includes(n)&&!s.jobs.some(j=>j.receipt===o.id));
 if(!o)return;const n=r.appointments.indexOf(o),program=putawayPrograms.find(p=>p.n===n);
 const j={receipt:o.id,n,lot:o.lot,sku:o.sku,qty:o.qty,address:program.t.slot.id,status:'coleta',support:'entrada',index:0,elapsed:0,transferred:0,storedAt:null,finishedAt:null};
 s.active=j;s.jobs.push(j);event(s,j,'OT criada · '+j.address);
}
function apply(s,j,o,w,a){
 const p=putawayPrograms.find(p=>p.n===j.n);
 if(a.kind==='attach-inbound'){if(o.support!=='posição de entrada'||!o.approved)throw Error('Invalid receiving handoff');o.support='armazenagem';o.status='em armazenagem';j.support='garfos';j.status='transporte ao aéreo';event(s,j,'Coleta do palete recebido')}
 if(a.kind==='store'){j.support='aéreo';j.status='armazenado';j.storedAt=s.time;s.inventory.push({address:j.address,lot:j.lot,qty:j.qty});event(s,j,'Endereço confirmado · '+j.address)}
 if(a.kind==='retrieve'){if(!s.inventory.some(v=>v.lot===j.lot))throw Error('Missing aerial stock');s.inventory=s.inventory.filter(v=>v.lot!==j.lot);j.support='garfos';j.status='reabastecimento';event(s,j,'Retirada do aéreo por OT')}
 if(a.kind==='drop-210'){j.support='210';j.status='transferência 210';event(s,j,'Palete depositado no 210')}
 if(a.kind==='attach-210'){j.support='garfos';j.status='transferência 210 → 211';event(s,j,'Transferência ao Flow Rack 211')}
 if(a.kind==='drop-local'){j.support='reserva';j.status='reserva local · transferência de caixas';event(s,j,'Palete no ponto de reabastecimento')}
 if(a.kind==='commit'){
  const c=w.cells[j.n];let l=c.lots.find(l=>l.id===o.lot);
  if(!l){l={id:o.lot,expiry:o.expiry,quality:'livre',pick:0,reserve:0,reserved:0,picking:0,staged:0,replenishing:0,initial:0,sourceReceipt:o.id};c.lots.push(l)}
  if(j.transferred+3>o.qty)throw Error('Inbound over-credit');
  l.reserve+=3;l.initial+=3;j.transferred+=3;o.transferred=j.transferred;
  event(s,j,'3 caixas confirmadas na reserva local · '+c.id);
  if(j.transferred===o.qty){j.status='integrado ao WMS';j.support='WMS';j.finishedAt=s.time;o.support='WMS';o.status='integrado ao WMS';s.active=null;event(s,j,'Recebimento integrado · '+o.lot)}
 }
}
export function advancePutaway(s,r,w,dt,ready=true){
 if(!Number.isFinite(dt)||dt<0)throw Error('Invalid putaway step');
 while(dt>1e-8){const h=Math.min(dt,.1);dt-=h;s.time+=h;
  if(!s.active){if(ready&&!s.paused&&r.appointments.every(o=>o.departedAt!==null))begin(s,r);s.done=r.appointments.every(o=>o.departedAt!==null)&&r.appointments.filter(o=>o.approved).every(o=>s.jobs.some(j=>j.receipt===o.id&&j.finishedAt!==null));continue}
  const j=s.active,o=r.appointments.find(o=>o.id===j.receipt),p=putawayPrograms.find(p=>p.n===j.n);
  j.elapsed=Math.min(p.duration,j.elapsed+h);while(j.index<p.actions.length&&p.actions[j.index].end<=j.elapsed+1e-8){apply(s,j,o,w,p.actions[j.index]);j.index++}
 }
 return s;
}
export function putawayCommand(s){s.paused=!s.paused;s.audit.push({time:s.time,receipt:'Gerência',msg:s.paused?'Paulo suspendeu novas OTs':'Paulo retomou novas OTs'});return true}
export function putawayObjects(s,r){
 const j=s.active;if(!j)return s.jobs.length?[{...pose(...home,0,E),lift:0,reach:0,id:'putaway-reach',name:'Gabriel · retrátil',kind:'reach',layer:'actor',indoor:true,color:'#638b9b',time:0}]:[];
 const p=putawayPrograms.find(p=>p.n===j.n),o=r.appointments.find(x=>x.id===j.receipt);
 let m=pose(...home,0,E),lift=0,reach=0,active=null;
 for(const a of p.actions){if(j.elapsed<a.start)break;const f=Math.min(1,(j.elapsed-a.start)/(a.end-a.start||1));
  if(a.kind==='motion')m=sampleMotion(a.plan,j.elapsed-a.start);
  if(a.kind==='adjust'){lift=lerp(a.from.lift,a.to.lift,f);reach=lerp(a.from.reach,a.to.reach,f)}
  if(f<1){active=a;break}
 }
 const out=[{...m,lift,reach,id:'putaway-reach',name:'Gabriel · retrátil',kind:'reach',layer:'actor',indoor:true,color:'#638b9b',time:m.moving?s.time:0}];
 let pallet;
 if(j.support==='garfos')pallet=offset(m,1.5+reach,0,lift);
 if(j.support==='aéreo')pallet=pose(p.t.slot.x,p.t.slot.y,p.t.slot.z,W);
 if(j.support==='210')pallet=pose(aisle,6,0,S);
 if(j.support==='reserva')pallet=p.t.stage;
 if(pallet){
  out.push({...pallet,id:o.pallet,kind:'pallet',layer:'cargo',indoor:true});
  if(j.support!=='reserva'||!p.handlers.some(h=>j.elapsed>=h.start)){out.push({...pallet,z:pallet.z+.185,id:o.pallet+'-stack',kind:'inbound-stack',layer:'cargo',indoor:true,quality:'livre'})}
  else {
   const h=p.handlers.find(h=>j.elapsed>=h.start&&j.elapsed<h.end),v=h?sampleHandling(h.plan,j.elapsed-h.start):null;
   if(v)out.push({...v.actor,id:'putaway-handler',name:'Reabastecedor '+(j.n+1),kind:'human',layer:'actor',indoor:true,color:'#6a9879',time:v.actor.moving?s.time:0,carrying:v.support==='hand'||v.support==='handling'});
   for(let i=j.transferred/3;i<4;i++){const pos=h?.index===i?v.cargo:j.elapsed>=p.handlers[i].end?p.handlers[i].plan.target:p.handlers[i].plan.source;out.push({...pos,id:o.pallet+'-batch-'+i,kind:'cartons',layer:'cargo',indoor:true})}
  }
 }
 return out;
}
export function putawaySnapshot(s,r,w){
 const transferred=s.jobs.reduce((n,j)=>n+j.transferred,0),received=r.appointments.filter(o=>o.receivedAt!==null).reduce((n,o)=>n+o.qty,0);
 const wmsTotal=w.cells.flatMap(c=>c.lots).reduce((n,l)=>n+l.initial,0);
 return {time:s.time,done:s.done,paused:s.paused,active:s.active?{...s.active}:null,jobs:s.jobs.map(j=>({...j})),inventory:s.inventory.map(v=>({...v})),transferred,received,quarantine:r.appointments.filter(o=>o.receivedAt!==null&&!o.approved).reduce((n,o)=>n+o.qty,0),pending:received-transferred-r.appointments.filter(o=>o.receivedAt!==null&&!o.approved).reduce((n,o)=>n+o.qty,0),wmsTotal,audit:s.audit.slice(-20).reverse()};
}
