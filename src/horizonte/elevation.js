import {DEM,mappedLandmarks} from './dem-data.js';
import {plot,clamp,river,roadDistance} from './geography.js';
import {techPlot} from './tech-cd.js';
export {DEM,mappedLandmarks};
export function decodeDEM(meta=DEM){
 const bytes=Uint8Array.from(atob(meta.data),c=>c.charCodeAt(0));const result=new Int16Array(meta.nx*meta.ny);let p=0,k=0;
 const read16=()=>{const d=bytes[p++]|bytes[p++]<<8;return d>32767?d-65536:d};
 for(let row=0;row<meta.ny;row++){let z=read16();result[k++]=z;for(let x=1;x<meta.nx;x++){const n=bytes[p++];z+=n===128?read16():n>127?n-256:n;result[k++]=z}}
 if(p!==bytes.length)throw Error('DEM size mismatch');return result;
}
export const samples=decodeDEM(),originHeight=DEM.min;
export function elevationAt(x,y){
 const u=clamp((x-DEM.x0)/DEM.step,0,DEM.nx-1),v=clamp((y-DEM.y0)/DEM.step,0,DEM.ny-1),i=Math.min(DEM.nx-2,Math.floor(u)),j=Math.min(DEM.ny-2,Math.floor(v)),a=u-i,b=v-j,k=j*DEM.nx+i;
 return (samples[k]*(1-a)+samples[k+1]*a)*(1-b)+(samples[k+DEM.nx]*(1-a)+samples[k+DEM.nx+1]*a)*b;
}
const blend=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
export const siteGrades=[plot,techPlot].map(s=>({...s,level:elevationAt(s.x,s.y)}));
const riverHeights=river.map(([x,y])=>elevationAt(x,y)-1.5);
// River flows north; suppress small DSM spikes (bridge/tree canopy) in water surfaces.
for(let i=1;i<riverHeights.length;i++)riverHeights[i]=Math.min(riverHeights[i],riverHeights[i-1]);
export function riverSurface(x,y){let best=Infinity,level=riverHeights[0];for(let i=1;i<river.length;i++){
 const a=river[i-1],b=river[i],dx=b[0]-a[0],dy=b[1]-a[1],t=clamp(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1),0,1),d=(x-a[0]-dx*t)**2+(y-a[1]-dy*t)**2;
 if(d<best){best=d;level=riverHeights[i-1]*(1-t)+riverHeights[i]*t}
 }return {distance:Math.sqrt(best),level}}
export function terrainHeight(x,y){
 let h=elevationAt(x,y);for(const s of siteGrades){const d=Math.max(Math.abs(x-s.x)-155,Math.abs(y-s.y)-112);if(d<70)h=h+(s.level-h)*(1-blend(d/70))}
 const r=riverSurface(x,y);if(r.distance<48){const t=1-blend((r.distance-24)/24);h=h+(Math.min(h,r.level-1.6)-h)*t}return h-originHeight;
}
export function groundActorHeight(x,y){const r=riverSurface(x,y);return r.distance<24&&roadDistance(x,y,30)<2?Math.max(terrainHeight(x,y),r.level-originHeight+5):terrainHeight(x,y)}
export function landmarkCenter(l){return l.points.reduce((p,[x,y])=>[p[0]+x/l.points.length,p[1]+y/l.points.length],[0,0])}
export function landmarkBounds(l,pad=0){return{x0:Math.min(...l.points.map(p=>p[0]))-pad,y0:Math.min(...l.points.map(p=>p[1]))-pad,x1:Math.max(...l.points.map(p=>p[0]))+pad,y1:Math.max(...l.points.map(p=>p[1]))+pad}}
export function landmarkExcludes(x,y){return mappedLandmarks.some(l=>{const b=landmarkBounds(l,12);return x>=b.x0&&x<=b.x1&&y>=b.y0&&y<=b.y1})}
