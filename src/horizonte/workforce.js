// Independent work cells, not extra copies of the HZ-001 order.
// Coordinates share the warehouse's actual rack/bench geometry.
import {racks,slots,flows,benches,obstacles,staging,inside,building,segmentBlocked} from './cd-layout.js';
const mix=(a,b,t)=>a+(b-a)*t;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const pose=(x,y,z=0,a=0)=>({x,y,z,a});
const hand=a=>pose(a.x+Math.cos(a.a)*.46,a.y+Math.sin(a.a)*.46,1.03,a.a);
const fork=a=>pose(a.x+Math.cos(a.a)*(1.5+a.reach),a.y+Math.sin(a.a)*(1.5+a.reach),a.lift,a.a);
const colors=['#3c7894','#976d50','#668767','#8b6896','#bb8742','#477c82'];
function builder(id,role,actors,cargo=null){
 let t=0,steps=[],initial=structuredClone(actors);
 const add=(seconds,action,extra={})=>{steps.push({start:t,end:t+seconds,action,...extra});t+=seconds};
 const move=(id,x,y,speed=1.25)=>{const a=actors[id],d=Math.hypot(x-a.x,y-a.y);if(d<1e-6)return;const angle=Math.atan2(y-a.y,x-a.x);turn(id,angle);const from={...a},to={...a,x,y};add(d/speed,'move',{id,from,to});Object.assign(a,to)};
 const turn=(id,a)=>{const p=actors[id],d=Math.atan2(Math.sin(a-p.a),Math.cos(a-p.a));if(Math.abs(d)<.001)return;const from={...p},to={...p,a:p.a+d};add(Math.abs(d)/2.4,'turn',{id,from,to});Object.assign(p,to)};
 const adjust=(id,to,seconds)=>{const from={...actors[id]},end={...from,...to};add(seconds,'adjust',{id,from,to:end});Object.assign(actors[id],end)};
 const transfer=(from,to,seconds=.65)=>add(seconds,'transfer',{from,to});
 const wait=(seconds,label,id)=>add(seconds,'work',{label,id});
 return {move,turn,adjust,transfer,wait,actors,finish:()=>({id,role,initial,steps,duration:t,cargo})};
}
const worker=(id,name,x,y,a,color,role,kind='human')=>({id,name,x,y,a,z:0,kind,color,role,lift:0,reach:0,indoor:true,layer:'actor'});
const fixed=p=>({type:'fixed',p}),held=id=>({type:'hand',id}),carried=id=>({type:'fork',id});
const jobs=[];
export const emptyRacks=new Set(),emptyFlows=new Set(),emptyBenches=new Set();
// Three independent reserve cycles with real rack addresses, replenishment return and fork support.
for(let i=0;i<3;i++){
 const r=racks.find(r=>r.zone==='aereo'&&r.row===i+1&&r.bay===7+i*3),x=r.x+3.9,y=r.y-.65,y0=18+i*2;
 const slot=slots.find(s=>s.rackId===r.id&&s.level===2&&s.side===1&&s.pos===0);
 emptyRacks.add(r.id);
 const id='stock-'+i,a=worker(id,['Ruan','Lívia','Marcos'][i],x,y0,Math.PI/2,colors[i],'Retrátil','reach');
 const floor=pose(x,y0+1.5,0,Math.PI/2),shelf=pose(slot.x,slot.y,slot.z,Math.PI);
 const b=builder(id,'Armazenagem',{[id]:a},{kind:'pallet',initial:fixed(floor),qty:12});
 b.transfer(fixed(floor),carried(id),.45);b.adjust(id,{lift:.18},.35);
 b.move(id,x,y,1.7);b.turn(id,Math.PI);b.adjust(id,{lift:slot.z},2.5);b.adjust(id,{reach:x-slot.x-1.5},1.2);
 b.transfer(carried(id),fixed(shelf),.35);b.adjust(id,{reach:0},1.2);b.adjust(id,{lift:0},2.5);b.wait(10+i*3,'Palete armazenado',id);
 b.adjust(id,{lift:slot.z},2.5);b.adjust(id,{reach:x-slot.x-1.5},1.2);b.transfer(fixed(shelf),carried(id),.35);
 b.adjust(id,{reach:0},1.2);b.adjust(id,{lift:.18},2.5);b.move(id,x,y0,1.7);b.turn(id,Math.PI/2);b.adjust(id,{lift:0},.35);
 b.transfer(carried(id),fixed(floor),.45);b.wait(5,'Reabastecimento disponível',id);
 jobs.push(b.finish());
}
// Two linked flow-rack / independent conference cells, each with its own carton.
// Return leg models replenishment from the local buffer, not an additional customer shipment.
for(let i=0;i<2;i++){
 const f=flows.find(f=>f.id===(i?'F06-05':'F04-05')), bench=benches.find(b=>b.id===(i?'B15':'B13'));
 emptyFlows.add(f.id);emptyBenches.add(bench.id);
 const side=i?-1:1,ax=i?101.15:84.95, bx=i?98.75:87.25;
 // Picker uses the east side of F04/F06; bench access is outside the structure footprint.
 const p='pick-'+i,c='check-'+i,py=f.y,fx=f.x+2.18,by=bench.y,approach=bench.x+side*2.60;
 const cx=approach, buffer=pose(cx,by+3.5,.18,0);
 const a=worker(p,i?'Aline':'Lucas',ax,py,Math.PI,colors[i+3],'Separação');
 const chk=worker(c,i?'Joana':'Pedro',cx,by+2,side===1?Math.PI:0,colors[4-i],'Conferência');
 const source=pose(f.x+1.48,py,1.03,Math.PI),table=pose(bench.x+side*1.75,by,1.1,0);
 const b=builder('order-'+i,'Separação e conferência',{[p]:a,[c]:chk},{kind:'cartons',initial:fixed(source),qty:3});
 b.move(p,fx,py);b.turn(p,Math.PI);b.wait(1.2,'Localizar SKU',p);b.transfer(fixed(source),held(p));
 b.move(p,ax,py);b.move(p,ax,9);b.move(p,bx,9);b.move(p,bx,by);b.move(p,approach,by);b.turn(p,side===1?Math.PI:0);
 // Table handoff sits near the middle, with opposing access and short transfer.
 b.transfer(held(p),fixed(table),.9);b.move(p,bx,by);b.wait(2,'Conferência independente',c);
 b.move(c,cx,by);b.turn(c,side===1?Math.PI:0);b.transfer(fixed(table),held(c),.9);b.move(c,cx,by+3);b.turn(c,Math.PI/2);b.transfer(held(c),fixed(buffer),.6);b.wait(5,'Conferido · buffer',c);
 // Replenishment exercise returns the checked batch to its source without changing HZ-001.
 b.transfer(fixed(buffer),held(c),.6);b.move(c,cx,by);b.turn(c,side===1?Math.PI:0);b.transfer(held(c),fixed(table),.9);b.move(c,cx,by+2);b.turn(c,side===1?Math.PI:0);
 b.move(p,approach,by);b.turn(p,side===1?Math.PI:0);b.transfer(fixed(table),held(p),.9);
 b.move(p,bx,by);b.move(p,bx,9);b.move(p,ax,9);b.move(p,ax,py);b.move(p,fx,py);b.turn(p,Math.PI);b.transfer(held(p),fixed(source));
 b.move(p,ax,py);b.turn(p,Math.PI);b.wait(2,'SKU reabastecido',p);
 jobs.push(b.finish());
}
// Picking of full cases in the western aisles; each carries a carton between a rack and a local staging point.
for(let i=0;i<4;i++){
 const r=racks.find(r=>r.zone==='caixas'&&r.row===i+1&&r.bay===7),x=r.x+3.9,y=r.y,edge=r.x+1.85,id='case-'+i;
 emptyRacks.add(r.id);
 const a=worker(id,['Daniel','Renata','Igor','Marta'][i],x,y,Math.PI,colors[i],'Picking de caixas');
 const src=pose(r.x+1.1,y,1.03,Math.PI),dst=pose(x,y+8,.25,0);
 const b=builder(id,'Picking de caixas',{[id]:a},{kind:'cartons',initial:fixed(src),qty:3});
 b.move(id,edge,y);b.turn(id,Math.PI);b.wait(1.4,'Leitura de endereço',id);b.transfer(fixed(src),held(id));b.move(id,x,y);b.move(id,x,y+7);b.turn(id,Math.PI/2);b.transfer(held(id),fixed(dst));b.wait(4,'Caixas separadas',id);
 b.transfer(fixed(dst),held(id));b.move(id,x,y);b.move(id,edge,y);b.turn(id,Math.PI);b.transfer(held(id),fixed(src));b.move(id,x,y);b.turn(id,Math.PI);b.wait(2+i,'Reposição local',id);jobs.push(b.finish());
}
// Cleaning and receiving checks in marked, isolated service spaces, not vehicle lanes.
for(const [i,x,y0,y1,role,tool] of [[0,114.8,18,62,'Limpeza','broom'],[1,-116.8,17,63,'Limpeza','broom'],[2,0,-74,-56,'Apoio e inspeção','scanner'],[3,-50,-74,-56,'Qualidade','scanner'],[4,52,-74,-56,'Expedição','scanner']]){
 const id='service-'+i,a=worker(id,['Ana','José','Beatriz','Luiz','Sara'][i],x,y0,Math.PI/2,role==='Limpeza'?'#66915d':'#c28c43',role);
 a.tool=tool;
 const b=builder(id,role,{[id]:a});b.move(id,x,y1,.85);b.wait(2,'Inspecionar setor',id);b.move(id,x,y0,.85);b.turn(id,Math.PI/2);b.wait(2,'Retomar ronda',id);jobs.push(b.finish());
}
export const workCells=jobs;
function resolve(s,actors){return s.type==='hand'?hand(actors[s.id]):s.type==='fork'?fork(actors[s.id]):s.p}
export function workforceAt(seconds){
 const objects=[],tasks=[];
 for(let j=0;j<jobs.length;j++){
  const job=jobs[j],time=(seconds+j*7.3)%job.duration,actors=structuredClone(job.initial);let support=job.cargo?.initial,active=null,progress=0;
  for(const s of job.steps){if(time<s.start)break;
   const f=Math.min(1,(time-s.start)/(s.end-s.start));if(s.id&&s.from){for(const k of ['x','y','a','lift','reach'])actors[s.id][k]=mix(s.from[k],s.to[k],f)}
   if(s.action==='transfer'&&f>=1)support=s.to;
   if(f<1){active=s;progress=f;break}
  }
  for(const a of Object.values(actors)){a.time=active?.id===a.id&&active.action==='move'?seconds:0;a.working=active?.id===a.id&&active.action==='work';objects.push(a)}
  if(support){let p=resolve(support,actors);if(active?.action==='transfer'){const a=resolve(active.from,actors),b=resolve(active.to,actors);p={x:mix(a.x,b.x,progress),y:mix(a.y,b.y,progress),z:mix(a.z,b.z,progress)+Math.sin(progress*Math.PI)*.07,a:mix(a.a||0,b.a||0,progress)}}
   const id=job.id+'-cargo';
   objects.push({...p,id,kind:job.cargo.kind,layer:'cargo',indoor:true});if(job.cargo.kind==='pallet')objects.push({...p,z:p.z+.2,id:id+'-boxes',kind:'cartons',layer:'cargo',indoor:true});
  }
  tasks.push({cell:job.id,role:job.role,names:Object.values(actors).map(a=>a.name),activity:active?.label||({move:'Deslocamento',turn:'Posicionamento',transfer:'Transferência física',adjust:'Movimentação dos garfos'}[active?.action]||'Em operação'),cycles:Math.floor((seconds+j*7.3)/job.duration)});
 }
 return {objects,tasks,workers:jobs.reduce((n,j)=>n+Object.keys(j.initial).length,0)};
}
