import {fishingModel} from './fishing-model.js';

// Both renderers reuse one buffer. Each face has a single palette entry;
// joint rotations and light are computed once for the current pose.
const colors=new Map();
function palette(hex){
 let value=colors.get(hex);
 if(!value){const n=parseInt(hex.slice(1),16);value=[n>>16,(n>>8)&255,n&255];colors.set(hex,value)}
 return value;
}
export function makeFishingBuffer(){
 const positions=new Float32Array(8192*9),rgb=new Uint8Array(positions.length);
 return {positions,rgb,count:0};
}
export function bakeFishing(out,f,angle){
 const a=Math.cos(angle),b=Math.sin(angle),cr=Math.cos(f.roll),sr=Math.sin(f.roll);
 const {positions,rgb}=out, bob=.055*Math.sin(f.t*2);
 let k=0;
 for(const {points,color} of fishingModel(f)){
  const [p,q,r]=points,ux=q[0]-p[0],uy=q[1]-p[1],uz=q[2]-p[2],vx=r[0]-p[0],vy=r[1]-p[1],vz=r[2]-p[2];
  const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
  const shade=.68+.36*Math.max(0,(-nx*.45-ny*.55+nz*.7)/(Math.hypot(nx,ny,nz)||1));
  const col=palette(color),red=Math.min(255,col[0]*shade),green=Math.min(255,col[1]*shade),blue=Math.min(255,col[2]*shade);
  for(let j=1;j<points.length-1;j++){
   for(let m=0;m<3;m++){
    const v=points[m===0?0:j+m-1],y=v[1]*cr-v[2]*sr;
    positions[k]=v[0]*a-y*b;rgb[k++]=red;
    positions[k]=v[1]*sr+v[2]*cr+bob;rgb[k++]=green;
    positions[k]=-v[0]*b-y*a;rgb[k++]=blue;
   }
  }
 }
 if(k>positions.length)throw Error('Fishing mesh capacity exceeded');
 out.count=k/3;
 return out;
}

// Depth-test pixels in the small boat rectangle. Interlocking arms, hat
// and rail cannot be ordered correctly by sorting face centres alone.
let cache;
export function paintFishing(g,center,s,p,f){
 const w=Math.ceil(7.6*s),h=Math.ceil(5.7*s);
 if(!cache){
  const surface=document.createElement('canvas');
  cache={surface,ctx:surface.getContext('2d'),buffer:makeFishingBuffer()};
 }
 const {surface,ctx,buffer}=cache;
 if(surface.width<w||surface.height<h||!cache.image){
  surface.width=Math.ceil(w/96)*96;surface.height=Math.ceil(h/96)*96;
  cache.image=ctx.createImageData(surface.width,surface.height);
  cache.depth=new Float32Array(surface.width*surface.height);
 }
 const {positions:v,rgb:c,count}=bakeFishing(buffer,f,p.a);
 const {depth,image}=cache,width=surface.width,height=surface.height,data=image.data;
 depth.fill(-Infinity);data.fill(0);
 const X=width/2,Y=height*.6;
 for(let i=0;i<count*3;i+=3){
  const x=v[i],y=v[i+1],z=v[i+2],d=(x+z)*Math.SQRT1_2;
  v[i]=X+(x-z)*Math.SQRT1_2*s;
  v[i+1]=Y+(.5*d-y*.8660254)*s;
  v[i+2]=d*.8660254+y*.5;
 }
 for(let i=0;i<count*3;i+=9){
  const ax=v[i],ay=v[i+1],az=v[i+2],bx=v[i+3],by=v[i+4],cx=v[i+6],cy=v[i+7];
  const u=bx-ax,b=by-ay,d=cx-ax,e=cy-ay,det=u*e-b*d;
  if(Math.abs(det)<.015)continue;
  const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),x1=Math.min(width-1,Math.floor(Math.max(ax,bx,cx)));
  const y0=Math.max(0,Math.ceil(Math.min(ay,by,cy))),y1=Math.min(height-1,Math.floor(Math.max(ay,by,cy)));
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
   const l=((x-ax)*e-(y-ay)*d)/det,m=((y-ay)*u-(x-ax)*b)/det;
   if(l<-.0001||m<-.0001||l+m>1.0001)continue;
   const z=az+l*(v[i+5]-az)+m*(v[i+8]-az),j=y*width+x;
   if(z<depth[j])continue;
   depth[j]=z;
   data[4*j]=c[i];data[4*j+1]=c[i+1];data[4*j+2]=c[i+2];data[4*j+3]=255;
  }
 }
 ctx.putImageData(image,0,0);
 g.drawImage(surface,Math.round(center[0]-X),Math.round(center[1]-Y));
}
