// New independent operation. Stock accounting uses N (inner packs); 1 F = 24 N.
export const F_TO_N=24, SKUS=['A01','B02','C03'];
const ORDERS=[
 {id:'DT 071',destination:'Goiânia · rota local',items:[['A01',6],['B02',8],['C03',6],['A01',8],['B02',6],['C03',4]]},
 {id:'DT 072',destination:'Anápolis · rota regional',items:[['C03',6],['A01',8],['B02',6],['C03',8],['A01',6],['B02',4]]}
];
export const TIMES={queue:2,replenish:4,pick:3,belt:3.2,conference:3,consolidate:2.5,staging:2,load:10,depart:5,arrive:4};
export const LABELS={queue:'Preparando pedido',replenish:'Reabastecendo 211',pick:'Separação unitária',belt:'Volume na esteira',conference:'Conferência cega',blocked:'Divergência · bloqueado',consolidate:'Consolidando os volumes',staging:'Palete em staging',load:'Carregando caminhão',depart:'Caminhão saindo',arrive:'Próximo caminhão',done:'Turno concluído'};
export function createState(){
 const reserve={A01:4,B02:4,C03:4},pick={A01:4,B02:8,C03:6};
 const orders=ORDERS.map(o=>({id:o.id,destination:o.destination,volumes:o.items.map(([sku,qty],i)=>({id:o.id+' · '+(i+1)+'/6',sku,qty,status:'pending'})),status:'waiting'}));
 const s={t:0,phase:'queue',elapsed:0,order:0,volume:0,reserve,pick,orders,events:[],inject:false,blocked:false,completed:0,totalInitial:sumStock(reserve,pick),replenishments:0};
 orders[0].status='active';log(s,'Turno aberto · '+orders[0].id+' liberada');return s;
}
function sumStock(reserve,pick){return SKUS.reduce((n,k)=>n+reserve[k]*F_TO_N+pick[k],0);}
export const activeOrder=s=>s.orders[s.order]??null;
export const activeVolume=s=>activeOrder(s)?.volumes[s.volume]??null;
function log(s,text){s.events.unshift({t:s.t,text});if(s.events.length>36)s.events.length=36;}
function setPhase(s,phase){s.phase=phase;s.elapsed=0;}
function nextVolume(s){const v=activeVolume(s);if(!v){setPhase(s,'consolidate');log(s,'Seis volumes aprovados · consolidação liberada');return;}
 if(s.pick[v.sku]<v.qty){if(s.reserve[v.sku]<=0){s.blocked=true;setPhase(s,'blocked');log(s,'Saldo insuficiente para '+v.sku);return;}setPhase(s,'replenish');log(s,'Reposição '+v.sku+' · 1 F do 210 para o 211');}
 else {setPhase(s,'pick');log(s,'Separando '+v.id+' · '+v.sku);}
}
function advance(s){
 const o=activeOrder(s),v=activeVolume(s);
 switch(s.phase){
  case 'queue':nextVolume(s);break;
  case 'replenish':s.reserve[v.sku]--;s.pick[v.sku]+=F_TO_N;s.replenishments++;log(s,'211 recebeu 24 N · '+v.sku);nextVolume(s);break;
  case 'pick':s.pick[v.sku]-=v.qty;v.status='picked';setPhase(s,'belt');log(s,v.id+' separado · '+v.qty+' N');break;
  case 'belt':setPhase(s,'conference');break;
  case 'conference':
   if(s.inject){s.inject=false;s.blocked=true;v.status='blocked';setPhase(s,'blocked');log(s,'Divergência detectada · '+v.id+' retido');break;}
   v.status='checked';log(s,v.id+' conferido e aprovado');s.volume++;nextVolume(s);break;
  case 'consolidate':if(o.volumes.some(v=>v.status!=='checked'))throw Error('Consolidação sem conferência');o.volumes.forEach(v=>v.status='staged');o.status='staging';setPhase(s,'staging');log(s,o.id+' consolidada · 1 palete de 6 volumes');break;
  case 'staging':setPhase(s,'load');log(s,'Empilhadeira iniciou carregamento de '+o.id);break;
  case 'load':if(o.volumes.some(v=>v.status!=='staged'))throw Error('Embarque sem staging');o.volumes.forEach(v=>v.status='loaded');o.status='loaded';setPhase(s,'depart');log(s,o.id+' carregada · conferência completa');break;
  case 'depart':o.volumes.forEach(v=>v.status='shipped');o.status='shipped';s.completed++;log(s,o.id+' expedida');if(s.order+1>=s.orders.length){setPhase(s,'done');break;}s.order++;s.volume=0;setPhase(s,'arrive');break;
  case 'arrive':activeOrder(s).status='active';setPhase(s,'queue');log(s,activeOrder(s).id+' liberada');break;
 }
}
export function step(s,dt){if(!Number.isFinite(dt)||dt<0)throw Error('Tempo inválido');let remaining=dt,guard=0;while(remaining>1e-8&&s.phase!=='done'&&s.phase!=='blocked'&&guard++<1000){const duration=TIMES[s.phase],use=Math.min(remaining,duration-s.elapsed);s.elapsed+=use;s.t+=use;remaining-=use;if(s.elapsed>=duration-1e-8)advance(s);}return s;}
export function markDivergence(s){if(s.phase==='done'||s.phase==='blocked')return false;s.inject=true;log(s,'Teste solicitado: divergência na próxima conferência');return true;}
export function recheck(s){const v=activeVolume(s);if(s.phase!=='blocked'||!v||v.status!=='blocked')return false;v.status='picked';s.blocked=false;setPhase(s,'conference');log(s,'Contagem corrigida e reconferência iniciada');return true;}
export function snapshot(s){const v=s.orders.flatMap(o=>o.volumes),allocated=v.filter(x=>x.status!=='pending').reduce((n,x)=>n+x.qty,0);return {total:v.length,picked:v.filter(x=>x.status!=='pending').length,checked:v.filter(x=>['checked','staged','loaded','shipped'].includes(x.status)).length,staged:v.filter(x=>x.status==='staged').length,loaded:v.filter(x=>['loaded','shipped'].includes(x.status)).length,shipped:s.completed,stock:sumStock(s.reserve,s.pick),allocated,balanced:sumStock(s.reserve,s.pick)+allocated===s.totalInitial,phase:s.phase,order:activeOrder(s)?.id,volume:activeVolume(s)?.id,progress:TIMES[s.phase]?Math.min(1,s.elapsed/TIMES[s.phase]):0};}
