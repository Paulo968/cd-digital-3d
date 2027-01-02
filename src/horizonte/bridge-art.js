import {hash,clamp} from './geography.js';
import {bridgeFaces,oldBridge,newBridge,crossings,traffic,mapRise,deckHeight} from './bridge-model.js';

const {sin,cos,PI}=Math;
function polygon(g,color,p){
 g.fillStyle=color;g.beginPath();g.moveTo(...p[0]);
 for(let i=1;i<p.length;i++)g.lineTo(...p[i]);
 g.closePath();g.fill();
}
function oval(g,color,x,y,w,h){
 g.fillStyle=color;g.beginPath();g.ellipse(x,y,w,h,0,0,PI*2);g.fill();
}
function line(g,c,w,...p){
 g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(...p[0]);
 for(let i=1;i<p.length;i++)g.lineTo(...p[i]);g.stroke();
}
function halo(g,x,y,r){
 const glow=g.createRadialGradient(x,y,0,x,y,r);
 glow.addColorStop(0,'#fff3bb');glow.addColorStop(.2,'#ffcd74aa');glow.addColorStop(1,'#ffb35100');
 g.fillStyle=glow;g.fillRect(x-r,y-r,2*r,2*r);
}
function faces(g,P,batch){
 for(const {c,p} of batch){
  const q=p.map(([x,y,z])=>P(x,y,z));
  polygon(g,c,q);
  // Seal seams between coplanar spans on fractional pixel boundaries.
  g.strokeStyle=c;g.lineWidth=.38;g.stroke();
 }
}
function person(g,x,y,s,t,dir,shirt,pioneer=false,load=false){
 const step=sin(t*5.4),skin='#9b5b38';
 g.save();g.translate(x,y);g.scale(s*dir,s);g.lineCap='round';
 for(const side of [1,-1]){
  const knee=[side*step*.16+.07,-.4],foot=[side*step*.32,-.06-Math.max(0,side*cos(t*5.4))*.14];
  line(g,side===1?'#534943':'#2e3640',.16,[0,-.85],knee,foot);
  line(g,'#392d25',.1,foot,[foot[0]+.12,foot[1]]);
 }
 g.translate(0,-.046*Math.abs(step));
 polygon(g,shirt,[[-.19,-1.4],[.17,-1.4],[.23,-.76],[-.2,-.79]]);
 line(g,skin,.12,[0,-1.27],[-.07,-1.02],load?[.27,-1.59]:[-step*.23,-.86]);
 oval(g,skin,.03,-1.56,.16,.19);
 if(pioneer){
  oval(g,'#654225',0,-1.7,.4,.07);oval(g,'#bc8d4d',0,-1.77,.225,.12);
  if(load){line(g,'#4b3926',.13,[-1.32,-1.42],[1.5,-1.78]);line(g,'#bd8642',.045,[-1.32,-1.47],[1.5,-1.83])}
 }else oval(g,'#302821',0,-1.67,.17,.105);
 g.restore();
}
function vehicle(g,P,b,m,t,level,night){
 const {d,side,dir,color,walker}=m,z=level(d)+.04;
 const p=(u,l,h)=>{const [x,y]=b.sample(d+u*dir,side+l);return P(x,y,z+h*1.18)};
 const [x,y]=p(0,0,.12),s=y-p(0,0,1.12)[1];
 if(walker){person(g,x,y,s,t+d*.12,dir,color);return}
 const face=(c,...v)=>polygon(g,c,v.map(q=>p(...q)));
 face('#393b3c',[-2.3,-1.1,0],[2.38,-1.1,0],[2.38,1,0],[-2.3,1,0]);
 face(color,[-2.15,-.92,.25],[2.15,-.92,.25],[2.15,-.92,.79],[1.66,-.92,.91],[-2.15,-.92,.94]);
 face('#dfd9c6',[-2.15,-.92,.94],[2.15,-.92,.79],[2.15,.92,.79],[-2.15,.92,.94]);
 face('#273e45',[-1.8,-.84,.94],[-1.2,-.84,1.5],[.61,-.84,1.5],[1.26,-.84,.88]);
 face('#52717c',[.61,-.84,1.5],[.61,.84,1.5],[1.26,.84,.88],[1.26,-.84,.88]);
 face(color,[-1.23,-.87,1.54],[.64,-.87,1.54],[.64,.87,1.54],[-1.23,.87,1.54]);
 line(g,color,s*.1,p(-.39,-.86,.94),p(-.39,-.86,1.51));
 for(const dx of [-1.37,1.38]){
  const [a,k]=p(dx,-.93,.31);oval(g,'#262832',a,k,s*.34,s*.34);oval(g,'#b0aa9c',a,k,s*.17,s*.17);
 }
 const light=p(2.09,-.87,.62);
 oval(g,'#fff6bd',...light,s*.17,s*.11);if(night)halo(g,...light,s*1.5);
}
const mapMeshes=new Map(),panoramaMeshes=new Map();
function span(g,P,b,t,night,map=false,still=false){
 const cache=map?mapMeshes:panoramaMeshes,level=d=>map?mapRise(b,d):deckHeight(b,d);
 if(!cache.has(b))cache.set(b,bridgeFaces(b,level,map?0:-.12));
 const mesh=cache.get(b);
 faces(g,P,mesh.under);faces(g,P,mesh.road);
 if(!still)for(const m of traffic(b,t))vehicle(g,P,b,m,t,level,night);
 faces(g,P,mesh.front);
}
export function drawCrossings(g,screen,scale,rect,t,day,ghost){
 if(scale<.36||rect.x0>250||rect.x1< -45||rect.y1< -535||rect.y0> -385)return;
 const P=(x,y,z)=>{const p=screen(x,y);p[1]-=z*scale*.866;return p};
 for(const b of crossings){
  span(g,P,b,t,day<.32,true,ghost&&b===oldBridge);
  if(day<.32)for(const lamp of mapMeshes.get(b).lamps)halo(g,...P(...lamp),scale*3.6);
 }
}
function gradient(g,h,stops){
 const grad=g.createLinearGradient(0,0,0,h);
 for(const [t,c] of stops)grad.addColorStop(t,c);
 return grad;
}
function tree(g,x,y,r,i){
 const shades=[['#224e44','#40764a','#80a64b'],['#304c37','#5b8344','#a5b652'],['#183e3e','#34634b','#668f4d'],['#504a37','#926242','#e4aa4e']][i%15===1?3:i%3];
 line(g,'#574330',r*.16,[x,y],[x-.12*r,y-1.6*r]);
 for(let k=0;k<10;k++){
  const a=x+(hash(i,k,5)-.5)*r*1.3,b=y-r*(.78+.82*hash(i,k,8)+k*.061),s=r*(.35+hash(i,k,6)*.49);
  const p=Array.from({length:8},(_,m)=>[a+s*cos(m*.7854),b+s*.83*sin(m*.7854)]);
  polygon(g,shades[k<4?0:1],p);
  polygon(g,k<4?shades[1]:shades[2],[p[4],p[5],p[6],p[7],[a,b-s*.22]]);
 }
}
function house(g,x,y,s,i,past){
 const wall=past?'#e1c397':['#f6e0b7','#d1cbad','#ffecbe','#c4d7c7'][i%4];
 g.fillStyle=wall;g.fillRect(x-s,y-s,s*2,s);
 g.fillStyle='#967e63';g.fillRect(x+s*.46,y-s,.54*s,s);
 const tile=past?'#826243':['#b15637','#a4482e','#c87b47'][i%3];
 polygon(g,tile,[[x-1.2*s,y-.94*s],[x-.58*s,y-1.46*s],[x+.69*s,y-1.46*s],[x+1.2*s,y-.94*s]]);
 polygon(g,'#d27e48',[[x-1.2*s,y-.94*s],[x-.58*s,y-1.46*s],[x+.69*s,y-1.46*s],[x+.23*s,y-.94*s]]);
 g.fillStyle='#47382b';g.fillRect(x-.21*s,y-.7*s,s*.33,s*.7);g.fillRect(x-.82*s,y-.7*s,s*.34,s*.37);
}
// Paint the banks once for each view. The river and the moving actors
// are drawn on top; no images or remote textures are needed.
function banks(g,w,h,horizon,water,past){
 const seed=hash;
 g.fillStyle=gradient(g,h,[[0,'#599abb'],[horizon/h*.75,'#ffd9a0'],[horizon/h,'#ffe4ad'],[1,'#f2b764']]);g.fillRect(0,0,w,h);
 const sunX=w*.24,sunY=horizon*.49;
 halo(g,sunX,sunY,Math.min(w,h)*.245);oval(g,'#fff3c4',sunX,sunY,h*.042,h*.042);
 for(let i=0;i<32;i++){
  const x=w*seed(i,21),y=horizon*(.25+seed(i,22)*.47),r=w*(.03+seed(i,23)*.13);
  polygon(g,'#fff5d94d',[[x-r,y],[x-.21*r,y-.019*h],[x+.1*r,y-.014*h],[x+.2*r,y-.022*h],[x+r,y]]);
 }
 for(let j=0;j<4;j++){
  const p=[[0,horizon]],ridge=Math.min(w*.93,h,horizon*1.76);
  for(let i=0;i<=76;i++){
   const y=horizon-ridge*(.026+(3-j)*.037+.071*sin(i*.097+j*3.4)**2+seed(i,j)*.013);
   p.push([w*i/76,y]);
  }
  polygon(g,['#af9990','#898e7a','#708364','#4c6d56'][j],[...p,[w,horizon]]);
 }
 for(let i=0;i<(past?9:110);i++){
  const x=w*seed(i,31),s=Math.min(w/36,h/38)*(.31+.43*seed(i,34));
  if(Math.abs(x/w-.45)>.1)house(g,x,horizon-(1-i/110)*h*.052,s,i,past);
 }
 for(let i=0;i<90;i++)tree(g,w*seed(i,35),horizon+1,(.006+.018*seed(i,36))*Math.min(w,h),i);
 g.fillStyle=gradient(g,h,[[0,'#eed095'],[horizon/h,'#a7b498'],[(horizon+(water-horizon)*.5)/h,'#538985'],[1,'#164951']]);g.fillRect(0,horizon,w,h-horizon);
 for(let i=0;i<480;i++){
  const x=w*seed(i,60),y=horizon+(h-horizon)*seed(i,61);
  g.fillStyle=Math.abs(x/w-.24)<.035+seed(i,63)*.044?'#ffda9370':i%3?'#d6e3b32b':'#183f4229';
  g.fillRect(x,y,seed(i,62)*w*.055+2,seed(i,64)*h*.002+.4);
 }
 for(const side of [-1,1]){
  const X=u=>w*(side<0?u:1-u);
  const shore=Array.from({length:29},(_,i)=>{
   const q=i/28,u=.36-.29*q+.053*sin(q*9+side)+.017*seed(i,side,21);
   return [X(u),horizon+q*(water-horizon+h*.115)];
  });
  const bank=[[X(0),horizon-8],...shore,[X(0),water+h*.16]];
  polygon(g,'#c89962',bank);
  polygon(g,'#465d37',bank.map(([x,y])=>[x+side*w*.012,y-3]));
  for(const [i,[x,y]] of shore.entries()){
   const r=Math.min(h,w)*(.006+.024*seed(i,9));
   oval(g,'#243e3e77',x,y+1,r*1.2,r*.38);
   oval(g,i%2?'#8d8155':'#a7a073',x,y-1,r,r*.39);
   if(i%3===0)tree(g,x+side*r,y-r*.4,r*1.9,i);
  }
  for(let i=0;i<68;i++){
   const q=i/68,r=Math.min(w,h)*(.014+.064*q)*(.58+seed(i,side,32));
   const x=X((.345-q*.25)*seed(i,side,44)),y=horizon+(water-horizon)*q;
   if(i%5===1&&i<40&&(!past||i%20===1))house(g,x+side*r,y,r*.93,i,past);
   else tree(g,x,y,r,i+(side>0?70:0));
  }
 }
}
// One walking cycle, a two-wheeled cart and a pair of traces.
function cart(g,x,y,k,t){
 g.save();g.translate(x,y);g.scale(k,k);g.lineCap='round';
 const brown='#64351d',chestnut='#975331',mane='#38261e',stride=3.8*t;
 for(const side of [1,-1])for(const front of [-1,1]){
  const hip=front*.62,phase=stride+(side<0?PI:0)+front*1.09;
  const knee=[hip+.22*sin(phase)+front*.08,-.51-.14*Math.max(0,cos(phase))];
  const foot=[hip+.36*sin(phase-.43),-.075-.19*Math.max(0,cos(phase))];
  line(g,side===1?brown:chestnut,.135,[hip,-1.18],knee,foot);
  line(g,mane,.125,foot,[foot[0]+.095,foot[1]]);
 }
 line(g,mane,.14,[-.78,-1.34],[-1.01,-1.17],[-1.23,-.69+.1*sin(stride)],[-1.31,-.49+.1*sin(stride)]);
 oval(g,chestnut,-.05,-1.18,.91,.39);oval(g,chestnut,-.57,-1.18,.39,.42);
 const bob=.05*sin(stride*2);
 polygon(g,chestnut,[[.2,-1.51],[.83,-2.03+bob],[1.11,-1.88+bob],[.8,-1],[.4,-.95]]);
 line(g,mane,.105,[.2,-1.53],[.82,-2.03+bob],[1.09,-1.98+bob]);
 polygon(g,brown,[[.88,-1.95+bob],[.82,-2.23+bob],[1.05,-2.03+bob],[1.11,-2.24+bob],[1.18,-1.96+bob],[1.63,-1.63+bob],[1.48,-1.43+bob],[.98,-1.62+bob]]);
 oval(g,mane,1.5,-1.55+bob,.14,.09);oval(g,'#f0cc95',1.18,-1.85+bob,.044,.044);
 line(g,'#e3b365',.034,[1.47,-1.73+bob],[1.34,-1.52+bob],[-2.33,-1.42]);
 line(g,mane,.1,[.49,-1.66],[.65,-1.19],[.47,-.89]);
 line(g,'#714521',.092,[.62,-1.04],[-2.55,-.58]);
 for(let i=0;i<3;i++){
  oval(g,'#bb9458',-4.2+i*.55,-1.23,.46,.4);
  line(g,'#6d5334',.03,[-4.27+i*.55,-1.59],[-4.32+i*.55,-1]);
 }
 const bounce=.035*sin(t*7);
 line(g,'#433c31',.18,[-2.66,-1.22],[-2.12,-1.08],[-2.04,-.64]);
 line(g,'#efe0b6',.39,[-2.63,-1.22],[-2.6,-1.75+bounce]);
 line(g,brown,.12,[-2.57,-1.66+bounce],[-2.32,-1.37],[-2.03,-1.45]);
 oval(g,brown,-2.55,-1.95+bounce,.168,.22);
 oval(g,'#684424',-2.57,-2.12+bounce,.43,.073);oval(g,'#b18444',-2.57,-2.18+bounce,.226,.118);
 for(let i=0;i<3;i++){g.fillStyle=i===0?'#513722':'#966036';g.fillRect(-4.88,-.71-i*.203,2.74,.178)}
 for(const u of [-4.72,-3.56,-2.32])line(g,'#4c3726',.085,[u,-.55],[u,-1.34]);
 for(let i=0;i<6;i++){
  const a=t*1.46/.56+i*PI/6;
  line(g,'#523b26',.05,[-3.59-cos(a)*.56,-.56-sin(a)*.56],[-3.59+cos(a)*.56,-.56+sin(a)*.56]);
 }
 g.strokeStyle='#37291e';g.lineWidth=.09;g.beginPath();g.arc(-3.59,-.56,.54,0,PI*2);g.stroke();oval(g,'#a17241',-3.59,-.56,.127,.127);
 g.restore();
}
const smooth=x=>(x=clamp(x,0,1),x*x*(3-2*x));
function floating(g,w,h,water,t){
 const close=smooth((t-7)/5)*(1-smooth((t-20)/5));
 const k=Math.min(w/68,h/33)*(1-close)+Math.min(w/10.5,h/9.6)*close;
 const horse=(t-15.5)*1.46+1.55,center=(horse-1.55)*close;
 const X=u=>w/2+(u-center)*k;
 const Z=u=>water+.047*(u-center)*k+k*(.07*sin(u*.75-t*1.4)-.61);
 const a=Math.max(-35,Math.floor(center-w/(2*k))-2),b=Math.min(35,Math.ceil(center+w/(2*k))+2);
 // Wood cross-ties rest on paired horizontal drums bound with steel hoops.
 for(let u=Math.floor(a/1.28)*1.28;u<b+1;u+=1.28){
  const x=X(u),y=Z(u);
  oval(g,'#22434677',x,y+.69*k,1.1*k,.11*k);
  oval(g,'#423b30',x+.05*k,y+.26*k,.45*k,.445*k);
  oval(g,'#8b7964',x,y+.25*k,.414*k,.395*k);
  oval(g,'#484438',x,y+.25*k,.36*k,.35*k);
  oval(g,'#675e4b',x,y+.25*k,.305*k,.30*k);
  oval(g,'#c19d69',x+.11*k,y+.12*k,.047*k,.047*k);
  line(g,'#a08454',k*.055,[x-.43*k,y-.06*k],[x-.33*k,y+.49*k]);
  line(g,'#a08454',k*.055,[x+.43*k,y-.06*k],[x+.33*k,y+.49*k]);
 }
 for(let u=a;u<b;u+=.5){
  const x=X(u),y=Z(u),q=X(u+.5),r=Z(u+.5);
  polygon(g,'#553a26',[[x,y],[q+.4,r],[q+.4,r-.24*k],[x,y-.24*k]]);
  polygon(g,['#bd925a','#ab7846','#d29b5f','#c08a4e'][Math.abs(u*2)%4],[[x,y-.23*k],[q,r-.23*k],[q+.23*k,r-.72*k],[x+.23*k,y-.72*k]]);
  line(g,'#694223',.022*k,[x,y-.23*k],[x+.23*k,y-.72*k]);
 }
 for(let i=0;i<14;i++){
  const d=-30+4.55*i+(i%2?1:-1)*(t-14)*.58;
  if(d<a||d>b||Math.abs(d-horse+1.5)<4.2||Math.abs(d-((t-16)*-.92+4.3))<1.6)continue;
  person(g,X(d),Z(d)-k*.59,k,t+i,i%2?1:-1,i%3?'#fff3c9':'#9c7551',true,i%3===0);
 }
 cart(g,X(horse),Z(horse)-.36*k,k,t-15.5);
 const worker=(t-16)*-.92+4.3;
 person(g,X(worker),Z(worker)-.22*k,k*1.06,t,-1,'#f9e5bc',true,true);
}
// Freeze the background across frames. Only the river, traffic, wildlife,
// floating crossing and lighting are animated, on a bounded-size surface.
export function createBridgePainter(makeCanvas){
 const back=makeCanvas(),reflection=makeCanvas();
 let last='';
 return (g,w,h,view,t,night)=>{
  const past=view==='past',nova=view==='nova',focus=nova?newBridge:oldBridge;
  const target=nova?[87,-431]:[95.5,-507.5],scale=Math.min(w/(nova?170:112),h/(nova?72:56));
  const water=h*.51+(past?h*.012:focus.height*scale*.56);
  const horizon=Math.max(h*.34,Math.min(h*.425,water-scale*(nova?25:31)));
  const proj=(x,y,z)=>{
   const depth=y-target[1],s=scale/(1+depth/181);
   return [w*.5+(x-target[0])*s,water-((water-horizon)*depth/181+z*scale)/(1+depth/181)];
  };
  const key=[w,h,past,nova].join('/');
  if(key!==last){
   last=key;back.width=reflection.width=w;back.height=reflection.height=h;
   const bg=back.getContext('2d'),rg=reflection.getContext('2d');
   banks(bg,w,h,horizon,water,past);
   if(!past)for(const b of nova?[newBridge]:crossings){
    // The curved approach beyond the right bank is behind the riverside trees.
    span(rg,(x,y,z)=>{
     const [a,k]=proj(x,y,-z);
     return [a+1.35*sin(k*1.58),k];
    },b,0,false,false,true);
   }
  }
  g.drawImage(back,0,0);
  if(!past){
   g.globalAlpha=.29;
   // Copy the cached reflection once. Hundreds of narrow canvas copies
   // would force some software renderers to snapshot the same bitmap.
   g.drawImage(reflection,sin(t*2.4)*1.35,cos(t*1.7)*.65);
   g.globalAlpha=1;
  }
  for(let i=0;i<84;i++){
   const u=hash(i,20),y=horizon+(h-horizon)*hash(i,21),x=w*((u+t*.005)%1);
   g.fillStyle=i%3?'#fff9b560':'#16434344';g.fillRect(x,y,(.009+.015*(1+sin(i+t*2)))*w,1.5);
  }
  for(let i=0;i<5;i++){
   const x=((t*.031+i*.03+.32)%1)*w,y=horizon*(.37+.14*sin(i*6.9+t*.67)),r=Math.min(w,h)*.009;
   line(g,'#535747',Math.max(1,r*.21),[x-r,y-r*.55*cos(t*4+i)],[x,y],[x+r,y-r*.55*cos(t*4+i)]);
  }
  if(past)floating(g,w,h,water,t);
  else for(const b of nova?[newBridge]:crossings)span(g,proj,b,t,night);
  if(!past||t<12||t>20)for(const side of [-1,1]){
   g.save();
   if(past)g.globalAlpha=1-smooth((t-7)/5)*(1-smooth((t-20)/5));
   if(!nova){
    const [a,b]=proj(...(side<0?oldBridge.path[0]:oldBridge.path[1]),oldBridge.height);
    const end=side<0?0:w;
    if(!past){
     polygon(g,'#996847',[[end,b-6],[a,b],[a,b+scale*9],[end,b+scale*14]]);
     polygon(g,'#626968',[[end,b-scale],[a,b-scale*.4],[a,b],[end,b]]);
    }
    for(let i=0;i<8;i++){
     const r=Math.min(w,h)*(.023+.044*hash(i,37));
     tree(g,end-side*w*(.02+hash(i,side)*.084),past?water+h*.035:b+scale*5,r,27+i);
    }
   }
   const px=side<0?0:w,py=water+h*.04;
   const shoreX=px-side*w*.108;
   polygon(g,'#324d3d',[[px,py-h*.08],[shoreX,py],[px-side*w*.082,py+h*.22],[px,py+h*.33]]);
   for(let j=0;j<14;j++){
    const k=Math.min(w,h)*(.009+hash(j,72)*.023);
    oval(g,j%2?'#50613d':'#948452',shoreX+side*w*(.024*j/14+.014*hash(j,62)),py+h*.219*j/14,k,k*.57);
   }
   for(let i=0;i<8;i++)tree(g,px-side*hash(i,45)*w*.064,py+h*.2*hash(i,16),Math.min(w,h)*(.038+.05*hash(i,31)),34+i);
   g.restore();
  }
  if(past){
   g.save();g.globalCompositeOperation='color';g.fillStyle='#ad875c';g.fillRect(0,0,w,h);g.restore();
   g.fillStyle='#78472126';g.fillRect(0,0,w,h);
   for(let i=0;i<310;i++){
    g.fillStyle=i%2?'#fff1be30':'#462e2527';
    g.fillRect(hash(i,Math.floor(t*8))*w,hash(i,Math.floor(t*8),3)*h,1.6,1.6);
   }
  }else if(night){
   g.fillStyle='#071733b9';g.fillRect(0,0,w,h);
   for(let i=0;i<66;i++)oval(g,'#fff3d395',w*hash(i,1),horizon*.58*hash(i,3),.85,.85);
   oval(g,'#fff4c5',w*.24,horizon*.49,h*.036,h*.036);
   for(const b of nova?[newBridge]:crossings)for(const [a,k,z] of panoramaMeshes.get(b).lamps){
    const [x,y]=proj(a,k,z),[,ry]=proj(a,k,-z);
    halo(g,x,y,scale*3.1);
    if(x>w*.18&&x<w*.82)for(let j=0;j<14;j++){
     g.fillStyle='#ffda7589';g.fillRect(x+sin(j*6.86+t*2)*scale*.53,ry+(j-6)*scale*.27,scale*(.6+.35*sin(t*4+j)),1.3);
    }
   }
  }
  const shade=g.createLinearGradient(0,0,0,h);
  shade.addColorStop(0,'#0a2229cc');shade.addColorStop(.24,'#0a222900');shade.addColorStop(.72,'#0a222900');shade.addColorStop(1,'#081d1ee0');
  g.fillStyle=shade;g.fillRect(0,0,w,h);
 };
}
