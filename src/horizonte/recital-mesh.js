// Local, CPU-rendered portrait for the fictional recital. No WebGL and no city redraw.
import {performerPose} from './paganini-sprite.js';
const clamp=x=>Math.max(0,Math.min(1,x)), mix=(a,b,q)=>a+(b-a)*q;
const normal=v=>{const d=Math.hypot(...v)||1;return v.map(x=>x/d)};
const sub=(a,b)=>a.map((x,i)=>x-b[i]), cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const PI=Math.PI, light=normal([-.45,.55,.75]), view=normal([0,.98,.20]), half=normal(light.map((x,i)=>x+view[i]));
// Figure geometry uses horizontal x, depth y (positive toward the audience), height z.
export function recitalGeometry(t,phase){
 const pose=performerPose(t,phase),play=pose.playing,active=phase==='playing',sway=active?.035*Math.sin(t*3.7):0,bend=pose.bowing*.62;
 const parts=[],add=(kind,c,size,color,extra={})=>parts.push({kind,c,size,color,...extra});
 const oval=(x,y,z,w,d,h,c,e)=>add('oval',[x,y,z],[w,d,h],c,e);
 const box=(x,y,z,w,d,h,c,e)=>add('box',[x,y,z],[w,d,h],c,e);
 const rod=(a,b,d,c,finish)=>{const axis=sub(b,a);if(Math.hypot(...axis)>.001)add('rod',a.map((x,i)=>(x+b[i])/2),[d,d,Math.hypot(...axis)],c,{axis,finish})};
 const coat='#343443',dark='#222331',lapel='#555465',shirt='#f4dfba',skin='#d5a17d',shadow='#9f6f56',hair='#342729',hairLight='#513b35',gold='#b48c51';
 // Slender nineteenth-century silhouette; the hips connect both legs and coat.
 for(const side of [-1,1]){
  const x=side*.125,foot=[x+side*.035,.06,.075],knee=[x,.0,.48];
  rod([x,0,.94],knee,.17,dark);rod(knee,foot,.145,coat);
  oval(foot[0],.125,.072,.20,.34,.13,'#171822',{finish:'polish'});
  oval(foot[0],.25,.085,.17,.08,.065,'#38333a',{finish:'polish'});
 }
 oval(0,0,.91,.39,.29,.25,dark);
 // The upper body bends around the hips; the feet stay grounded.
 const pivot=[0,0,.96],upperStart=parts.length;
 oval(sway,0,1.23,.57,.34,.63,coat);oval(sway,0,1.43,.58,.32,.24,coat);
 for(const side of [-1,1]){
  oval(side*.145,-.07,.77,.20,.17,.51,dark);
  box(side*.14,-.01,.86,.18,.16,.30,coat);
  rod([side*.15,.15,1.43],[side*.08,.18,1.16],.085,lapel);
  oval(side*.25,0,1.40,.19,.27,.21,coat);
 }
 oval(sway,.168,1.26,.27,.085,.37,'#9c815c');
 oval(sway,.22,1.33,.20,.05,.32,shirt);
 for(let i=0;i<4;i++)oval(sway,.253,1.12+i*.065,.033,.025,.033,gold);
 rod([-.095,.205,1.48],[0,.255,1.39],.085,shirt);
 rod([.095,.205,1.48],[0,.255,1.39],.085,shirt);
 oval(0,.255,1.415,.13,.046,.065,'#282630');
 // Long, pale face, arched brow, defined cheekbones and shoulder-length curls.
 oval(sway,.035,1.58,.19,.20,.22,shadow);
 const hx=sway-.035,hy=.035,hz=1.83-.015*Math.sin(t*2.1)*(active?1:0);
 oval(hx,hy,hz,.40,.32,.49,skin);
 oval(hx,hy+.055,hz+.055,.34,.25,.31,'#e5b48a');
 oval(hx,hy+.075,hz-.125,.27,.21,.22,skin);
 for(const side of [-1,1]){
  oval(hx+side*.175,hy,hz-.015,.085,.10,.14,skin);
  oval(hx+side*.087,hy+.165,hz+.035,.085,.034,.045,'#e9c39f');
  oval(hx+side*.087,hy+.184,hz+.035,.044,.023,.030,'#392a29');
  rod([hx+side*.14,hy+.162,hz+.073],[hx+side*.047,hy+.182,hz+.087],.022,hair);
  oval(hx+side*.115,hy+.120,hz-.055,.10,.035,.085,'#d4a17c');
 }
 oval(hx-.015,hy+.20,hz-.032,.085,.13,.115,shadow);
 oval(hx-.015,hy+.24,hz-.016,.061,.063,.075,'#e8b48d');
 rod([hx-.052,hy+.167,hz-.123],[hx+.052,hy+.167,hz-.126],.018,'#88594e');
 oval(hx,hy+.165,hz-.149,.075,.037,.022,'#efbc94');
 oval(hx,hy-.04,hz+.18,.46,.35,.25,hair);
 oval(hx,hy-.11,hz-.005,.46,.28,.43,hair);
 for(const side of [-1,1])for(let i=0;i<5;i++){
  const z=hz+.15-i*.095,x=hx+side*(.175+.028*Math.sin(i*1.9)),y=hy-.015-.035*(i%2);
  oval(x,y,z,.14,.21,.17,hair);
  oval(x+side*.02,y+.06,z+.01,.095,.095,.10,i%2?hairLight:'#46322e');
 }
 for(let i=0;i<5;i++)oval(hx-.15+i*.074,hy+.015,hz+.235+.018*Math.sin(i),.14,.24,.12,i%2?hairLight:hair);
 // Violin placed beneath the left jaw. Every item is in the same depth buffer.
 // In recital, the neck extends to the player's left, with the bridge in front.
 const instrument=play?[-.16,.27,1.60]:[-.41,.13,1.02],angle=play?.09:1.13,co=Math.cos(angle),si=Math.sin(angle);
 const V=(u,v,d=0)=>[instrument[0]+u*co-v*si,instrument[1]+d,instrument[2]+u*si+v*co];
 const wood='#a65d30',varnish='#c57b3d',edge='#663827';
 const control=[[-.25,0],[-.22,-.09],[-.14,-.115],[-.06,-.07],[.02,-.065],[.09,-.12],[.19,-.13],[.26,-.08],[.28,0],[.26,.08],[.19,.13],[.09,.12],[.02,.065],[-.06,.07],[-.14,.115],[-.22,.09]];
 const outline=control.flatMap((b,i)=>{const a=control[(i+control.length-1)%control.length],c=control[(i+1)%control.length],d=control[(i+2)%control.length];return [0,1/3,2/3].map(t=>b.map((v,j)=>.5*((2*v)+(-a[j]+c[j])*t+(2*a[j]-5*v+4*c[j]-d[j])*t*t+(-a[j]+3*v-3*c[j]+d[j])*t*t*t))) });
 // Closed, tapered polygon body with arched top and visible ribs.
 const verts=[...outline.map(([u,v])=>V(u,v,-.037)),...outline.map(([u,v])=>V(u*.94,v*.94,.053)),V(.03,0,.071),V(.03,0,-.04)];
 const faces=[],N=outline.length;
 for(let i=0;i<N;i++){const j=(i+1)%N;faces.push({indices:[i,j,j+N],color:edge},{indices:[i,j+N,i+N],color:wood},{indices:[N*2,i+N,j+N],color:i%7<3?varnish:'#bc7137',finish:'polish'},{indices:[N*2+1,j,i],color:edge})}
 parts.push({kind:'custom',verts,faces});
 for(let i=0;i<N;i+=2)rod(V(...outline[i],.057),V(...outline[(i+2)%N],.057),.010,'#e1a463');
 rod(V(-.22,0,.02),V(-.58,0,.025),.075,wood);
 rod(V(-.20,0,.065),V(-.57,0,.058),.058,'#352a29');
 oval(...V(-.60,0,.018),.073,.085,.080,wood);
 for(const side of [-1,1])for(let i=0;i<2;i++)oval(...V(-.53-i*.045,side*.038,.012),.032,.045,.052,'#302527');
 rod(V(.02,-.067,.068),V(.02,.067,.068),.022,'#efc78c');
 rod(V(.15,0,.076),V(.25,0,.075),.061,'#3e2828');
 for(const side of [-1,1]){
  rod(V(-.03,side*.052,.071),V(.015,side*.074,.075),.012,'#4b2c24');
  rod(V(.015,side*.074,.075),V(.07,side*.054,.071),.010,'#4b2c24');
  oval(...V(-.04,side*.05,.072),.018,.014,.024,'#4b2c24');
 }
 for(let i=0;i<4;i++){const v=(i-1.5)*.013;rod(V(-.56,v*.55,.086),V(.235,v,.088),.0055,i%2?'#dcc9ae':'#f8eccb')}
 // Left hand moves along the fingerboard, right hand precisely grips the bow frog.
 const fingerU=play?mix(-.51,-.30,pose.finger):-.35,left=V(fingerU,-.036,.040),leftElbow=play?[-.43,.07,1.30]:[-.30,.03,1.15];
 const contact=V(-.015,0,.105),axis=normal([.26,.015,-.965]),travel=play?.16+.48*pose.stroke:.43;
 const hand=play?contact.map((x,i)=>x+axis[i]*travel):[.33,.18,.94];
 const tip=play?hand.map((x,i)=>x-axis[i]*.79):[.38,.14,.15];
 const rightElbow=play?[.35,.05,1.30]:[.31,.03,1.20];
 for(const [side,elbow,wrist] of [[-1,leftElbow,left],[1,rightElbow,hand]]){
  rod([side*.25+sway,.015,1.40],elbow,.155,coat);oval(...elbow,.15,.15,.15,coat);
  rod(elbow,wrist,.125,coat);
  const dir=normal(sub(wrist,elbow));rod(wrist.map((x,i)=>x-dir[i]*.075),wrist,.115,shirt);
  oval(...wrist,.095,.09,.10,skin);
 }
 for(let i=0;i<4;i++)oval(...V(fingerU+.019*i,-.006,.095),.026,.038,.038,i%2?skin:'#e8b38c');
 rod(hand,tip,.013,'#755032',{});
 rod(hand.map((x,i)=>x+(i===1?.032:0)),tip.map((x,i)=>x+(i===1?.032:0)),.009,'#f2dfc0');
 oval(...hand,.061,.11,.072,skin);
 // Bow from waist instead of rotating a flat sprite around its feet.
 if(bend>0){const c=Math.cos(bend),s=Math.sin(bend),transform=([x,y,z])=>[x,y*c+(z-pivot[2])*s,(z-pivot[2])*c-y*s+pivot[2]];
  for(const p of parts.slice(upperStart)){if(p.kind==='custom')p.verts=p.verts.map(transform);else{p.c=transform(p.c);if(p.axis)p.axis=[p.axis[0],p.axis[1]*c+p.axis[2]*s,p.axis[2]*c-p.axis[1]*s]}}
 }
 return {parts,pose,contact,hand,tip,left};
}
const cacheTemplates=new Map();
function meshTemplate(kind){
 if(cacheTemplates.has(kind))return cacheTemplates.get(kind);
 const vertices=[],faces=[],quad=(a,b,c,d)=>faces.push([a,b,c],[a,c,d]);
 if(kind==='box'){for(const z of [-.5,.5])for(const y of [-.5,.5])for(const x of [-.5,.5])vertices.push([x,y,z]);quad(0,2,3,1);quad(4,5,7,6);quad(0,1,5,4);quad(1,3,7,5);quad(3,2,6,7);quad(2,0,4,6)}
 else{const seg=12,rows=kind==='oval'?6:1;
  for(let j=0;j<=rows;j++){const a=-PI/2+PI*j/rows,z=kind==='oval'?.5*Math.sin(a):j-.5,r=kind==='oval'?.5*Math.cos(a):.5;for(let i=0;i<seg;i++)vertices.push([r*Math.cos(i*2*PI/seg),r*Math.sin(i*2*PI/seg),z])}
  for(let j=0;j<rows;j++)for(let i=0;i<seg;i++){const a=j*seg+i,b=j*seg+(i+1)%seg;quad(a,b,b+seg,a+seg)}
  if(kind==='rod'){vertices.push([0,0,-.5],[0,0,.5]);for(let i=0;i<seg;i++)faces.push([2*seg,(i+1)%seg,i],[2*seg+1,seg+i,seg+(i+1)%seg])}
 }
 const out={vertices,faces};cacheTemplates.set(kind,out);return out;
}
const colorCache=new Map();
const rgb=h=>{if(!colorCache.has(h)){const n=parseInt(h.slice(1),16);colorCache.set(h,[n>>16,(n>>8)&255,n&255])}return colorCache.get(h)};
export function recitalTriangles(t,phase,scale){
 const {parts}=recitalGeometry(t,phase),out=[];
 const project=([x,y,z])=>[x*scale,(y*.20-z*.98)*scale,y*.98+z*.20];
 for(const p of parts){
  let verts,faces;
  if(p.kind==='custom'){verts=p.verts;faces=p.faces}else{
   const m=meshTemplate(p.kind);let a,b,axis;if(p.axis){axis=normal(p.axis);a=normal(cross(Math.abs(axis[2])>.95?[0,1,0]:[0,0,1],axis));b=cross(axis,a)}
   verts=m.vertices.map(([x,y,z])=>p.axis?p.c.map((v,i)=>v+x*p.size[0]*a[i]+y*p.size[1]*b[i]+z*p.size[2]*axis[i]):[p.c[0]+x*p.size[0],p.c[1]+y*p.size[1],p.c[2]+z*p.size[2]]);
   faces=m.faces.map(indices=>({indices,color:p.color,finish:p.finish}));
  }
  const projected=verts.map(project);
  for(const {indices:[i,j,k],color,finish} of faces){
   let n=normal(cross(sub(verts[j],verts[i]),sub(verts[k],verts[i])));
   // Violin top is an arched, two-sided custom surface.
   if(p.kind==='custom'&&dot(n,view)<0)n=n.map(x=>-x);else if(dot(n,view)<-.002)continue;
   const shine=finish?Math.pow(Math.max(0,dot(n,half)),18)*.24:0,diffuse=.55+.50*Math.max(0,dot(n,light)),base=rgb(color);
   out.push({p:[projected[i],projected[j],projected[k]],rgb:base.map((v,i)=>Math.min(255,v*diffuse+(i===0?255:i===1?216:155)*shine))});
  }
 }
 return out;
}
let cache;
export function paintRecitalMesh(g,cx,cy,s,t,phase){
 // Bounded small pixel surface: the stage camera enlarges it with nearest-neighbor scaling.
 const W=Math.ceil(s*2.3),H=Math.ceil(s*2.5);
 if(!cache||cache.canvas.width!==W||cache.canvas.height!==H){const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;const ctx=canvas.getContext('2d');cache={canvas,ctx,image:ctx.createImageData(W,H),depth:new Float32Array(W*H)}}
 const {canvas,ctx,image,depth}=cache,ox=W/2,oy=H-8,data=image.data;depth.fill(-Infinity);data.fill(0);
 for(const {p:[A,B,C],rgb} of recitalTriangles(t,phase,s)){
  const ax=A[0]+ox,ay=A[1]+oy,az=A[2],ux=B[0]-A[0],uy=B[1]-A[1],vx=C[0]-A[0],vy=C[1]-A[1],det=ux*vy-uy*vx;if(Math.abs(det)<.012)continue;
  const x0=Math.max(0,Math.ceil(Math.min(ax,ax+ux,ax+vx))),x1=Math.min(W-1,Math.floor(Math.max(ax,ax+ux,ax+vx))),y0=Math.max(0,Math.ceil(Math.min(ay,ay+uy,ay+vy))),y1=Math.min(H-1,Math.floor(Math.max(ay,ay+uy,ay+vy)));
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
   const u=((x-ax)*vy-(y-ay)*vx)/det,v=((y-ay)*ux-(x-ax)*uy)/det;if(u<-.0001||v<-.0001||u+v>1.0001)continue;
   const z=az+u*(B[2]-az)+v*(C[2]-az),j=y*W+x;if(z<depth[j])continue;depth[j]=z;data[4*j]=rgb[0];data[4*j+1]=rgb[1];data[4*j+2]=rgb[2];data[4*j+3]=255;
  }
 }
 ctx.putImageData(image,0,0);g.imageSmoothingEnabled=false;g.drawImage(canvas,Math.round(cx-ox),Math.round(cy-oy));
}
