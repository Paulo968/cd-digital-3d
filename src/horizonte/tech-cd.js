import {roads,access,plot} from './geography.js';
import {shortest,marketRoutes,projection} from './cd-route.js';
// Fictional facility on the same geographic map. All dimensions are metres.
// The controlled comparison uses synthetic identical arrivals, not measured productivity.
export const techPlot={x:3000,y:900,width:250,depth:160,area:40000};
export const techAccess=[[2988.2701975871214,707.3813917005939],[3000,790]];
export const techContains=(x,y,p=0)=>Math.abs(x-techPlot.x)<=155+p&&Math.abs(y-techPlot.y)<=110+p;
export const techVisible=r=>r.x1>=2845&&r.x0<=3155&&r.y1>=790&&r.y0<=1010;
export const techManager='Mariana Costa';
const edges=roads.filter(r=>r.kind>=1).flatMap(r=>r.points.slice(1).map((p,i)=>[r.points[i],p]));
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const nearest=p=>edges.map(e=>projection(p,...e).p).reduce((a,b)=>distance(a,p)<distance(b,p)?a:b);
const start=nearest(techAccess[0]);
const roadMarket=(()=>{for(const m of marketRoutes.slice(0,80)){const path=shortest(edges,start,m.destination);if(path)return {m,path}}throw Error('No market route')})();
const roadTransfer=shortest(edges,start,nearest(access[0]));
const yard=[[3140,790],[3000,790],start];
export const techRoutes=[{name:'Mercado de Rialma',points:[...yard,...roadMarket.path.slice(1)]},...(roadTransfer?[{name:'CD Horizonte · transferência',points:[...yard,...roadTransfer.slice(1),access[1]]}]:[])].map(r=>({...r,length:r.points.slice(1).reduce((n,p,i)=>n+distance(p,r.points[i]),0)}));
const dockHome=[144,-110];
export const bufferPoint=(lane,slot)=>[114,-60+lane*22-6+slot*4];
function pathLength(p){return p.slice(1).reduce((n,b,i)=>n+distance(p[i],b),0)}
function pathSample(p,d){for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],l=distance(a,b);if(d<=l||i===p.length-1){const u=Math.min(1,d/(l||1));return {x:lerp(a[0],b[0],u),y:lerp(a[1],b[1],u),a:Math.atan2(b[1]-a[1],b[0]-a[0])}}d-=l}return {x:p[0][0],y:p[0][1],a:0}}
function carrierPath(job){const [x,y]=bufferPoint(job.lane,job.slot);return [dockHome,[144,-96],[120,-96],[120,y],[x,y]]}
export function techLoadPose(s){const t=s.truck;if(!t?.loading)return null;const q=t.loading,p=q.returning?q.path.slice().reverse():q.path,pose=pathSample(p,q.travel),atDock=q.returning&&q.travel>=q.length-3;return {...pose,id:q.id,carrying:q.returning,z:atDock?lerp(.85,1.12,Math.min(1,(q.travel-q.length+3)/3)):.85}}
function truckStep(s,dt){
 if(!s.truck&&s.shipments.length>=6){const route=s.trips%techRoutes.length;s.truck={route,travel:0,cargo:[],returning:false,loading:null,phase:'loading'};s.trips++}
 if(!s.truck)return;const t=s.truck,r=techRoutes[t.route];
 if(t.phase==='loading'){
  if(!t.loading){if(t.cargo.length===6){t.phase='road';return}const job=s.shipments[0];if(!job)return;const path=carrierPath(job);t.loading={...job,path,length:pathLength(path),travel:0,returning:false}}
  const q=t.loading;q.travel=Math.min(q.length,q.travel+dt*8);
  if(q.travel>=q.length){if(!q.returning){const index=s.shipments.findIndex(j=>j.id===q.id);if(index<0)throw Error('Loading identity missing');s.shipments.splice(index,1);q.returning=true;q.travel=0}else{t.cargo.push({id:q.id,lane:q.lane});t.loading=null}}
  return
 }
 t.travel+=dt*12;if(t.travel>=r.length){if(!t.returning){if(t.route===0)s.delivered+=t.cargo.length;else s.transferred+=t.cargo.length;t.cargo=[];t.travel=0;t.returning=true}else s.truck=null}
}
export function techTruckPose(s){if(!s.truck)return null;const t=s.truck,r=techRoutes[t.route];if(t.phase==='loading')return {x:3140,y:790,a:Math.PI,destination:r.name,returning:false,loading:true,loaded:t.cargo.length};const points=t.returning?r.points.slice().reverse():r.points;let d=t.travel;for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],l=distance(a,b);if(d<=l||i===points.length-1){const u=Math.min(1,d/(l||1));return {x:lerp(a[0],b[0],u),y:lerp(a[1],b[1],u),a:Math.atan2(b[1]-a[1],b[0]-a[0]),destination:r.name,returning:t.returning}}d-=l}return null}

export const lanes=Array.from({length:6},(_,i)=>({id:i,y:-60+i*22}));
const phases=[
 ['Recebimento',8],['AMR · armazenagem',24],['Elevador · entrada',12],['Armazenado',10],['Elevador · retirada',12],['AMR · abastecimento',23],['Esteira · leitura e classificação',35],['Robô · paletização',14],['Expedição',12]
];
export const cycle=phases.reduce((n,p)=>n+p[1],0);
export function createTech(){return {time:0,next:1,delivered:0,completed:0,arrived:0,cells:lanes.map((l,i)=>({...l,age:-i*7,job:null,done:0,charge:0})),shipments:[],managerTime:0,truck:null,trips:0,transferred:0}}
export function advanceTech(s,dt){if(!Number.isFinite(dt)||dt<0)throw Error('Invalid step');if(dt>1){while(dt>1){advanceTech(s,1);dt--}return advanceTech(s,dt)}s.time+=dt;s.managerTime+=dt;
 for(const c of s.cells){let remain=dt;while(remain>1e-8){if(c.age<0){const d=Math.min(remain,-c.age);c.age+=d;remain-=d;continue}if(c.charge>0){const d=Math.min(remain,c.charge);c.charge-=d;remain-=d;continue}if(!c.job){c.job={id:'HT-'+String(s.next++).padStart(5,'0'),level:1+c.done%4,arrived:s.time-remain};s.arrived++}const used=s.shipments.filter(p=>p.lane===c.id).map(p=>p.slot),slot=[0,1,2,3].find(i=>!used.includes(i));if(c.age>=cycle-12&&c.job.slot===undefined&&slot!==undefined)c.job.slot=slot;const ceiling=c.job.slot===undefined?cycle-3.6:cycle;const d=Math.min(remain,Math.max(0,ceiling-c.age));c.age+=d;remain-=d;if(c.age>=cycle-1e-8){s.completed++;c.done++;s.shipments.push({id:c.job.id,lane:c.id,slot:c.job.slot});c.job=null;c.age=0;if(c.done%5===0)c.charge=22}else if(d<1e-8)break}}
 truckStep(s,dt);return s}
const lerp=(a,b,t)=>a+(b-a)*t;
export function techPose(c){const idle={phase:c.charge>0?'Recarga': 'Aguardando',amrX:-105,amrY:c.y,amrA:0,liftZ:.85,armT:0,box:null};if(!c.job)return idle;let t=c.age;let p=0;while(p<phases.length-1&&t>=phases[p][1])t-=phases[p++][1];const u=Math.min(1,t/phases[p][1]),y=c.y,h=c.job.level*2.2+.85;let x=-105,z=.85,amrX=-105,liftZ=.85,armT=0,by=y;
 if(p===1){x=amrX=lerp(-105,-65,u)}
 if(p===2){x=amrX=-65;z=liftZ=lerp(.85,h,u)}
 if(p===3){x=-65;z=h;liftZ=h;amrX=-65}
 if(p===4){x=amrX=-65;z=liftZ=lerp(h,.85,u)}
 if(p===5){x=amrX=lerp(-65,-28,u)}
 if(p===6){x=lerp(-28,56,u);z=.85;amrX=lerp(-28,-105,Math.max(0,Math.min(1,(u-.08)*1.6)))}
 if(p===7){armT=u;amrX=-105;x=lerp(56,72,u);z=.85+Math.sin(u*Math.PI)*3.2}
 if(p===8){x=lerp(72,108,Math.min(1,u/.7));z=.85;amrX=-105;armT=1-Math.min(1,u*2);if(u>.7&&c.job.slot!==undefined){const target=bufferPoint(c.id,c.job.slot),t=(u-.7)/.3;if(t<.25)x=lerp(108,110,t/.25);else if(t<.75){x=110;by=lerp(y,target[1],(t-.25)/.5)}else{x=lerp(110,target[0],(t-.75)/.25);by=target[1]}}}
 return {phase:c.age>=cycle-3.6-1e-8&&c.job.slot===undefined?'Aguardando vaga na expedição':phases[p][0],p,u,amrX,amrY:p===6?y-3*Math.min(1,u/.08,(1-u)/.15):y,amrA:p===6?Math.PI:0,liftZ,armT,box:{id:c.job.id,x,y:by,z},battery:100-(c.done%5)*18-Math.round(c.age/cycle*18)}}
export function techManagerPose(s){const t=s.managerTime%170;let x=-25,y=70,seated=false,activity='Chegada ao escritório';if(t<15)x=lerp(-48,-25,t/15);else if(t<42){x=-25;seated=true;activity='Reunião de desempenho'}else if(t<55){x=lerp(-25,0,(t-42)/13);activity='Visita à automação'}else if(t<83){x=lerp(0,48,(t-55)/28);activity='Inspeção da esteira'}else if(t<100){x=lerp(48,18,(t-83)/17);activity='Retorno à sala'}else if(t<155){x=18;seated=true;activity='Análise de indicadores'}else{x=lerp(18,-48,(t-155)/15);activity='Ronda administrativa'}return {x,y,seated,activity,a:t>=83&&t<100||t>=155?Math.PI:0}}
export function compareTech(count=1000){const run=(servers,service)=>{const ready=Array(servers).fill(0);let total=0,last=0;for(let i=0;i<count;i++){const arrival=i*3,j=ready.indexOf(Math.min(...ready)),finish=Math.max(arrival,ready[j])+service+(i%5)*2;ready[j]=finish;total+=finish-arrival;last=Math.max(last,finish)}return {orders:count,seconds:last,mean:total/count,perHour:count*3600/last,servers,service}};return {manual:run(6,235),tech:run(6,cycle),assumptions:'1 pedido/3 s; 6 células por CD; tempos sintéticos, sem falhas.'}}
export function techSnapshot(s){return {arrived:s.arrived,active:s.cells.filter(c=>c.job).length,completed:s.completed,waiting:s.shipments.length,inTransit:(s.truck?.cargo.length??0)+(s.truck?.loading?.returning?1:0),delivered:s.delivered,transferred:s.transferred,truck:techTruckPose(s),loading:techLoadPose(s),manager:techManagerPose(s),cells:s.cells.map(c=>({id:c.id,done:c.done,...techPose(c)})),comparison:compareTech()}}
