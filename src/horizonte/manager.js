// Management layer over the same WMS. The manager cannot alter quantities or
// bypass independent counting. The challenge and SLA are illustrative, not actual company targets.
import {command} from './supervisor.js';
import {orderTemplates,skuCatalog} from './order-engine.js';
import {motionPlan,sampleMotion} from './motion-plan.js';
import {box} from './cd-layout.js';
export const managerName='Paulo Zaqueu';
export const managerDesk=box('manager-desk','desk',11.5,-56.75,2.4,1.2);
export const managerBoard=box('manager-board','board',11.5,-54,2.5,.3);
export const meetingTable=box('manager-meeting','meeting-table',-8,-66,5,2.2);
const stations=[
 {name:'Chegada ao CD',point:[0,-52],face:-Math.PI/2,hold:5,path:[[0,-61],[-8,-61]]},
 {name:'Reunião com líderes',point:[-8,-63.8],face:-Math.PI/2,hold:29,seated:true,path:[[-8,-61],[0,-61],[11.5,-61]]},
 {name:'Mesa · planejamento e indicadores',point:[11.5,-58.15],face:Math.PI/2,hold:43,seated:true,path:[[14,-58.15],[14,-52.2]]},
 {name:'Painel de indicadores',point:[11.5,-52.2],face:-Math.PI/2,hold:16,path:[[14,-52.2],[14,-47]]},
 {name:'Ronda · corredor operacional',point:[28,-47],face:0,hold:14,path:[[46,-47],[46,-16]]},
 {name:'Verificação da conferência',point:[46,9],face:0,hold:20,path:[[46,-47],[0,-47]]},
];
export const managerRounds=stations.map((s,i)=>{const next=stations[(i+1)%stations.length];return {...s,plan:motionPlan([s.point,...s.path,next.point],{speed:1.4,startAngle:s.face,endAngle:next.face})}});
const patrolDuration=managerRounds.reduce((n,s)=>n+s.hold+s.plan.duration,0);
const released=o=>o.checkedQty===o.qty&&o.checkedAt!==null&&o.status!=='divergência';
const skuName=sku=>skuCatalog.find(s=>s.sku===sku)?.name??sku;
const title=c=>c.id.startsWith('order-')?'Flow Rack '+(Number(c.id.split('-')[1])+1):'Picking de caixas '+(Number(c.id.split('-')[1])+1);
export function createManager(){return {time:0,sla:240,releaseTimes:{},arrivalTimes:{},audit:[],challenge:null,incidents:0,closed:0,seen:[],resolved:[],patrol:0}}
export function managerPose(s){let t=s.patrol%patrolDuration;for(const station of managerRounds){if(t<station.hold)return {x:station.point[0],y:station.point[1],z:0,a:station.face,moving:false,seated:!!station.seated,activity:station.name};t-=station.hold;if(t<station.plan.duration)return {...sampleMotion(station.plan,t),activity:'Deslocamento pelo CD'};t-=station.plan.duration}return {x:9,y:-60,z:0,a:Math.PI/2,moving:false,activity:'Central de gestão'}}
export function managerObjects(s,wave){
 const p=managerPose(s),ratio=wave.orders.filter(o=>!o.id.startsWith("HZ-R")&&released(o)).length/30,alert=wave.supervisor.pausedCells.length>0||wave.orders.some(o=>o.status==="divergência");
 return [{...p,id:'manager-paulo',name:managerName,role:'Gerente de operações',kind:'human',layer:'actor',indoor:true,color:'#28576b',manager:true,time:p.moving?s.patrol:0,gesture:s.patrol*2.4,tool:p.seated?null:'tablet',carrying:!p.seated}, {...managerDesk,kind:'manager-desk',layer:'fixture',indoor:true,z:0,a:0},{...managerBoard,kind:'manager-board',layer:'fixture',indoor:true,z:0,a:0,ratio,alert},{...meetingTable,kind:'meeting-table',layer:'fixture',indoor:true,z:0,a:0},...[-9.6,-6.4].map((x,i)=>({id:'meeting-leader-'+i,x,y:-68.1,z:0,a:Math.PI/2,kind:'human',layer:'actor',indoor:true,seated:true,carrying:false,time:0,gesture:s.patrol*2+i*2,color:i?'#617c82':'#708b91'}))];
}
function track(s,w){
 for(const o of w.orders){
  if(s.arrivalTimes[o.id]===undefined)s.arrivalTimes[o.id]=o.id.startsWith("HZ-R")?s.time+Math.max(0,o.arrival-w.time):o.arrival;
  if(released(o)&&s.releaseTimes[o.id]===undefined)s.releaseTimes[o.id]=o.id.startsWith("HZ-R")||s.seen.includes(o.id)?s.time:o.checkedAt;
  if(o.status==='divergência'&&!s.seen.includes(o.id)){s.seen.push(o.id);s.incidents++}
  if(s.seen.includes(o.id)&&released(o)&&!s.resolved.includes(o.id)){s.resolved.push(o.id);s.closed++}
 }
}
export function advanceManager(s,w,dt,onDuty=true){if(!Number.isFinite(dt)||dt<0)throw Error('Invalid manager step');s.time+=dt;if(onDuty)s.patrol+=dt;track(s,w);return s}
const entry=(s,msg)=>{s.audit.push({time:s.time,actor:managerName,msg});if(s.audit.length>100)s.audit.shift()};
export function setManagerSLA(s,seconds){if(![120,180,240,300,480].includes(Number(seconds)))return false;s.sla=Number(seconds);entry(s,'Meta de liberação: '+s.sla+' s por pedido');return true}
export function startManagerChallenge(s,w){
 if(s.challenge||w.time!==0||w.orders.some(o=>o.status!=='fila'))return false;
 const issue=w.orders.find(o=>o.sku===w.cells[0].sku),cell=w.cells.at(-1);
 if(!command(w,'inject',issue.id)||!command(w,'cell',cell.id))throw Error('Unable to configure challenge');
 s.challenge={issue:issue.id,cell:cell.id,solved:false};entry(s,'Desafio iniciado · divergência programada e célula suspensa');return true
}
export function managerCommand(s,w,action,target){
 track(s,w);let ok=false,desc='';
 if(action==='prioritize'){const o=w.orders.find(o=>o.id===target);if(o?.status==='fila'&&o.priority!=='urgente'){ok=command(w,'priority',target);desc='Prioridade urgente · '+target}}
 if(action==='resume'&&w.supervisor.pausedCells.includes(target)){ok=command(w,'cell',target);desc='Retomada · '+title(w.cells.find(c=>c.id===target))}
 if(action==='recount'){ok=command(w,'recount',target);desc='Recontagem independente simulada · '+target}
 if(action==='auto'&&!w.supervisor.auto){ok=command(w,'auto',true);desc='Alocação automática retomada'}
 if(action==='threshold'&&w.supervisor.threshold!==6){ok=command(w,'threshold',6);desc='Gatilho de reposição ajustado para 6 caixas'}
 if(ok){entry(s,desc);track(s,w);if(s.challenge)s.challenge.solved=s.resolved.includes(s.challenge.issue)&&!w.supervisor.pausedCells.includes(s.challenge.cell)}
 return ok
}
export function managerSnapshot(s,w,distribution=null){
 const initial=w.orders.filter(o=>!o.id.startsWith('HZ-R')),initialReleased=initial.filter(released).length,allClosed=initialReleased===initial.length;
 const open=w.orders.filter(o=>!released(o)),late=open.filter(o=>(s.arrivalTimes[o.id]??o.arrival)<=s.time&&s.time-(s.arrivalTimes[o.id]??o.arrival)>s.sla);
 const completed=initial.filter(o=>released(o)&&s.releaseTimes[o.id]!==undefined);
 const onTime=completed.filter(o=>s.releaseTimes[o.id]-o.arrival<=s.sla).length;
 const cells=w.cells.map((c,i)=>{
  const orders=w.orders.filter(o=>o.sku===c.sku),pending=orders.filter(o=>o.status==='fila'&&o.arrival<=w.time),holds=orders.filter(o=>o.status==='divergência'),ready=orders.filter(o=>o.status==='liberado'),pick=c.lots.filter(l=>l.quality==='livre').reduce((n,l)=>n+l.pick,0),reserve=c.lots.filter(l=>l.quality==='livre').reduce((n,l)=>n+l.reserve,0);
  const oldest=pending.slice().sort((a,b)=>a.arrival-b.arrival)[0],paused=w.supervisor.pausedCells.includes(c.id),urgent=pending.find(o=>o.priority!=='urgente');
  const status=holds.length?'Divergência':paused?'Pausada':pending.length&&pick<3?'Picking baixo':ready.length>=5?'Buffer cheio':c.active?'Em operação':pending.length?'Fila':'Disponível';
  return {id:c.id,name:title(c),sku:skuName(c.sku),status,paused,queued:pending.length,oldest:oldest?Math.max(0,s.time-(s.arrivalTimes[oldest.id]??oldest.arrival)):0,urgent:urgent?.id??null,hold:holds[0]?.id??null,ready:ready.length,pick,reserve,active:c.active?.order??null,output:{...orderTemplates[i].output},source:{...orderTemplates[i].source}}
 });
 const alerts=[];
 if(!w.supervisor.auto&&open.length)alerts.push({key:'auto',level:'critical',title:'Alocação suspensa',detail:'Novos pedidos estão aguardando.',action:'auto',target:'',button:'Retomar alocação'});
 for(const c of cells){
  if(c.hold)alerts.push({key:'hold-'+c.id,level:'critical',title:c.name+' · divergência',detail:c.hold+' bloqueado na conferência',action:'recount',target:c.hold,button:'Solicitar recontagem',cell:c.id});
  if(c.paused)alerts.push({key:'pause-'+c.id,level:'critical',title:c.name+' · pausa',detail:c.queued+' pedidos na fila',action:'resume',target:c.id,button:'Retomar célula',cell:c.id});
  if(c.queued&&c.urgent&&c.oldest>=s.sla*.65)alerts.push({key:'queue-'+c.id,level:'warning',title:c.name+' · prazo em risco',detail:Math.round(c.oldest)+' s de fila · '+c.queued+' aguardando',action:'prioritize',target:c.urgent,button:'Priorizar pedido',cell:c.id});
  if(c.queued&&c.pick<3&&c.reserve>=3&&!c.paused&&w.supervisor.threshold!==6)alerts.push({key:'stock-'+c.id,level:'warning',title:c.name+' · picking baixo',detail:c.pick+' caixas no picking · '+c.reserve+' reserva local',action:'threshold',target:'',button:'Ajustar gatilho de reposição',cell:c.id});
  if(c.ready>=5)alerts.push({key:'buffer-'+c.id,level:'info',title:c.name+' · buffer cheio',detail:c.ready+' pedidos liberados aguardando coleta',cell:c.id});
 }
 return {name:managerName,time:s.time,sla:s.sla,initialReleased,initialTotal:initial.length,allClosed,open:open.length,late:late.length,onTime,completed:completed.length,incidents:s.incidents,closed:s.closed,cells,alerts,audit:s.audit.slice().reverse(),challenge:s.challenge?{...s.challenge,solved:s.resolved.includes(s.challenge.issue)&&!w.supervisor.pausedCells.includes(s.challenge.cell)}:null,activity:managerPose(s).activity,delivered:distribution?.stores.reduce((n,m)=>n+m.received,0)??0};
}
