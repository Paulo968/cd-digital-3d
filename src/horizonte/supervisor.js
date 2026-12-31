// Supervisor commands change scheduling, never bypass stock or independent count.
export function command(s,action,value){
 const c=s.supervisor,o=s.orders.find(o=>o.id===value);
 let msg='';
 if(action==='auto'){c.auto=!!value;msg=c.auto?'Alocação automática retomada':'Novas alocações suspensas'}
 else if(action==='priority'&&o?.status==='fila'){o.priority=o.priority==='urgente'?'normal':'urgente';msg=o.id+' · '+o.priority}
 else if(action==='cell'&&s.cells.some(x=>x.id===value)){const i=c.pausedCells.indexOf(value);if(i>=0)c.pausedCells.splice(i,1);else c.pausedCells.push(value);msg=value+' · '+(i>=0?'retomada':'pausa após tarefa')}
 else if(action==='threshold'&&[3,6].includes(Number(value))){c.threshold=Number(value);msg='Gatilho de reposição '+value+' caixas'}
 else if(action==='inject'&&o&&['fila','reservado','separando','conferindo','conferindo caixas'].includes(o.status)&&!c.holds.includes(value)){c.holds.push(value);msg='Divergência programada '+value}
 else if(action==='recount'&&o?.status==='divergência'){const l=s.cells.find(x=>x.id===o.cell)?.lots.find(x=>x.id===o.lot);if(!l||l.staged<o.qty)return false;o.checkedQty=o.qty;o.checkedAt=s.time;o.status='liberado';c.holds=c.holds.filter(x=>x!==value);msg='Recontagem simulada confirmada '+value}
 else return false;
 c.audit.push({time:s.time,msg});if(c.audit.length>100)c.audit.shift();
 return true;
}
export function supervisorMetrics(s){
 const finished=s.orders.filter(o=>o.stagedAt!==null&&o.checkedQty===o.qty),waits=s.orders.filter(o=>o.assignedAt!==null).map(o=>o.assignedAt-o.arrival);
 return {released:finished.length,rate:s.time?finished.reduce((n,o)=>n+o.qty,0)*3600/s.time:0,avgQueue:waits.length?waits.reduce((a,b)=>a+b,0)/waits.length:0,avgCycle:finished.length?finished.reduce((n,o)=>n+o.stagedAt-o.assignedAt,0)/finished.length:0,utilization:s.cells.filter(c=>c.active).length/s.cells.length,divergences:s.orders.filter(o=>o.status==='divergência').length,paused:s.supervisor.pausedCells.length};
}
// Explicit, configurable time-study assumptions; same demand and independent blind count.
export function flowStudy({orders=30,lines=6,units=4,pickSeconds=3,scanSeconds=2,reorderSeconds=2.2,transferSeconds=1.2,sortSeconds=.6,walkMeters=18,walkSpeed=1.2}={}){
 orders=Math.max(1,Math.min(500,Math.round(orders)));lines=Math.max(1,Math.min(50,Math.round(lines)));units=Math.max(1,Math.min(100,Math.round(units)));
 const pieces=orders*lines*units,scans=orders*lines,walk=orders*walkMeters,base=pieces*pickSeconds+scans*scanSeconds+walk/walkSpeed;
 const traditional={seconds:base+pieces*(2*reorderSeconds+transferSeconds),touches:pieces*4,scans,walk};
 const intermediate={seconds:base+pieces*(transferSeconds+sortSeconds),touches:pieces*2,scans,walk};
 return {orders,lines,units,pieces,traditional,intermediate,savings:traditional.seconds-intermediate.seconds,percent:100*(traditional.seconds-intermediate.seconds)/traditional.seconds};
}
