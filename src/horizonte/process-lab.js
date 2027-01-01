// V15: deterministic discrete-event work study, separate from the production WMS.
// All durations and staffing are scenario assumptions, not measured productivity.
const bounded=(v,lo,hi,def,integer=false)=>{v=Number(v??def);if(!Number.isFinite(v))v=def;v=Math.max(lo,Math.min(hi,v));return integer?Math.round(v):v};
export const labDefaults=Object.freeze({orders:30,lines:6,units:4,pickers:3,checkers:2,packers:1,totes:8,arrivalGap:12,pickSeconds:3,countSeconds:1,scanSeconds:2,regroupSeconds:2.2,transferSeconds:1.2,sortSeconds:.6,packSeconds:18,walkMeters:18,walkSpeed:1.2,returnSeconds:15,recountEvery:10,recountSeconds:30});
export function labParameters(p={}){
 const range={orders:[1,500],lines:[1,50],units:[1,100],pickers:[1,12],checkers:[1,12],packers:[1,12],totes:[1,100],arrivalGap:[0,300],pickSeconds:[.1,60],countSeconds:[.1,60],scanSeconds:[.1,60],regroupSeconds:[0,60],transferSeconds:[.1,60],sortSeconds:[0,60],packSeconds:[1,300],walkMeters:[0,500],walkSpeed:[.2,3],returnSeconds:[0,600],recountEvery:[0,500],recountSeconds:[0,300]};
 return Object.fromEntries(Object.entries(range).map(([k,[lo,hi]])=>[k,bounded(p[k],lo,hi,labDefaults[k],['orders','lines','units','pickers','checkers','packers','totes','recountEvery'].includes(k))]));
}
const stageNames=['Separação','Conferência cega','Fechamento'];
const percentile=(values,p)=>[...values].sort((a,b)=>a-b)[Math.max(0,Math.ceil(values.length*p)-1)]??0;
export function simulateFlow(input={},method='traditional'){
 const p=labParameters(input),intermediate=method==='intermediate',units=p.lines*p.units;
 const stations=[p.pickers,p.checkers,p.packers].map((capacity,i)=>({name:stageNames[i],capacity,busy:0,work:0,peakQueue:0,queue:[],wait:0}));
 const orders=Array.from({length:p.orders},(_,i)=>({id:i+1,arrival:i*p.arrivalGap,recount:p.recountEvery>0&&(i+1)%p.recountEvery===0,steps:[],completed:null}));
 // Shared event stream: arrivals, task completions, and return of empty reusable totes.
 const events=orders.map(o=>({at:o.arrival,kind:'arrival',o}));let freeTotes=p.totes,peakTotes=0,peakToteQueue=0,toteWait=0,returns=0,done=0,now=0;
 const durations=o=>[units*(p.pickSeconds+(intermediate?p.sortSeconds:0))+p.walkMeters/p.walkSpeed,
  p.lines*p.scanSeconds+units*(p.countSeconds+p.transferSeconds+(intermediate?0:2*p.regroupSeconds))+(o.recount?p.recountSeconds:0),p.packSeconds];
 function schedule(e){events.push(e)}
 function dispatch(){
  for(let i=0;i<stations.length;i++){
   const st=stations[i];
   while(st.queue.length&&st.busy<st.capacity&&(!intermediate||i!==0||freeTotes>0)){
    const o=st.queue.shift(),ready=i===0?o.arrival:o.steps[i-1].end,seconds=durations(o)[i];
    if(intermediate&&i===0){freeTotes--;peakTotes=Math.max(peakTotes,p.totes-freeTotes)}
    st.wait+=now-ready;st.busy++;st.work+=seconds;
    o.steps.push({stage:st.name,start:now,end:now+seconds,wait:now-ready});schedule({at:now+seconds,kind:'finish',i,o});
   }
   st.peakQueue=Math.max(st.peakQueue,st.queue.length);
  }
  if(intermediate&&freeTotes===0)peakToteQueue=Math.max(peakToteQueue,stations[0].queue.length);
 }
 // Integrate time with an available picker blocked only by the tote pool.
 while(events.length){
  events.sort((a,b)=>a.at-b.at);const next=events[0].at;
  if(intermediate&&freeTotes===0&&stations[0].busy<stations[0].capacity&&stations[0].queue.length)toteWait+=(next-now)*Math.min(stations[0].capacity-stations[0].busy,stations[0].queue.length);
  now=next;const due=[];while(events.length&&events[0].at===now)due.push(events.shift());
  for(const e of due){
   if(e.kind==='arrival')stations[0].queue.push(e.o);
   else if(e.kind==='return'){freeTotes++;returns++}
   else {stations[e.i].busy--;if(intermediate&&e.i===1)schedule({at:now+p.returnSeconds,kind:'return'});if(e.i===2){e.o.completed=now;done++}else stations[e.i+1].queue.push(e.o)}
  }
  dispatch();
 }
 const makespan=Math.max(...orders.map(o=>o.completed)),cycles=orders.map(o=>o.completed-o.arrival);
 const stages=stations.map(({name,capacity,work,peakQueue,wait})=>({name,capacity,work,peakQueue,averageWait:wait/p.orders,utilization:work/(capacity*makespan)}));
 const bottleneck=[...stages].sort((a,b)=>b.utilization-a.utilization)[0];
 return {method,parameters:p,orders,done,makespan,units:p.orders*units,scans:p.orders*p.lines,recounts:orders.filter(o=>o.recount).length,touches:p.orders*units*(intermediate?2:4),walk:p.orders*p.walkMeters,workSeconds:stages.reduce((n,s)=>n+s.work,0),avgCycle:cycles.reduce((n,x)=>n+x,0)/p.orders,p90:percentile(cycles,.9),throughput:p.orders*3600/makespan,stages,bottleneck:bottleneck.name,totes:{peak:peakTotes,peakQueue:peakToteQueue,blockedWorkerSeconds:toteWait,returned:returns,free:intermediate?freeTotes:0}};
}
export function compareFlow(input={}){
 const traditional=simulateFlow(input,'traditional'),intermediate=simulateFlow(input,'intermediate');
 return {traditional,intermediate,savings:traditional.makespan-intermediate.makespan,percent:100*(traditional.makespan-intermediate.makespan)/traditional.makespan,effortSavings:traditional.workSeconds-intermediate.workSeconds};
}
// Measure observed queue/lead time rather than invented estimates in the live WMS.
export function liveProcessMetrics(w){
 const cells=w.cells.map(c=>{
  const orders=w.orders.filter(o=>o.sku===c.sku),queued=orders.filter(o=>o.status==='fila'&&o.arrival<=w.time),released=orders.filter(o=>o.checkedAt!==null&&o.checkedQty===o.qty),holds=orders.filter(o=>o.status==='divergência');
  const buffer=orders.filter(o=>o.status==='liberado').length,active=!!c.active,paused=w.supervisor.pausedCells.includes(c.id),pick=c.lots.filter(l=>l.quality==='livre').reduce((n,l)=>n+l.pick,0);
  const reserve=c.lots.filter(l=>l.quality==='livre').reduce((n,l)=>n+l.reserve,0),quarantine=c.lots.filter(l=>l.quality!=='livre').reduce((n,l)=>n+l.reserve,0);
  const oldest=queued.length?Math.max(...queued.map(o=>Math.max(0,w.time-o.arrival))):0;
  const cycles=released.map(o=>Math.max(0,o.checkedAt-o.arrival));
  return {id:c.id,sku:c.sku,queued:queued.length,oldest,buffer,holds:holds.length,active,paused,pick,reserve,quarantine,released:released.length,p90:cycles.length?percentile(cycles,.9):null,reason:holds.length?'Divergência':paused?'Célula suspensa':queued.length&&pick<3&&!active?'Picking sem saldo':queued.length&&buffer>=5?'Buffer cheio':queued.length&&!w.supervisor.auto?'Alocação suspensa':queued.length?'Fila de pedidos':buffer?'Aguardando coleta':active?'Em operação':'Sem espera'};
 });
 const priority=c=>c.holds?5:c.paused&&c.queued?4:c.queued&&c.pick<3&&!c.active?3:c.queued?2:c.buffer?1:0;
 cells.sort((a,b)=>priority(b)-priority(a)||b.oldest-a.oldest||b.buffer-a.buffer);
 return {cells,queued:cells.reduce((n,c)=>n+c.queued,0),holds:cells.reduce((n,c)=>n+c.holds,0),buffer:cells.reduce((n,c)=>n+c.buffer,0),oldest:Math.max(0,...cells.map(c=>c.oldest)),top:cells.find(c=>priority(c)>0)??null};
}
