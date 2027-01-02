// Both modes anchor the illustrated buildings to the mapped centres.
import {churchModel} from './church-model.js';
import {mappedLandmarks} from './dem-data.js';
export {mappedLandmarks};
export const landmarkCenter=l=>l.points.reduce((p,[x,y])=>[p[0]+x/l.points.length,p[1]+y/l.points.length],[0,0]);
export const landmarkBounds=(l,p=0)=>({x0:Math.min(...l.points.map(q=>q[0]))-p,y0:Math.min(...l.points.map(q=>q[1]))-p,x1:Math.max(...l.points.map(q=>q[0]))+p,y1:Math.max(...l.points.map(q=>q[1]))+p});
export const landmarkExcludes=(x,y)=>mappedLandmarks.some(l=>{const b=landmarkBounds(l,12);return x>=b.x0&&x<=b.x1&&y>=b.y0&&y<=b.y1});
export const visibleLandmarks=r=>mappedLandmarks.filter(l=>{const b=landmarkBounds(l,35);return b.x0<=r.x1&&b.x1>=r.x0&&b.y0<=r.y1&&b.y1>=r.y0});

export function paintLandmarkGround(g,l){
 const [x,y]=landmarkCenter(l);
 g.fillStyle='#5752364d';
 g.beginPath();
 const base=churchModel(l.id).foundation;
 for(const [u,v] of base)g.lineTo(x+u+1.2,y+v-1.4);
 g.closePath();g.fill();
}

// Projection is fixed. Cache one transparent pixel sprite per church and light
// state, so dragging or zooming the map never rebuilds hundreds of paths.
const sprites=new Map();
const ppm=8, size=64, origin=32;
function paint(ctx,l,night){
 for(const {points,color,lit} of churchModel(l.id).faces){
   ctx.beginPath();
   for(let i=0;i<points.length;i++){
     const [x,y,z]=points[i];
     const u=Math.round((origin+(x+y)*Math.SQRT1_2)*ppm);
     const v=Math.round((origin+(x-y)*Math.SQRT1_2*.5-z*.8660254)*ppm);
     if(i)ctx.lineTo(u,v);else ctx.moveTo(u,v);
   }
   ctx.closePath();
   ctx.fillStyle=night&&lit?'#ffcd69':color;ctx.fill();
   ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=.6;ctx.stroke();
 }
}
export function drawLandmark(g,screen,s,l,day=1){
 const night=day<.35,key=l.id+night;
 let sprite=sprites.get(key);
 if(!sprite){
   if(typeof document==='undefined')return paint(g,l,night);
   sprite=document.createElement('canvas');
   sprite.width=sprite.height=size*ppm;
   paint(sprite.getContext('2d'),l,night);sprites.set(key,sprite);
 }
 const [x,y]=screen(...landmarkCenter(l));
 g.drawImage(sprite,Math.round(x-origin*s),Math.round(y-origin*s),Math.ceil(size*s),Math.ceil(size*s));
}
