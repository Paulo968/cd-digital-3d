// Original fictional distribution centre. Coordinates are metres relative to plot centre.
// This is game geometry, not a construction or workplace safety plan.
import {plot} from './geography.js';
export const building=Object.freeze({x0:-125,x1:125,y0:-80,y1:80,wall:0.35,eave:11.5,ridge:14,area:40000});
export const parcel=Object.freeze({x0:-175,x1:175,y0:-130,y1:130});
export const sectors=Object.freeze([
 {id:'recebimento',name:'Recebimento',x0:-123,x1:-53,y0:-78,y1:-51,color:'#819b9e',desc:'12 docas de entrada e posições de descarga.'},
 {id:'qualidade',name:'Qualidade',x0:-51,x1:-19,y0:-78,y1:-51,color:'#d4b77c',desc:'Zona de inspeção e quarentena, separada do estoque livre.'},
 {id:'apoio',name:'Apoio operacional',x0:-17,x1:17,y0:-78,y1:-51,color:'#a8b7a3',desc:'Espaço para equipamentos, recarga e apoio.'},
 {id:'pulmao',name:'Pulmão de expedição',x0:19,x1:51,y0:-78,y1:-51,color:'#c2b8a3',desc:'Área de consolidação antes da doca.'},
 {id:'expedicao',name:'Expedição',x0:53,x1:123,y0:-78,y1:-51,color:'#c1a47c',desc:'12 docas de saída e preparação de cargas.'},
 {id:'caixas',name:'Picking de caixas',x0:-111,x1:42,y0:-40,y1:4,color:'#aeb9ab',desc:'Porta-paletes com posições de picking no piso e reserva aérea.'},
 {id:'aereo',name:'Armazenagem aérea',x0:-111,x1:42,y0:14,y1:70,color:'#a6b1ad',desc:'Porta-paletes de cinco níveis; posições endereçadas.'},
 {id:'conferencia',name:'Conferência e embalagem',x0:54,x1:112,y0:-40,y1:4,color:'#bec6a2',desc:'20 bancadas preparadas para conferência cega, fechamento e etiquetagem.'},
 {id:'flow',name:'Flow Rack · unitário',x0:54,x1:112,y0:14,y1:70,color:'#a5bcb3',desc:'Estantes de gravidade para separação por SKU e reabastecimento.'}
]);
export const sectorById=Object.fromEntries(sectors.map(s=>[s.id,s]));
export const world=(x,y)=>[x+plot.x,y+plot.y];
export const local=(x,y)=>[x-plot.x,y-plot.y];
export const area=r=>(r.x1-r.x0)*(r.y1-r.y0);
export const inside=(r,x,y,pad=0)=>x>=r.x0-pad&&x<=r.x1+pad&&y>=r.y0-pad&&y<=r.y1+pad;
export const sectorAt=(x,y)=>sectors.find(s=>inside(s,x,y));
export const intersects=(a,b,pad=0)=>a.x0<b.x1+pad&&a.x1>b.x0-pad&&a.y0<b.y1+pad&&a.y1>b.y0-pad;
export function box(id,type,x,y,w,d,extra={}){return {id,type,x,y,w,d,x0:x-w/2,x1:x+w/2,y0:y-d/2,y1:y+d/2,...extra}}
export const docks=[];
for(const [kind,first] of [['recebimento',-118.5],['expedicao',56.9]])for(let i=0;i<12;i++){
 const x=Math.round((first+i*5.6)*10)/10;
 docks.push({id:(kind==='recebimento'?'R':'E')+String(i+1).padStart(2,'0'),kind,x,y:-80,width:3.4,doorHeight:4.6,staging:[x,-70],yard:[x,-103]});
}
// Five physical levels (ground + four beams), two 1.2 m pallets per side per bay.
export const racks=[],slots=[];
const rowXs=Array.from({length:20},(_,i)=>-109+i*7.8);
for(const [zone,y0,count] of [['caixas',-39.1,15],['aereo',15.0,19]])for(let i=0;i<rowXs.length;i++)for(let j=0;j<count;j++){
 const x=rowXs[i],y=y0+1.4+j*2.8,id=(zone==='aereo'?'A':'C')+String(i+1).padStart(2,'0')+'-'+String(j+1).padStart(2,'0');
 racks.push(box(id,'rack',x,y,2.6,2.8,{zone,row:i+1,bay:j+1,levels:5}));
 for(let level=0;level<5;level++)for(let side=0;side<2;side++)for(let pos=0;pos<2;pos++)slots.push({id:id+'-'+(side?'D':'E')+'-'+(level+1)+'-'+(pos+1),rackId:id,level,side,pos,x:x+(side?.65:-.65),y:y+(pos?.65:-.65),z:level*1.85,kind:zone==='caixas'&&level===0?'picking-caixa':'reserva'});
}
export const flows=[];
for(let i=0;i<7;i++)for(let j=0;j<16;j++){
 const x=56.6+i*8.1,y=16.5+j*3.15,id='F'+String(i+1).padStart(2,'0')+'-'+String(j+1).padStart(2,'0');
 // 3 levels, four lanes/level, replenishment from the opposite face.
 flows.push(box(id,'flow',x,y,3.4,2.8,{zone:'flow',lanes:12}));
}
export const benches=[];
for(let j=0;j<4;j++)for(let i=0;i<5;i++){
 const x=58.5+i*11.5,y=-34+j*10;
 benches.push(box('B'+String(j*5+i+1).padStart(2,'0'),'bench',x,y,4.2,2.25,{zone:'conferencia'}))
}
// Marked physical staging cells, kept free of the continuous main corridors.
export const staging=[];
for(const d of docks)for(let row=0;row<3;row++)for(let col=0;col<2;col++){
 staging.push(box(d.id+'-P'+(row*2+col+1),'staging',d.x+(col?2:-2),-73+row*4.2,1.2,1,{zone:d.kind,dock:d.id}))
}
for(const [zone,x0,cols] of [['qualidade',-47,5],['pulmao',23,5]])for(let j=0;j<4;j++)for(let i=0;i<cols;i++)staging.push(box(zone+'-'+(j*cols+i+1),'staging',x0+i*5,-74+j*5,1.2,1,{zone}));
export const obstacles=Object.freeze([...racks,...flows,...benches]);
export const capacity=Object.freeze({docks:docks.length,inbound:docks.filter(d=>d.kind==='recebimento').length,outbound:docks.filter(d=>d.kind==='expedicao').length,bays:racks.length,palletSlots:slots.length,flowModules:flows.length,flowLanes:flows.reduce((n,f)=>n+f.lanes,0),benches:benches.length,staging:staging.length});
// Continuous centreline network. Aisle clearance is verified against the physical rack/bench footprints.
// Future vehicle path planner can attach service targets to these nodes; no movement is simulated here.
const xs=[-118,...rowXs.slice(0,-1).map((x,i)=>(x+rowXs[i+1])/2),47.8,118];
const flowAisles=Array.from({length:6},(_,i)=>56.6+(i+.5)*8.1);
const benchAisles=Array.from({length:4},(_,i)=>58.5+(i+.5)*11.5);
const ys=[-46,9,75];
const allX=[...new Set([...xs,...flowAisles,...benchAisles,...docks.map(d=>d.x)])].sort((a,b)=>a-b);
export const corridors=[];
const add=(a,b,kind)=>{if(Math.hypot(a[0]-b[0],a[1]-b[1])>1e-5)corridors.push({a,b,kind})};
for(const y of ys)for(let i=1;i<allX.length;i++)add([allX[i-1],y],[allX[i],y],'cross');
for(const x of xs){add([x,-46],[x,9],'aisle');add([x,9],[x,75],'aisle')}
for(const x of flowAisles)add([x,9],[x,75],'flow');
for(const x of benchAisles)add([x,-46],[x,9],'conference');
for(const d of docks)add([d.x,-46],[d.x,-77.5],'dock');
export const aisleClearance=1.3; // half-width of this illustrative centreline envelope, not safety certification.
export function segmentBlocked(a,b,r,pad=0){const x0=r.x0-pad,x1=r.x1+pad,y0=r.y0-pad,y1=r.y1+pad;let lo=0,hi=1;for(const [p,q,min,max] of [[a[0],b[0],x0,x1],[a[1],b[1],y0,y1]]){const d=q-p;if(Math.abs(d)<1e-10){if(p<min||p>max)return false;continue}const t=(min-p)/d,u=(max-p)/d;lo=Math.max(lo,Math.min(t,u));hi=Math.min(hi,Math.max(t,u));if(hi<lo)return false}return true}
// Count graph nodes and edges using numeric coordinate keys; all intersections are explicit.
export const graphNodes=()=>new Set(corridors.flatMap(e=>[e.a.join(','),e.b.join(',')]));
