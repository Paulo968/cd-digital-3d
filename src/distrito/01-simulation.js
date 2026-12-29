'use strict';
// Vila do Palete • Distrito Horizonte. Fictional facility; no real operational data.
const $=id=>document.getElementById(id),canvas=$('map');let ctx=canvas.getContext('2d');
const TAU=Math.PI*2,NORTH=-Math.PI/2,SOUTH=Math.PI/2,WEST=Math.PI,EAST=0,O=1.35;
const CFG=Object.freeze({width:250,depth:128,aisles:18,bays:80,levels:8,cells:6,baysPerBlock:10,aislePitch:6.2,levelHeight:1.45});
const CAP=CFG.aisles*CFG.bays*2*CFG.levels,AREA=CFG.width*CFG.depth;
const SKUS=[{key:'LUME',name:'Lume',color:'#e48157'},{key:'BRISA',name:'Brisa',color:'#9475cf'},{key:'PULSO',name:'Pulso',color:'#43a99b'},{key:'ÂMBAR',name:'Âmbar',color:'#e9b856'},{key:'NÉVOA',name:'Névoa',color:'#5c9fcc'},{key:'VIVA',name:'Viva',color:'#d66f91'}];
const COL={ink:'#30464e',floor:'#d9ddd0',beam:'#df7c3d',rack:'#397ba3',orange:'#e67e47',blue:'#47a6d4',yellow:'#f4c344',green:'#4a9981',pallet:'#a97b49'};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),angleDiff=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a)),ease=t=>t*t*(3-2*t),fmt=n=>n.toLocaleString('pt-BR');
let lightMode='auto',weatherMode='dry';
let S,selected=null,selectedCell=0,follow=false,routes=false,speed=4,paused=false,night=false,detailMode='auto',visualStyle='vivid',artMode='illustrated';const camera={zoom:1,focus:null,x:125,y:64};
const WAIT='Aguardando tarefa';let wmsTarget=null,deskTab='operations';const aisleY=i=>11.3+i*CFG.aislePitch;const bx=i=>24.0+i*2.34+(i>=40?7.0:0);const rz=l=>.12+l*CFG.levelHeight;
const cellName=i=>['Aurora','Brisa','Horizonte','Jardim','Nascente','Poente'][i];const streetName=i=>`R${String(i+1).padStart(2,'0')}`;
const SIM_EPOCH=Date.UTC(2027,0,1),DAY_MS=86400000;
const simDay=()=>Math.floor(S.t/86400);
const fmtDay=day=>new Date(SIM_EPOCH+day*DAY_MS).toISOString().slice(0,10).split('-').reverse().join('/');
function makePallet(aisle,units=24){
 const id=++S.serial,sku=aisle%SKUS.length,batch=Math.floor((id-1)/48)+1;
 // Synthetic cohorts; expiry and receipt date stay attached to the handling unit.
 const receipt=S.initializing?-(1+(batch*29)%60):simDay();
 return {id,aisle,sku,units,status:'L',batch:'LT-'+String(batch).padStart(4,'0'),receipt,expiry:receipt+120+(batch*37)%180};
}
const eligibleStock=p=>p&&p.status==='L'&&p.expiry>simDay();
function rfScan(entity,kind,code,sku=null,units=0,extra=''){
 const item={t:stamp(),at:S.t,operator:entity.id,cell:entity.cell,kind,code:String(code),sku,units,extra};
 entity.rf=item;S.rf.unshift(item);if(S.rf.length>120)S.rf.pop();
 entity.scans=(entity.scans||0)+1;
}
function recordRackRF(e,a,row,bay,level,p,loading){
 const addr=address(a,row,bay,level);
 rfScan(e,loading?'Retirada · endereço + palete':'Depósito · endereço + palete',addr,p.sku,p.units,'#'+p.id+' · '+lot(p));
}
const strategyName=a=>a.strategy;
function setStockStrategy(a,strategy){if(!isSupervisor()||!['FIFO','FEFO'].includes(strategy))return false;a.strategy=strategy;log(streetName(a.i)+' · estratégia de reposição '+strategy+'.',Math.floor(a.i/3));return true;}

function stamp(t=S.t){const sec=Math.floor(t)+21600;return [Math.floor(sec/3600)%24,Math.floor(sec/60)%60,sec%60].map(v=>String(v).padStart(2,'0')).join(':');}
function log(m,cell=-1){S.events.unshift({t:stamp(),m,cell});if(S.events.length>80)S.events.pop();}
function vehicle(id,name,color,type,x,y,a,cell,aisle=-1){return {id,name,color,type,x,y,a,lift:0,extension:0,wheelDistance:0,load:null,scans:0,completed:0,activeTime:0,steps:[],step:null,task:WAIT,busy:false,cell,aisle,maintenance:null,reservedPallet:null};}
function person(id,name,role,x,y,color,skin,hair,cell){return {id,name,role,x,y,color,skin,hair,a:0,steps:[],step:null,busy:false,task:'Acompanhando operação',carry:0,walk:0,cycle:0,scans:0,completed:0,activeTime:0,cell};}
function rand(){S.seed=(Math.imul(1664525,S.seed)+1013904223)>>>0;return S.seed/4294967296;}
function writeSlot(row,bay,level,p){const old=row.slots[bay][level];if(Boolean(old)!==Boolean(p)){const v=p?1:-1;row.counts[Math.floor(bay/CFG.baysPerBlock)]+=v;S.occupied+=v;}row.slots[bay][level]=p;}
function trace(p,msg){if(!p)return;(p.trace||(p.trace=[])).unshift({t:stamp(),msg});if(p.trace.length>8)p.trace.pop();}
function address(a,row,b,l){return streetName(a.i)+'-'+(row.side===0?'A':'B')+'-'+String(b+1).padStart(3,'0')+'-N'+(l+1);}
function lot(p){return p.sku<0?'Múltiplos lotes':p.batch;}
function retire(p,location){if(!p)return;trace(p,location);S.archive.set(p.id,{p,location});if(S.archive.size>6000)S.archive.delete(S.archive.keys().next().value);}
function maintenanceLabel(e){if(e.maintenance==='requested')return 'Retirada após tarefa atual';if(e.maintenance==='stopped')return 'Parada · aguarda manutenção';if(e.maintenance==='repairing')return 'Em manutenção · '+Math.max(0,Math.ceil(e.repairAt-S.t))+'s';return e.task;}
function controlAisle(c=S.cells[selectedCell]){const e=getEntity(selected);return e?.type==='reach'&&e.cell===c.i?S.aisles[e.aisle]:c.aisles[1];}
function requestMaintenance(a){const e=a.r;if(e.maintenance)return false;e.maintenance='requested';S.incidents++;log(e.id+' · retirada técnica solicitada. Conclui a tarefa antes de parar.',e.cell);return true;}
function startRepair(a){const e=a.r;if(e.maintenance!=='stopped')return false;e.maintenance='repairing';e.repairAt=S.t+30;log(e.id+' · manutenção simulada iniciada (30 s).',e.cell);return true;}
function maintenanceTick(e){if(e.maintenance==='requested'&&!e.busy){e.maintenance='stopped';e.task='Fora de serviço';log(e.id+' · equipamento estacionado na rua; sem novas tarefas.',e.cell);}if(e.maintenance==='repairing'&&S.t>=e.repairAt){e.maintenance=null;e.task=WAIT;S.resolved++;log(e.id+' · manutenção concluída, tarefas liberadas.',e.cell);}}
function blockQuality(a){for(let b=CFG.bays-1;b>=0;b--)for(const row of a.rows)for(let l=1;l<CFG.levels;l++){const p=row.slots[b][l];if(p&&p.status!=='Q'&&p.id!==a.r.reservedPallet){p.status='Q';trace(p,'Retido para inspeção · '+address(a,row,b,l));S.quarantine.set(p.id,{p,a,row,b,l,start:S.t});S.incidents++;log('Qualidade · '+address(a,row,b,l)+' retido para inspeção.',Math.floor(a.i/3));return p.id;}}return null;}
function inspectQuality(a){const item=[...S.quarantine.values()].find(q=>q.a===a&&q.inspectionAt===undefined);if(!item)return false;item.inspectionAt=S.t+35;trace(item.p,'Inspeção simulada solicitada');log('Qualidade · inspeção do palete '+item.p.id+' em curso.',Math.floor(a.i/3));return true;}
function approveQuality(a){const item=[...S.quarantine.values()].find(q=>q.a===a&&q.inspectionAt!==undefined&&q.inspectionAt<=S.t);if(!item)return false;item.p.status='L';trace(item.p,'Liberação fictícia após inspeção aprovada');S.quarantine.delete(item.p.id);S.resolved++;log('Qualidade · palete '+item.p.id+' liberado após inspeção simulada.',Math.floor(a.i/3));return true;}
function urgentWave(c){for(const a of c.aisles){a.demand+=12;a.urgent+=12;}log('Bia · prioridade para 36 caixas do setor '+cellName(c.i)+'.',c.i);}
function queueTrucks(c){c.queue+=3;S.incidents++;log('Portaria · 3 caminhões adicionais em fila no setor '+cellName(c.i)+'.',c.i);}
function toggleReinforcement(c){if(c.reinforced){c.reinforced=false;S.boosts--;log('Reforço retornou à equipe volante.',c.i);return true;}if(S.boosts>=2)return false;c.reinforced=true;S.boosts++;log('Operador volante alocado à separação · '+cellName(c.i)+'.',c.i);return true;}
function togglePicking(c){c.holdPicking=!c.holdPicking;log(c.holdPicking?'Separação pausada pelo líder. Transporte e estoque mantidos.':'Separação retomada pelo líder.',c.i);}
function locatePallet(id){id=Number(id);if(!Number.isInteger(id)||id<1)return null;for(const a of S.aisles){for(const row of a.rows){for(let b=0;b<CFG.bays;b++)for(let l=0;l<CFG.levels;l++){const p=row.slots[b][l];if(p?.id===id)return {p,location:address(a,row,b,l),a,row,b,l};}}if(a.in?.id===id)return{p:a.in,location:streetName(a.i)+' · staging entrada'};if(a.out?.id===id)return{p:a.out,location:streetName(a.i)+' · staging saída'};}for(const e of S.fleet)if(e.load?.id===id)return {p:e.load,location:'Em transporte · '+e.id};for(const c of S.cells){for(const [key,name] of [['stage','staging entrada'],['raw','separação'],['ship','consolidação']])if(c[key]?.id===id)return{p:c[key],location:'Setor '+(c.i+1)+' · '+name};for(const [t,name] of [[c.truckIn,'recebimento'],[c.truckOut,'expedição']])for(const q of t.cargo)if(q.p.id===id)return{p:q.p,location:'Caminhão · '+name+' S'+(c.i+1)};}return S.archive.get(id)||null;}
function lookupWms(q){const str=String(q||'').trim().toUpperCase();if(/^#?\d+$/.test(str))return locatePallet(Number(str.replace('#','')));const m=str.match(/^R(\d{1,2})[- ]([AB])[- ](\d{1,3})[- ]N(\d)$/);if(!m)return null;const a=S.aisles[Number(m[1])-1],b=Number(m[3])-1,l=Number(m[4])-1;if(!a||b<0||b>=CFG.bays||l<0||l>=CFG.levels)return null;const row=a.rows[m[2]==='A'?0:1];return {p:row.slots[b][l],location:address(a,row,b,l),a,row,b,l};}
function createInbound(c){c.truckIn.cargo=[6.4,5.1,3.8,2.5,1.2].map((x,j)=>{const a=c.aisles[(c.round+j)%3];const p=makePallet(a.i);S.spawnedUnits+=p.units;trace(p,'Caminhão recebido na portaria');return {x,y:c.y,p};});c.round=(c.round+2)%3;}
function resetState(){
 S={t:0,seed:6027,serial:0,initialUnits:0,spawnedUnits:0,dispatchedUnits:0,occupied:0,received:0,stored:0,replen:0,picked:0,shipped:0,departures:0,events:[],aisles:[],cells:[],fleet:[],people:[],nextWave:55,randomWave:0,quarantine:new Map(),archive:new Map(),boosts:0,incidents:0,resolved:0,loads:[],loadSerial:0,nextAllocation:0,nextLoadWave:90,initializing:true,rf:[],town:initTownState()};wmsTarget=null;
 for(let i=0;i<CFG.aisles;i++){const a={i,y:aisleY(i),sku:i%SKUS.length,strategy:i%3===1?'FIFO':'FEFO',rows:[],in:null,out:null,inLock:false,outLock:false,demand:18,urgent:0,pending:0,lastTask:'out',r:null,pickBay:78,pickSide:0};
   for(let side=0;side<2;side++){const row={side,y:a.y+(side===0?-2.47:2.47),slots:Array.from({length:CFG.bays},()=>Array(CFG.levels).fill(null)),counts:Array(CFG.bays/CFG.baysPerBlock).fill(0)};a.rows.push(row);for(let b=0;b<CFG.bays;b++)for(let l=0;l<CFG.levels;l++){if(rand()<(l===0?.48:.66)){const p=makePallet(i);S.initialUnits+=p.units;writeSlot(row,b,l,p);}}}
   // Three possible starting positions distribute the active fleet, all inside dedicated aisles.
   const x=[23.6,121,211][i%3];a.r=vehicle(`R${String(i+1).padStart(2,'0')}`,`Retrátil · ${streetName(i)}`,COL.blue,'reach',x,a.y,i%3===0?WEST:EAST,Math.floor(i/3),i);S.fleet.push(a.r);S.aisles.push(a);
 }
 S.initializing=false;
 for(let i=0;i<CFG.cells;i++){const aisles=S.aisles.slice(i*3,i*3+3),y=aisles[1].y,c={i,y,aisles,round:i,stage:null,stageLock:false,raw:null,rawLock:false,ship:null,shipLock:false,cartons:[],pickTimer:0,truckIn:{mode:'docked',offset:0,timer:0,cargo:[]},activeLoad:null,truckOut:{mode:'away',offset:20,timer:1,cargo:[],loadId:null},received:0,stored:0,replen:0,picked:0,shipped:0,queue:0,reinforced:false,holdPicking:false};
   const num=String(i+1).padStart(2,'0');c.fi=vehicle(`E${num}`,'Frontal · Entrada',COL.orange,'front',8.3,y,WEST,i);c.ti=vehicle(`T${num}A`,'Transpaleteira · Entrada',COL.yellow,'trans',15.1,y,WEST,i);c.to=vehicle(`T${num}B`,'Transpaleteira · Picking',COL.yellow,'trans',224,y,EAST,i);c.fo=vehicle(`S${num}`,'Frontal · Saída',COL.orange,'front',241.9,y,WEST,i);S.fleet.push(c.fi,c.ti,c.to,c.fo);createInbound(c);S.cells.push(c);
   c.picker=person(`P${num}`,['Lia','Theo','Ari','Nina','Rui','Luana'][i],'Separação',232.0,y+1.25,'#edb943','#d3a07a','#4e4242',i);c.packer=person(`C${num}`,['Ivo','Luna','Téo','Lara','Gui','Rosa'][i],'Conferência',235.4,y+1.3,'#67a6bd','#b98464','#58463c',i);S.people.push(c.picker,c.packer);
 }
 S.people.push(person('supervisor','Nando','Supervisor',14.5,4.0,'#df8753','#efb27f','#6a4632',0),person('manager','Bia','Gerente',236,124.5,'#9776ba','#b87c52','#49364e',5));
 initialLoads();log('Turno liberado · seis setores em operação.');selected=null;selectedCell=0;follow=false;camera.focus=null;camera.zoom=1;camera.x=125;camera.y=64;updateUI();
}
// Smooth motion; a reverse step maintains orientation while the vehicle backs away.
const mv=(x,y,reverse=false,rate)=>({kind:'move',x,y,reverse,rate}),turn=a=>({kind:'turn',a}),lift=(z,rate=2.1)=>({kind:'lift',z,rate}),extend=(extension)=>({kind:'extend',extension,rate:.85}),act=(duration,onEnd)=>({kind:'act',duration,onEnd});
function assign(e,task,steps,done){e.task=task;e.steps=steps;e.step=null;e.busy=true;e.done=done;}
function begin(e,s){s.elapsed=0;s.startX=e.x;s.startY=e.y;s.startA=e.a;s.startLift=e.lift||0;s.startExtension=e.extension||0;if(s.kind==='move'){const d=dist(e,s);s.a=d>.0001?Math.atan2(s.y-e.y,s.x-e.x)+(s.reverse?Math.PI:0):e.a;s.delta=angleDiff(e.a,s.a);s.rot=Math.abs(s.delta)/2.5;s.travel=d/(s.rate|| (e.role?2.0:e.type==='trans'?3.2:e.type==='reach'?3.1:2.6));s.duration=s.rot+s.travel;}else if(s.kind==='turn'){s.delta=angleDiff(e.a,s.a);s.duration=Math.abs(s.delta)/2.5;}else if(s.kind==='lift')s.duration=Math.abs(s.z-s.startLift)/s.rate;else if(s.kind==='extend')s.duration=Math.abs(s.extension-s.startExtension)/s.rate;return s;}
function advance(e,dt){let left=dt,guard=0;while(e.busy&&left>1e-8&&guard++<40){if(!e.step){if(!e.steps.length){e.busy=false;e.task=WAIT;e.completed=(e.completed||0)+1;const done=e.done;e.done=null;if(done)done();break;}e.step=begin(e,e.steps.shift());}const s=e.step,used=Math.min(left,Math.max(0,s.duration-s.elapsed));s.elapsed+=used;left-=used;e.activeTime=(e.activeTime||0)+used;let t=s.duration?clamp(s.elapsed/s.duration,0,1):1;if(s.kind==='move'){const ra=s.rot?clamp(s.elapsed/s.rot,0,1):1;e.a=s.startA+s.delta*ease(ra);const t2=s.travel?clamp((s.elapsed-s.rot)/s.travel,0,1):1; // linear cruise, smooth short acceleration/braking
 const edge=Math.min(.18,1/Math.max(1,s.travel));let u=t2;if(t2<edge)u=t2*t2/(2*edge);else if(t2>1-edge)u=1-edge-(1-t2)*(1-t2)/(2*edge);else u=t2-edge/2;u=clamp(u/(1-edge),0,1);if(t2>=1)u=1;const nx=lerp(s.startX,s.x,u),ny=lerp(s.startY,s.y,u);if(e.type)e.wheelDistance+=(s.reverse?-1:1)*Math.hypot(nx-e.x,ny-e.y);e.x=nx;e.y=ny;if(e.role)e.walk+=used*8;
 }else if(s.kind==='turn')e.a=s.startA+s.delta*ease(t);else if(s.kind==='lift')e.lift=lerp(s.startLift,s.z,ease(t));else if(s.kind==='extend')e.extension=lerp(s.startExtension,s.extension,ease(t));if(s.elapsed>=s.duration-1e-7){if(s.onEnd)s.onEnd();e.step=null;}}
}
function receiving(c){const e=c.fi;if(e.busy||c.stage||c.stageLock||c.truckIn.mode!=='docked'||!c.truckIn.cargo.length)return;const q=c.truckIn.cargo[0];c.stageLock=true;assign(e,'Descarregando doca de entrada',[mv(q.x+O,c.y),lift(.2),act(.25,()=>{e.load=q.p;rfScan(e,'Recebimento · palete','#'+e.load.id,e.load.sku,e.load.units,lot(e.load));trace(e.load,'Descarregado por '+e.id);c.truckIn.cargo.shift();}),mv(8.4,c.y,true),turn(EAST),mv(11.0-O,c.y),lift(0),act(.25,()=>{c.stage=e.load;trace(c.stage,'Staging de recebimento S'+(c.i+1));e.load=null;S.received++;c.received++;log(`${e.id} · palete recebido em staging.`,c.i);}),mv(8.4,c.y,true),turn(WEST)],()=>{c.stageLock=false;});}
function inboundTransfer(c){const e=c.ti;if(e.busy||!c.stage||c.stageLock)return;const a=S.aisles[c.stage.aisle];if(a.in||a.inLock)return;c.stageLock=true;a.inLock=true;assign(e,`Entregando em ${streetName(a.i)}`,[mv(11+O,c.y),act(.25,()=>{e.load=c.stage;rfScan(e,'Transferência · palete','#'+e.load.id,e.load.sku,e.load.units,lot(e.load));trace(e.load,'Movimentação interna '+e.id);c.stage=null;}),lift(.10),mv(15.5,c.y,true),mv(15.5,a.y),turn(EAST),mv(19.1-O,a.y),lift(0),act(.24,()=>{a.in=e.load;trace(a.in,'Staging de '+streetName(a.i));e.load=null;}),mv(15.5,a.y,true),mv(15.5,c.y),turn(WEST)],()=>{c.stageLock=false;a.inLock=false;});}
function rackAction(e,a,row,bay,level,loading){
 const yy=row.y,side=row.side===0?NORTH:SOUTH,reach=.72,approach=yy+(row.side===0?O+reach:-O-reach);
 const rackTarget={aisle:a.i,side:row.side,bay,level,loading};
 // Stop outside the rack, lift the mast, then extend only the carriage. Retract before travelling.
 return [mv(bx(bay),a.y),turn(side),mv(bx(bay),approach),lift(rz(level)),extend(reach),act(.32,()=>{
  if(loading){e.load=row.slots[bay][level];recordRackRF(e,a,row,bay,level,e.load,true);trace(e.load,'Retirado de '+address(a,row,bay,level)+' por '+e.id);writeSlot(row,bay,level,null);}
  else{recordRackRF(e,a,row,bay,level,e.load,false);writeSlot(row,bay,level,e.load);trace(e.load,'Armazenado em '+address(a,row,bay,level));e.load=null;}
 }),extend(0),lift(loading?.12:0),mv(bx(bay),a.y,true)].map(s=>({...s,rackTarget}));
}
function emptyReserve(a){for(let b=0;b<CFG.bays;b++)for(const row of a.rows)for(let l=1;l<CFG.levels;l++)if(!row.slots[b][l])return {row,b,l};return null;}
function nearestReserve(a){
 let best=null;
 for(let b=0;b<CFG.bays;b++)for(const row of a.rows)for(let l=1;l<CFG.levels;l++){
  const p=row.slots[b][l];if(!eligibleStock(p))continue;
  const rank=a.strategy==='FEFO'?[p.expiry,p.receipt]:[p.receipt,p.expiry];
  const travel=Math.abs(bx(b)-bx(a.pickBay))+Math.abs(bx(b)-a.r.x)+l*.7;
  if(!best||rank[0]<best.rank[0]||rank[0]===best.rank[0]&&(rank[1]<best.rank[1]||rank[1]===best.rank[1]&&travel<best.travel))best={row,b,l,rank,travel};
 }
 return best;
}
function reachTask(a){const e=a.r,c=S.cells[e.cell];if(e.busy||e.maintenance)return;const want=a.demand-a.pending>=6&&!a.out&&!a.outLock;const canIn=a.in&&!a.inLock;const ground=a.rows[a.pickSide].slots[a.pickBay][0];
 if(canIn&&(!want||a.lastTask!=='in')){const d=emptyReserve(a);if(d){a.lastTask='in';a.inLock=true;assign(e,`Armazenando ${streetName(a.i)} · N${d.l+1}`,[mv(19.1+O,a.y),act(.25,()=>{e.load=a.in;a.in=null;}),lift(.12),mv(22.0,a.y,true),...rackAction(e,a,d.row,d.b,d.l,false),act(.01,()=>{S.stored++;c.stored++;log(`${e.id} · palete em ${streetName(a.i)}, nível ${d.l+1}.`,c.i);})],()=>{a.inLock=false;});return;}}
 if(!want)return;
 if(!ground){const d=nearestReserve(a);if(!d){e.task='Sem saldo na reserva';return;}a.lastTask='out';e.reservedPallet=d.row.slots[d.b][d.l].id;assign(e,`Repondo nível 1 · ${streetName(a.i)}`,[...rackAction(e,a,d.row,d.b,d.l,true),...rackAction(e,a,a.rows[a.pickSide],a.pickBay,0,false),act(.01,()=>{S.replen++;c.replen++;log(`${e.id} · picking de ${streetName(a.i)} reabastecido.`,c.i);})],()=>{e.reservedPallet=null;});return;}
 if(!eligibleStock(ground)){e.task=ground.status==='Q'?'Nível 1 em inspeção':'Nível 1 vencido · bloqueado';return;}a.lastTask='out';a.outLock=true;a.pending+=6;assign(e,`Abastecendo separação · ${streetName(a.i)}`,[...rackAction(e,a,a.rows[a.pickSide],a.pickBay,0,true),turn(EAST),mv(219.8-O,a.y),lift(0),act(.3,()=>{a.out=e.load;trace(a.out,'Aguardando transferência para separação');e.load=null;}),mv(216.4,a.y,true)],()=>{a.outLock=false;});
}
function pickingTransfer(c){const e=c.to;if(e.busy||c.raw||c.rawLock)return;const a=c.aisles.filter(a=>a.out&&!a.outLock).sort((a,b)=>(b.urgent>0)-(a.urgent>0)||b.urgent-a.urgent||a.i-b.i)[0];if(!a)return;a.outLock=true;c.rawLock=true;assign(e,`Palete para separação · ${streetName(a.i)}`,[mv(224,a.y),turn(WEST),mv(219.8+O,a.y),act(.25,()=>{e.load=a.out;a.out=null;}),lift(.1),mv(224,a.y,true),mv(224,c.y),turn(EAST),mv(229.1-O,c.y),lift(0),act(.25,()=>{c.raw=e.load;rfScan(e,'Entrega ao picking','#'+c.raw.id,c.raw.sku,c.raw.units,lot(c.raw));trace(c.raw,'Recebido na estação de separação');e.load=null;log(`${e.id} · palete entregue à separação.`,c.i);}),mv(224,c.y,true)],()=>{a.outLock=false;c.rawLock=false;});}
function picking(c,dt){const l=c.activeLoad;if(!c.raw||c.holdPicking||!l||l.picked>=l.volumes)return;c.pickTimer+=dt;if(c.pickTimer<(c.reinforced?1.05:1.8))return;c.pickTimer=0;const p=c.raw,a=S.aisles[p.aisle];p.units-=4;a.demand=Math.max(0,a.demand-1);a.urgent=Math.max(0,a.urgent-1);a.pending=Math.max(0,a.pending-1);S.picked++;c.picked++;l.picked++;const vid=l.id+'-V'+String(l.picked).padStart(2,'0');c.cartons.push({id:vid,sku:p.sku,lot:lot(p),sourceId:p.id,expiry:p.expiry,units:4,loadId:l.id,started:S.t,readyAt:S.t+3.2,checked:false});c.picker.completed++;rfScan(c.picker,'Separação · SKU + lote',vid,p.sku,4,lot(p)+' · origem #'+p.id);if(p.units<=0){retire(p,'Consumido na separação · caixas emitidas');c.raw=null;}}
function consolidate(c){const l=c.activeLoad;if(!l)return;for(const b of c.cartons)if(!b.checked&&b.loadId===l.id&&b.readyAt<=S.t){b.checked=true;l.checked++;c.packer.completed++;rfScan(c.packer,'Conferência · volume',b.id,b.sku,b.units,b.lot+' · origem #'+b.sourceId);}if(c.ship||c.shipLock)return;const ready=c.cartons.filter(p=>p.checked&&p.loadId===l.id);if(ready.length<6)return;const batch=ready.slice(0,6);c.cartons=c.cartons.filter(p=>!batch.includes(p));const p=makePallet(c.aisles[0].i,batch.reduce((n,b)=>n+b.units,0));p.sku=-1;p.boxes=batch.map(b=>b.sku);p.loadId=l.id;p.volumeIds=batch.map(b=>b.id);p.contents=batch.map(b=>({id:b.id,sku:b.sku,lot:b.lot,sourceId:b.sourceId,expiry:b.expiry,units:b.units}));trace(p,'Consolidado após conferência · 6 caixas · '+l.id);c.ship=p;log(`Conferência · palete consolidado com ${batch.length} caixas.`,c.i);}
function shipping(c){const e=c.fo,t=c.truckOut,l=c.activeLoad;if(!l||e.busy||!c.ship||c.ship.loadId!==l.id||c.shipLock||t.mode!=='docked'||t.loadId!==l.id||t.cargo.length>=l.volumes/6)return;const dest=[252.7,251.4,250.1,248.8,247.5][t.cargo.length];c.shipLock=true;assign(e,'Carregando doca de saída',[mv(239.2+O,c.y),act(.26,()=>{e.load=c.ship;c.ship=null;}),lift(.2),mv(242.5,c.y,true),turn(EAST),mv(dest-O,c.y),act(.3,()=>{rfScan(e,'Carregamento · carga '+l.id,'#'+e.load.id,null,e.load.units,e.load.volumeIds.join(', '));trace(e.load,'Carregado para expedição · '+e.id);t.cargo.push({x:dest,y:c.y,p:e.load});l.loaded+=6;l.palletIds.push(e.load.id);l.volumeIds.push(...e.load.volumeIds);e.load=null;}),mv(242.1,c.y,true),lift(0),turn(WEST)],()=>{c.shipLock=false;});}
function trucks(c,dt){const t=c.truckIn,e=c.fi;
 if(t.mode==='docked'&&!e.busy&&!t.cargo.length){t.mode='depart';t.timer=0;}
 if(t.mode==='depart'){t.timer+=dt;t.offset=-20*ease(clamp(t.timer/8,0,1));if(t.timer>=8){t.mode='away';t.timer=0;}}
 else if(t.mode==='away'){t.timer+=dt;if(t.timer>=(c.queue>0?1.5:4)){if(c.queue>0){c.queue--;if(c.queue===0){S.resolved++;log('Portaria · fila extraordinária atendida.',c.i);}}createInbound(c);t.mode='arrive';t.timer=0;}}
 else if(t.mode==='arrive'){t.timer+=dt;t.offset=-20*(1-ease(clamp(t.timer/8,0,1)));if(t.timer>=8){t.offset=0;t.mode='docked';log('Doca de entrada '+(c.i+1)+' liberada.',c.i);}}
}
function patrol(p){if(p.busy)return;const supervisor=p.id==='supervisor';const points=supervisor?[[52,4],[112,4],[182,4],[14.5,4]]:[[208,124.5],[142,124.5],[82,124.5],[236,124.5]];const point=points[p.cycle++%4];assign(p,supervisor?'Ronda na faixa de pedestres':'Acompanhando produtividade',[mv(...point,false,2.1),act(2,()=>{})],()=>{});}
function wave(extra=false){if(extra){for(const a of S.aisles)a.demand+=18;log('Nando · onda extra de 324 caixas liberada.');}else{const start=S.randomWave++%CFG.aisles;for(let i=0;i<6;i++)S.aisles[(start+i*3)%CFG.aisles].demand+=6;log('Bia · planejamento liberou 36 novas caixas.');}}
function step(dt){S.t+=dt;townTick(dt);allocateLoads();for(const e of S.fleet){advance(e,dt);maintenanceTick(e);}for(const c of S.cells){trucks(c,dt);outboundTruck(c,dt);receiving(c);inboundTransfer(c);for(const a of c.aisles)reachTask(a);pickingTransfer(c);picking(c,dt);consolidate(c);shipping(c);}for(const p of S.people)if(p.id==='supervisor'||p.id==='manager'){advance(p,dt);patrol(p);}else{p.busy=p.id.startsWith('P')?Boolean(S.cells[p.cell].raw)&&!S.cells[p.cell].holdPicking&&Boolean(S.cells[p.cell].activeLoad&&S.cells[p.cell].activeLoad.picked<S.cells[p.cell].activeLoad.volumes):S.cells[p.cell].cartons.some(b=>!b.checked);if(p.busy)p.activeTime+=dt;p.walk+=dt*4;p.task=p.id.startsWith('P')?(p.busy?'Separando caixas':WAIT):(p.busy?'Conferindo volumes':WAIT);}if(S.t>=S.nextWave){S.nextWave+=55;wave();}}
function inventoryCheck(full=false){let n=0,occ=0;const ids=full?new Set():null;let dup=false;const add=p=>{if(!p)return;n+=p.units;if(ids){if(ids.has(p.id))dup=true;ids.add(p.id);}};for(const a of S.aisles){add(a.in);add(a.out);for(const row of a.rows)for(const b of row.slots)for(const p of b)if(p){occ++;add(p);}}for(const e of S.fleet)add(e.load);for(const c of S.cells){add(c.stage);add(c.raw);add(c.ship);for(const b of c.cartons)n+=b.units;for(const t of [c.truckIn,c.truckOut])for(const q of t.cargo)add(q.p);}const expected=S.initialUnits+S.spawnedUnits-S.dispatchedUnits;return {present:n,expected,occupied:occ,tracked:S.occupied,duplicates:dup,ok:n===expected&&occ===S.occupied&&!dup};}

// Orders are real entities in the synthetic operation. One carton = 4 units; one pallet = 6 cartons.
// Dock allocator chooses only free outbound stations; no cross-sector movement is invented.
const DESTINATIONS=['Goiânia','Anápolis','Rio Verde','Brasília','Uberlândia','Catalão','Palmas','Aparecida de Goiânia','Mercado Aurora','Comércio Central','Terminal Horizonte','Farmácia São Lucas','Supermercado das Flores'];
let userMode='observer';
const isSupervisor=()=>userMode==='supervisor';
const dockName=i=>'S'+String(i+1).padStart(2,'0');
function setMode(mode){if(!['observer','supervisor'].includes(mode))return;userMode=mode;updateMode();if(S)updateUI();}
function updateMode(){const sup=isSupervisor();$('appShell').classList.toggle('observer-mode',!sup);for(const [id,on] of [['modeObserver',!sup],['modeSupervisor',sup]]){$(id).classList.toggle('active',on);$(id).setAttribute('aria-pressed',String(on));}$('modeInfo').textContent=sup?'Você dirige o turno.':'Acompanhe o turno automático.';$('wave').disabled=!sup;$('reset').disabled=!sup;}
function addLoad({destination,volumes=30,arrival=0,deadline=360,priority=false,sector=-1,source='auto'}={}){
 volumes=Number(volumes);arrival=Number(arrival);deadline=Number(deadline);sector=Number(sector);
 if(!DESTINATIONS.includes(destination)||![6,12,18,24,30].includes(volumes)||!Number.isFinite(arrival)||arrival<0||arrival>300||!Number.isFinite(deadline)||deadline<arrival+60||deadline>1200||!Number.isInteger(sector)||sector< -1||sector>=CFG.cells||S.loads.filter(l=>!l.departed).length>=48)return null;
 const l={id:'CG-'+String(++S.loadSerial).padStart(4,'0'),destination,volumes,arrival:S.t+arrival,due:S.t+deadline,priority:Boolean(priority),preferred:sector,source,created:S.t,dock:null,picked:0,checked:0,loaded:0,palletIds:[],volumeIds:[],departed:false,assignedAt:null,dockedAt:null,departedAt:null};
 S.loads.push(l);return l;
}
function initialLoads(){for(let i=0;i<6;i++)addLoad({destination:DESTINATIONS[i],volumes:30,sector:i,deadline:420+i*25});for(let i=0;i<3;i++)addLoad({destination:DESTINATIONS[(i+5)%8],volumes:18+i*6,arrival:25+i*25,deadline:600+i*40});}
function queuedLoads(){return S.loads.filter(l=>l.dock===null&&!l.departed);}
function addAutomaticLoads(){if(S.t<S.nextLoadWave)return;S.nextLoadWave=S.t+75;if(queuedLoads().length>=8)return;const n=S.loadSerial;addLoad({destination:DESTINATIONS[n%DESTINATIONS.length],volumes:[18,24,30][n%3],arrival:15,deadline:420+n%4*60});}
function dockScore(c){const available=c.aisles.reduce((n,a)=>n+(a.out?6:0)+(a.in?1:0),0)+(c.raw?c.raw.units/4:0);return available*4+(c.reinforced?10:0)-(c.holdPicking?1000:0)-c.aisles.filter(a=>a.r.maintenance).length*6-c.picked*.015;}
function allocateLoads(){if(S.t<S.nextAllocation)return;S.nextAllocation=S.t+.5;addAutomaticLoads();
 const eligible=queuedLoads().filter(l=>l.arrival<=S.t).sort((a,b)=>(Number(b.priority)-Number(a.priority))||a.due-b.due||a.created-b.created||a.id.localeCompare(b.id));
 for(const l of eligible){
  const candidates=S.cells.filter(c=>!c.activeLoad&&c.truckOut.mode==='away'&&!c.fo.busy&&c.truckOut.timer>=1&&(!c.holdPicking||l.preferred===c.i)&&(l.preferred===-1||l.preferred===c.i)).sort((a,b)=>dockScore(b)-dockScore(a)||a.i-b.i);
  if(!candidates.length)continue;const c=candidates[0],t=c.truckOut;
  l.dock=c.i;l.assignedAt=S.t;c.activeLoad=l;t.loadId=l.id;t.mode='arrive';t.timer=0;t.offset=20;t.cargo=[];
  // A planned carton requirement supplements existing aggregate picking demand only where necessary.
  let shortage=Math.max(0,l.volumes-c.aisles.reduce((sum,a)=>sum+a.demand,0));
  while(shortage>0){const a=c.aisles.slice().sort((a,b)=>a.demand-b.demand||a.i-b.i)[0];a.demand+=6;shortage-=6;}
  log(l.id+' · '+l.destination+' → doca '+dockName(c.i)+', '+l.volumes+' volumes.',c.i);
 }
}
function outboundTruck(c,dt){const t=c.truckOut,l=c.activeLoad;
 if(t.mode==='away'){t.timer+=dt;return;}
 if(!l||t.loadId!==l.id)return;
 if(t.mode==='arrive'){t.timer+=dt;t.offset=20*(1-ease(clamp(t.timer/8,0,1)));if(t.timer>=8){t.offset=0;t.mode='docked';l.dockedAt=S.t;log(l.id+' · caminhão posicionado na doca '+dockName(c.i)+'.',c.i);}return;}
 if(t.mode==='docked'&&!c.fo.busy&&l.loaded===l.volumes&&l.checked===l.volumes&&l.picked===l.volumes&&t.cargo.length===l.volumes/6){t.mode='depart';t.timer=0;l.departureStarted=S.t;log(l.id+' · conferência concluída; saída autorizada.',c.i);}
 if(t.mode==='depart'){t.timer+=dt;t.offset=20*ease(clamp(t.timer/8,0,1));if(t.timer>=8){
  S.shipped+=t.cargo.length;c.shipped+=t.cargo.length;S.dispatchedUnits+=t.cargo.reduce((n,q)=>n+q.p.units,0);S.departures++;
  for(const q of t.cargo)retire(q.p,'Expedido · '+l.id+' · '+l.destination);
  t.cargo=[];l.departed=true;l.departedAt=S.t;registerTownTrip(l);t.mode='away';t.timer=0;t.loadId=null;c.activeLoad=null;
  log(l.id+' · '+l.destination+' · '+l.loaded+' volumes expedidos'+(l.departedAt>l.due?' com atraso.':' no prazo.'),c.i);
  // Keep the latest completed records and all unfinished loads bounded.
  const done=S.loads.filter(q=>q.departed);if(done.length>90)S.loads=S.loads.filter(q=>q!==done[0]);
 }}
}
function loadState(l){if(l.departed)return 'Expedida';if(l.dock===null)return l.arrival>S.t?'Agendada':'Fila de portaria';const t=S.cells[l.dock].truckOut;if(t.mode==='arrive')return 'Encaminhada à doca';if(t.mode==='depart')return 'Saindo';if(l.loaded===l.volumes)return 'Pronta para saída';if(l.loaded>0)return 'Carregando';if(l.checked>0||l.picked===l.volumes)return 'Conferência';return 'Separação';}
function priorityLoad(id){if(!isSupervisor())return false;const l=queuedLoads().find(q=>q.id===id);if(!l)return false;l.priority=!l.priority;log(l.id+' · prioridade '+(l.priority?'ativada.':'normal.'));updateUI();return true;}
function loadTotals(){return {scheduled:S.loads.filter(l=>!l.departed&&l.dock===null&&l.arrival>S.t).length,queue:S.loads.filter(l=>!l.departed&&l.dock===null&&l.arrival<=S.t).length,active:S.cells.filter(c=>c.activeLoad).length,completed:S.departures,late:S.loads.filter(l=>!l.departed&&S.t>l.due).length,total:S.loads.length};}
function checkLoads(){const active=S.cells.map(c=>c.activeLoad).filter(Boolean),unique=new Set(active.map(l=>l.id));let ok=unique.size===active.length;
 for(const l of S.loads){if(!(l.loaded<=l.checked&&l.checked<=l.picked&&l.picked<=l.volumes&&l.loaded%6===0&&l.loaded===l.palletIds.length*6&&new Set(l.palletIds).size===l.palletIds.length&&l.volumeIds.length===l.loaded&&new Set(l.volumeIds).size===l.loaded&&l.volumeIds.every(id=>id.startsWith(l.id+'-V'))))ok=false;if(l.departed&&(l.loaded!==l.volumes||l.departedAt===null))ok=false;if(l.dock!==null&&!l.departed&&S.cells[l.dock].activeLoad!==l)ok=false;}
 for(const c of S.cells){const l=c.activeLoad,t=c.truckOut;if(!l){if(t.cargo.length||c.ship||c.cartons.length||t.loadId)ok=false;continue;}if(t.loadId!==l.id||t.cargo.some(q=>q.p.loadId!==l.id||q.p.volumeIds?.length!==6||q.p.units!==24||q.p.volumeIds.some(id=>!l.volumeIds.includes(id)))||c.cartons.some(q=>q.loadId!==l.id||!q.id.startsWith(l.id+'-V'))||c.ship&&c.ship.loadId!==l.id||t.cargo.reduce((n,q)=>n+q.p.units,0)!==l.loaded*4)ok=false;}
 return {ok,...loadTotals()};}
function renderLoads(){const q=loadTotals();$('outQueueSummary').textContent=q.queue;$('outDoneSummary').textContent=q.completed;if(deskTab!=='loads')return;$('loadScheduled').textContent=q.scheduled;$('loadQueue').textContent=q.queue;$('loadActive').textContent=q.active;$('loadLate').textContent=q.late;$('loadDone').textContent=q.completed;
 const docs=S.cells.map(c=>{const l=c.activeLoad;return '<div class="dock-tile"><strong>'+dockName(c.i)+' · '+cellName(c.i)+'</strong><span>'+ (l?l.id+' · '+l.destination:'Livre')+'</span><small>'+(l?loadState(l)+' · '+l.loaded+'/'+l.volumes+' vol.':'Aguardando atribuição')+'</small></div>';}).join('');
 if($('dockTiles').dataset.html!==docs){$('dockTiles').innerHTML=docs;$('dockTiles').dataset.html=docs;}
 const list=S.loads.slice().sort((a,b)=>Number(a.departed)-Number(b.departed)||(a.departed&&b.departed?b.departedAt-a.departedAt:((a.dock===null?1:0)-(b.dock===null?1:0)||Number(b.priority)-Number(a.priority)||a.due-b.due))).slice(0,24);const html=list.map(l=>'<article class="load-card"><div class="load-top"><div><strong>'+l.id+' · '+l.destination+'</strong><small>'+ (l.dock===null?(l.preferred===-1?'Doca automática':'Doca '+dockName(l.preferred)):'Doca '+dockName(l.dock))+' · chegada '+stamp(l.arrival)+' · meta '+stamp(l.due)+'</small></div><span class="load-state '+(l.departed?'done':S.t>l.due?'late':'')+'">'+loadState(l)+'</span></div><div class="load-progress"><i style="width:'+Math.round(100*l.loaded/l.volumes)+'%"></i></div><div class="load-counts"><span>Separados <b>'+l.picked+'/'+l.volumes+'</b></span><span>Conferidos <b>'+l.checked+'/'+l.volumes+'</b></span><span>Carregados <b>'+l.loaded+'/'+l.volumes+'</b></span></div><div class="load-bottom"><small>'+(l.departed?'Saiu '+stamp(l.departedAt)+(l.departedAt>l.due?' · atrasada':' · no prazo'):S.t>l.due?'Meta excedida':l.priority?'Prioritária':'Prazo programado')+'</small>'+(l.dock===null&&!l.departed&&isSupervisor()?'<button type="button" data-load-priority="'+l.id+'">'+(l.priority?'Retirar prioridade':'Priorizar')+'</button>':'')+'</div></article>').join('');
 if($('loadList').dataset.html!==html){$('loadList').innerHTML=html;$('loadList').dataset.html=html;}
}
function initLoadsUI(){
 $('modeObserver').addEventListener('click',()=>setMode('observer'));$('modeSupervisor').addEventListener('click',()=>setMode('supervisor'));
 $('desk-loads').addEventListener('click',()=>switchDesk('loads'));
 $('loadShortcut').addEventListener('click',()=>switchDesk('loads'));
 $('loadList').addEventListener('click',e=>{const b=e.target.closest('[data-load-priority]');if(b)priorityLoad(b.dataset.loadPriority);});
 $('loadForm').addEventListener('submit',e=>{e.preventDefault();if(!isSupervisor())return;const l=addLoad({destination:$('loadDestination').value,volumes:Number($('loadVolumes').value),arrival:Number($('loadArrival').value),deadline:Number($('loadDeadline').value),sector:Number($('loadSector').value),priority:$('loadPriority').checked,source:'manual'});$('loadFeedback').textContent=l?l.id+' criada. A portaria atribuirá uma doca elegível.':'Não foi possível criar a carga. Verifique os campos ou a fila.';updateUI();});
 updateMode();
}
