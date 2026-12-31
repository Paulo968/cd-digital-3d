// Deterministic weighted routing, including endpoints on the inside of edges.
import {roads,access,distanceToSegment,plot} from './geography.js';
import {corridors,world} from './cd-layout.js';
import {lotRows} from './urban-data.js';
import {makeLot} from './urban.js';
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const key=p=>p.map(v=>Math.round(v*1e5)/1e5).join(',');
export function projection(p,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1)));return {t,p:[a[0]+dx*t,a[1]+dy*t]}}
export function shortest(edges,from,to){
 const graph=new Map(),nodes=new Map();
 const add=(a,b)=>{const ka=key(a),kb=key(b);if(ka===kb)return;nodes.set(ka,a);nodes.set(kb,b);if(!graph.has(ka))graph.set(ka,[]);if(!graph.has(kb))graph.set(kb,[]);const n=dist(a,b);graph.get(ka).push([kb,n]);graph.get(kb).push([ka,n])};
 for(const [a,b] of edges){const mid=[from,to].map(p=>({p,t:projection(p,a,b).t})).filter(v=>v.t>1e-7&&v.t<1-1e-7&&distanceToSegment(...v.p,a,b)<1e-5).sort((a,b)=>a.t-b.t);let last=a;for(const m of mid){add(last,m.p);last=m.p}add(last,b)}
 const s=key(from),t=key(to);if(s===t)return [from];if(!graph.has(s)||!graph.has(t))return null;
 const d=new Map([[s,0]]),prev=new Map(),q=[[0,s]];
 while(q.length){q.sort((a,b)=>b[0]-a[0]);const [cost,k]=q.pop();if(cost>d.get(k))continue;if(k===t){const path=[];let v=t;while(v!==undefined){path.push(nodes.get(v));v=prev.get(v)}return path.reverse()}for(const [v,w] of graph.get(k)||[]){const next=cost+w;if(next<(d.get(v)??Infinity)){d.set(v,next);prev.set(v,k);q.push([next,v])}}}return null;
}
export const cdPath=(a,b)=>shortest(corridors.map(e=>[e.a,e.b]),a,b);
const roadEdges=roads.filter(r=>r.kind>=1).flatMap(r=>r.points.slice(1).map((p,i)=>[r.points[i],p]));
const snap=(p,edges)=>edges.map(e=>({p:projection(p,...e).p,e})).reduce((a,b)=>dist(p,b.p)<dist(p,a.p)?b:a);
const start=snap(access[0],roadEdges).p;
const markets=lotRows.map(makeLot).filter(l=>l.kind==='mercado').sort((a,b)=>dist([a.roadX,a.roadY],[plot.x,plot.y])-dist([b.roadX,b.roadY],[plot.x,plot.y]));
// Route only on mapped shared road vertices; never add imaginary river crossings.
let delivery;
export const marketRoutes=[];
for(const m of markets){const road=roads[m.roadId],edges=road.points.slice(1).map((p,i)=>[road.points[i],p]),dest=snap([m.roadX,m.roadY],edges).p;const route=shortest(roadEdges,start,dest);if(route){const result={market:m,route:[access[1],...route],destination:dest,distance:route.slice(1).reduce((n,p,i)=>n+dist(route[i],p),0)+dist(...access)};marketRoutes.push(result);if(!delivery)delivery=result;}}
if(!delivery)throw new Error('No mapped market route from CD');
export const marketDelivery=delivery;
