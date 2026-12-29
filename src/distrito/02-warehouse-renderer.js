let W=0,H=0,DPR=1,scale=1,ox=0,oy=0,hit=[];
const C=.92,V=.52;let Z=.92;
function project(x,y,z=0){if(flowRender)return{x:ox+(x*flowAX+y*flowBX)*scale,y:oy+(x*flowAY+y*flowBY)*scale-z*scale*Z};return {x:ox+(x-y)*scale*C,y:oy+(x+y)*scale*V-z*scale*Z};}
function P(x,y,z=0){return project(x,y,z)}
function plane(x,y,w,d,z=0){return [P(x,y,z),P(x+w,y,z),P(x+w,y+d,z),P(x,y+d,z)];}
function poly(points,fill,stroke=COL.ink,weight=1){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=weight;ctx.stroke()}}
function line(points,color,width=1,dashes){ctx.save();ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';if(dashes)ctx.setLineDash(dashes);ctx.stroke();ctx.restore()}
const shadeCache=new Map();function shade(c,n){if(!c.startsWith('#')||c.length!==7)return c;let k=c+n;let q=shadeCache.get(k);if(q)return q;const v=parseInt(c.slice(1),16);q='#'+[v>>16,(v>>8)&255,v&255].map(x=>clamp(Math.round(x+n),0,255).toString(16).padStart(2,'0')).join('');shadeCache.set(k,q);return q;}
const illustrated=()=>artMode!=='classic';
function paintedEdge(t,c){
 if(!illustrated()||graphicsMode==='light'||scale<7||Math.hypot(t[1].x-t[0].x,t[1].y-t[0].y)<4||Math.hypot(t[2].x-t[1].x,t[2].y-t[1].y)<3)return;
 line([t[3],t[0],t[1]],shade(c,47),.8);line([t[1],t[2],t[3]],shade(c,-4),.55);
}
// A low-cost stylized material shader for the aerial camera; no per-pixel readback.
function isoSurface(pts,c,machine=false,top=false){
 if(!illustrated()||!highFx()||scale<5||typeof c!=='string'||c.length!==7||artMode==='pixel')return c;
 const xs=pts.map(q=>q.x),ys=pts.map(q=>q.y),x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y;
 if(w*h<55||w<3||h<3||x+w<0||x>W||y+h<0||y>H)return c;
 if(machine?machineGradients>=gfx().gradientBudget:graphicsGradients>=gfx().gradientBudget)return c;
 if(machine)machineGradients++;else graphicsGradients++;
 const n=parseInt(c.slice(1),16),r=n>>16,g=n>>8&255,b=n&255,neutral=Math.max(r,g,b)-Math.min(r,g,b)<36,metal=machine||b>r*1.05||neutral;
 const grad=ctx.createLinearGradient(x,y,x+w*.45,y+h);
 grad.addColorStop(0,shade(c,top?16:metal?26:12));grad.addColorStop(.34,c);if(metal)grad.addColorStop(.59,shade(c,8));grad.addColorStop(1,shade(c,top?-6:metal?-23:-12));return grad;
}
function isoFace(pts,c,stroke=.0,width=.65,machine=false,top=false){poly(pts,isoSurface(pts,c,machine,top),stroke||null,width);}
function block(x,y,z,w,d,h,c,stroke=COL.ink){if(w<=0||d<=0||h<=0)return;let t=plane(x,y,w,d,z+h),b=plane(x,y,w,d,z);isoFace([b[1],b[2],t[2],t[1]],shade(c,illustrated()?-39:-25),stroke,.65);isoFace([b[2],b[3],t[3],t[2]],shade(c,illustrated()?-19:-10),stroke,.65);isoFace(t,shade(c,illustrated()?23:16),stroke,.65,false,true);if(w<3.1&&d<3.1&&h>.12)paintedEdge(t,c);}
function orient(e,f,s,z,l,w,h,c,stroke=COL.ink){if(h<=0)return;let a=e.a,F={x:Math.cos(a),y:Math.sin(a)},Q={x:-F.y,y:F.x};let corners=[[f,s],[f+l,s],[f+l,s+w],[f,s+w]].map(([i,j])=>({x:e.x+i*F.x+j*Q.x,y:e.y+i*F.y+j*Q.y}));let b=corners.map(p=>P(p.x,p.y,z)),t=corners.map(p=>P(p.x,p.y,z+h));for(let i=0;i<4;i++){let j=(i+1)%4,dx=corners[j].x-corners[i].x,dy=corners[j].y-corners[i].y;if(dy-dx>0.0001)isoFace([b[i],b[j],t[j],t[i]],shade(c,i%2?-20:-8),stroke,.75,true)}isoFace(t,shade(c,illustrated()?22:13),stroke,.75,true,true);if(h>.085)paintedEdge(t,c);}
function oval(p,rx,ry,fill,stroke=null,w=1){ctx.beginPath();ctx.ellipse(p.x,p.y,Math.max(.01,rx),Math.max(.01,ry),0,0,TAU);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke()}}
function disk(x,y,z,r,fill,stroke=null){oval(P(x,y,z),r*scale,r*scale*.45,fill,stroke,.7)}
function textAt(s,p,size=12,color=COL.ink,align='center',weight=800){ctx.font=`${weight} ${size}px sans-serif`;ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(s,p.x,p.y)}
function roundRect(x,y,w,h,r,fill,stroke){ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke()}}
function sign(text,x,y,z,color='#315b5d',small=false){const p=P(x,y,z),size=clamp(scale*(small?.56:.72),9,16),h=size+8;ctx.font=`900 ${size}px sans-serif`;const w=ctx.measureText(text).width+14;roundRect(p.x-w/2,p.y-h/2,w,h,5,color,'#35494b');textAt(text,p,size,'#fffdf4');}
function label(text,x,y,z,color='#315b5d'){if(scale<8)return;const p=P(x,y,z);const size=clamp(scale*.60,8,14);ctx.font=`800 ${size}px sans-serif`;const width=ctx.measureText(text).width+10;roundRect(p.x-width/2,p.y-8,width,16,5,'#fffaf0dd',color);textAt(text,p,size,color);}
function arrow(x,y,a,len=1.35,color='#fffdf4'){const v={x:Math.cos(a),y:Math.sin(a)},n={x:-v.y,y:v.x};const to=(f,s)=>P(x+f*v.x+s*n.x,y+f*v.y+s*n.y,.03);poly([to(-len/2,-.15),to(len*.08,-.15),to(len*.08,-.36),to(len*.5,0),to(len*.08,.36),to(len*.08,.15),to(-len/2,.15)],color,null);}
function linesOnFloor(x1,y1,x2,y2,c,width=.08,dash=false){line([P(x1,y1,.025),P(x2,y2,.025)],c,Math.max(1,width*scale),dash?[scale*.65,scale*.48]:undefined);}
function boxMark(x,y,w,d,color='#f0bc3b',bg='#d4cdbd'){poly(plane(x,y,w,d,.018),bg,color,Math.max(1.2,scale*.1));}
function safetyRail(x1,y1,x2,y2){const len=Math.hypot(x2-x1,y2-y1);const n=Math.max(1,Math.ceil(len/1.6));for(let i=0;i<n;i++){let a=i/n,b=(i+1)/n,xa=lerp(x1,x2,a),ya=lerp(y1,y2,a),xb=lerp(x1,x2,b),yb=lerp(y1,y2,b);let cx=(xa+xb)/2,cy=(ya+yb)/2;queue(cx,cy,()=>{for(let z of [.45,.91])line([P(xa,ya,z),P(xb,yb,z)],'#a3772e',Math.max(2,scale*.14));for(let z of [.48,.94])line([P(xa,ya,z),P(xb,yb,z)],'#f4c74c',Math.max(1,scale*.11));block(xa-.06,ya-.06,0,.12,.12,1.08,'#eebd43');if(i===n-1)block(xb-.06,yb-.06,0,.12,.12,1.08,'#eebd43');});}}
function stripeCrossing(x,y,w,d){for(let i=0;i<6;i++)poly(plane(x+i*w/6,y,w/12,d,.038),'#f8f8ef',null)}
function pallet(x,y,z,p,sz=1.08){if(!p)return;const base=sz,colors=p.sku<0?p.boxes||[0,1,2]:[p.sku,p.sku,p.sku];const bx=x-base/2,by=y-base/2;
 block(bx,by,z,base,base,.12,'#b88b58');for(let i=0;i<3;i++)block(bx+.05,by+.07+i*(base-.15)/3,z+.12,base-.10,(base-.12)/4,.06,'#c89b60');
 if(p.sku<0){for(let i=0;i<Math.min(6,colors.length);i++){let cx=bx+.025+(i%2)*(base*.49),cy=by+.025+(Math.floor(i/2)%2)*(base*.49),zz=z+.18+Math.floor(i/4)*.46;block(cx,cy,zz,base*.46,base*.46,.43,['#c8ad86','#d2b99a','#bda080'][i%3],'#6e6559');}return;}let layers=p.units<=4?1:p.units<=12?2:3;for(let l=0;l<layers;l++)for(let i=0;i<2;i++)for(let j=0;j<2;j++){let c=SKUS[colors[(i+j+l)%colors.length]]?.color||'#c49a64';let a=shade(visualStyle==='vivid'&&p.sku>=0&&p.id%3!==1?c:['#c9a97b','#d8bc94','#bda182'][p.id%3],-l*3+14);block(bx+.02+i*base/2,by+.02+j*base/2,z+.18+l*.32,base/2-.04,base/2-.04,.30,a,'#6e6559');}
 // Wrap strips and small fictitious paper labels.
 let top=z+.18+layers*.32;
 if(illustrated()&&scale>8){const tape='#ece0bf';for(let i=0;i<2;i++){const xx=bx+base*(.25+i*.50);poly(plane(xx-.025,by+.025,.05,base-.05,top+.005),tape,null);line([P(xx-.025,by+base+.011,top-.03),P(xx-.025,by+base+.011,top-.22)],'#fff1d3',.75);}for(let j=0;j<layers;j++)line([P(bx+.035,by+base+.018,z+.22+j*.32),P(bx+base-.035,by+base+.018,z+.22+j*.32)],'#f1dfbb6e',.65);}
 if(highFx()&&scale>12)cartonFinish(bx+.03,by+.027,z+.18,base-.06,base-.055,top-z-.18,p,'#c6a47b');
 line([P(bx+.04,by+base,top-.10),P(bx+base-.04,by+base,top-.10)],'#f8f4e9c0',Math.max(.7,scale*.035));poly([P(bx+.08,by+base+.012,z+.22),P(bx+.37,by+base+.012,z+.22),P(bx+.37,by+base+.012,z+.42),P(bx+.08,by+base+.012,z+.42)],p.status==='Q'?'#ffe266':p.sku<0?'#fffbef':SKUS[p.sku].color,'#9c8a6b',.35);
}
function cartPallet(p,e){if(!p)return;const x=e.x+Math.cos(e.a)*O,y=e.y+Math.sin(e.a)*O;pallet(x,y,e.lift||0,p,1.08);}
function drawingPerson(e,x=e.x,y=e.y,z=0,seat=false){const p=P(x,y,z),u=scale*(seat?.69:1),bob=e.busy?Math.sin(e.walk)*u*.035:0;const head={x:p.x,y:p.y-u*1.51+bob};if(!seat)oval(p,u*.29,u*.13,'#56655b38');const walk=e.busy&&e.step?.kind==='move'?Math.sin(e.walk):0;const work=e.busy&&(e.role==='Separação'||e.role==='Conferência')?Math.sin(e.walk*2.4):0;
 line([{x:p.x-u*.10,y:p.y-u*.55},{x:p.x-u*.13+walk*u*.12,y:p.y-u*.06}],'#37515e',Math.max(1.1,u*.20));line([{x:p.x+u*.10,y:p.y-u*.55},{x:p.x+u*.12-walk*u*.12,y:p.y-u*.06}],'#37515e',Math.max(1.1,u*.20));
 line([{x:p.x-u*.22,y:p.y-u*.91},{x:p.x-u*.31+walk*u*.07,y:p.y-u*(.51+Math.max(0,work)*.34)}],e.skin,Math.max(1.5,u*.14));line([{x:p.x+u*.22,y:p.y-u*.91},{x:p.x+u*.32-walk*u*.07,y:p.y-u*(.51+Math.max(0,-work)*.34)}],e.skin,Math.max(1.5,u*.14));
 oval({x:p.x,y:p.y-u*.79+bob},u*.27,u*.38,e.color,COL.ink,.6);
 // Reflective vest / collar, distinct original hairstyles and faces.
 line([{x:p.x-u*.20,y:p.y-u*.68},{x:p.x+u*.20,y:p.y-u*.68}],'#f7efae',Math.max(1,u*.08));
 const manager=e.id==='manager';if(manager)oval({x:head.x,y:head.y-u*.08},u*.36,u*.39,e.hair,COL.ink,.6);oval(head,u*.265,u*.30,e.skin,COL.ink,.7);
 if(manager){oval({x:head.x-u*.09,y:head.y-u*.21},u*.25,u*.13,e.hair,null);oval({x:head.x+u*.19,y:head.y-u*.06},u*.12,u*.24,e.hair,null);}else{oval({x:head.x,y:head.y-u*.19},u*.29,u*.14,e.hair,COL.ink,.5);if(e.id==='supervisor'||seat||e.id.startsWith('picker')){oval({x:head.x,y:head.y-u*.23},u*.31,u*.17,'#f0c44c',COL.ink,.6);line([{x:head.x-u*.35,y:head.y-u*.17},{x:head.x+u*.34,y:head.y-u*.17}],'#e7ad40',Math.max(1,u*.08));}}
 for(let k of [-1,1])oval({x:head.x+k*u*.11,y:head.y-u*.01},Math.max(.5,u*.035),Math.max(.7,u*.05),'#34434b');line([{x:head.x-u*.07,y:head.y+u*.14},{x:head.x,y:head.y+u*.17},{x:head.x+u*.08,y:head.y+u*.13}],'#774b43',.65);
 if(work>.3){block(x-.13,y+.13,z+.72,.38,.30,.26,e.role==='Conferência'?'#426c84':'#c7a477');}if(e.carry){block(x-.30,y+.19,z+.65,.6,.43,.33,'#4f9bc2');}
 if(scale>13&&illustrated()){for(const k of [-1,1]){const px=p.x+k*u*.13+(k===-1?walk:-walk)*u*.12;oval({x:px,y:p.y-u*.015},u*.11,u*.047,'#283e49');}line([{x:p.x-u*.18,y:p.y-u*.87},{x:p.x-u*.12,y:p.y-u*.57}],'#f8e8ac',Math.max(.8,u*.042));line([{x:p.x+u*.18,y:p.y-u*.87},{x:p.x+u*.12,y:p.y-u*.57}],'#f8e8ac',Math.max(.8,u*.042));}
 if(manager){block(x-.20,y+.28,z+.64,.36,.12,.41,'#40576a');}
}
function vehicleDraw(e){const type=e.type;contactSoft(P(e.x,e.y,0),scale*1.36,scale*.65,.42);isoMachine(e,graphicsMode!=='light');
 if(e.maintenance){const q=P(e.x,e.y,Math.max(2.9,e.lift+2.1));oval(q,Math.max(4,scale*.22),Math.max(4,scale*.22),e.maintenance==='repairing'?'#f4bd41':'#de5149','#fff6e4',1.7);}
 if(selected===e.id){const p=P(e.x,e.y,0);ctx.save();ctx.setLineDash([4,4]);ctx.strokeStyle='#186354';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(p.x,p.y,scale*1.25,scale*.61,0,0,TAU);ctx.stroke();ctx.restore();}
 let zz=machineTop(e)+.18;const p=P(e.x,e.y,zz);const fs=clamp(scale*.50,8,12);if(scale>=5||selected===e.id){const tw=ctx.measureText(e.id).width;roundRect(p.x-Math.max(17,tw/2+4),p.y-9,Math.max(34,tw+8),15,4,selected===e.id?'#305c58':'#fffdf0ee','#415c5a');textAt(e.id,{x:p.x,y:p.y-1.5},fs,selected===e.id?'#fffdf1':'#355852');}hit.push({id:e.id,x:p.x,y:p.y,side:Math.max(20,scale*1.0),ground:P(e.x,e.y,.7)});
}

// Original low-poly cartoon machinery. One geometry description feeds both cameras.
// f = longitudinal axis, s = lateral axis. The motor alone determines fork height and reach.
const payloadOffset=e=>O+(e.extension||0);
const machineTop=e=>e.type==='reach'?Math.max(3.55,e.lift+1.16):e.type==='front'?2.46:1.97;
function machineParts(e,box,wheel,head,detail=true,mode="all"){
 const bodyOnly=mode==="body",mechanismsOnly=mode==="mechanisms";
 const c=e.color, dark='#304652',steel='#728a91',rubber='#283940',h=e.lift||0,r=e.extension||0;
 const B=(f,s,z,l,w,height,color)=>box(f,s,z,l,w,height,color);
 const W=(f,s,rad,z=rad)=>wheel(f,s,rad,z);
 const lights=(f,s,z)=>{B(f,s,z,.08,.15,.13,'#f8e5a2');};
 const op=(f,s,z,standing=false)=>{
  const moving=e.step?.kind==='move',turning=e.step?.kind==='turn';
  const hand=turning?Math.sin(clamp(e.step.elapsed/e.step.duration,0,1)*Math.PI)*.07*(Math.sign(e.step.delta)||1):0;
  const lean=moving?Math.sin((e.wheelDistance||0)*6)*.015:0;
  B(f-.12,s-.14,z,.25,.13,standing?.67:.35,'#36505f');B(f-.12,s+.02,z,.25,.13,standing?.67:.35,'#36505f');
  B(f-.16+lean,s-.23,z+(standing?.64:.29),.34,.46,.57,'#e8b73f');
  B(f-.17,s-.235,z+(standing?1.01:.66),.36,.47,.065,'#f7efad');
  B(f+.12,s-.29+hand,z+(standing?.83:.52),.33,.11,.13,'#c58d65');B(f+.12,s+.18+hand,z+(standing?.83:.52),.33,.11,.13,'#c58d65');
  if(detail){B(f+.37,s-.29+hand,z+(standing?.83:.52),.105,.10,.10,'#d9aa82');B(f+.37,s+.18+hand,z+(standing?.83:.52),.105,.10,.10,'#d9aa82');B(f-.17+lean,s-.22,z+(standing?.86:.53),.36,.04,.10,'#f9e9ad');}
  if(detail&&scale>=5&&illustrated()){const zz=z+(standing?.83:.52);B(f-.12,s-.245,zz,.10,.04,.15,'#f4dc87');B(f-.12,s+.20,zz,.10,.04,.15,'#f4dc87');B(f+.02,s-.235,z+(standing?.70:.33),.10,.035,.20,'#f3e4ac');}
  head(f+lean,s+hand*.18,z+(standing?1.43:1.07));
 };
 if(e.type==='trans'){
  if(!mechanismsOnly){
  // Electric rider pallet truck: standing platform, motor housing, tiller, short backrest and low forks.
  B(-1.12,-.48,.06,1.56,.96,.21,rubber);
  B(-.64,-.46,.27,1.06,.92,.33,c);B(-.36,-.43,.60,.78,.86,.32,c);
  B(-1.12,-.37,.27,.47,.74,.07,'#536871');B(-.98,-.32,.35,.34,.64,.035,'#718188');
  for(const s of [-.46,.46]){W(-.46,s,.17);W(1.55,s*.46,.075,.08);}
  B(.34,-.4,.24,.12,.8,.65,dark);for(const s of [-.37,.29])B(.33,s,.87,.09,.08,.30,steel);
  B(.33,-.37,1.10,.10,.74,.09,steel);B(.33,-.05,.87,.09,.10,.31,steel);
  B(-.36,-.055,.91,.11,.11,.36,dark);B(-.49,-.06,1.25,.21,.12,.12,dark);
  B(-.56,-.24,1.36,.20,.48,.09,dark);B(-.56,-.065,1.45,.12,.13,.06,'#e96246');
  if(detail){B(-.62,-.44,.48,.04,.88,.10,'#3a5159');B(-.29,-.443,.81,.26,.025,.045,'#fff2a6');B(-.19,.432,.67,.24,.025,.12,'#40565b');lights(.34,-.32,.62);}
  if(detail&&illustrated()){
   B(-.99,-.30,.42,.24,.60,.04,'#344d57');B(-.50,-.36,.60,.10,.72,.10,'#ecc24e');
   B(-.58,-.50,.37,.22,.035,.085,'#314750');B(-.58,.465,.37,.22,.035,.085,'#314750');
   for(const side of [-1,1]){const s=side<0?-.485:.462;B(-.56,s,.38,.54,.025,.12,'#dba43c');B(-.22,s,.69,.38,.018,.10,'#f7d264');B(-.53,s,.50,.09,.023,.13,'#384e55');}
   for(let j=0;j<4;j++)B(-1.06+j*.09,-.30,.392,.027,.60,.017,'#b5bab1');
   B(-.39,-.088,1.28,.14,.18,.09,'#5e8387');
  }
  op(-.87,0,.34,true);
  }
  if(!bodyOnly){for(const s of [-.34,.18])B(.40,s,.045+h,1.50,.16,.085,'#a3b1b0');if(detail&&illustrated())for(const s of [-.33,.21])B(1.66,s,.048+h,.16,.12,.045,'#d9ddd2');}
  return;
 }
 const reach=e.type==='reach',len=reach?1.48:1.94,back=reach?-.90:-1.13;
 if(!mechanismsOnly){
 // Chassis with genuine lower clearance, contrasting counterweight / battery panels.
 B(back,-.52,.17,len,1.04,.24,rubber);
 if(reach){
  B(-.89,-.53,.41,.82,1.06,.58,c);B(-.87,-.51,.99,.45,1.02,.12,c);
  B(-.65,-.52,1.11,.21,1.04,.10,'#65c5e7');
  B(-.24,-.49,.43,.76,.98,.16,dark);
  // Tall side panel and open side entry; operator sits across the travel direction.
  B(-.14,-.53,.59,.55,.14,.65,c);B(-.13,-.50,1.24,.55,.10,.12,'#75c9e9');
  B(-.48,.18,.63,.42,.30,.43,dark);B(-.48,.19,1.06,.42,.12,.32,dark);
  for(const s of [-.56,.43]){B(.02,s,.08,1.49,.13,.20,dark);B(.10,s,.28,1.35,.13,.04,c);W(1.36,s<0?s:s+.13,.13,.14);}
  W(-.61,-.54,.23);W(-.61,.54,.23);
 }else{
  B(back,-.53,.37,.83,1.06,.63,c);B(back+.08,-.51,.99,.69,1.02,.18,c);
  B(back+.17,-.47,1.17,.53,.94,.09,c);B(back-.045,-.43,.45,.10,.86,.42,shade(c,-15));
  B(-.31,-.47,.40,1.09,.94,.22,dark);B(.38,-.52,.60,.36,1.04,.50,c);
  B(back-.06,-.5,.23,.17,1.00,.20,dark);B(-.48,-.21,.61,.47,.42,.14,dark);
  B(-.51,-.23,.74,.13,.46,.55,dark);
  for(const s of [-.57,.57]){W(-.73,s,.24);W(.47,s,.33);}
 }
 // Overhead protection: slim roof posts, crossbars, amber rotating beacon.
 const roof=reach?2.20:2.14,post=reach?-.80:-1.00;
 for(const s of [-.51,.43]){B(post,s,.93,.10,.085,roof-.93,dark);B(.30,s,.68,.10,.085,roof-.68,dark);}
 B(post-.03,-.54,roof,.15,1.08,.105,dark);
 B(.27,-.54,roof,.16,1.08,.105,dark);
 for(const s of [-.52,.45])B(post,-.0+s,roof,.98+(reach?0:.2),.085,.10,dark);
 if(detail){for(let j=1;j<=3;j++)B(post+.20*j,-.43,roof+.02,.055,.86,.06,steel);B(post+.12,-.52,roof+.105,.42,1.03,.065,'#405763');}
 B(post+.06,-.33,roof+.11,.17,.17,.15,e.maintenance?'#df5c46':e.busy&&Math.floor(S.t*2)%2?'#ffdf67':'#c89135');
 // Controls and actual operator silhouette.
 B(.06,-.25,.95,.22,.37,.10,dark);B(.17,-.10,1.01,.10,.10,.30,steel);
 B(.06,-.26,1.30,.31,.37,.075,dark);if(detail)B(.09,-.23,1.38,.14,.23,.035,'#99d8c4');
 op(reach?-.36:-.44,reach?.04:0,.63);
 if(detail&&illustrated()){
  for(const s of [-.546,.526]){B(back+.15,s,.62,.32,.022,.19,'#e7e5d4');B(back+.19,s,.658,.24,.024,.026,'#4b6669');B(back+.19,s,.706,.17,.024,.026,'#4b6669');}
  // Contrasting maintenance hatch, hinges and reflective markings.
  B(back+.07,-.535,.46,.035,.020,.35,'#465f65');B(back+.58,-.535,.46,.035,.020,.35,'#465f65');
 }
 if(detail){for(const s of [-.538,.516]){B(back+.12,s,.72,.42,.025,.10,shade(c,28));B(back+.12,s,.51,.60,.025,.07,dark);if(illustrated()){B(back+.17,s,.83,.17,.022,.065,'#f4e6ca');B(back+.37,s,.83,.10,.022,.065,'#526c70');}}
  for(let j=0;j<3;j++)B(back-.018,-.29,.70+j*.075,.028,.58,.028,dark);
  for(const s of [-.42,.27]){B(back-.04,s,.37,.055,.16,.12,'#e7b05e');lights(.40,s,1.12);}
 }
 if(detail&&illustrated()){
  // Separate battery cover, grilles, bumper strips and metal fasteners.
  for(const s of [-.555,.535]){
   B(back+.08,s,.44,.57,.022,.035,'#bcc7c2');
   B(back+.14,s,.88,.34,.024,.035,reach?'#94d9ee':'#f5ba78');
   for(let j=0;j<4;j++)B(back+.18+j*.085,s,.55,.035,.018,.10,'#52646c');
   for(const f of [back+.075,back+.66])B(f,s,.66,.035,.023,.035,'#c9d4d1');
  }
  if(reach){B(-.64,-.56,.97,.12,.035,.15,'#a0dfef');B(-.37,-.55,1.21,.23,.045,.10,'#3b7186');B(-.25,-.53,.55,.11,.07,.38,'#274f65');}
  else{B(back-.09,-.54,.44,.04,.14,.10,'#fa7458');B(back-.09,.40,.44,.04,.14,.10,'#fa7458');B(back-.08,-.43,.26,.095,.86,.12,'#3c515a');B(back+.25,-.34,1.25,.32,.68,.055,'#c6d2ca');}
 }
 }
 if(bodyOnly)return;
 // Mast stages telescope vertically as the carriage rises; the reach carriage extends independently.
 const base=.60,top=machineTop(e),outer=reach?3.45:2.10;
 for(const s of [-.39,.30]){
  B(base,s,.14,.15,.13,outer-.14,dark);B(base+.05,s+.022,.22,.08,.085,outer-.29,steel);
  if(reach){for(let stage=1;stage<=3;stage++){const z=.18+stage*Math.max(0,top-outer)/3;B(base+.13+stage*.036,s+.027,z,.055,.075,Math.min(3.35,Math.max(.20,top-z)),stage===3?'#839aa1':'#425d68');}}
  else B(base+.13,s+.03,.24,.09,.075,1.78,steel);
 }
 B(base,-.40,outer,.24,.82,.11,dark);
 if(reach&&h>1.2)B(base+.15,-.37,top-.10,.20,.76,.10,dark);
 // Hydraulic cylinder, hoses and horizontal reach slide.
 B(base-.06,-.068,.23,.105,.135,reach?Math.min(outer-.25,1.05+h*.20):1.30,'#445c66');
 B(base-.035,-.035,.42,.055,.065,Math.min(top-.42,1.30+h*.72),'#a5b4b6');
 if(reach&&r>.015)for(const s of [-.31,.19])B(base,s,h+.13,r+.29,.11,.17,steel);
 if(detail&&illustrated()){
  for(const ss of [-.26,.21]){B(base+.16,ss,.35,.037,.045,Math.max(.25,top-.40),'#2e414c');B(base+.19,ss,.43,.025,.024,Math.max(.12,top-.65),'#a3b5b4');}
  B(base+.09,-.065,Math.max(.45,h+.24),.085,.12,.16,'#b9c4bf');
 }
 B(base+.12+r,-.43,h+.12,.20,.86,.30,dark);
 B(base+.28+r,-.36,h+.34,.09,.72,.42,dark);
 if(detail)for(const s of [-.35,-.12,.12,.31])B(base+.29+r,s,h+.40,.08,.035,.40,steel);
 for(const s of [-.32,.16]){B(.78+r,s,h+.04,1.11,.16,.10,'#a6b4b5');if(detail){B(1.78+r,s+.01,h+.035,.14,.14,.055,'#c9d6d1');if(scale>=5&&illustrated())B(.82+r,s+.025,h+.141,.94,.055,.018,'#d8e3de');}}
}
function isoMachine(e,detail=true){
 const parts=[], a=e.a, F=Math.cos(a), G=Math.sin(a),xy=(f,s)=>({x:e.x+F*f-G*s,y:e.y+G*f+F*s});
 const layer=(f,s,z,fn)=>{const q=xy(f,s);parts.push({d:q.x+q.y+z*.28,fn});};
 const b=(f,s,z,l,w,h,c)=>layer(f+l/2,s+w/2,z+h/2,()=>orient(e,f,s,z,l,w,h,c));
 const wheel=(f,s,r,z)=>{
  // Draw a curved tyre face in its oriented plane rather than a square tire.
  const q=xy(f,s),side=Math.sign(s);if((F-G)*side<=0)return;
  const disc=(radius,offset,c,stroke)=>{const pts=[];const segments=detail&&scale>15?22:12;for(let i=0;i<segments;i++){const t=i*TAU/segments,pt=xy(f+Math.cos(t)*radius,s+side*offset);pts.push(P(pt.x,pt.y,z+Math.sin(t)*radius));}poly(pts,c,stroke,.65);};
  layer(f,s,z,()=>{disc(r,.012,'#26343c','#1c3038');disc(r*.71,.023,'#49616a','#2e434c');disc(r*.43,.035,'#bbc6bc','#405961');if(detail&&scale>14){for(let k=0;k<10;k++){const t=(e.wheelDistance||0)/r+k*TAU/10,p0=xy(f+Math.cos(t)*r*.83,s+side*.019),p1=xy(f+Math.cos(t+.11)*r*.96,s+side*.019);line([P(p0.x,p0.y,z+Math.sin(t)*r*.83),P(p1.x,p1.y,z+Math.sin(t+.11)*r*.96)],'#60747a',.7);}}if(detail){for(let k=0;k<3;k++){const t=(e.wheelDistance||0)/r+k*TAU/3,p0=xy(f+Math.cos(t)*r*.12,s+side*.042),p1=xy(f+Math.cos(t)*r*.35,s+side*.042);line([P(p0.x,p0.y,z+Math.sin(t)*r*.12),P(p1.x,p1.y,z+Math.sin(t)*r*.35)],'#4a6570',.8);}}});
 };
 const head=(f,s,z)=>layer(f,s,z,()=>{const q=xy(f,s),p=P(q.x,q.y,z),u=scale;oval(p,u*.17,u*.19,'#d9a47d',COL.ink,.7);oval({x:p.x,y:p.y-u*.13},u*.20,u*.10,'#f4ca4d',COL.ink,.7);
 if(illustrated()&&u>16){line([{x:p.x-u*.20,y:p.y-u*.09},{x:p.x+u*.20,y:p.y-u*.09}],'#d8a23b',Math.max(.65,u*.025));oval({x:p.x-u*.045,y:p.y-u*.13},u*.085,u*.035,'#fff1ae');const sign=Math.sign(Math.cos(a)+Math.sin(a));if(sign>0){for(const k of [-1,1]){oval({x:p.x+k*u*.066,y:p.y+u*.016},u*.044,u*.055,'#fff7e8');oval({x:p.x+k*u*.066+u*.012,y:p.y+u*.02},u*.018,u*.027,'#34464c');}line([{x:p.x-u*.043,y:p.y+u*.10},{x:p.x+u*.044,y:p.y+u*.095}],'#8c5b4c',.7);}}});
 const baked=flowRender&&artMode==='illustrated'&&graphicsMode!=='light'&&!e.maintenance&&scale<27&&atlasMachineReady(e);
 if(baked){
  layer(-.12,0,.88,()=>drawAtlasMachine(e));machineParts(e,b,wheel,head,detail,'mechanisms');
 }else machineParts(e,b,wheel,head,detail);
 if(e.load){const q=xy(payloadOffset(e),0);layer(payloadOffset(e),0,e.lift+.5,()=>pallet(q.x,q.y,e.lift,e.load,1.08));}
 parts.sort((a,b)=>a.d-b.d);for(const p of parts)p.fn();
}

// Level-of-detail rendering: full inventory remains live even when simplified on the overview.
let things=[],drawn=0;function queue(x,y,fn,offset=0){things.push({d:x+y+offset,fn});}
function visible(x,y,w=0,d=0,h=0){const ps=[P(x,y,0),P(x+w,y,0),P(x+w,y+d,0),P(x,y+d,0),P(x,y,h),P(x+w,y+d,h)];const minX=Math.min(...ps.map(p=>p.x)),maxX=Math.max(...ps.map(p=>p.x)),minY=Math.min(...ps.map(p=>p.y)),maxY=Math.max(...ps.map(p=>p.y));return maxX>=-30&&minX<=W+30&&maxY>=-30&&minY<=H+30;}
function background(){const g=ctx.createRadialGradient(W*.48,H*.31,0,W*.5,H*.48,Math.hypot(W,H)*.62);g.addColorStop(0,night?'#536077':'#eef1de');g.addColorStop(.55,night?'#303d55':'#c8dbd0');g.addColorStop(1,night?'#192936':'#8eafaa');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);}
function tree(x,y){if(!visible(x-2,y-2,4,4,4))return;queue(x,y,()=>{disk(x,y,0,1.4,'#819b6c');block(x-.17,y-.17,0,.34,.34,2.0,'#946840');const p=P(x,y,3.2);oval(p,scale*1.05,scale*1.15,'#58a76c',COL.ink,.65);oval({x:p.x-scale*.30,y:p.y-scale*.21},scale*.68,scale*.67,'#8ec786');});}
function worldText(t,x,y,z=0,color='#34564f',min=8,max=16){const p=P(x,y,z);if(p.x<-60||p.x>W+60||p.y<-30||p.y>H+30)return;const size=clamp(scale*.65,min,max);ctx.font=`800 ${size}px sans-serif`;textAt(t,p,size,color);}
function stripeRect(x,y,w,d,c){poly(plane(x,y,w,d,.018),c,null);}
function floorTexture(){
 if(!illustrated()||graphicsMode==='light'||artMode==='pixel'||scale<3)return;
 const rad=Math.min(48,Math.max(W,H)/scale*1.05),a=Math.max(0,Math.floor((camera.x-rad)/6)),b=Math.min(42,Math.ceil((camera.x+rad)/6)),c=Math.max(1,Math.floor((camera.y-rad)/6)),d=Math.min(21,Math.ceil((camera.y+rad)/6));
 let count=0;for(let i=a;i<b;i++)for(let j=c;j<d;j++){const x=i*6,y=j*6;if(!visible(x,y,6,6)||count++>280)continue;
  const seed=i*997+j*37;poly(plane(x,y,Math.min(6,250-x),6,.019),graphicHash(seed)>.5?'#ffffff0d':'#53655b09',null);
  if(scale>6){for(let k=0;k<(highFx()?3:1);k++){const n=seed+k*41,xx=x+graphicHash(n+5)*5.5,yy=y+graphicHash(n+13)*5.5;poly(plane(xx,yy,.09+graphicHash(n+7)*.35,.018+graphicHash(n+9)*.07,.022),k%2?'#899a8a28':'#ffffe337',null);}}
 }
}
function floor(){// Thick plinth and subtle bevel, like a tabletop architectural maquette.
 block(-31,-9,-2.7,312,146,2.25,night?'#41635e':'#8cad82','#476963');
 block(-31.2,-9.2,-.68,312.4,146.4,.23,night?'#67837a':'#b2ca98','#587f70');
 poly(plane(-31,-9,312,146,-.45),night?'#51695d':'#a5c18c',null);block(-24,-3,-.31,298,134,.18,'#8d9d97','#566f66');block(0,0,-.12,CFG.width,CFG.depth,.12,'#bfc9c6','#526863');
 // Exterior circulation and cutaway slab. Decorative geometry does not change inventory addresses.
 stripeRect(-24,5,24,118,weatherMode==='rain'?'#526e7b':'#7c9095');stripeRect(250,5,24,118,weatherMode==='rain'?'#526e7b':'#7c9095');linesOnFloor(-12,7,-12,121,'#f1ebcd',.17,true);linesOnFloor(262,7,262,121,'#f1ebcd',.17,true);
 if(scale>2.8){for(let y=9;y<122;y+=18.6){for(let i=0;i<3;i++){boxMark(-21,y+i*3.2,6,2.7,'#e9dfba','#9caaa1');boxMark(266,y+i*3.2,6,2.7,'#e9dfba','#9caaa1');}arrow(-11,y,SOUTH,2.7);arrow(262,y,NORTH,2.7);}stripeCrossing(-7,5,5,2.5);stripeCrossing(252,122,5,2.5);}
 // Aprons and landscaped service strips, broad permanent pedestrian corridors.
 stripeRect(0,6,21,116,'#dbc6a3');stripeRect(217,6,33,116,'#afc9c4');stripeRect(.8,1.7,248.4,4.0,'#539b80');stripeRect(.8,122.6,248.4,3.8,'#539b80');
 linesOnFloor(1,2,249,2,'#f0f4dd',.14);linesOnFloor(1,5.45,249,5.45,'#f0f4dd',.14);linesOnFloor(1,122.9,249,122.9,'#f0f4dd',.14);linesOnFloor(1,126.1,249,126.1,'#f0f4dd',.14);
 for(let i=0;i<CFG.cells;i++){const c=S.cells[i],a=c.aisles[0],b=c.aisles[2],y=a.y-3.1,hh=b.y-a.y+6.2;stripeRect(0,y,21,hh,i%2===0?'#e9d8bc':'#ded0bc');stripeRect(217,y,33,hh,i%2===0?'#bfd5cf':'#ccd8c9');if(i>0)linesOnFloor(0,y,250,y,'#f9f5ea',.10,true);boxMark(10.15,c.y-.8,1.7,1.6,'#d6aa45','#c8ab84');boxMark(228.25,c.y-.8,1.7,1.6,'#dda942','#b3c6ae');boxMark(238.35,c.y-.8,1.7,1.6,'#dda942','#b3c6ae');
  if(scale>3.5){for(let k=0;k<3;k++){const xx=3+k*3.2;boxMark(xx,c.y+3.1,2.4,2.3,'#dcb24a','#d7c6a8');}linesOnFloor(15.5,a.y-1.9,15.5,b.y+1.9,'#f6f1df',.10,true);linesOnFloor(224,a.y-1.9,224,b.y+1.9,'#fff9e9',.10,true);safetyRail(226.5,c.y+2.25,239.0,c.y+2.25);}
 }
 floorTexture();
 if(weatherMode==='rain'&&graphicsMode!=='light'&&scale>2.5){for(let j=0;j<6;j++){const c=S.cells[j];for(const x of [-12,262])if(visible(x-7,c.y-7,14,14)){const q=P(x,c.y,.021);contactSoft(q,scale*5.2,scale*1.5,.15);poly(plane(x-3,c.y-1,6,2,.022),'#b9e5f031',null);}}}

 // Expansion joins in concrete and yellow rack foot guards.
 if(scale>4){for(let x=0;x<250;x+=8)for(let y=6;y<122;y+=19){if(visible(x,y,8,19))linesOnFloor(x,y,x+8,y,'#afb9ad',.026);}}
 // Mark every one of the 18 aisle lanes; no vehicles drive through the racks.
 for(const a of S.aisles){const y=a.y;stripeRect(21,y-1.85,196,3.7,a.i%2?'#bac5c5':'#c6d0cb');if(scale>3){stripeRect(21,y-1.89,196,.19,'#a5b1a6');stripeRect(21,y+1.70,196,.19,'#a5b1a6');}if(scale>2.5)linesOnFloor(21,y,217,y,'#fbfaf1',.10,true);if(scale>3.4&&visible(21,y-2,196,4)){const inc=scale>8?10:25;for(let x=26;x<216;x+=inc){if(visible(x-2,y-2,4,4))arrow(x,y+.9,EAST,1.9,'#f9faf0');}boxMark(18.35,y-.75,1.5,1.5,'#efc44b','#c9b79b');boxMark(219.05,y-.75,1.5,1.5,'#efc44b','#b9cbbb');}}
 stripeRect(116.5,6,6.8,116,'#a4b6ae');for(let y=10;y<121;y+=12){if(scale>2.6)arrow(118.9,y,SOUTH,2.6,'#fefdf3');}linesOnFloor(116.7,6,116.7,122,'#246c60',.13);linesOnFloor(123.1,6,123.1,122,'#246c60',.13);
 // Dock bays share a structural base and header; open roof and sides keep cargo visible.
 for(const x of [0,250]){
   const xx=x===0?-3:250, spans=[[0,S.cells[0].y-4.5]];
   for(let i=0;i<S.cells.length-1;i++)spans.push([S.cells[i].y+4.5,S.cells[i+1].y-4.5]);
   spans.push([S.cells.at(-1).y+4.5,128]);
   for(const [ya,yb] of spans){const d=yb-ya;if(d<=0||!visible(x-4,ya,8,d,6))continue;
    queue(x,(ya+yb)/2,()=>{block(x-.4,ya,0,.8,d,4.62,'#a8bab8','#5c7983');
     block(x-.5,ya,0,1,d,.55,'#607d85','#465e69');
     block(xx,ya,4.62,3,d,.48,'#476e82','#405966');
     block(xx,ya,5.10,3,d,.25,'#7196a8','#405966');
     block(xx,ya,5.35,3,d,.16,'#b7d0d5','#527785');
     if(scale>3.5){for(let y=ya+.65;y<yb-.3;y+=.9)line([P(xx,y,5.52),P(xx+3,y,5.52)],'#658b9e',.55);}
    });
   }
 }
 // Industrial back wall; cutaway sides and roof allow operations to be observed.
 if(visible(0,0,250,1,9)){poly([P(0,0,0),P(250,0,0),P(250,0,8.6),P(0,0,8.6)],'#b4c8cd','#597c7b',1.0);for(let x=0;x<=250;x+=12){if(!visible(x,0,12,1,9))continue;block(x,0,0,.22,.25,8.6,'#80a0a0','#577778');if(x<247)poly([P(x+1,.25,6.7),P(x+10.2,.25,6.7),P(x+10.2,.25,7.85),P(x+1,.25,7.85)],'#afdae1','#71969e',.55);}line([P(0,0,8.65),P(250,0,8.65)],'#4b787c',Math.max(1,scale*.14));
  if(illustrated()&&scale>2.5){for(let x=0;x<249;x+=12){if(!visible(x,0,12,1,10))continue;
   block(x+.12,.10,0,.35,.54,8.6,'#75939c','#506c77');
   block(x+.1,.12,0,.42,.65,.48,'#e0ac42','#927e59');
   for(let h=1.6;h<6.4;h+=1.6)line([P(x+.48,.29,h),P(Math.min(250,x+11.1),.29,h)],'#97b1b1',Math.max(.5,scale*.022));
   line([P(x+.55,.27,8.6),P(Math.min(250,x+11.5),.27,8.6)],'#d7e4dc',Math.max(.7,scale*.05));
   if(scale>4.0){for(let j=1;j<11;j++){const xx=x+j;line([P(xx,.29,.6),P(xx,.29,6.35)],'#7f999c38',Math.max(.43,scale*.025));}
   // Ceiling fixtures along the cutaway wall, stylized area light and warm highlight.
   block(x+3.8,.5,7.4,4.1,.34,.25,'#f7e8b6','#64838b');
   line([P(x+4,.86,7.52),P(x+7.6,.86,7.52)],night?'#fff9bc':'#f9fff3',Math.max(.9,scale*.1));
   }
   if(scale>5&&graphicsMode!=='light'){
    const end=Math.min(250,x+11.4);line([P(x+.65,.36,6.1),P(x+.65,.36,8.4),P(end,.36,6.1)],'#62808c99',.85);
    const panel=[[P(x+.55,.36,.62),P(end,.36,.62),P(end,.36,2.2),P(x+.55,.36,2.2)]][0];poly(panel,'#718f9c65',null);
    line([P(x+.55,.37,2.2),P(end,.37,2.2)],'#e9e0ad',Math.max(.65,scale*.048));
   }
  }}
 }
 // Safety barriers and signed crosswalks on the pedestrian side, not across vehicle routes.
 if(scale>3.5){
  for(let x=8;x<242;x+=16){const end=Math.min(246,x+11.5);if(visible(x,4.9,end-x,1.1,1.4)){
    safetyRail(x,5.45,end,5.45);
    for(let j=0;j<4;j++){const xx=end+.45+j*.65;if(xx<250)poly(plane(xx,2.0,.36,3.4,.042),'#f1f0d9',null);}
   }}
 }
for(let y=8;y<125;y+=16){tree(-27,y);tree(277,y);}for(let x=12;x<248;x+=21)tree(x,131);
 // Keep the sector banner cards readable at wide zoom; labels are synthetic.
 for(const c of S.cells){if(scale<4.8){worldText(`S${c.i+1}`,9,c.y,0,'#85572e',8,12);worldText(`S${c.i+1}`,243,c.y,0,'#2d7266',8,12);}}
 if(scale>4){worldText('CORREDOR CENTRAL',119,65,0,'#246356',10,15);worldText('PEDESTRES',125,3.7,0,'#fbfff4',9,12);}
}
function blendHex(a,b,t){const aa=parseInt(a.slice(1),16),bb=parseInt(b.slice(1),16);return '#'+[16,8,0].map(n=>Math.round(lerp(aa>>n&255,bb>>n&255,t)).toString(16).padStart(2,'0')).join('');}
function paletteCarton(color,seed,variation=0){const base=['#d0b08a','#c0a07b','#ddc29e','#c9a980'][Math.abs(seed)%4];return visualStyle==='vivid'&&seed%4===0?blendHex(base,color,.54):shade(base,variation);}
function rowSegment(a,row,start,end){const x0=bx(start)-1.10,x1=bx(end-1)+1.10,y=row.y-.62,h=rz(7)+1.34;const sku=SKUS[a.sku],count=row.counts.slice(start/CFG.baysPerBlock,end/CFG.baysPerBlock).reduce((a,b)=>a+b,0),capacity=(end-start)*CFG.levels,fill=count/capacity,front=y+1.27;
 block(x0,y,0,x1-x0,1.25,h,'#6e8389','#405a67');poly(plane(x0+.06,y+.06,x1-x0-.12,1.13,h+.03),visualStyle==='vivid'?blendHex('#d3bea1',sku.color,.36):'#d7bfa1','#57727a',.35);
 const levels=scale<3.3?4:8,stepL=scale<3.3?2:1;const bayStep=scale<3.3?5:2;
 for(let l=0;l<levels;l++){const zl=rz(l*stepL),height=CFG.levelHeight*.68*stepL;for(let b=start;b<end;b+=bayStep){const left=bx(b)-1.07,right=bx(Math.min(b+bayStep-1,end-1))+1.02;const group=row.counts[Math.floor(b/CFG.baysPerBlock)]/(CFG.baysPerBlock*CFG.levels);const shadeSeed=(b*31+l*17+a.i*5+row.side)%7;const occupied=shadeSeed/7<group;const color=occupied?paletteCarton(sku.color,b*13+l*7+a.i*5+row.side,shadeSeed*2-5):'#596e75';poly([P(left,front,zl+.12),P(right,front,zl+.12),P(right,front,zl+.12+height),P(left,front,zl+.12+height)],color,null);if(scale>3.5&&occupied)line([P(left+(right-left)*.58,front,zl+.17),P(left+(right-left)*.58,front,zl+.12+height)],'#b49a78',.6);}
  line([P(x0,front,zl-.04),P(x1,front,zl-.04)],'#e49c54',Math.max(.6,scale*.10));}
 const inc=scale>3?2:5;for(let b=start;b<=end;b+=inc){const x=b===end?x1:bx(b)-1.10;line([P(x,front,0),P(x,front,h)],'#386b91',Math.max(.85,scale*.13));}
 if(scale>4.7&&row.side===1){const p=P(x0+Math.min(3,(x1-x0)*.25),front,h-.55),wid=Math.max(13,scale*3.1);roundRect(p.x-wid/2,p.y-4,wid,8,2,sku.color,'#416275');if(scale>3.3)textAt(sku.key,p,6,'#fffdf0');}
}
function cartonFinish(x,y,z,w,d,h,p,c){
 if(!illustrated()||graphicsMode==='light'||scale<9||artMode==='pixel')return;
 const front=y+d+.006,side=x+w+.006,sz=scale>.0?Math.max(.6,scale*.022):.6;
 // Paper tape, side labels and shrinkwrap are drawn on the actual package faces.
 if(scale>13){poly(plane(x+w*.46,y+.025,w*.08,d-.05,z+h+.006),'#f2deaeaa',null);
 poly([P(side,y+.12,z+h*.28),P(side,y+d*.37,z+h*.28),P(side,y+d*.37,z+h*.46),P(side,y+.12,z+h*.46)],'#f5eacb','#897b65',.40);}
 // Soft cardboard seams, tape and transparent stretch film, exactly on the box faces.
 for(const u of [.27,.53,.79])line([P(x+.025,front,z+h*u),P(x+w-.025,front,z+h*u)],'#fff4d652',sz);
 line([P(x+w*.50,front,z+.025),P(x+w*.50,front,z+h-.02)],shade(c,-22),.65);
 if(highFx()&&scale>13){for(let j=0;j<4;j++){const k=(p.id||0)*41+j*97,hh=z+h*(.14+graphicHash(k)*.68);line([P(x+.06,front,hh),P(x+w*.37,front,hh+.04)],'#fff9e577',.65);}
  poly([P(x+w*.12,front+.003,z+h*.13),P(x+w*.37,front+.003,z+h*.13),P(x+w*.37,front+.003,z+h*.33),P(x+w*.12,front+.003,z+h*.33)],'#fff3d7','#a79b83',.45);
  for(let j=0;j<5;j++){const xx=x+w*(.15+j*.035);line([P(xx,front+.005,z+h*.17),P(xx,front+.005,z+h*.28)],'#5a655f',.42);}
  line([P(side,y+.03,z+h*.76),P(side,y+d-.03,z+h*.76)],'#fff3d788',sz);
 }
}
function simplePallet(x,y,z,p){if(!p)return;if(flowAtlasPallet(x,y,z,p))return;if(scale>=9&&graphicsMode!=='light'&&illustrated()){
 for(const xx of [x-.57,x-.11,x+.39])block(xx,y-.51,z,.18,1.02,.072,'#95643d','#6e614f');
 block(x-.61,y-.55,z+.072,1.22,1.10,.048,'#cb9d62','#736a5b');
 }else block(x-.61,y-.55,z,1.22,1.10,.12,'#b98855','#736a5b');const color=p.status==='Q'?'#d2b969':p.sku>=0?paletteCarton(SKUS[p.sku].color,p.id):paletteCarton('#d7be9a',p.id);const h=.35+.73*clamp(p.units/24,0,1);block(x-.56,y-.50,z+.12,1.12,1.00,h,shade(color,17),'#766b5a');cartonFinish(x-.56,y-.50,z+.12,1.12,1.00,h,p,color);if(p.status==='Q')line([P(x-.54,y+.51,z+.12+h*.55),P(x+.54,y+.51,z+.12+h*.55)],'#f4d54d',Math.max(1.4,scale*.15));if(scale>7){for(let j=1;j<3;j++)line([P(x-.55,y+.51,z+.12+j*h/3),P(x+.55,y+.51,z+.12+j*h/3)],shade(color,-28),.6);line([P(x,y+.51,z+.12),P(x,y+.51,z+.12+h)],shade(color,-15),.6);line([P(x-.43,y+.52,z+.21),P(x-.10,y+.52,z+.21)],p.status==='Q'?'#ffe046':p.sku<0?'#f8f5e6':SKUS[p.sku].color,Math.max(1.5,scale*.11));}}
function detailBay(a,row,bay){const x=bx(bay),x0=x-1.11,y=row.y-.62,zmax=rz(7)+1.35;const color=COL.rack,slot=row.slots[bay];for(let l=0;l<CFG.levels;l++){let z=rz(l);block(x0,y,z-.10,2.22,1.25,.10,'#9fa9a8','#627a80');if(slot[l])simplePallet(x,row.y,z,slot[l]);block(x0,y+1.15,z-.11,2.22,.13,.12,COL.beam);}
 for(let xx of [x0,x0+2.12]){block(xx,y,0,.10,.12,zmax,color);block(xx,y+1.15,0,.11,.11,zmax,color);block(xx-.08,y+1.06,0,.30,.30,.35,'#edbd43');if(scale>11&&graphicsMode!=='light'){line([P(xx-.06,y+1.365,.09),P(xx+.18,y+1.365,.09)],'#806e45',Math.max(.65,scale*.028));}}
 if(illustrated()&&scale>=9&&graphicsMode!=='light'){
  // Steel cross-bracing is confined to the end frames, behind the actual beam face.
  if(scale>=13){for(let l=0;l<CFG.levels-1;l++){const z0=rz(l)+.14,z1=rz(l+1)-.14;
    line([P(x0+.08,y+.12,z0),P(x0+.08,y+1.18,z1)],'#45667d',Math.max(.72,scale*.035));
    if(l%2===0)line([P(x0+2.12,y+1.18,z0),P(x0+2.12,y+.12,z1)],'#45667d',Math.max(.72,scale*.035));}
  }
  const fy=y+1.285;for(let l=0;l<CFG.levels;l++){const zz=rz(l)-.072;
   line([P(x0+.10,fy,zz+.065),P(x0+2.11,fy,zz+.065)],'#f6b36a',.72);
   if(scale>14&&highFx()){for(const xx of [x0+.11,x0+2.11]){oval(P(xx,fy,zz+.03),Math.max(.6,scale*.024),Math.max(.6,scale*.024),'#596b68');}}
  }
  if(highFx()&&scale>13){for(let zz=.65;zz<zmax-.2;zz+=.48)for(const xx of [x0+.047,x0+2.173]){const q=P(xx,fy,zz);oval(q,Math.max(.5,scale*.019),Math.max(.65,scale*.028),'#264f6c');}}
 }
 if(bay===a.pickBay&&row.side===a.pickSide){const p=P(x,y+1.28,.52);roundRect(p.x-10,p.y-6,20,12,3,'#eaffb4','#67813a');textAt('N1',p,9,'#3f6535');}
 if((bay===0||bay===39||bay===40||bay===79)&&scale>=5.4){const front=y+1.29;poly([P(x0+.16,front,zmax-.7),P(x0+2.06,front,zmax-.7),P(x0+2.06,front,zmax-3.3),P(x0+.16,front,zmax-3.3)],SKUS[a.sku].color,'#355c71',.8);if(scale>10)textAt(SKUS[a.sku].key,P(x,front,zmax-1.85),Math.min(13,scale*.5),'#fffdf1');}if(scale>17&&bay%5===0){const p=P(x,y+1.28,zmax-.50);roundRect(p.x-16,p.y-7,32,14,3,SKUS[a.sku].color,'#456377');textAt(`${bay+1}`,p,9,'#fffbed');}
}
function racks(){drawn=0;const f=follow&&getEntity(selected);const cut=f?.type==='reach'&&scale>=5.4;const h=rz(7)+1.35;for(const a of S.aisles)for(const row of a.rows){if(!visible(bx(0)-1.2,row.y-.8,bx(79)-bx(0)+2.4,1.6,h))continue;const group=scale<3.3?40:CFG.baysPerBlock;for(let start=0;start<CFG.bays;start+=group){const end=start+group;if(!visible(bx(start)-1.2,row.y-.8,bx(end-1)-bx(start)+2.4,1.6,h))continue;if(scale<5.4||detailMode==='overview'){queue((bx(start)+bx(end-1))/2,row.y,()=>rowSegment(a,row,start,end));drawn++;}else{for(let b=start;b<end;b++){if(!visible(bx(b)-1.2,row.y-.8,2.4,1.6,h))continue;queue(bx(b),row.y,()=>{if(cut&&row.y>f.y+1){if(a.i===f.aisle&&Math.abs(bx(b)-f.x)<1.2){ctx.save();ctx.globalAlpha=.38;detailBay(a,row,b);ctx.restore();}else{block(bx(b)-1.10,row.y-.62,0,2.20,1.25,.19,'#91a9a3','#789997');}}else detailBay(a,row,b);});drawn++;}}}}}
function cargoTruck(c,inbound){const t=inbound?c.truckIn:c.truckOut;if(t.mode==='away')return;const off=t.offset,x=(inbound?.35:246.4)+off,y=c.y-1.12,bodyLen=inbound?7.2:7.0,cabX=inbound?x-2.35:x+bodyLen;const color=inbound?'#e68b4e':'#51a99b';if(!visible(Math.min(x,cabX),y,bodyLen+2.6,2.5,3.0))return;
 const minx=Math.min(x,cabX),fullLen=bodyLen+2.35;poly(plane(minx-.15,y-.15,fullLen+.30,2.58,.027),'#314b5234',null);
 block(x,y,.06,bodyLen,2.25,.17,'#7b8d8b');block(x,y,.23,bodyLen,.12,2.4,'#cad7cc');block(inbound?x:x+bodyLen-.14,y,.23,.14,2.25,2.4,'#b9c7c2');
 const close=illustrated()&&scale>4.8;
 if(close){for(let xx=x+.26;xx<x+bodyLen-.12;xx+=.42)line([P(xx,y+.127,.34),P(xx,y+.127,2.51)],'#9badac',Math.max(.55,scale*.025));
 line([P(x,y+.13,2.60),P(x+bodyLen,y+.13,2.60)],'#eef4e8',1.0);
 block(x,y+2.10,.17,bodyLen,.10,.12,'#556d71');line([P(x+.13,y+2.18,.28),P(x+bodyLen-.13,y+2.18,.28)],'#e9f0e1',.75);}
 else for(let i=0;i<3;i++){block(x+.65+i*(bodyLen-1.4)/3,y+2.20,0,.60,.23,.40,'#34494e');}
 for(const q of t.cargo){if(scale>=7)pallet(q.x+off,q.y,.2,q.p,1.05);else simplePallet(q.x+off,q.y,.2,q.p);}
 block(cabX,y+.09,.16,2.35,2.08,2.0,color);block(cabX+.21,y+2.16,1.18,1.55,.04,.70,'#a4d8dd');block(inbound?cabX-.03:cabX+2.35,y+.35,1.17,.05,1.43,.63,'#b1e2ec');if(!close)for(const xx of [cabX+.18,cabX+1.44])block(xx,y+2.18,0,.62,.24,.56,'#263f49');for(const xx of [x,x+bodyLen-.09])block(xx,y+2.16,.17,.09,.10,2.5,'#a1b6af');line([P(x,y+2.25,2.65),P(x+bodyLen,y+2.25,2.65)],'#809b97',Math.max(.6,scale*.08));
 if(illustrated()&&scale>4.8){
 const front=inbound?cabX-.045:cabX+2.35,sign=inbound?-1:1;
 // Contrasting painted wheel arches / hubs, front lamps, radiator and roof details.
 const tyre=(xx,r)=>{const yy=y+2.28,z=r,pts=rr=>Array.from({length:18},(_,i)=>{const a=i*TAU/18;return P(xx+Math.cos(a)*rr,yy,z+Math.sin(a)*rr);});
  poly(pts(r),'#293b42','#1a3036',.8);poly(pts(r*.70),'#465d66','#6c8186',.65);poly(pts(r*.43),'#bac7be','#465d66',.7);
  if(scale>14)for(let i=0;i<5;i++){const a=i*TAU/5,q=P(xx+Math.cos(a)*r*.25,yy+.013,z+Math.sin(a)*r*.25);oval(q,.8,.8,'#5b7276');}
 };
 for(const xx of [cabX+.48,cabX+1.74])tyre(xx,.31);for(const xx of [x+.95,x+bodyLen-1.15,x+bodyLen-.48])tyre(xx,.26);
 const fy=y+2.22;line([P(cabX+.25,fy,1.12),P(cabX+1.94,fy,1.12)],shade(color,-35),.8);
 line([P(cabX+1.2,fy,.59),P(cabX+1.2,fy,1.14)],shade(color,-32),.9);
 line([P(cabX+1.36,fy,1.08),P(cabX+1.64,fy,1.08)],'#e9d6ae',1.3);
 line([P(cabX+.25,fy,1.78),P(cabX+1.76,fy,1.78)],'#e4f4e8',1);
 block(cabX+.12,y+2.19,1.32,.07,.24,.21,'#344b54');

 poly([P(front,y+.24,.40),P(front,y+1.99,.40),P(front,y+1.99,.82),P(front,y+.24,.82)],'#354c55','#5a6e71',.7);
 for(const ey of [y+.18,y+1.78])poly([P(front+sign*.012,ey,.69),P(front+sign*.012,ey+.27,.69),P(front+sign*.012,ey+.27,.87),P(front+sign*.012,ey,.87)],'#ffedaf','#6d7665',.55);
 block(cabX+.43,y+.51,2.18,.87,.84,.09,'#d5e0d3','#66858b');block(cabX+.35,y+1.89,1.0,.89,.08,.12,shade(color,28));
 if(scale>9)for(let xx=x+.25;xx<x+bodyLen-.2;xx+=.57)line([P(xx,y+.17,.24),P(xx,y+2.08,.24)],'#7b8e8a',.65);
 }
 if(scale>5)label(inbound?'RECEBIMENTO':(c.activeLoad?.id||'EXPEDIÇÃO'),x+bodyLen/2,y+.1,2.9,inbound?'#ae683b':'#3c887b');
}
function desk(x,y){for(const xx of [x,x+1.6])for(const yy of [y,y+.85])block(xx,yy,0,.12,.11,.93,'#7f9da0');block(x-.08,y-.08,.94,1.82,1.03,.14,'#dfb577');block(x+.3,y+.02,1.10,.49,.50,.43,'#b47e51');block(x+1.05,y+.02,1.09,.46,.13,.52,'#486875');block(x+1.09,y+.155,1.19,.37,.03,.33,'#b5e0df');}
function station(c){const y=c.y;if(!visible(227,y-2.5,14,5,4))return;
 // Product comes to a protected station; a short conveyor connects to consolidation.
 queue(232.0,y+1.4,()=>desk(231.4,y+.53));queue(235.4,y+1.4,()=>desk(234.8,y+.53));queue(234.0,y+.08,()=>{block(230.2,y-.35,.80,8.25,.70,.17,'#879fa5');if(scale>5){for(let x=230.25;x<238.3;x+=.38)block(x,y-.31,.98,.26,.61,.075,'#c5d6d2','#718e92');}else{line([P(230.2,y,1),P(238.45,y,1)],'#d8e5df',Math.max(1,scale*.6));}});
 for(let i=0;i<Math.min(c.cartons.length,12);i++){const box=c.cartons[i],u=clamp((S.t-box.started)/3.2,0,1),x=u>=1?238.0-(i%5)*.55:lerp(230.4,237.7,u),z=1.05;queue(x,y,()=>block(x-.23,y-.23,z,.46,.46,.36,SKUS[box.sku].color));}
 if(c.reinforced){const work={...c.picker,id:'extra-'+c.i,x:233.2,y:y+1.20,color:'#63b38b',skin:'#a57358',hair:'#374850',busy:!c.holdPicking&&Boolean(c.raw)};queue(work.x,work.y,()=>scale>4?drawingPerson(work):disk(work.x,work.y,0,1.0,work.color));}
 if(c.raw)queue(229.1,y,()=>scale>7?pallet(229.1,y,0,c.raw):simplePallet(229.1,y,0,c.raw));if(c.ship)queue(239.2,y,()=>scale>7?pallet(239.2,y,0,c.ship):simplePallet(239.2,y,0,c.ship));
 if(scale>4){queue(235.2,y-1.65,()=>sign(`SEPARAÇÃO S${c.i+1}`,235.1,y-1.65,2.4,'#3d7975',true));}
}
// Open-sided architectural portals, aligned with actual truck lanes.
function dockPortal(c,inbound){
 const x=inbound?0:250,y=c.y,accent=inbound?'#e6a653':'#649fae',t=inbound?-1:1;
 if(!visible(x-5,y-8,10,16,6))return;
 // Low cutaway walls, dark rubber bumper strips and column foot guards.
 for(const yy of [y-4.2,y+3.9]){
  block(x-.55,yy,0,1.1,.66,5.0,'#697f8b','#536d79');
  block(x-.68,yy-.07,0,1.34,.8,.62,'#e5b342','#a87f39');
  block(x+t*.65-.1,yy+.05,.75,.2,.49,1.6,'#3d5059');
 }
 block(x-.65,y-4.45,4.55,1.3,9.1,.56,'#3c6174');
 // A raised metallic canopy; the loading lane remains open and visible.
 const ax=inbound?x-3:x,aw=3;
 block(ax,y-4.5,5.1,aw,9.1,.25,'#6e98aa','#405c6c');
 block(ax,y-4.55,5.35,aw,9.2,.16,'#b6d2d6','#527785');if(scale>3.5)for(let yy=y-4.15;yy<y+4.35;yy+=.9)line([P(ax,yy,5.52),P(ax+3,yy,5.52)],'#6b8d9e',.55);
 block(x-.72,y-3.7,4.58,1.44,7.4,.22,accent);
 for(const yy of [y-2.85,y+2.85]){block(x-.32,yy,4.44,.64,.6,.11,'#fff0bb');
  if(scale>5&&night)disk(x,yy,.13,1.75,'#ffe3a33d');}
 if(scale>3.5)sign((inbound?'R':'E')+String(c.i+1).padStart(2,'0'),x+t*.55,y,5.6,'#345d6b',true);
}
function warehouseDecor(){
 if(visible(-19,1,6,5,4))queue(-16,4,()=>{block(-19,1,0,5.8,4.0,2.7,'#e6dfbd');block(-19.2,.8,2.7,6.2,4.4,.3,'#547f93');block(-18.6,5.02,1.14,4.6,.08,1.02,'#a8d5d8');if(scale>3)sign('PORTARIA',-16,5.1,3.25,'#39696a');});
 const waiting=queuedLoads().filter(l=>l.arrival<=S.t).sort((a,b)=>Number(b.priority)-Number(a.priority)||a.due-b.due);
 for(let j=0;j<Math.min(waiting.length,6);j++){const l=waiting[j],x=263,y=S.cells[j].y+5.5;if(!visible(x,y,9,2.4,3))continue;queue(x,y,()=>{block(x,y,.12,6.4,2.0,2.25,'#d2dcd8');block(x+6.4,y+.08,.18,2.0,1.86,1.8,l.priority?'#e5ab49':'#5ca99c');for(const xx of [x+.55,x+5.5,x+7.2])block(xx,y+1.9,0,.58,.23,.48,'#344750');if(scale>4)sign(l.id+' · FILA',x+3,y+1,2.8,'#4b7771',true);});}
 for(const c of S.cells){if(c.queue>0&&visible(-22,c.y-1,18,2,3)){queue(-17,c.y,()=>{for(let q=0;q<Math.min(2,c.queue);q++){const x=-23+q*8;block(x,c.y+3.1,.15,6.7,2.0,2.35,'#d4d9d0');block(x+6.7,c.y+3.1,.16,1.8,2,2.0,'#edaa60');for(let xx of [x+.7,x+5.8,x+7.3])block(xx,c.y+5.1,0,.55,.22,.55,'#344a50');}sign('FILA '+c.queue,-15,c.y+4.1,3.0,'#b16f39',true);});}
for(const incoming of [true,false]){const x=incoming?0:250;queue(x,c.y,()=>dockPortal(c,incoming));}station(c);}
 // Original colored monuments for sector family and the management office.
 queue(230,130.1,()=>{block(225.4,128.0,0,11.9,3.9,2.85,'#e3e0c9');block(225.1,127.8,2.85,12.5,4.3,.23,'#73a6ae');for(let i=0;i<4;i++){const x=226.2+i*2.5;poly([P(x,131.95,.7),P(x+1.9,131.95,.7),P(x+1.9,131.95,2.35),P(x,131.95,2.35)],'#88b9c9','#4f717d');}if(scale>3.4)sign('CONTROLE DO TURNO',231.4,131.97,3.25,'#3e6974');});
 for(let i=0;i<6;i++){const y=S.cells[i].aisles[0].y-2.7;if(scale<5.4&&visible(22,y,1,1,12)){queue(23,y,()=>{const p=P(23.2,y,11.5);const tw=31;roundRect(p.x-tw/2,p.y-8,tw,16,4,SKUS[i].color,'#3e626a');textAt(`S${i+1}`,p,10,'#fffef5');});}}
}
function miniVehicle(e){const p=P(e.x,e.y,.45);if(!visible(e.x-2,e.y-2,4,4,5))return;contactSoft(P(e.x,e.y,0),Math.max(3,scale*1.45),Math.max(1.3,scale*.62),.42);if(scale<2.4)oval(p,Math.max(2.6,scale*.8),Math.max(2.4,scale*.7),e.color,'#314d57',.7);orient(e,-.78,-.49,.08,1.56,.98,.73,e.color);orient(e,.58+(e.extension||0),-.28,.06+e.lift,1.14,.18,.12,'#a0b0ae');orient(e,.58+(e.extension||0),.13,.06+e.lift,1.14,.18,.12,'#a0b0ae');if(e.type!=='trans')orient(e,.48,-.42,.15,.14,.84,e.type==='reach'?machineTop(e):1.65,'#49646a');if(e.load)simplePallet(e.x+Math.cos(e.a)*payloadOffset(e),e.y+Math.sin(e.a)*payloadOffset(e),e.lift,e.load);if(e.maintenance)oval(P(e.x,e.y,2.9),Math.max(3,scale*.75),Math.max(3,scale*.75),e.maintenance==='repairing'?'#f1bd39':'#d95252','#fff6e4',1.0);if(selected===e.id){oval(p,Math.max(6,scale*1.6),Math.max(5,scale*1.1),'#eaffcb55','#245f51',2);sign(e.id,e.x,e.y,Math.max(2.8,e.lift+1.4),'#245f51',true);}hit.push({id:e.id,x:p.x,y:p.y,ground:p,side:Math.max(12,scale*1.3)});}
function warehouseFloorLighting(){
 if(graphicsMode==='light'||artMode==='pixel'||scale<3.5)return;
 const l=lightNow();
 if(l.dark>.18){
  for(const e of S.fleet){if(!visible(e.x-4,e.y-4,8,8,2))continue;
   const angle=e.a,fx=Math.cos(angle),fy=Math.sin(angle),to=(f,s)=>P(e.x+fx*f-fy*s,e.y+fy*f+fx*s,.044);
   const a=to(1.0,0),b=to(4.1,0),g=ctx.createLinearGradient(a.x,a.y,b.x,b.y);
   g.addColorStop(0,'rgba(255,234,159,'+(l.dark*.48)+')');g.addColorStop(.5,'rgba(255,228,146,'+(l.dark*.20)+')');g.addColorStop(1,'#fff4b100');
   poly([to(1,-.18),to(1,.18),to(4.1,.76),to(4.1,-.76)],g,null);
  }
 }
 // Mark out real traffic lanes with subtle polished tyre tracks and concrete joints.
 if(scale>5&&illustrated()){
  let n=0;for(const a of S.aisles){if(!visible(21,a.y-2,196,4))continue;
    for(let x=Math.max(23,Math.floor((camera.x-75)/8)*8);x<Math.min(217,camera.x+75)&&n<220;x+=8){if(!visible(x,a.y-1.4,8,2.8))continue;n++;
     for(const side of [-1,1]){const yy=a.y+side*.58;line([P(x,yy,.044),P(x+7.4,yy,.044)],'#42596120',Math.max(.55,scale*.037));}
     line([P(x,a.y-1.75,.045),P(x,a.y+1.75,.045)],'#7d93902d',Math.max(.5,scale*.023));
    }
  }
 }
}
function draw(){if(!W||!H)return;if(townMode){drawTown();return;}if(streetMode){drawStreet();return;}if(flowMode){drawFlow();return;}graphicsBegin();const f=follow&&getEntity(selected);if(f){camera.x=f.x;camera.y=f.y;}
 const base=Math.min(W/405,H/225);scale=base*camera.zoom;Z=detailMode==='overview'?.24:scale<4.0?.64:.95;ox=W*.5-(camera.x-camera.y)*scale*C;oy=H*.51-(camera.x+camera.y)*scale*V+(scale>5?2.6:2.0)*scale*Z;ctx.setTransform(DPR,0,0,DPR,0,0);background();things=[];hit=[];floor();isoGroundEffects();warehouseFloorLighting();racks();warehouseDecor();
 for(const c of S.cells){queue(3+c.truckIn.offset,c.y,()=>cargoTruck(c,true));queue(250+c.truckOut.offset,c.y,()=>cargoTruck(c,false));if(c.stage&&visible(10,c.y-1,2,2,2))queue(11,c.y,()=>scale>7?pallet(11,c.y,0,c.stage):simplePallet(11,c.y,0,c.stage));for(const a of c.aisles){if(a.in&&visible(18,a.y-1,2,2,2))queue(19.1,a.y,()=>simplePallet(19.1,a.y,0,a.in));if(a.out&&visible(219,a.y-1,2,2,2))queue(219.8,a.y,()=>simplePallet(219.8,a.y,0,a.out));}}
 if(routes&&selected){const e=getEntity(selected);if(e?.steps){const pts=[P(e.x,e.y,.06)];if(e.step?.kind==='move')pts.push(P(e.step.x,e.step.y,.06));for(const s of e.steps)if(s.kind==='move')pts.push(P(s.x,s.y,.06));if(pts.length>1)line(pts,shade(e.color,-30),Math.max(1.2,scale*.12),[5,4]);}}
 for(const e of S.fleet)if(visible(e.x-2.0,e.y-2.0,4.0,4.0,Math.max(3,e.lift+2.5)))queue(e.x,e.y,()=>scale>=5.4&&detailMode!=='overview'?vehicleDraw(e):miniVehicle(e),follow&&selected===e.id?1000:.2);
 for(const p of S.people)if(visible(p.x-1,p.y-1,2,2,2.0))queue(p.x,p.y,()=>{if(scale>4)drawingPerson(p);else disk(p.x,p.y,.2,Math.max(.65,2.2/scale),p.color,COL.ink);if(p.id==='supervisor'||p.id==='manager'||p.id===selected){const q=P(p.x,p.y,2);if(scale>4||p.id===selected)roundRect(q.x-24,q.y-9,48,16,4,'#fffdf0ee','#54756c'),textAt(p.name,q,10,'#38595a');}const q=P(p.x,p.y,1);hit.push({id:p.id,x:q.x,y:q.y,ground:q,side:Math.max(11,scale*.6)});});
 things.sort((a,b)=>a.d-b.d);for(const thing of things)thing.fn();
 if(wmsHighlight){const a=S.aisles[wmsHighlight.i],row=a.rows[wmsHighlight.side],x=bx(wmsHighlight.b),z=rz(wmsHighlight.l),p=P(x,row.y,z+.6);oval(p,Math.max(12,scale*1.1),Math.max(10,scale*.9),'#fceab73a','#da8b29',2.8);sign(address(a,row,wmsHighlight.b,wmsHighlight.l),x,row.y,z+1.3,'#956622',true);}

 if(scale<5.4){for(const e of S.fleet){const p=P(e.x,e.y,e.type==='reach'&&e.x>22&&e.x<217?10.8:2.5);if(p.x<0||p.y<0||p.x>W||p.y>H)continue;oval(p,Math.max(2.1,scale*.80),Math.max(2.1,scale*.80),e.color,'#fffdf0',.85);if(selected===e.id)oval(p,6,6,'#ffffff08','#1d6252',1.65);}}

 // A qualitative illustration of artificial lighting, not HDRI or a physical light solver.
 graphicsFinish();if(night){ctx.fillStyle='#18335b38';ctx.fillRect(0,0,W,H);for(const c of S.cells)for(let x of [9,232,243]){const p=P(x,c.y,3);if(p.x<-100||p.x>W+100||p.y<-100||p.y>H+100)continue;const r=clamp(scale*9,15,48),g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r);g.addColorStop(0,'#fff0aa77');g.addColorStop(1,'#ffd38100');ctx.fillStyle=g;ctx.fillRect(p.x-r,p.y-r,2*r,2*r);}}
}
