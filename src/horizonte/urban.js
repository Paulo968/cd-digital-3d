// Original fictional building lots anchored to the mapped road network.
// The footprints, roads, and sprite pivots share the same world metres.
import {roads,parks,plot,access,towns,halfRiver,widthOf,nearbyRoadSegments,riverDistance,inLot,hash,cellRange,cellKey,project,distanceToSegment} from './geography.js';
export const styles=Object.freeze([
 {name:'Casa Ipê',w:8,d:10,h:5.4,kind:'residencial'},
 {name:'Casa Goiaba',w:9,d:10,h:5.4,kind:'residencial'},
 {name:'Casa Azul',w:8,d:9,h:5.4,kind:'residencial'},
 {name:'Casa Varanda',w:10,d:11,h:5.4,kind:'residencial'},
 {name:'Sobrado',w:9,d:11,h:7.9,kind:'residencial'},
 {name:'Comércio',w:11,d:10,h:5.0,kind:'comércio'},
 {name:'Mercado',w:14,d:12,h:5.4,kind:'mercado'},
 {name:'Edifício',w:10,d:12,h:7.5,kind:'residencial'}
]);
const SZ=64,TAU=2*Math.PI, PAD=.65;
const round=n=>Math.round(n*10)/10;
export function makeLot(row){
 const [id,hx,hy,turn,style,roadId,roadX,roadY,rear=0]=row, s=styles[style],a=turn*Math.PI/4,c=Math.cos(a),v=Math.sin(a),w=s.w+5.6,d=s.d+7.4+rear,x=hx-v*rear/2,y=hy+c*rear/2;
 return {id,x,y,hx,hy,rear,turn,style,roadId,roadX,roadY,w,d,c,s:v,houseW:s.w+.8,houseD:s.d+(style===3||style===4||style===5||style===6?2.5:.8),kind:s.kind,px:project(hx,hy)[0],py:project(hx,hy)[1]};
}
export function local(l,x,y){return [l.x+l.c*x-l.s*y,l.y+l.s*x+l.c*y]}
export function corners(l,pad=0){const w=l.w/2+pad,d=l.d/2+pad;return [[-w,-d],[w,-d],[w,d],[-w,d]].map(([x,y])=>local(l,x,y))}
const rectOf=p=>({x0:Math.min(...p.map(v=>v[0])),x1:Math.max(...p.map(v=>v[0])),y0:Math.min(...p.map(v=>v[1])),y1:Math.max(...p.map(v=>v[1]))});
function boxOf(l,pad=0){return rectOf(corners(l,pad))}
function inverse(l,p){const x=p[0]-l.x,y=p[1]-l.y;return [x*l.c+y*l.s,-x*l.s+y*l.c]}
export function contains(l,x,y,pad=0){const [u,v]=inverse(l,[x,y]);return Math.abs(u)<=l.w/2+pad&&Math.abs(v)<=l.d/2+pad}
export function crosses(l,a,b,pad=0){const p=inverse(l,a),q=inverse(l,b);let lo=0,hi=1;for(let i=0;i<2;i++){const r=(i?l.d:l.w)/2+pad,v=q[i]-p[i];if(Math.abs(v)<1e-9){if(Math.abs(p[i])>r)return false;continue}const m=(-r-p[i])/v,n=(r-p[i])/v;lo=Math.max(lo,Math.min(m,n));hi=Math.min(hi,Math.max(m,n));if(lo>hi)return false}return true}
export function overlap(a,b,pad=0){const delta=[b.x-a.x,b.y-a.y],axes=[[a.c,a.s],[-a.s,a.c],[b.c,b.s],[-b.s,b.c]];for(const [x,y] of axes){const extent=l=>Math.abs(x*l.c+y*l.s)*(l.w/2+pad)+Math.abs(-x*l.s+y*l.c)*(l.d/2+pad);if(Math.abs(delta[0]*x+delta[1]*y)>extent(a)+extent(b))return false}return true}
function polygonContains(poly,x,y){let inside=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [a,b]=poly[i],[c,d]=poly[j];if((b>y)!=(d>y)&&x<(c-a)*(y-b)/(d-b)+a)inside=!inside}return inside}
const parkIndex=parks.map(p=>({p,r:rectOf(p)}));
function intersectsPark(l){const r=boxOf(l);return parkIndex.some(({p,r:b})=>r.x1>=b.x0&&r.x0<=b.x1&&r.y1>=b.y0&&r.y0<=b.y1&&(corners(l).some(([x,y])=>polygonContains(p,x,y))||p.some(([x,y])=>contains(l,x,y))||p.some((a,i)=>crosses(l,a,p[(i+1)%p.length]))))}
export function validTerrain(l){const radius=Math.hypot(l.w,l.d)/2+2;if(inLot(l.x,l.y,radius)||riverDistance(l.x,l.y,120)<halfRiver+radius+6||access.slice(1).some((b,i)=>crosses(l,access[i],b,8)))return false;
 const r=boxOf(l,14);return !nearbyRoadSegments(r).some(s=>crosses(l,...s.points,widthOf(s.kind)/2+1.9))&&!intersectsPark(l)}
export function indexLots(rows){const lots=rows.map(makeLot),grid=new Map();for(const lot of lots){for(const [x,y] of cellRange(boxOf(lot),SZ)){const k=cellKey(x,y);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(lot)}}const query=r=>{const set=new Set();for(const [x,y] of cellRange(r,SZ))for(const l of grid.get(cellKey(x,y))||[])set.add(l);return [...set]};return {lots,query,at:(x,y,pad=0)=>query({x0:x-pad,y0:y-pad,x1:x+pad,y1:y+pad}).find(l=>contains(l,x,y,pad))}}
function chooseStyle(road,id,k,side,x,y){const d=Math.min(...Object.values(towns).map(t=>Math.hypot(x-t[0],y-t[1]))),r=hash(id,k,side+71);
 if(road.kind>=2&&d<1400&&r<.25)return r<.035?6:5;
 if(d<850&&r>.90)return r>.98?7:4;
 return Math.min(4,Math.floor(hash(id,k,side+81)*5));
}
export function generateLots(){
 const accepted=[],grid=new Map();
 // Arterial priority creates commercial strips before residential infill.
 for(const road of [...roads].sort((a,b)=>b.kind-a.kind||a.id-b.id)){
  if(road.bridge||road.kind===0||road.kind===4)continue;
  const pts=road.points, lengths=pts.slice(1).map((p,i)=>Math.hypot(p[0]-pts[i][0],p[1]-pts[i][1])), total=lengths.reduce((n,v)=>n+v,0);
  if(total<16)continue;
  const count=Math.max(1,Math.floor(total/18.5)),step=total/count;
  let i=0,along=0;
  for(let k=0;k<count;k++){const dist=(k+.5)*step;while(i<lengths.length-1&&along+lengths[i]<dist){along+=lengths[i++]}const len=lengths[i];if(len<.01)continue;const a=pts[i],b=pts[i+1],dx=(b[0]-a[0])/len,dy=(b[1]-a[1])/len,t=(dist-along)/len,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;
   const townDist=Math.min(...Object.values(towns).map(t=>Math.hypot(x-t[0],y-t[1])));
   if(townDist>2500)continue;
   // Leave intentional gaps in fringe streets, while filling downtown blocks.
   const density=townDist<900?.98:townDist<1700?.87:townDist<2100?.65:.32;
   for(const side of [-1,1]){
    if(hash(road.id,k,side+51)>density)continue;
    const style=chooseStyle(road,road.id,k,side,x,y),s=styles[style],nx=-dy*side,ny=dx*side;
    // Local +Y points away from the street; facade faces local -Y.
    const angle=Math.atan2(-nx,ny),turn=((Math.round(angle/(TAU/8))%8)+8)%8;
    const tA=turn*TAU/8,c=Math.cos(tA),sn=Math.sin(tA),w=s.w+5.6,d=s.d+7.4;
    const reach=Math.abs(nx*c+ny*sn)*w/2+Math.abs(-nx*sn+ny*c)*d/2;
    const offset=widthOf(road.kind)/2+reach+2.8;
    const row=[accepted.length,round(x+nx*offset),round(y+ny*offset),turn,style,road.id,round(x),round(y)],lot=makeLot(row);
    if(!validTerrain(lot))continue;
    const cells=cellRange(boxOf(lot,PAD),SZ);
    if(cells.some(([x,y])=>(grid.get(cellKey(x,y))||[]).some(other=>overlap(lot,other,PAD))))continue;
    accepted.push(row);for(const [x,y] of cells){const key=cellKey(x,y);if(!grid.has(key))grid.set(key,[]);grid.get(key).push(lot)}
   }
  }
 }
 // Extend yards behind homes into available block interiors, keeping the exact
 // original house pivot and street access. Recheck the full expanded lot.
 for(const row of accepted){if(styles[row[4]].kind!=='residencial')continue;
  for(const rear of (hash(row[0],190,51)>.45?[14,10,6,3]:[9,6,3])){
   const expanded=makeLot([...row,rear]),cells=cellRange(boxOf(expanded,PAD),SZ);
   if(!validTerrain(expanded)||cells.some(([x,y])=>(grid.get(cellKey(x,y))||[]).some(other=>other.id!==expanded.id&&overlap(expanded,other,PAD))))continue;
   row.push(rear);for(const [x,y] of cells){const key=cellKey(x,y);if(!grid.has(key))grid.set(key,[]);grid.get(key).push(expanded)}break
  }
 }
 return accepted;
}
