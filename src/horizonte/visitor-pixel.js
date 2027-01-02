// Local depth-buffered pixel miniatures: the same technique as the detailed
// fisherman, without replacing the city, roads, buildings or lighting.
import {limousineModel,visitorPersonModel} from './visitor-model.js';
import {plot} from './geography.js';
const SQ=Math.SQRT1_2,cos=Math.cos,sin=Math.sin,PI=Math.PI;
const templates=new Map(),palette=new Map();
const rgb=hex=>{if(!palette.has(hex)){const n=parseInt(hex.slice(1),16);palette.set(hex,[n>>16,(n>>8)&255,n&255])}return palette.get(hex)};
function template(kind,segments){
 const key=kind+segments;if(templates.has(key))return templates.get(key);
 const vertices=[],triangles=[];
 const add=(...v)=>{vertices.push(v);return vertices.length-1};
 const face=(a,b,c,d)=>{triangles.push([a,b,c]);if(d!==undefined)triangles.push([a,c,d])};
 if(kind==='box'){
  for(const z of [-.5,.5])for(const y of [-.5,.5])for(const x of [-.5,.5])add(x,y,z);
  face(0,2,3,1);face(4,5,7,6);face(0,1,5,4);face(1,3,7,5);face(3,2,6,7);face(2,0,4,6);
 }else{
  // Ellipsoid rings or capped cylindrical/tapered limb; cap winding faces outward.
  const profile=kind==='oval'?Array.from({length:segments/2+1},(_,i)=>{const a=-PI/2+PI*i/(segments/2);return [.5*sin(a),.5*cos(a)]}):[[-.5,kind==='flare'?.24:.5],[.5,.5]];
  for(const [z,r] of profile)for(let i=0;i<segments;i++){const a=i*2*PI/segments;add(r*cos(a),r*sin(a),z)}
  for(let j=0;j<profile.length-1;j++)for(let i=0;i<segments;i++){const a=j*segments+i,b=j*segments+(i+1)%segments;face(a,b,b+segments,a+segments)}
  if(kind!=='oval'){const lo=add(0,0,-.5),hi=add(0,0,.5),offset=(profile.length-1)*segments;for(let i=0;i<segments;i++){face(lo,(i+1)%segments,i);face(hi,offset+i,offset+(i+1)%segments)}}
 }
 const out={vertices,triangles};templates.set(key,out);return out;
}
const normal=v=>{const d=Math.hypot(...v)||1;return v.map(x=>x/d)};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const light=normal([-.38,-.56,.76]),view=normal([.612,-.612,.5]),half=normal(light.map((v,i)=>v+view[i]));
// Export pure geometry for tests: projected screen offsets and per-face colours.
export function visitorTriangles(o,scale,wind=.4){
 const parts=o.kind==='limousine'?limousineModel(o):visitorPersonModel(o,wind);return pixelMeshTriangles(parts,scale,o.a||0);
}
export function pixelMeshTriangles(parts,scale,angle=0,detail=0){
 const ca=cos(angle),sa=sin(angle),faces=[];
 const segments=detail||(scale>=55?16:scale>=25?12:8);
 for(const p of parts){
  const {vertices,triangles}=template(p.kind,segments),[x,y,z]=p.center,[l,w,h]=p.size,base=rgb(p.color);
  let u,v,axis;if(p.axis){axis=normal(p.axis);u=normal(Math.abs(axis[2])>.96?cross([0,1,0],axis):cross([0,0,1],axis));v=cross(axis,u)}
  const yaw=p.yaw||0,c=cos(yaw),s=sin(yaw),diam=p.kind==='flare'?Math.max(l,p.tip||l):l;
  const points=vertices.map(([a,b,d])=>{
   let xx,yy,zz;
   if(axis){xx=x+u[0]*a*diam+v[0]*b*diam+axis[0]*d*h;yy=y+u[1]*a*diam+v[1]*b*diam+axis[1]*d*h;zz=z+u[2]*a*diam+v[2]*b*diam+axis[2]*d*h}
   else{xx=x+a*l*c-b*w*s;yy=y+a*l*s+b*w*c;zz=z+d*h}
   return [xx*ca-yy*sa,xx*sa+yy*ca,zz];
  });
  const projected=points.map(([a,b,z])=>[(a+b)*SQ*scale,((a-b)*SQ*.5-z*.8660254)*scale,(a-b)*SQ*.8660254+z*.5]);
  for(const [i,j,k] of triangles){
   const n=normal(cross(sub(points[j],points[i]),sub(points[k],points[i])));if(dot(n,view)<-.002)continue;
   const diffuse=.66+.40*Math.max(0,dot(n,light)),shine=p.finish?Math.pow(Math.max(0,dot(n,half)),p.finish==='balloon'?10:18)*(p.finish==='chrome'?.35:p.finish==='paint'?.20:.24):0;
   faces.push({p:[projected[i],projected[j],projected[k]],rgb:base.map(v=>Math.min(255,v*diffuse+255*shine))});
  }
 }
 return faces;
}
let cache=null;
function surface(w,h){
 if(!cache){const canvas=document.createElement('canvas');cache={canvas,ctx:canvas.getContext('2d',{willReadFrequently:true})}}
 if(!cache.image||cache.canvas.width<w||cache.canvas.height<h){
  cache.canvas.width=Math.max(cache.canvas.width,Math.ceil(w/32)*32);cache.canvas.height=Math.max(cache.canvas.height,Math.ceil(h/32)*32);
  cache.image=cache.ctx.createImageData(cache.canvas.width,cache.canvas.height);
  cache.depth=new Float32Array(cache.canvas.width*cache.canvas.height);
 }
 return cache;
}
export function paintVisitorPixel(g,screen,s,o,viewWidth,viewHeight,wind=.4){
 const [cx,groundY]=screen(o.x+plot.x,o.y+plot.y),cy=groundY-(o.z||0)*s*.8660254,car=o.kind==='limousine';
 if((o.fade??1)<.015)return;
 g.save();g.globalAlpha*=o.fade??1;
 if((o.z||0)<5){g.fillStyle=car?'#263b3a45':'#263b3a55';g.beginPath();g.ellipse(cx,groundY,Math.max(1,s*(car?3.8:.39)),Math.max(1,s*(car?1.45:.2)),car?-(o.a||0)*.28:0,0,PI*2);g.fill()}
 paintPixelMesh(g,visitorTriangles(o,s,wind),cx,cy,viewWidth,viewHeight);g.restore();
}
// Render a bounded local mesh onto the existing canvas, used by multiple scenes.
export function paintPixelMesh(g,faces,cx,cy,viewWidth,viewHeight){
 if(!faces.length)return;
 let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;
 for(const f of faces)for(const [x,y] of f.p){l=Math.min(l,x+cx);r=Math.max(r,x+cx);t=Math.min(t,y+cy);b=Math.max(b,y+cy)}
 l=Math.max(0,Math.floor(l)-1);r=Math.min(viewWidth,Math.ceil(r)+1);t=Math.max(0,Math.floor(t)-1);b=Math.min(viewHeight,Math.ceil(b)+1);
 const w=r-l,h=b-t;if(w<=0||h<=0)return;
 g.save();
 const {canvas,ctx,image,depth}=surface(w,h),stride=canvas.width,data=image.data,ox=cx-l,oy=cy-t;
 // Clear used rows only; crop drawImage so the reused buffer never leaks old pixels.
 for(let y=0;y<h;y++){depth.fill(-Infinity,y*stride,y*stride+w);data.fill(0,y*stride*4,(y*stride+w)*4)}
 for(const {p,rgb} of faces){
  const [A,B,C]=p,ax=A[0]+ox,ay=A[1]+oy,az=A[2],ux=B[0]-A[0],uy=B[1]-A[1],vx=C[0]-A[0],vy=C[1]-A[1],det=ux*vy-uy*vx;
  if(Math.abs(det)<.012)continue;
  const x0=Math.max(0,Math.ceil(Math.min(ax,ax+ux,ax+vx))),x1=Math.min(w-1,Math.floor(Math.max(ax,ax+ux,ax+vx)));
  const y0=Math.max(0,Math.ceil(Math.min(ay,ay+uy,ay+vy))),y1=Math.min(h-1,Math.floor(Math.max(ay,ay+uy,ay+vy))),inv=1/det;
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
   const u=((x-ax)*vy-(y-ay)*vx)*inv,v=((y-ay)*ux-(x-ax)*uy)*inv;if(u<-.0001||v<-.0001||u+v>1.0001)continue;
   const z=az+u*(B[2]-az)+v*(C[2]-az),j=y*stride+x;if(z<depth[j])continue;depth[j]=z;
   data[4*j]=rgb[0];data[4*j+1]=rgb[1];data[4*j+2]=rgb[2];data[4*j+3]=255;
  }
 }
 ctx.putImageData(image,0,0,0,0,w,h);g.imageSmoothingEnabled=false;g.drawImage(canvas,0,0,w,h,l,t,w,h);g.restore();
}

