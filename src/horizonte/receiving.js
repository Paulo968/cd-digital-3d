// V13: three independent dock lanes, finite manifests and physically supported pallets.
// Training inventory is segregated from the pilot and outbound wave until a putaway integration exists.
import {docks,staging} from './cd-layout.js';
import {motionPlan,sampleMotion,offset} from './motion-plan.js';
import {skuCatalog} from './order-engine.js';
export const receivingDocks=['R01','R03','R11'];
export const receivingClearDocks=new Set([...receivingDocks,'R02','R04','R12']);
const PI=Math.PI,truckHome=-108,truckDock=-85.3,tail=-82.05,deck=1.12,forkDist=1.5;
const colors=['#477f90','#967b46','#647f6b'];
const names=['André','Fernanda','Mateus'],inspectors=['Helena','Rogério','Sofia'];
const carriers=['Vale Log','Serra Sul','Rota Verde'];
const lotDates=['2027-03-18','2027-05-12','2027-06-08','2027-02-19','2027-07-21','2027-08-14'];
const point=(x,y,z=0,a=0)=>({x,y,z,a});
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const lerp=(a,b,t)=>a+(b-a)*t;
export const receivingLanes=receivingDocks.map((id,i)=>{
 const dock=docks.find(d=>d.id===id),x=dock.x,targets=[-64.6,-68.8].map(y=>staging.find(p=>p.dock===id&&Math.abs(p.x-(x+2))<.001&&Math.abs(p.y-y)<.001));
 if(targets.some(x=>!x))throw Error('Missing receiving cell '+id);
 return {id,x,index:i,dock,targets};
});
function program(lane,round){
 const {x,targets}=lane,target=targets[round],actions=[];let t=0,trans=point(x,-75.2,0,-PI/2),truck=point(x,truckHome,0,-PI/2),worker=point(x+3.05,-60.8,0,-PI/2),lift=0;
 const add=(seconds,kind,data={})=>{actions.push({start:t,end:t+seconds,kind,...data});t+=seconds};
 const move=(actor,points,opts)=>{let from=actor==='trans'?trans:actor==='truck'?truck:worker;const plan=motionPlan([[from.x,from.y],...points],{startAngle:from.a,...opts});add(plan.duration,'motion',{actor,plan});if(actor==='trans')trans=plan.end;if(actor==='truck')truck=plan.end;if(actor==='worker')worker=plan.end};
 const raise=(z)=>{add(Math.abs(lift-z)/.8+.2,'lift',{from:lift,to:z});lift=z};
 // Trailer backs along its assigned lane; no path shared with another dock.
 move('truck',[[x,truckDock]],{speed:2.4,reverse:true,endAngle:-PI/2});
 add(5,'documentos');
 move('trans',[[x,tail+forkDist]],{speed:1.15,endAngle:-PI/2});raise(deck);
 add(.6,'attach'); // pallet precisely aligned to the forks at trailer deck height
 move('trans',[[x,-75.2]],{speed:1.1,reverse:true,endAngle:-PI/2});
 raise(.18);
 move('trans',[[x,target.y],[x+.5,target.y]],{speed:1.65,endAngle:0});raise(0);add(.55,'drop');
 move('trans',[[x,target.y]],{speed:.7,reverse:true,endAngle:0});
 move('trans',[[x,-75.2]],{speed:1.5,endAngle:-PI/2});
 // Count and sample only after the machine leaves the inspection bay.
 move('worker',[[x+3.05,target.y+1.05]],{speed:1.1,endAngle:-PI/2});
 add(8,'conferencia');add(4,'qualidade');
 move('worker',[[x+3.05,-60.8]],{speed:1.1,endAngle:-PI/2});
 move('truck',[[x,truckHome]],{speed:2.8,endAngle:-PI/2});add(.1,'departed');
 return {actions,duration:t,target};
}
const plans=receivingLanes.map(l=>[program(l,0),program(l,1)]);
export function createReceiving(){
 const appointments=[];for(let round=0;round<2;round++)for(const l of receivingLanes){const n=round*3+l.index,sku=skuCatalog[n];appointments.push({id:'REC-'+String(n+1).padStart(3,'0'),pallet:'PL-'+String(n+1).padStart(4,'0'),dock:l.id,lane:l.index,round,carrier:carriers[l.index],sku:sku.sku,product:sku.name,lot:'IN-'+String(n+1).padStart(3,'0'),expiry:lotDates[n],qty:12,appointment:round?12+l.index*3:l.index*5,quality:n===1||n===5?'quarentena':'livre',status:'agendado',support:'caminhão',arrival:null,start:null,receivedAt:null,departedAt:null,elapsed:0,checked:false,approved:false,index:0});}
 return {time:0,appointments,active:[null,null,null],paused:[false,false,false],audit:[],events:[],auto:true};
}
const log=(s,o,msg)=>{s.events.push({time:s.time,id:o.id,msg});if(s.events.length>80)s.events.shift()};
function finish(s,o,a){
 if(a.kind==='attach'){if(o.support!=='caminhão')throw Error('Duplicate inbound pallet');o.support='garfos';o.status='descarregando';log(s,o,'Palete coletado do veículo')}
 if(a.kind==='drop'){if(o.support!=='garfos')throw Error('Pallet not on forks');o.support='posição de entrada';o.status='aguardando conferência';log(s,o,'Palete no piso · '+plans[o.lane][o.round].target.id)}
 if(a.kind==='conferencia'){o.checked=true;o.status='inspeção de qualidade';log(s,o,'Contagem simulada · 12 caixas verificadas')}
 if(a.kind==='qualidade'){if(!o.checked)throw Error('Quality before count');o.approved=o.quality==='livre';o.status=o.approved?'liberado para armazenagem':'quarentena';o.receivedAt=s.time;log(s,o,o.approved?'Recebimento liberado · aguardando armazenagem':'Lote bloqueado · inspeção adicional')}
 if(a.kind==='departed'){o.departedAt=s.time;s.active[o.lane]=null;log(s,o,'Veículo liberado da doca')}
}
function assign(s,i){
 if(s.active[i]||s.paused[i]||!s.auto)return;
 const o=s.appointments.find(o=>o.lane===i&&o.status==='fila');if(!o)return;
 o.start=s.time;o.status='encostando';s.active[i]=o.id;log(s,o,'Doca '+o.dock+' atribuída');
}
export function advanceReceiving(s,dt){
 if(!Number.isFinite(dt)||dt<0)throw Error('Invalid receiving step');
 while(dt>1e-8){const h=Math.min(dt,.1);dt-=h;s.time+=h;
  for(const o of s.appointments){if(o.status==='agendado'&&s.time+1e-8>=o.appointment){o.status='fila';o.arrival=o.appointment;log(s,o,'Chegada à fila de agendamento')}}
  for(let i=0;i<3;i++){
   const id=s.active[i];if(!id){assign(s,i);continue}
   const o=s.appointments.find(o=>o.id===id),p=plans[i][o.round];o.elapsed=Math.min(p.duration,o.elapsed+h);
   while(o.index<p.actions.length&&p.actions[o.index].end<=o.elapsed+1e-8){finish(s,o,p.actions[o.index]);o.index++}
   const a=p.actions[o.index];if(a&&o.support==='caminhão'&&a.kind==='documentos')o.status='conferência documental';
   if(a&&o.support==='posição de entrada'&&a.kind==='conferencia'&&!o.checked)o.status='conferência física';
  }
 }
 return s;
}
export function receivingCommand(s,action,dock){
 const i=receivingDocks.indexOf(dock);if(action!=='pause'||i<0)return false;s.paused[i]=!s.paused[i];s.audit.push({time:s.time,actor:'Paulo Zaqueu',msg:(s.paused[i]?'Novos veículos suspensos · ':'Doca retomada · ')+dock});return true;
}
function activePose(lane,o){
 const {x}=lane,p=plans[lane.index][o.round];let trans=point(x,-75.2,0,-PI/2),truck=point(x,truckHome,0,-PI/2),worker=point(x+3.05,-60.8,0,-PI/2),lift=0;
 for(const a of p.actions){if(o.elapsed<a.start)break;const f=clamp((o.elapsed-a.start)/(a.end-a.start||1),0,1);
  if(a.kind==='motion'){const v=sampleMotion(a.plan,o.elapsed-a.start);if(a.actor==='trans')trans=v;if(a.actor==='worker')worker=v;if(a.actor==='truck')truck=v}
  if(a.kind==='lift')lift=lerp(a.from,a.to,f);if(f<1)break;
 }
 return {trans:{...trans,lift,reach:0},truck,worker};
}
export function receivingObjects(s){
 const objects=[];
 for(const lane of receivingLanes){
  const i=lane.index,o=s.appointments.find(a=>a.id===s.active[i]),p=o?activePose(lane,o):{trans:{...point(lane.x,-75.2,0,-PI/2),lift:0,reach:0},worker:point(lane.x+3.05,-60.8,0,-PI/2)};
  const trans={...p.trans,id:'receiving-trans-'+i,name:names[i],kind:'trans',layer:'actor',indoor:p.trans.y>=-80,color:colors[i],time:p.trans.moving?s.time:0};objects.push(trans);
  objects.push({...p.worker,id:'receiving-quality-'+i,name:inspectors[i],kind:'human',layer:'actor',indoor:true,color:'#bf9151',tool:'scanner',time:p.worker.moving?s.time:0});
  if(o)objects.push({...p.truck,id:'receiving-truck-'+o.id,kind:'truck',layer:'actor',indoor:false,inbound:true,color:colors[i],name:o.carrier});
  for(const a of s.appointments.filter(a=>a.lane===i&&a.start!==null&&!['armazenagem','WMS'].includes(a.support))){
   let pose;if(a.support==='caminhão'){if(a!==o)continue;pose=offset(p.truck,-3.25,0,deck)}else if(a.support==='garfos'){pose=offset(trans,forkDist,0,trans.lift)}else{const q=plans[i][a.round].target;pose=point(q.x,q.y,0,0)}
   const indoor=a.support!=='caminhão';objects.push({...pose,id:a.pallet,kind:'pallet',layer:'cargo',indoor,receipt:a.id});
   objects.push({...pose,z:pose.z+.185,id:a.pallet+'-stack',kind:'inbound-stack',layer:'cargo',indoor,quality:a.receivedAt===null?'pendente':a.quality,receipt:a.id});
  }
 }
 return objects;
}
export function receivingSnapshot(s){
 const all=s.appointments,received=all.filter(o=>o.receivedAt!==null);
 return {time:s.time,planned:all.length,queued:all.filter(o=>o.status==='fila').length,active:s.active.filter(Boolean).length,received:received.length,checked:all.filter(o=>o.checked).length,free:received.filter(o=>o.approved).reduce((n,o)=>n+o.qty,0),quarantine:received.filter(o=>!o.approved).reduce((n,o)=>n+o.qty,0),departed:all.filter(o=>o.departedAt!==null).length,appointments:all.map(o=>({...o,address:o.start!==null?plans[o.lane][o.round].target.id:null,wait:o.arrival===null?0:Math.max(0,(o.start??s.time)-o.arrival)})),docks:receivingLanes.map(l=>({id:l.id,x:l.x,active:s.active[l.index],paused:s.paused[l.index],queue:all.filter(o=>o.lane===l.index&&o.status==='fila').length})),events:s.events.slice(-15).reverse(),audit:s.audit.slice().reverse()};
}
export const receivingPrograms=plans;
