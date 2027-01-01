// Static landscaping and a single Blender-baked sprite library at every zoom.
import {local,styles,corners,indexLots} from './urban.js';
import {lotRows} from './urban-data.js';
import {architectureAtlas as A} from './architecture-atlas.js';
import {hash,project} from './geography.js';
export const city=indexLots(lotRows);
const yardColors=['#9aa96b','#a6b67b','#8da465','#aab67c','#b5b680'];
const paving=['#cdc2a8','#c4bba3','#d8c8a5','#b7bcaa'];
const rect=(lot,x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]].map(([x,y])=>local(lot,x,y));
function polygon(g,p,color){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=color;g.fill()}
export function paintLot(g,l,scale){
 const type=l.kind,style=styles[l.style],w=l.w/2,d=l.d/2,bw=style.w/2,bd=style.d/2,hy=-l.rear/2,front=hy-bd,back=hy+bd;
 const seed=hash(l.id,17,88);
 polygon(g,corners(l),type==='residencial'?yardColors[Math.floor(seed*yardColors.length)]:'#b9b6a4');
 if(scale>.25){g.strokeStyle='#727d5366';g.lineWidth=.22;g.stroke()}
 if(scale<.12)return; // subpixel details only; the building and lot remain identical.
 const gate=local(l,-bw*.45,-d);g.beginPath();g.moveTo(...gate);g.lineTo(l.roadX,l.roadY);g.strokeStyle='#c4bba3';g.lineWidth=1.35;g.stroke();
 if(type==='residencial'){
   polygon(g,rect(l,-bw*.65,-d,-bw*.26,front),paving[l.id%4]);
   if(l.id%3===0)polygon(g,rect(l,bw*.50,-d,w-.45,front+.65),'#b4b2a1');
   if(scale>.6){
      polygon(g,rect(l,-w+.35,back+.8,w-.35,d-.35),'#769354');
      const x=l.id%2===0?-w+.65:w-1.8;
      polygon(g,rect(l,x,-d+.55,x+1.1,front-.3),'#62894f');
      if(l.id%4===0){const p=rect(l,-w+.3,-d+.25,w-.3,-d+.48);polygon(g,p,'#69775b')}
   }
 }else{
   polygon(g,rect(l,-w+.35,-d,w-.35,front+.3),'#c8c3b3');
   if(scale>.5&&type==='mercado'){for(let x=-w+1;x<w-1;x+=2.5)polygon(g,rect(l,x,-d+.5,x+.08,front+.05),'#ebe3cd')}
 }
}
export function paintLotShadow(g,l,scale,light=null){
 if(scale<.18)return;const s=styles[l.style],bw=s.w/2,front=-l.rear/2-s.d/2,back=-l.rear/2+s.d/2,base=rect(l,-bw-.15,front-.15,bw+.15,back+.15);
 const shift=light?[s.h*light.x,s.h*light.y]:[s.h*.55,-s.h*.27],q=[...base,...base.map(([x,y])=>[x+shift[0],y+shift[1]])].sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),half=[];for(const p of q){while(half.length>1&&cross(half.at(-2),half.at(-1),p)<=0)half.pop();half.push(p)}const upper=[];for(const p of q.reverse()){while(upper.length>1&&cross(upper.at(-2),upper.at(-1),p)<=0)upper.pop();upper.push(p)}polygon(g,[...half.slice(0,-1),...upper.slice(0,-1)],light?'rgba(25,38,50,'+light.opacity+')':'#2d45384b');
 if(scale>.65)polygon(g,base.map(([x,y])=>[x+.46,y-.22]),'#283b324a')
}
export function yardTree(l){if(l.kind!=='residencial'||l.rear<5||hash(l.id,22,14)>.72)return null;
 const [x,y]=local(l,(l.id%2?1:-1)*(l.w/2-2.6),l.d/2-2.9),[px,py]=project(x,y);
 return{x,y,px,py,size:4.5+hash(l.id,31,14)*2.1,variant:l.id%6};
}
export function spriteRect(l,sx,sy,scale){
 const page=hash(l.id,17,93)>.53?1:0,[x0,y0,x1,y1]=A.pages[page][l.style][l.turn],f=scale/A.ppm;
 return {page,src:[l.turn*A.tile+x0,l.style*A.tile+y0,x1-x0,y1-y0],dst:[sx+(x0-A.pivot[0])*f,sy+(y0-A.pivot[1])*f,(x1-x0)*f,(y1-y0)*f]};
}
export function drawBuilding(g,image,rect){
 const [x,y,w,h]=rect.dst;
 g.globalAlpha=Math.min(1,w*h*.72);
 g.drawImage(image,...rect.src,Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));
 g.globalAlpha=1;
}

// Pedestrian visual infrastructure. These are illustrative treatments of mapped
// green polygons and road junctions, not a surveyed pedestrian network.
import {parks,roads,widthOf,roadDistance,riverDistance,halfRiver,distanceToSegment} from './geography.js';
function inside(poly,x,y){let b=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [a,c]=poly[i],[d,e]=poly[j];if((c>y)!=(e>y)&&x<(d-a)*(y-c)/(e-c)+a)b=!b}return b}
export const plazaPlans=parks.flatMap((p,i)=>{
 const area=Math.abs(p.reduce((s,a,j)=>{const b=p[(j+1)%p.length];return s+a[0]*b[1]-b[0]*a[1]},0))/2;
 const x=p.reduce((s,v)=>s+v[0],0)/p.length,y=p.reduce((s,v)=>s+v[1],0)/p.length;
 if(area<850||area>34000||!inside(p,x,y)||roadDistance(x,y)<8||riverDistance(x,y)<halfRiver+6)return [];
 const radius=Math.min(6,Math.sqrt(area)*.13),picks=[];
 for(let k=0;k<15;k++){const a=hash(i,k,28)*Math.PI*2,r=6+hash(i,k,29)*Math.sqrt(area)*.45,tx=x+Math.cos(a)*r,ty=y+Math.sin(a)*r;if(!inside(p,tx,ty)||roadDistance(tx,ty)<4||riverDistance(tx,ty)<halfRiver+2||picks.some(t=>Math.hypot(tx-t.x,ty-t.y)<7))continue;const [px,py]=project(tx,ty);picks.push({x:tx,y:ty,px,py,size:6+hash(i,k,30)*3,variant:(i+k)%6})}
 return[{i,p,x,y,radius,trees:picks}]
});
export function paintPlaza(g,plan,scale){const {p,x,y,radius}=plan;g.save();g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.clip();
 g.fillStyle='#789757';g.fill();
 g.strokeStyle='#c2b993';g.lineWidth=2.2;g.beginPath();g.moveTo(...p[0]);g.lineTo(x,y);g.lineTo(...p[Math.floor(p.length/2)]);g.stroke();
 g.fillStyle='#c9bf9c';g.beginPath();g.arc(x,y,radius,0,Math.PI*2);g.fill();
 if(scale>.6){g.strokeStyle='#aaa38b';g.lineWidth=.35;g.stroke();for(const s of [-1,1]){g.fillStyle='#8b6947';g.fillRect(x-radius*.55,y+s*radius*.72,2.1,.50)}}
 g.restore();
}
const nodeMap=new Map();
for(const r of roads){if(r.bridge||r.kind<1)continue;for(let i=1;i<r.points.length;i++){const a=r.points[i-1],b=r.points[i],len=Math.hypot(b[0]-a[0],b[1]-a[1]);if(len<.1)continue;for(const [p,q] of [[a,b],[b,a]]){const key=p.join(',');if(!nodeMap.has(key))nodeMap.set(key,{p,edges:new Map()});const n=nodeMap.get(key);n.edges.set(q.join(','),{q,r,len})}}}
export const crosswalks=[];
for(const {p,edges} of nodeMap.values()){const e=[...edges.values()];if(e.length<3||!e.some(v=>v.r.kind>=2)||riverDistance(...p,50)<halfRiver+10)continue;for(const v of e){if(v.r.kind<1||v.r.kind>3||v.len<14)continue;const [x,y]=p,dx=(v.q[0]-x)/v.len,dy=(v.q[1]-y)/v.len,w=widthOf(v.r.kind),off=9,center=[x+dx*off,y+dy*off];crosswalks.push({x:center[0],y:center[1],dx,dy,w})}}
export function paintCrosswalk(g,c){for(let k=-c.w/2+.65;k<c.w/2-.45;k+=1.25){const p=[[ -1.6,k],[1.6,k],[1.6,k+.66],[-1.6,k+.66]].map(([u,v])=>[c.x+c.dx*u-c.dy*v,c.y+c.dy*u+c.dx*v]);polygon(g,p,'#e8e6d9')}}
