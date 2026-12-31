// V7: finite wave, physical work-cell scheduler and lot ledger.
// The HZ-001 delivery and this experimental wave have independent inventory.
import {workCells,workforceAt} from './workforce.js';
const batch=3,eps=1e-7;
const copy=x=>structuredClone(x);
const mix=(a,b,t)=>a+(b-a)*t;
export const MAX_STAGE=5;
export const skuCatalog=[
 {sku:'HZ-ESM-01',name:'Esmalte · 6 un.'},
 {sku:'HZ-PER-02',name:'Perfumaria'},
 {sku:'HZ-SAB-03',name:'Sabonete'},
 {sku:'HZ-CRE-04',name:'Creme corporal'},
 {sku:'HZ-SHA-05',name:'Shampoo'},
 {sku:'HZ-CON-06',name:'Condicionador'}
];
const days=Date.UTC(2027,0,1),date=n=>new Date(days+n*86400000).toISOString().slice(0,10);
const templates=workCells.filter(c=>c.id.startsWith('order-')||c.id.startsWith('case-')).map((job,i)=>{
 const transfers=job.steps.filter(s=>s.action==='transfer'),end=transfers[transfers.length/2-1],startReturn=transfers[transfers.length/2],last=transfers.at(-1);
 const source=job.cargo.initial.p,output=end.to.p,flow=job.id.startsWith('order-');
 if(!end.to.p||!startReturn.from.p||!last.to.p)throw Error('Invalid cell support '+job.id);
 // A separate local reserve, accessible from the same return handler, not the customer buffer.
 const reserve={...output,x:output.x+(flow?(i===0?1.05:-1.05):-1.05),y:output.y-.70,z:.25};
 const checker=flow?null:{id:job.id+'-checker',name:['Érica','Vinícius','Patrícia','Samuel'][i-2],role:'Conferência de caixas',kind:'human',layer:'actor',indoor:true,color:'#9776a9',x:output.x+1.45,y:output.y+.4,z:0,a:Math.PI,tool:'scanner',time:0};
 return {job,i,sku:skuCatalog[i].sku,flow,checker,source,output,reserve,pickAt:transfers[0].end,checkAt:flow?transfers[2].start:null,outAt:end.end,refillFrom:startReturn.end,refillTo:last.end,returnStart:startReturn.start};
});
const lotTemplate=(sku,i)=>[
 {id:sku+'-A',expiry:date(30+i),quality:'livre',pick:6,reserve:6,reserved:0,picking:0,staged:0,replenishing:0,initial:12},
 {id:sku+'-B',expiry:date(90+i),quality:'livre',pick:0,reserve:9,reserved:0,picking:0,staged:0,replenishing:0,initial:9},
 {id:sku+'-Q',expiry:date(10+i),quality:'quarentena',pick:0,reserve:3,reserved:0,picking:0,staged:0,replenishing:0,initial:3}
];
export function createWave(){
 const cells=templates.map(t=>({id:t.job.id,sku:t.sku,lots:lotTemplate(t.sku,t.i),active:null,completed:[],replenishments:0}));
 const orders=[];let n=1;for(let round=0;round<MAX_STAGE;round++)for(const t of templates){
  const id='HZ-'+String(100+n++).padStart(3,'0');
  orders.push({id,sku:t.sku,qty:batch,arrival:round*14+t.i*1.8,priority:round===1||round===3?'urgente':'normal',status:'fila',lot:null,cell:null,assignedAt:null,checkedAt:null,checkedQty:0,stagedAt:null});
 }
 return {time:0,cells,orders,events:[],finished:false,supervisor:{pausedCells:[],holds:[],audit:[],threshold:3,auto:true}};
}
const log=(s,type,cell,order,lot)=>{s.events.push({time:s.time,type,cell:cell.id,order:order?.id??null,lot:lot?.id??null});if(s.events.length>200)s.events.shift()};
const compareLot=(a,b)=>a.expiry.localeCompare(b.expiry)||a.id.localeCompare(b.id);
export function availableLot(cell,location,day=date(0)){return cell.lots.filter(l=>l.quality==='livre'&&l.expiry>=day&&l[location]>=batch).sort(compareLot)[0]??null}
const chooseOrder=(s,c)=>s.orders.filter(o=>o.sku===c.sku&&o.status==='fila'&&o.arrival<=s.time+eps).sort((a,b)=>Number(b.priority==='urgente')-Number(a.priority==='urgente')||a.arrival-b.arrival||a.id.localeCompare(b.id))[0];
function assign(s,c,t){
 if(c.active||c.completed.length>=MAX_STAGE||!s.supervisor.auto||s.supervisor.pausedCells.includes(c.id))return;
 const order=chooseOrder(s,c);if(!order)return;
 const lot=availableLot(c,'pick');if(!lot)return;
 lot.pick-=batch;lot.reserved+=batch;order.lot=lot.id;order.cell=c.id;order.status='reservado';order.assignedAt=s.time;
 c.active={order:order.id,lot:lot.id,elapsed:0,phase:0,refill:null,refillStarted:false,refillFinished:false};
 log(s,'Reserva FEFO',c,order,lot);
}
function process(s,c,t,dt){
 const a=c.active;if(!a)return;
 const o=s.orders.find(o=>o.id===a.order),l=c.lots.find(l=>l.id===a.lot);
 a.elapsed=Math.min(t.job.duration,a.elapsed+dt);
 if(a.phase===0&&a.elapsed+eps>=t.pickAt){l.reserved-=batch;l.picking+=batch;o.status='separando';a.phase=1;log(s,'Retirada física',c,o,l)}
 if(t.flow&&a.phase===1&&a.elapsed+eps>=t.checkAt){o.status='conferindo';a.phase=2;log(s,'Conferência independente',c,o,l)}
 if(a.phase<3&&a.elapsed+eps>=t.outAt){l.picking-=batch;l.staged+=batch;o.status=t.flow?(s.supervisor.holds.includes(o.id)?'divergência':'liberado'):'conferindo caixas';o.checkedAt=t.flow?s.time:null;o.checkedQty=t.flow?(s.supervisor.holds.includes(o.id)?t.job.cargo.qty-1:t.job.cargo.qty):0;o.stagedAt=s.time;c.completed.push(o.id);a.phase=3;log(s,t.flow?(o.status==='divergência'?'Divergência de conferência':'Liberado no buffer'):'Separado no buffer · conferir',c,o,l);
  // Trigger only after a real removal. Keep stock finite and quarantine unavailable.
  if(c.lots.reduce((n,x)=>n+x.pick,0)<=s.supervisor.threshold){const r=availableLot(c,'reserve');if(r){a.refill=r.id;log(s,'Reabastecimento solicitado',c,o,r)}}
 }
 if(!t.flow&&a.phase===3&&a.elapsed+eps>=t.outAt+3){o.checkedQty=s.supervisor.holds.includes(o.id)?t.job.cargo.qty-1:t.job.cargo.qty;o.checkedAt=s.time;o.status=o.checkedQty===o.qty?'liberado':'divergência';a.phase=4;log(s,o.status==='liberado'?'Conferência de caixas · liberado':'Divergência de conferência',c,o,l)}
 if(a.refill&&!a.refillStarted&&a.elapsed+eps>=t.refillFrom){const r=c.lots.find(x=>x.id===a.refill);r.reserve-=batch;r.replenishing+=batch;a.refillStarted=true;log(s,'Coleta da reserva local',c,o,r)}
 if(a.refillStarted&&!a.refillFinished&&a.elapsed+eps>=t.refillTo){const r=c.lots.find(x=>x.id===a.refill);r.replenishing-=batch;r.pick+=batch;a.refillFinished=true;c.replenishments++;log(s,'Reposição confirmada',c,o,r)}
 if(a.elapsed+eps>=t.job.duration)c.active=null;
}
export function advanceWave(s,dt){
 if(!Number.isFinite(dt)||dt<0)throw Error('Invalid wave step');
 // Deterministic fixed event increments, independent of UI frame pacing.
 while(dt>eps&&!s.finished){const step=Math.min(dt,.1);dt-=step;s.time+=step;
  for(let i=0;i<s.cells.length;i++){const c=s.cells[i],t=templates[i];process(s,c,t,step);assign(s,c,t)}
  s.finished=s.orders.every(o=>o.stagedAt!==null)&&s.cells.every(c=>!c.active);
 }
 return s;
}
export function waveSnapshot(s){
 const stock={pick:0,reserve:0,reserved:0,picking:0,staged:0,replenishing:0,quarantine:0,total:0,cart:0,truck:0,market:0,sold:0};
 for(const c of s.cells)for(const l of c.lots){stock.total+=l.initial;if(l.quality!=='livre'){stock.quarantine+=l.reserve;continue}for(const p of ['pick','reserve','reserved','picking','staged','replenishing','cart','truck','market','sold'])stock[p]+=l[p]||0}
 return {time:s.time,finished:s.finished,stock,queued:s.orders.filter(o=>o.status==='fila'&&o.arrival<=s.time).length,planned:s.orders.filter(o=>o.status==='fila'&&o.arrival>s.time).length,active:s.orders.filter(o=>['reservado','separando','conferindo','conferindo caixas'].includes(o.status)).length,checked:s.orders.filter(o=>['liberado','carregando','carregado','em trânsito','entregue'].includes(o.status)).length,waiting:s.orders.filter(o=>o.status==='conferindo caixas').length,replenishments:s.cells.reduce((n,c)=>n+c.replenishments,0),orders:s.orders.map(o=>({...o})),cells:s.cells.map(c=>({id:c.id,sku:c.sku,lots:copy(c.lots),active:c.active?.order??null,output:c.completed.length})),events:s.events.slice(-10)};
}
const hand=a=>({x:a.x+Math.cos(a.a)*.46,y:a.y+Math.sin(a.a)*.46,z:1.03,a:a.a});
const resolve=(p,actors)=>p.type==='hand'?hand(actors[p.id]):p.p;
export const outputPose=(t,i)=>({...t.output,x:t.output.x+(i%2-.5)*.44,y:t.output.y+Math.floor(i%4/2)*.40,z:t.output.z+Math.floor(i/4)*.56});
function physicalCell(t,c,s){
 const a=c.active,time=a?.elapsed??0,actors=copy(t.job.initial),objects=[];let active=null,f=0,support=t.job.cargo.initial;
 for(const step of t.job.steps){if(step.start>time||!a)break;const p=Math.min(1,(time-step.start)/(step.end-step.start));
  if(step.id&&step.from&&step.action!=='transfer')for(const k of ['x','y','a','lift','reach'])actors[step.id][k]=mix(step.from[k],step.to[k],p);
  if(step.action==='transfer'&&p>=1)support=step.to;
  if(p<1){active=step;f=p;break}
 }
 if(t.checker){const check={...t.checker};if(a&&time>=t.outAt&&time<t.outAt+3.6){const q=time-t.outAt,walk=Math.min(1,q/.65,(3.6-q)/.6);check.x-=.50*Math.max(0,walk);check.working=q>.65&&q<3;check.time=q<.65||q>3?s.time:0}objects.push(check)}
 for(const actor of Object.values(actors)){actor.time=active?.id===actor.id&&active.action==='move'?s.time:0;actor.working=active?.id===actor.id&&active.action==='work';objects.push(actor)}
 // Finished order cartons remain at their physical output stack, never return to the shelf.
 if(c.completed.some(id=>!['carregando','carregado','em trânsito','entregue'].includes(s.orders.find(o=>o.id===id).status)))objects.push({...t.output,z:0,kind:'pallet',layer:'cargo',indoor:true,id:c.id+'-output-pallet'});
 for(let i=0;i<c.completed.length;i++)if(!['carregando','carregado','em trânsito','entregue'].includes(s.orders.find(o=>o.id===c.completed[i]).status))objects.push({...outputPose(t,i),kind:'cartons',layer:'cargo',indoor:true,id:c.completed[i],checked:s.orders.find(o=>o.id===c.completed[i]).status==='liberado'});
 const cargo=(p,id,checked=false)=>objects.push({...p,id,kind:'cartons',layer:'cargo',indoor:true,checked});
 // Display the accessible reserve only while a replacement is available.
 if(availableLot(c,'reserve')&&!(a?.refill&&time>=t.returnStart&&time<t.refillFrom))cargo(t.reserve,c.id+'-reserve');
 if(!a){if(availableLot(c,'pick'))cargo(t.source,c.id+'-shelf')}
 else{
  const forward=time<t.outAt,back=a.refill&&time>=t.returnStart&&time<t.refillTo;
  if(forward||back){
   let p=resolve(support,actors);
   if(back&&support.type==='fixed'&&time<t.refillFrom)p=t.reserve;
   if(active?.action==='transfer'){
    let from=resolve(active.from,actors),to=resolve(active.to,actors);
    if(forward&&active.end===t.outAt)to=outputPose(t,c.completed.length);
    if(back&&active.start===t.returnStart)from=t.reserve;
    p={x:mix(from.x,to.x,f),y:mix(from.y,to.y,f),z:mix(from.z,to.z,f)+Math.sin(f*Math.PI)*.05,a:mix(from.a||0,to.a||0,f)};
   }
   cargo(p,forward?a.order:c.id+'-replenishment');
  }else if(availableLot(c,'pick'))cargo(t.source,c.id+'-shelf');
 }
 const order=a?s.orders.find(o=>o.id===a.order):null;
 const activity=!a?(c.completed.length>=MAX_STAGE?'Buffer cheio · onda concluída':'Aguardando ordem'):(time>=t.outAt?(a.refill?'Reabastecendo '+a.refill:'Retorno sem carga'):order.status+' · '+order.id);
 return {objects,task:{cell:c.id,role:t.job.role,names:[...Object.values(actors).map(x=>x.name),...(t.checker?[t.checker.name]:[])],activity}};
}
export function smartWorkforce(s,clock=s.time){
 const legacy=workforceAt(clock),ids=new Set(templates.map(t=>t.job.id));
 const excluded=new Set(templates.flatMap(t=>[...Object.keys(t.job.initial),t.job.id+'-cargo',t.job.id+'-cargo-boxes']));
 const objects=legacy.objects.filter(o=>!excluded.has(o.id)),tasks=legacy.tasks.filter(t=>!ids.has(t.cell));
 for(let i=0;i<templates.length;i++){const v=physicalCell(templates[i],s.cells[i],s);objects.push(...v.objects);tasks.push(v.task)}
 return {objects,tasks,workers:legacy.workers+4};
}
export const orderTemplates=templates;
