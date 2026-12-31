// Horizonte: foundation, metres in a local east/north frame. No legacy renderer.
import { GEO } from '../city-geo.js';
export const CHUNK = 512;
export const SCALE_MIN = .022, SCALE_MAX = 12;
export const bounds = GEO.bounds;
export const towns = GEO.towns;
export const halfRiver = 25;
export const plot = Object.freeze({x:2368,y:-1042,width:250,depth:160,area:40000,lotWidth:350,lotDepth:260});
// A new fictitious site was chosen clear of mapped roads. Access meets an existing arterial.
export const access = [[2274.281809613572,-1224.9736098020735],[2301.4,plot.y-plot.lotDepth/2]];
const points = a => Array.from({length:a.length/2},(_,i)=>[a[i*2],a[i*2+1]]);
export const river = points(GEO.river);
export const parks = GEO.parks.map(points);
export const roads = GEO.roads.map(([kind,bridge,flat],id)=>({id,kind,bridge:!!bridge,points:points(flat)}));
export const widthOf = kind => [3,7,10,13,16][kind];
export const clamp = (x,a,b)=>Math.min(b,Math.max(a,x));
export function hash(x,y,s=0){let h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(s+53,1274126177);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296}
const smooth=t=>t*t*(3-2*t), lerp=(a,b,t)=>a+(b-a)*t;
export function noise(x,y,w,seed=0){x/=w;y/=w;const a=Math.floor(x),b=Math.floor(y),u=smooth(x-a),v=smooth(y-b);return lerp(lerp(hash(a,b,seed),hash(a+1,b,seed),u),lerp(hash(a,b+1,seed),hash(a+1,b+1,seed),u),v)}
export function distanceToSegment(x,y,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],t=clamp(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(x-a[0]-dx*t,y-a[1]-dy*t)}
export const cellKey = (x,y)=>x+','+y;
export function cellRange(rect,size=CHUNK){const out=[];for(let y=Math.floor(rect.y0/size);y<=Math.floor(rect.y1/size);y++)for(let x=Math.floor(rect.x0/size);x<=Math.floor(rect.x1/size);x++)out.push([x,y]);return out}
function makeIndex(items, size=256){const index=new Map();for(const item of items){const p=item.points;const r={x0:Math.min(...p.map(v=>v[0])),y0:Math.min(...p.map(v=>v[1])),x1:Math.max(...p.map(v=>v[0])),y1:Math.max(...p.map(v=>v[1]))};for(const [x,y] of cellRange(r,size)){const k=cellKey(x,y);if(!index.has(k))index.set(k,[]);index.get(k).push(item)}}return rect=>{const found=new Set();for(const [x,y] of cellRange(rect,size))for(const v of index.get(cellKey(x,y))||[])found.add(v);return [...found]}}
export const visibleRoads=makeIndex(roads);
const segments=roads.flatMap(r=>r.points.slice(1).map((b,i)=>({points:[r.points[i],b],kind:r.kind,bridge:r.bridge})));
const riverSegments=river.slice(1).map((b,i)=>({points:[river[i],b]}));
export const nearbyRoadSegments=makeIndex(segments,64);
const nearbyRiver=makeIndex(riverSegments,256);
export function roadDistance(x,y,limit=80){let d=limit;for(const r of nearbyRoadSegments({x0:x-limit,y0:y-limit,x1:x+limit,y1:y+limit}))d=Math.min(d,distanceToSegment(x,y,...r.points)-widthOf(r.kind)/2);return d}
export function riverDistance(x,y,limit=240){let d=limit;for(const r of nearbyRiver({x0:x-limit,y0:y-limit,x1:x+limit,y1:y+limit}))d=Math.min(d,distanceToSegment(x,y,...r.points));return d}
export function inLot(x,y,pad=0){return Math.abs(x-plot.x)<=plot.lotWidth/2+pad&&Math.abs(y-plot.y)<=plot.lotDepth/2+pad}
export function urban(x,y){const d=Math.min(Math.hypot(x-towns.Ceres[0],y-towns.Ceres[1]),Math.hypot(x-towns.Rialma[0],y-towns.Rialma[1]));return clamp(1-d/2000,0,1)}
export function project(x,y){return [(x+y)*Math.SQRT1_2,(x-y)*Math.SQRT1_2*.5]}
export function unproject(u,v){return [(u+2*v)*Math.SQRT1_2,(u-2*v)*Math.SQRT1_2]}
export function viewRect(camera,w,h,pad=0){const p=[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]].map(([x,y])=>unproject(camera.u+x/camera.scale,camera.v+y/camera.scale));return{x0:Math.min(...p.map(t=>t[0]))-pad,x1:Math.max(...p.map(t=>t[0]))+pad,y0:Math.min(...p.map(t=>t[1]))-pad,y1:Math.max(...p.map(t=>t[1]))+pad}}
export function fit(rect,w,h,padding=50){const p=[[rect[0],rect[1]],[rect[0],rect[3]],[rect[2],rect[1]],[rect[2],rect[3]]].map(t=>project(...t)),lo=[Math.min(...p.map(t=>t[0])),Math.min(...p.map(t=>t[1]))],hi=[Math.max(...p.map(t=>t[0])),Math.max(...p.map(t=>t[1]))];return {u:(lo[0]+hi[0])/2,v:(lo[1]+hi[1])/2,scale:clamp(Math.min((w-padding*2)/(hi[0]-lo[0]),(h-padding*2)/(hi[1]-lo[1])),SCALE_MIN,SCALE_MAX)}}
export function zoomAt(cam,factor,x,y,w,h){const u=cam.u+(x-w/2)/cam.scale,v=cam.v+(y-h/2)/cam.scale,scale=clamp(cam.scale*factor,SCALE_MIN,SCALE_MAX);return {u:u-(x-w/2)/scale,v:v-(y-h/2)/scale,scale}}
export const source = '© OpenStreetMap contributors · ODbL 1.0';
