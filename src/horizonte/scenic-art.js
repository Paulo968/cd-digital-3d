import {paintFishing} from './fishing-render.js';
// Metric, original polygon meshes with directional face lighting and contact shadows.
// World space geometry is kept separate from the simulation and uses the existing canvas projection.
import {fishingPose} from './fishing.js';
import {hash,clamp,riverDistance,halfRiver} from './geography.js';
const rgb=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];
const tint=(c,k)=>'rgb('+rgb(c).map(v=>Math.round(clamp(v*k,0,255))).join(',')+')';
const mix=(a,b,t)=>a+(b-a)*t;
function polygon(g,pts,color){g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=color;g.fill()}
function line(g,pts,color,width=1){g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=color;g.lineWidth=width;g.stroke()}
export function mesh(g,screen,s,p){
 const c=Math.cos(p.a||0),n=Math.sin(p.a||0),faces=[];
 const world=([x,y,z=0])=>{const r=p.roll||0,yy=y*Math.cos(r)-z*Math.sin(r),zz=y*Math.sin(r)+z*Math.cos(r);return [p.x+x*c-yy*n,p.y+x*n+yy*c,zz+(p.z||0)]};
 const point=v=>{const [x,y,z]=world(v),q=screen(x,y);return [q[0],q[1]-z*s*.866]};
 const face=(vs,col,flat=false)=>{
  const w=vs.map(world),a=w[0],b=w[1],d=w[2],u=b.map((v,i)=>v-a[i]),v=d.map((v,i)=>v-a[i]);
  const N=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...N)||1;
  // faces oriented outwards; camera looks from +x, -y, +z
  if(N[0]*.612-N[1]*.612+N[2]*.5<=0)return;
  const light=.70+.30*Math.max(0,(-N[0]*.42-N[1]*.42+N[2]*.8)/l);
  faces.push({pts:vs.map(point),col:flat?col:tint(col,light),depth:w.reduce((k,[x,y,z])=>k+(x-y)*.612+z*.5,0)/w.length});
 };
 const box=(x,y,z,w,d,h,col)=>{
  const a=[x,y,z],b=[x+w,y,z],c=[x+w,y+d,z],d0=[x,y+d,z],A=[x,y,z+h],B=[x+w,y,z+h],C=[x+w,y+d,z+h],D=[x,y+d,z+h];
  face([a,b,B,A],col);face([b,c,C,B],col);face([c,d0,D,C],col);face([d0,a,A,D],col);face([A,B,C,D],col);
 };
 function roof(x,y,z,w,d,h,col){const a=[x,y,z],b=[x+w,y,z],c=[x+w,y+d,z],d0=[x,y+d,z],e=[x,y+d/2,z+h],f=[x+w,y+d/2,z+h];face([a,b,f,e],col);face([e,f,c,d0],col);face([b,c,f],col);face([d0,a,e],col)}
 function tube(rings,col,segments=10){for(let i=0;i<rings.length-1;i++){const ring=(r,j)=>[r[0],r[1]+Math.cos(j/segments*Math.PI*2)*r[3],r[2]+Math.sin(j/segments*Math.PI*2)*r[4]];for(let j=0;j<segments;j++)face([ring(rings[i],j),ring(rings[i],j+1),ring(rings[i+1],j+1),ring(rings[i+1],j)],col)}}
 const flush=()=>{faces.sort((a,b)=>a.depth-b.depth);for(const f of faces)polygon(g,f.pts,f.col)};
 // Joint-to-joint prism for independently animated arms, legs and tails.
 function limb(a,b,width,col){const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dy,dz)||1;
  const ax=Math.abs(dz/l)>.9?1:0,az=ax?0:1,ux=dy*az,uy=dz*ax-dx*az,uz=-dy*ax,ul=Math.hypot(ux,uy,uz)||1,u=[ux/ul*width/2,uy/ul*width/2,uz/ul*width/2],v=[(dy*u[2]-dz*u[1])/l,(dz*u[0]-dx*u[2])/l,(dx*u[1]-dy*u[0])/l];
  const ring=p=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([i,j])=>p.map((q,k)=>q+u[k]*i+v[k]*j));const A=ring(a),B=ring(b);
  for(let i=0;i<4;i++){const j=(i+1)%4;face([A[i],A[j],B[j],B[i]],col)}face(B,col);face(A.reverse(),col)
 }
 return {point,face,box,roof,tube,limb,flush};
}
function shadow(g,screen,s,x,y,rx,ry,alpha=.24){const [a,b]=screen(x,y);g.fillStyle='rgba(24,43,31,'+alpha+')';g.beginPath();g.ellipse(a,b,Math.max(1,rx*s),Math.max(1,ry*s),0,0,Math.PI*2);g.fill()}
const apron={x:-78,y:-79,w:156,d:40};
export function airportGround(g,scale,airport,nearest){
 g.save();g.translate(airport.x,airport.y);
 // No giant green rectangle: retain the continuous underlying procedural terrain.
 g.fillStyle='#9a9a75';g.fillRect(-188,-24,376,48);
 g.fillStyle='#a6a48e';g.fillRect(-185,-21,370,42);
 g.fillStyle='#535c5d';g.fillRect(-180,-18,360,36);
 g.fillStyle='#777e73';g.fillRect(apron.x,apron.y,apron.w,apron.d);
 g.fillRect(-10,-42,20,25);g.fillRect(-8,-90,16,12);
 // Deterministic aggregate, tire rubber, seams, worn markings; stable across zoom.
 if(scale>.28){for(let i=0;i<1150;i++){let x=-180+hash(i,3,91)*360,y=-18+hash(i,4,91)*36;g.fillStyle=i%3?'#63707188':'#343f4085';g.fillRect(x,y,.4+hash(i,5,91)*1.7,.3+hash(i,6,91)*.65)}
 for(let x=-176;x<180;x+=12){g.fillStyle='#3e494952';g.fillRect(x,-18,.15,36)}
 for(let i=0;i<90;i++){const x=-180+hash(i,7,91)*360,y=(i%2?1:-1)*(2+hash(i,8,91)*2);g.fillStyle='#30383977';g.fillRect(x,y,1+hash(i,9,91)*5,.25)}
 for(let x=-78;x<78;x+=6){g.fillStyle='#545e5d66';g.fillRect(x,-79,.14,40)}for(let y=-79;y<-39;y+=6){g.fillStyle='#545e5d66';g.fillRect(-78,y,156,.14)}}
 g.fillStyle='#e4e5d6';g.fillRect(-179,-16.8,358,.45);g.fillRect(-179,16.3,358,.45);
 for(let x=-144;x<145;x+=20)g.fillRect(x,-.55,10,1.1);
 for(const x of [-174,167])for(let y=-13;y<=13;y+=3.6)g.fillRect(x,y,7,1.4);
 for(const x of [-148,141])for(const y of [-9,7])g.fillRect(x,y,9,2.3);
 g.font='bold 7px monospace';g.textAlign='center';g.textBaseline='middle';g.save();g.translate(-157,0);g.rotate(-Math.PI/2);g.fillText('09',0,0);g.restore();g.save();g.translate(157,0);g.rotate(Math.PI/2);g.fillText('27',0,0);g.restore();
 g.strokeStyle='#e8c763';g.lineWidth=.65;g.beginPath();g.moveTo(0,-14);g.lineTo(0,-59);g.lineTo(-47,-59);g.moveTo(0,-59);g.lineTo(48,-59);g.stroke();
 for(const x of [-48,-25,25,48]){g.strokeStyle='#c9c5a5';g.lineWidth=.4;g.strokeRect(x-9,-74,18,25);g.fillStyle='#e5ca79';g.fillRect(x-.3,-69,.6,12)}
 // Ground signage, a small parking area, landscape edges.
 g.fillStyle='#566564';g.fillRect(-78,-89,46,8);for(let x=-75;x<-33;x+=4){g.fillStyle='#ddd7bc';g.fillRect(x,-88,.35,6)}
 for(let i=0;i<110;i++){const x=-198+hash(i,10,91)*396,y=(i%2?1:-1)*(28+hash(i,11,91)*9);g.fillStyle=i%3?'#73935490':'#b3ad7380';g.fillRect(x,y,2+hash(i,12,91)*5,.8)}
 g.restore();
 if(nearest){g.strokeStyle='#b9b49a';g.lineWidth=9;g.beginPath();g.moveTo(airport.x,airport.y-90);g.lineTo(...nearest);g.stroke();g.strokeStyle='#656e68';g.lineWidth=6;g.stroke()}
}
export function airportBuildings(g,screen,s,airport,day=1,weather={}){
 if(s<.08)return;const p={x:airport.x,y:airport.y,a:0};
 function building(x,y,w,d,h,col,roofCol,hangar=false){
  shadow(g,screen,s,p.x+x+w*.65,p.y+y+d*.65,w*.72,d*.43,.19);
  const m=mesh(g,screen,s,p);m.box(x,y,0,w,d,h,col);
  if(hangar)m.roof(x-.4,y-.4,h,w+.8,d+.8,3,roofCol);else m.box(x-.4,y-.4,h,w+.8,d+.8,.65,roofCol);
  if(s>.32){
   for(let i=1;i<w-1;i+=3.7){
    if(hangar){m.box(x+i,y-.05,.25,3.3,.12,h-.6,'#75888b');m.box(x+i,y-.15,h-.85,.15,.1,.75,'#c5d2ce')}
    else{m.box(x+i,y-.12,1.25,2.7,.19,2.8,day<.3?'#d4b575':'#3c6b79');m.box(x+i+.12,y-.23,2.15,.14,.08,1.9,'#acc7c2');}
   }
   for(let i=1;i<d-1;i+=3.4)m.box(x+w-.02,y+i,1.4,.13,2.4,2.4,day<.3?'#d4b575':'#426e79');
   if(!hangar){m.box(x+w*.48,y-2.6,4.1,9,3.4,.4,'#6f9c9e');m.box(x+w*.52,y-.26,0,4.4,.25,4,'#385b69')}
   if(s>.65)for(let i=1;i<w;i+=2.8){if(hangar){m.face([[x+i,y,h+.02],[x+i+.15,y,h+.02],[x+i+.15,y+d/2,h+3.02],[x+i,y+d/2,h+3.02]],'#c0ccca');}else m.box(x+i,y+.2,h+.65,.1,d-.1,.04,'#a8b7b3')}
  }
  m.flush();
 }
 building(-74,-83,37,14,6.5,'#d5c6a7','#e6ded0');building(33,-84,34,16,8,'#adbcc0','#9eafb6',true);
 const t=mesh(g,screen,s,p);shadow(g,screen,s,p.x+76,p.y-69,7,4,.22);
 t.box(72,-75,0,6,6,13,'#ccc6b2');t.box(70.8,-76.2,13,8.4,8.4,3,'#456e7d');t.box(70.5,-76.5,16,9,9,.6,'#cbd4cb');t.box(75,-72,16.6,.3,.3,3,'#c7d2cc');t.flush();
 if(s>.3){for(const x of [-172,-145,-115,-85,-55,-25,5,35,65,95,125,155,172])for(const y of [-19.2,19.2]){const q=screen(p.x+x,p.y+y);g.fillStyle=day<.42?'#fff1bb':'#e3daba';g.fillRect(Math.round(q[0]),Math.round(q[1]),Math.max(1,s*.35),Math.max(1,s*.35));if(day<.42)shadow(g,screen,s,p.x+x,p.y+y,1.3,.65,.10)}}
 if(s>.45){const a=mesh(g,screen,s,{x:p.x-93,y:p.y-55,a:0});a.box(0,0,0,.2,.2,6,'#c9c7ab');a.flush();const q=a.point([0,0,5.9]),tip=a.point([3.4,Math.sin((weather.time||0)*.7)*.7,5.4]);line(g,[q,tip],'#d8794f',Math.max(1,s*.8));line(g,[q,[mix(q[0],tip[0],.45),mix(q[1],tip[1],.45)]],'#f8f1d7',Math.max(1,s*.55))}
}
export function planeArt(g,screen,s,p,time=0,day=1){
 if(!p)return;
 // Actual 9m light utility aircraft; wing span 12m. No sprite enlargement.
 if(p.z<100)shadow(g,screen,s,p.x+p.z*.26,p.y-p.z*.16,5.6,2.8,Math.max(.025,.27*(1-p.z/110)));
 const m=mesh(g,screen,s,p),{face,box,tube,point}=m;
 const body='#efeee0',blue='#387c8a',dark='#253c48';
 tube([[-4.7,0,1.2,.15,.22],[-3.3,0,1.28,.45,.43],[-1.7,0,1.36,.73,.66],[1.2,0,1.38,.78,.69],[3.0,0,1.32,.63,.55],[4.05,0,1.28,.33,.33],[4.35,0,1.28,.12,.14]],body,12);
 // Wings and tail: sided surfaces with thickness, colored tips and flap seams.
 for(const side of [-1,1]){
  const wing=(v,z)=>[v[0],side*v[1],z];const shape=[[1.55,.45],[-.6,5.95],[-2.0,5.95],[-1.65,.45]];
  const upper=shape.map(v=>wing(v,1.95));const lower=shape.map(v=>wing(v,1.78));const order=side===1?upper:upper.slice().reverse();face(order,body);
  for(let i=0;i<4;i++){const j=(i+1)%4;face(side===1?[lower[i],lower[j],upper[j],upper[i]]:[lower[j],lower[i],upper[i],upper[j]],'#b6c6c5')}
  const tip=[[ -.58,5.1],[-.6,5.95],[-2,5.95],[-1.92,5.1]].map(v=>wing(v,1.97));face(side===1?tip:tip.reverse(),blue);
  const tail=[[-3.13,.12],[-4,2.05],[-4.63,2.05],[-4.63,.12]].map(v=>wing(v,1.5));face(side===1?tail:tail.reverse(),body);
  const windowY=side*.73;for(let i=0;i<3;i++){const x=-1.15+i*.76,vs=[[x,windowY,1.37],[x+.54,windowY,1.37],[x+.54,windowY,1.82],[x,windowY,1.82]];face(side===-1?vs:vs.reverse(),dark)}
  const stripe=[[ -3.1,side*.45,1.17],[2.82,side*.64,1.17],[2.82,side*.64,1.31],[-3.1,side*.45,1.31]];face(side===-1?stripe:stripe.reverse(),blue);
  if(p.z<3){box(-.45,side*1.19-.14,.28,.32,.28,.94,'#809198');box(-.68,side*1.19-.23,.0,.65,.46,.55,'#263438');}
 }
 face([[-4.5,-.035,1.5],[-2.8,-.035,1.5],[-3.86,-.035,3.07],[-4.5,-.035,3.07]],blue);
 face([[-2.8,.035,1.5],[-4.5,.035,1.5],[-4.5,.035,3.07],[-3.86,.035,3.07]],blue);
 face([[1.35,-.62,1.75],[2.4,-.48,1.66],[2.1,-.23,1.96],[1.36,-.23,2.03]],dark);
 face([[1.36,.23,2.03],[2.1,.23,1.96],[2.4,.48,1.66],[1.35,.62,1.75]],dark);
 if(p.z<3)box(3.05,-.2,0,.54,.4,.55,'#263438');
 m.flush();
 if(s>.65){const center=point([4.45,0,1.28]),rad=1.15,phase=time*13;for(let i=0;i<2;i++){const a=phase+i*Math.PI/2;line(g,[point([4.45,Math.cos(a)*-rad,1.28+Math.sin(a)*-rad]),point([4.45,Math.cos(a)*rad,1.28+Math.sin(a)*rad])],'#364647aa',Math.max(1,s*.14))}g.fillStyle='#b5c5c6';g.fillRect(center[0]-.2*s,center[1]-.2*s,.4*s,.4*s)}
 if(day<.5||s>2){for(const side of [-1,1]){const q=point([-1.1,side*5.91,1.94]);g.fillStyle=side===1?'#82dba1':'#fa775b';g.fillRect(q[0],q[1],Math.max(1,s*.21),Math.max(1,s*.21))}}
}
export function boatArt(g,screen,s,p,time,day,weather,sceneTime=0){
 if(s<.27)return;const f=fishingPose(sceneTime),bob=Math.sin(sceneTime*2)*.055;
 const m=mesh(g,screen,s,{...p,z:bob,roll:f.roll}),{point,face,box,limb}=m;
 const ring=[[-3,-.75],[1.7,-.95],[3.2,0],[1.7,.95],[-3,.75]],bottom=[[-2.8,-.52],[1.7,-.62],[2.9,0],[1.7,.62],[-2.8,.52]];
 // Reflections, wake and animated ripples have world-space geometry.
 // Procedural river surface: stationary spatial seeds, animated glimmers, varied depth tone.
 if(s>1.25){const x0=Math.floor(p.x/3)*3,y0=Math.floor(p.y/3)*3;
  for(let i=-9;i<=9;i++)for(let j=-9;j<=9;j++){const x=x0+i*3+hash(i+x0,j+y0,61)*2,y=y0+j*3+hash(i+x0,j+y0,62)*2;
   const d=riverDistance(x,y,30);if(d>halfRiver-2)continue;
   const [a,b]=screen(x,y),v=.5+.5*Math.sin(time*.07+hash(i+x0,j+y0,63)*6.28);
   g.fillStyle=hash(i+x0,j+y0,64)>.62?'rgba(178,227,216,'+(.13+.22*v)+')':'rgba(27,94,110,'+(.04+.15*v)+')';
   g.fillRect(Math.round(a),Math.round(b),Math.max(1,Math.round(s*(.65+hash(i+x0,j+y0,65)*1.9))),Math.max(1,Math.round(s*.065)));
  }
 }
 const q=screen(p.x,p.y);g.save();g.globalAlpha=.28;g.fillStyle='#224e56';g.beginPath();g.ellipse(q[0]+s*.4,q[1]+s*.27,s*3.4,s*.65,0,0,Math.PI*2);g.fill();g.restore();
 for(let i=0;i<7;i++){const t=(time*.035+i/7)%1,tail=3.1+t*9,spread=.8+t*2.8;for(const v of [-1,1])line(g,[point([-tail,v*spread,0]),point([-tail-1.5,v*(spread+.24),0])],'rgba(194,236,217,'+(.55*(1-t))+')',Math.max(1,s*.08))}
 for(let i=0;i<4;i++){const a=(time*.025+i*.25)%1;line(g,[point([-2-a*2,-1.5-a,0]),point([1+a*2,-1.5-a,0])],'#bce5cf66',Math.max(1,s*.06))}
 const {x,y,hip,lean,arm,swim}=f;
 if(s>=9)paintFishing(g,q,s,p,f);
 else {
 // Tapered hull, painted sides, inner timber planks, seats and transom.
 for(let i=0;i<5;i++){const j=(i+1)%5;face([[...bottom[i],.02],[...bottom[j],.02],[...ring[j],.65],[...ring[i],.65]],'#327c81');face([[...ring[i],.45],[...ring[j],.45],[...ring[j],.56],[...ring[i],.56]],'#e5ddbc')}
 face(ring.map(v=>[...v,.3]),'#856043');
 for(let x=-2.65;x<2.35;x+=.37){const wid=x>1.6?(.8*(3.2-x)/1.6):.76;box(x,-wid,.31,.32,wid*2,.018,Math.round(x*100)%2?'#b08055':'#96704c')}
 for(const x of [-1.75,.05,1.6])box(x,-.82,.45,.42,1.64,.13,'#bc9362');
 for(let i=0;i<5;i++){const j=(i+1)%5;const inner=v=>[v[0]*.96,v[1]*.85,.66];face([[...ring[i],.66],[...ring[j],.66],inner(ring[j]),inner(ring[i])],'#eee1bd')}
 box(-3.15,-.24,.05,.38,.48,.66,'#3d5759');box(-3.27,-.31,.67,.61,.62,.32,'#526b6a');
 // Articulated character: feet, knees, hips, shoulders and hands are separate joints.
 const shoulder=[x+.08,y+lean*.22,hip+.46],head=[x+.1,y+lean*.32,hip+.65];
 const elbow=[x+.32,y-.25+lean*.12,hip+.30+arm*.38],hand=[x+.58,y-.35+lean*.14,hip+.30+arm*.62];
 if(!swim&&hip>.02){
  for(const side of [-1,1]){const v=y+side*.13,knee=[x+.28,v,Math.max(.38,hip-.23)],foot=[x+.54,v,Math.max(.32,hip-.55)];limb([x,v,hip],knee,.20,'#354a55');limb(knee,foot,.17,'#354a55');box(foot[0]-.04,foot[1]-.09,foot[2]-.07,.27,.18,.12,'#514535')}
 }
 limb([x,y,hip],shoulder,.46,'#b66139');
 limb([shoulder[0],shoulder[1]-.23,shoulder[2]-.03],elbow,.15,'#ba6d41');limb(elbow,hand,.13,'#cf9b74');
 const e2=[x+.26,y+.27,hip+.31+Math.sin(f.t*4)*.08],h2=[x+.49,y+.22,hip+.31+(swim?Math.abs(arm)*.32:.07)];
 limb([shoulder[0],shoulder[1]+.22,shoulder[2]-.05],e2,.15,'#b66139');limb(e2,h2,.13,'#cf9b74');
 box(head[0]-.16,head[1]-.18,head[2]-.10,.33,.36,.27,'#d3a27a');box(head[0]-.17,head[1]-.19,head[2]+.10,.34,.38,.085,'#5e4535');
 const talking=!!f.dialogue,openMouth=talking?.025+.04*Math.abs(Math.sin(f.t*18)):f.t>14.7&&f.t<16.15?.065:.025;
 for(const yy of [-.13,.06])box(head[0]+.165,head[1]+yy,head[2]+.04,.016,.065,.05,'#493e33');
 box(head[0]+.17,head[1]-.045,head[2]-.04,.018,.095,openMouth,'#603d34');
 // Dog shifts toward the side and barks, with a visibly opening jaw.
 const dx=f.dogX,dy=f.dogY,dz=f.dogHop+(f.bark?.055*Math.sin(f.t*30):0),sit=f.dogSit,headDrop=sit*.25;
 for(const xx of [-.24,.28])for(const yy of [-.24,.18]){const step=.065*Math.sin(f.t*11+xx*9+yy*12)*(f.t>11&&f.t<15?1:.15);limb([dx+xx,dy+yy,.76+dz-(xx<0?sit:0)],[dx+xx+step,dy+yy,.48],.13,'#a16b43')}
 box(dx-.3,dy-.29,.74+dz-sit*.45,.76,.58,.36,'#ba824d');box(dx+.27,dy-.22,.99+dz-headDrop,.38,.45,.37,'#d09b63');box(dx+.12,dy-.23,.78+dz,.22,.46,.31,'#efd4ae');
 box(dx+.57,dy-.15,1.08+dz-headDrop,.25,.31,.15,'#ecc79b');box(dx+.58,dy-.15,1.04+dz-headDrop-(f.bark?.09:0),.20,.3,.075,'#b98254');box(dx+.79,dy-.055,1.13+dz-headDrop,.07,.12,.07,'#423c36');
 const earBounce=f.captain*.035*Math.sin(f.t*8);box(dx+.29,dy-.30,1.05+dz-headDrop+earBounce,.18,.14,.26,'#785037');box(dx+.29,dy+.21,1.05+dz-headDrop-earBounce,.18,.14,.26,'#785037');
 box(dx+.46,dy-.23,1.22+dz-headDrop,.035,.06,.045,'#332e28');box(dx+.46,dy+.205,1.22+dz-headDrop,.035,.06,.045,'#332e28');box(dx+.19,dy-.29,.96+dz,.08,.58,.08,'#b44b38');box(dx+.19,dy-.31,.88+dz,.11,.036,.10,'#e4c16b');
 limb([dx-.3,dy,.93+dz-sit*.4],[dx-.8,dy+Math.sin(f.t*(9+f.captain*5))*(.29+f.captain*.15),1.16+dz],.11,'#a16b43');
 const hat=f.hat.owner==='dog'?{x:dx+.43,y:dy,z:1.36+dz-headDrop}:f.hat;box(hat.x-.28,hat.y-.28,hat.z,.56,.56,.065,'#a37a43');box(hat.x-.19,hat.y-.20,hat.z+.065,.38,.40,.05,'#755035');box(hat.x-.18,hat.y-.19,hat.z+.115,.36,.38,.13,'#d8b77b');
 box(.45,-.58,.31,.46,.34,.28,'#647d8a');box(.43,-.60,.59,.50,.38,.07,'#dae1c9');
 if(f.fish){const v=f.fish,tail=Math.sin(f.t*17)*.12; // silver-green fish, tail flicks independently
  const A=[v.x-.32,v.y,v.z],B=[v.x+.28,v.y,v.z],C=[v.x,v.y-.15,v.z],D=[v.x,v.y+.15,v.z],T=[v.x,v.y,v.z+.19],U=[v.x,v.y,v.z-.14];
  for(const poly of [[A,C,T],[C,B,T],[B,D,T],[D,A,T],[C,A,U],[B,C,U],[D,B,U],[A,D,U]])face(poly,'#93c5b4');
  face([[v.x-.28,v.y,v.z],[v.x-.51,v.y+tail,v.z+.2],[v.x-.51,v.y-tail,v.z-.17]],'#6a9e9c');box(v.x+.18,v.y-.097,v.z+.045,.06,.035,.055,'#263d3e');
 }
 m.flush();
 // Rod follows the hand, bends under load, and floats alongside the boat during the fall.
 const dropped=f.t>=16.15&&f.t<23.2;
 const base=dropped?[-1.6,-.92,.13]:hand,tip=dropped?[.2,-2.2,.04]:[hand[0]+.65,hand[1]-2.8*Math.cos(f.rod*.76),Math.max(.2,hand[2]+1.1+f.rod*.9)],mid=[mix(base[0],tip[0],.55),mix(base[1],tip[1],.55),mix(base[2],tip[2],.55)+.17];
 line(g,[point(base),point(mid),point(tip)],'#635739',Math.max(1,s*.075));
 if(!dropped){const end=f.fish?[f.fish.x,f.fish.y,f.fish.z]:[tip[0],tip[1],.04+(f.t>7.5&&f.t<8.8?-.09*Math.abs(Math.sin(f.t*15)):0)];line(g,[point(tip),point(end)],'#e3ebd2c0',1);if(!f.fish){const q=point(end);g.fillStyle='#ef8055';g.fillRect(q[0],q[1],Math.max(1,s*.13),Math.max(1,s*.23))}}
 }
 if(day<.4){const [lx,ly]=point([2.05,.16,.86]),r=Math.max(3,s*.65),glow=g.createRadialGradient(lx,ly,0,lx,ly,r*2.5);glow.addColorStop(0,'#ffd996aa');glow.addColorStop(1,'#ffd99600');g.fillStyle=glow;g.fillRect(lx-r*2.5,ly-r*2.5,r*5,r*5);g.fillStyle='#ffe3a5';g.fillRect(lx-r*.22,ly-r*.35,Math.max(2,r*.44),Math.max(3,r*.72))}
 function spray(x,y,t,large){if(t<0)return;const q=point([x,y,0]);g.save();g.globalAlpha=(1-t)*.85;g.strokeStyle='#d4f1e5';g.lineWidth=Math.max(1,s*.055);for(let i=0;i<3;i++){g.beginPath();g.ellipse(q[0],q[1],Math.max(1,s*(.2+t*(large?2.6:1.1)+i*.25)),Math.max(1,s*(.12+t*.55+i*.1)),0,0,Math.PI*2);g.stroke()}for(let i=0;i<(large?19:8);i++){const a=i*2.39996,v=(.3+hash(i,12,3))*t*(large?2:1),z=Math.sin(t*Math.PI)*(.35+hash(i,13,3))*(large?1.7:.58),p=point([x+Math.cos(a)*v,y+Math.sin(a)*v,z]);g.fillStyle=i%2?'#b5e1dc':'#f3fff1';g.fillRect(p[0],p[1],Math.max(1,s*.07),Math.max(1,s*.09))}g.restore()}
 spray(-1.65,-1.93,f.splash,true);spray(.35,-2.7,f.fishSplash,false);
 if(f.wet>0&&!swim&&s>1.25){g.save();g.globalAlpha=f.wet*.8;g.fillStyle='#caeee6';for(let i=0;i<6;i++){const p=point([x+.18+Math.sin(i*2.3)*.27,y+Math.cos(i)*.22,hip+.4-((f.t*1.2+i/6)%1)*.55]);g.fillRect(p[0],p[1],Math.max(1,s*.045),Math.max(1,s*.10))}g.restore()}
 if(swim){const q=point([x,y,0]);g.strokeStyle='#c1e8db88';g.lineWidth=Math.max(1,s*.045);g.beginPath();g.ellipse(q[0],q[1],s*(.42+Math.abs(Math.sin(f.t*6))*.5),s*.23,0,0,Math.PI*2);g.stroke()}
}

