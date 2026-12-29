// Roofless, continuous six-sector cutaway. Spatial compression is visual only.
// Every machine, pallet, truck, stock aggregate and count reads the existing S model.
let flowMode=false,flowRender=false,flowLayout='expanded',flowAnchorCell=0,flowDrawnSectors=0,flowDrawnMachines=0,flowManualCenter=null,flowZoom=1,flowPanX=0,flowPanY=0,flowAX=.58,flowAY=.78,flowBX=-.91,flowBY=.40;
const FLOW_PHASES=[{key:'in',label:'Recebimento',detail:'Descarregar e transferir os paletes',color:'#bd753a',x:5},{key:'rack',label:'Estoque',detail:'Armazenar e reabastecer',color:'#397da4',x:29},{key:'pick',label:'Separação',detail:'Separar e conferir volumes',color:'#688d71',x:49},{key:'out',label:'Expedição',detail:'Consolidar e carregar',color:'#33877f',x:61}];
function flowMapX(x){
 const cuts=[[-20,-4],[0,2],[21,14],[217,40],[230,46],[240,53],[250,60],[275,69]];
 for(let i=1;i<cuts.length;i++)if(x<=cuts[i][0]){const [a,b]=cuts[i-1],[c,d]=cuts[i];return lerp(b,d,clamp((x-a)/(c-a),0,1));}return 69;
}
const FLOW_PITCH=25.6;
function flowBase(c){return flowLayout==='module'?0:(CFG.cells-1-c.i)*FLOW_PITCH;}
function flowMapY(y,c){return flowBase(c)+clamp(12+(y-c.y)*.95,-1,25);}
function openFlow(cell=selectedCell,layout='expanded'){
 streetExit();flowMode=true;flowLayout=['expanded','fit','module'].includes(layout)?layout:'expanded';selectedCell=clamp(Number(cell)||0,0,CFG.cells-1);flowAnchorCell=selectedCell;flowManualCenter=null;selected=null;follow=false;wmsHighlight=null;flowZoom=1;flowPanX=flowPanY=0;updateUI();
}
function flowStock(c){return c.aisles.reduce((v,a)=>v+a.rows.reduce((q,r)=>q+r.counts.reduce((n,k)=>n+k,0),0),0);}
function flowSetZoom(k){flowZoom=clamp(flowZoom*k,.65,3.5);}
function flowTrackedPoint(){const e=getEntity(selected);if(!e||!S.cells[e.cell])return null;const c=S.cells[e.cell];return {x:flowMapX(e.x),y:flowMapY(e.y,c)};}
function flowStopFollow(){const p=flowTrackedPoint();if(p)flowManualCenter=p;follow=false;}
function flowFocusEntity(e){
 if(!e||!S.cells[e.cell])return;
 selected=e.id;selectedCell=e.cell;flowAnchorCell=e.cell;flowLayout='expanded';flowManualCenter=null;follow=true;flowZoom=3.0;flowPanX=flowPanY=0;wmsHighlight=null;updateUI();
}
function flowToggleFollow(){
 if(follow){flowStopFollow();updateUI();return;}
 flowFocusEntity(getEntity(selected)||S.cells[selectedCell].aisles[1].r);
}
function flowFocusArea(where){
 const phase=FLOW_PHASES.find(p=>p.key===where);
 flowLayout='expanded';flowAnchorCell=selectedCell;follow=false;selected=null;wmsHighlight=null;
 flowManualCenter=phase?{x:phase.x,y:flowBase(S.cells[selectedCell])+12}:null;
 flowZoom=phase?1.65:1;flowPanX=flowPanY=0;updateUI();
}
// Fade only rack modules whose projected foreground overlaps the followed machine.
let flowFadedRacks=0;
function flowRackOccludes(x,y,w,d,h){
 if(!follow)return false;
 const target=flowTrackedPoint();if(!target||x+w*.5+y+d*.5<=target.x+target.y)return false;
 const ps=[...plane(x,y,w,d,0),...plane(x,y,w,d,h)],p=P(target.x,target.y,1.35);
 return p.x>=Math.min(...ps.map(q=>q.x))-scale*.5&&p.x<=Math.max(...ps.map(q=>q.x))+scale*.5&&p.y>=Math.min(...ps.map(q=>q.y))-scale&&p.y<=Math.max(...ps.map(q=>q.y))+scale;
}

function flowCanvasBackground(){
 const l=lightNow(),g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,l.dark>.5?'#213e5c':l.warm>.55?'#f5cfaa':'#a7dce0');g.addColorStop(.56,l.dark>.5?'#506477':'#e1ebd8');g.addColorStop(1,l.dark>.5?'#57695e':'#cadcb4');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 if(graphicsMode==='light'||l.dark>.5)return;ctx.save();ctx.globalAlpha=.40;for(let i=0;i<4;i++){const xx=W*(.13+.27*i),yy=H*(.11+(i%2)*.09),r=W*.13;oval({x:xx,y:yy},r,r*.25,'#fffdf1');oval({x:xx-r*.20,y:yy-r*.13},r*.56,r*.26,'#fffdf1');}ctx.restore();
}
// Cache static rack modules as transparent sprites. Live occupancy is part of the key;
// animated vehicles retain their separate, depth-sorted drawing and never enter this cache.
let flowRackCache=new Map(),flowRackCachePixels=0,flowRackCacheSignature='',flowRackHits=0,flowRackMisses=0;
function flowRackSprite(x,y,w,d,h,key,paint){
 const signature=[scale,DPR,flowAX,flowAY,flowBX,flowBY,Z,visualStyle,artMode,graphicsMode,atlasReady].join('|');
 if(signature!==flowRackCacheSignature){flowRackCache.clear();flowRackCachePixels=0;flowRackCacheSignature=signature;}
 const ps=[...plane(x,y,w,d,0),...plane(x,y,w,d,h)],left=Math.floor(Math.min(...ps.map(p=>p.x)))-3,top=Math.floor(Math.min(...ps.map(p=>p.y)))-3,right=Math.ceil(Math.max(...ps.map(p=>p.x)))+3,bottom=Math.ceil(Math.max(...ps.map(p=>p.y)))+3;
 // Fractional origin is quantized only for pixels, never in the simulation.
 const anchor=P(x,y,0),xoff=anchor.x-left,yoff=anchor.y-top;
 const cacheKey=key;let entry=flowRackCache.get(cacheKey);
 if(!entry){
  const canvas=document.createElement('canvas'),ww=right-left,hh=bottom-top,px=Math.ceil(ww*DPR),py=Math.ceil(hh*DPR);
  if(px*py>350000){paint();return;}
  canvas.width=px;canvas.height=py;const g=canvas.getContext?.('2d');if(!g){paint();return;}
  const restore={ctx,ox,oy,W,H,graphicsGradients};try{ctx=g;ox-=left;oy-=top;W=ww;H=hh;graphicsGradients=0;g.setTransform(DPR,0,0,DPR,0,0);paint();}
  finally{({ctx,ox,oy,W,H,graphicsGradients}=restore);}
  entry={canvas,ww,hh,xoff,yoff,pixels:px*py};flowRackMisses++;
  while(flowRackCache.size>=500||flowRackCachePixels+entry.pixels>3500000){const first=flowRackCache.keys().next().value;if(first===undefined)break;flowRackCachePixels-=flowRackCache.get(first).pixels;flowRackCache.delete(first);}
  flowRackCache.set(cacheKey,entry);flowRackCachePixels+=entry.pixels;
 }else flowRackHits++;
 ctx.drawImage(entry.canvas,anchor.x-entry.xoff,anchor.y-entry.yoff,entry.ww,entry.hh);
}
function flowRack(a,row,y){
 const x0=14.6,dx=3.07,d=1.52,h=5.8,color=SKUS[a.sku].color;
 const far=scale<3.6||graphicsMode==='light'&&scale<4.8;
 // Eight 10-bay modules aggregate each side's 640 live addresses; no invented slot identities.
 for(let j=0;j<8;j++){
  const x=x0+j*dx,count=row.counts[j],fill=count/(CFG.baysPerBlock*CFG.levels);
  if(!visible(x,y,dx,d,h))continue;
  queue(x+dx*.5,y+d*.5,()=>{const fade=flowRackOccludes(x,y,dx,d,h);ctx.save();if(fade){ctx.globalAlpha=.15;flowFadedRacks++;}try{flowRackSprite(x,y,dx,d+.13,h+.1,[a.i,j,count,far].join(':'),()=>{
   if(far){const hh=clamp(fill,.08,1)*h;block(x+.08,y+.1,.1,dx-.20,d-.18,hh,blendHex('#c9ad87',color,.46),'#657b82');for(const xx of [x,x+dx-.16])block(xx,y+d-.08,0,.13,.13,h,'#397ea5','#365b73');for(const z of [1.4,2.8,4.2,5.65])line([P(x,y+d,z),P(x+dx-.06,y+d,z)],'#d18b54',Math.max(.65,scale*.09));return;}
   block(x,y,0,dx-.10,d,.10,'#a1acaa','#647e85');
   // Four illustrative shelves; total fill is computed from live aggregate, not a fabricated pallet ID.
   for(let l=0;l<4;l++){
    const zz=.16+l*1.38;block(x,y,zz-.06,dx-.10,d,.09,'#a9b5af','#5e7378');
    const amount=clamp(fill*4-l,0,1);
    if(amount>.02&&!flowAtlasShelf(x,y,zz,a.sku,amount)){const w=(dx-.34)*(.26+.74*amount),boxColor=visualStyle==='vivid'?blendHex(paletteCarton(color,a.i*37+j*11+l*5),color,.66):paletteCarton(color,a.i*37+j*11+l*5);
     const n=scale>=5.2?3:1;for(let k=0;k<n;k++){const cx=x+.13+k*w/n;block(cx,y+.12,zz+.04,Math.max(.05,w/n-.035),d-.23,1.10,shade(boxColor,(k%2)*13),'#856f59');if(scale>=5.2){poly(plane(cx+w/n*.38,y+.16,w/n*.16,d-.31,zz+1.15),'#ead8b7',null);line([P(cx+w/n*.46,y+d-.10,zz+1.12),P(cx+w/n*.46,y+d-.10,zz+.75)],'#e7d4aa',.7);const labelW=w/n*.27;poly([P(cx+.07,y+d-.105,zz+.30),P(cx+.07+labelW,y+d-.105,zz+.30),P(cx+.07+labelW,y+d-.105,zz+.51),P(cx+.07,y+d-.105,zz+.51)],'#f6f1d8',null);if(scale>8)line([P(cx+.10,y+d-.103,zz+.37),P(cx+.04+labelW,y+d-.103,zz+.37)],'#685e51',.45);}}
     if(scale>3.5){line([P(x+.18,y+d-.10,zz+.50),P(x+w+.10,y+d-.10,zz+.50)],'#f4e4c187',.65);line([P(x+w*.52,y+d-.10,zz+.1),P(x+w*.52,y+d-.10,zz+.80)],'#9e805c',.5);}
    }
    block(x,y+d-.11,zz-.07,dx-.10,.15,.13,'#e48d48','#a26a42');
    if(scale>5.5)line([P(x+.07,y+d+.05,zz+.04),P(x+dx-.19,y+d+.05,zz+.04)],'#f5c07d',.65);
   }
   for(const xx of [x,x+dx-.21]){block(xx,y,0,.12,.14,h,'#397ea5','#305c77');block(xx,y+d-.10,0,.13,.14,h,'#397ea5','#305c77');block(xx-.06,y+d-.16,0,.25,.27,.24,'#eebc42','#926e3a');}
   if(scale>7)line([P(x+.08,y+.12,.2),P(x+.08,y+d-.06,5.60)],'#6f9ab2',.7);
  });}finally{ctx.restore();}});
 }
}
function flowTruck(t,inbound,c){
 if(t.mode==='away')return;const x=inbound?flowMapX(t.offset-3.8):flowMapX(250+t.offset),y=flowMapY(c.y,c)-1.12,dir=inbound?-1:1;
 // Use the same cargo/state as the simulation, with an open cargo side for inspection.
 const cb=inbound?x-2.25:x+5.0,color=inbound?'#e88c49':'#4c9c90',front=inbound?cb:cb+2.25;
 if(!visible(x-2.8,y-.35,10,2.8,2.8))return;
 queue(x+2.5,y+1.12,()=>{
  const fine=scale>=4.1&&graphicsMode!=='light';
  contactSoft(P(x+2.5,y+1.1),scale*4.2,scale*.9,.34);
  block(x,y,.16,5.0,2.22,.24,'#69858a','#405b63');block(x+.07,y+.1,.40,4.86,2.02,.11,'#c8b89a','#687d78');
  block(x,y,.5,5.0,.11,2.24,'#d9e3de','#7b9397');block(x,y,2.62,5.0,.25,.14,'#acc2c5');
  for(const xx of [x+.05,x+4.85])block(xx,y,.4,.12,2.17,2.25,'#a2b9ba','#607b80');
  if(fine){for(let j=0;j<9;j++)line([P(x+.24+j*.53,y+.11,.58),P(x+.24+j*.53,y+.11,2.59)],'#b4c6c4',.6);block(x+.08,y+2.12,.42,4.86,.12,.16,'#d8ddca','#69848a');}
  for(let j=0;j<t.cargo.length;j++){const cargo=t.cargo[j],xx=x+.38+j*4.18/Math.max(6,t.cargo.length),w=Math.min(.61,4.18/Math.max(6,t.cargo.length)-.03);block(xx,y+.43,.51,w,1.13,.12,'#c09861','#87664e');block(xx+.03,y+.46,.63,Math.max(.03,w-.06),1.07,.94,SKUS[cargo.p.sku]?.color||'#cfb28b','#716956');
   if(fine){line([P(xx+w*.49,y+1.54,.64),P(xx+w*.49,y+1.54,1.55)],'#f8e8c7',.7);}
  }
  // The pre-rendered cab contains only the vehicle shell; cargo remains real and animated.
  const bakedCab=artMode==='illustrated'&&graphicsMode!=='light'&&scale>=3.8&&atlasDraw(ctx,inbound?'cabIn':'cabOut',P(cb+1.125,y+1.11,0),scale);
  if(!bakedCab){
  // Complete vector fallback (including live scenes before the atlas loads).
  block(cb+.12,y+.03,.26,2.01,2.12,.43,'#344b56');block(cb+.05,y+.06,.66,2.15,2.09,1.42,color,'#365965');
  block(cb+.24,y+.14,2.08,1.77,1.94,.15,shade(color,17),'#456b72');
  poly([P(cb+.28,y+2.16,1.34),P(cb+1.91,y+2.16,1.34),P(cb+1.81,y+2.16,1.98),P(cb+.28,y+2.16,1.98)],'#8ed0df','#486b76',.75);
  poly([P(front,y+.23,1.36),P(front,y+1.99,1.36),P(front,y+1.91,1.98),P(front,y+.31,1.98)],'#a0d6e6','#355965',.75);
  if(fine){
   const ff=front+(dir<0?-.025:0);block(ff,y+.22,.69,.065,1.78,.41,'#3a525b');for(let j=0;j<3;j++)line([P(ff,y+.31,.75+j*.1),P(ff,y+1.91,.75+j*.1)],'#9eb0af',.7);
   block(cb+.30,y+2.14,.85,1.45,.05,.06,shade(color,-17));block(cb+1.72,y+2.17,1.15,.22,.045,.07,'#d9e3d8');block(cb+.64,y+2.13,.36,1.11,.21,.13,'#8a9b9b');block(cb+.18,y+2.20,1.63,.22,.29,.32,'#314a56');block(cb+.22,y+2.46,1.67,.12,.045,.19,'#92b2bc');
   line([P(cb+.22,y+2.17,1.99),P(cb+1.86,y+2.17,1.99)],'#d9f5eb',.8);
  }
  for(const yy of [y+.15,y+1.72])block(front+(dir<0?-.07:0),yy,.47,.075,.31,.19,'#fff2ab','#657b78');
  block(cb+.12,y+.05,.23,2.03,2.19,.15,'#354f5a','#273e47');
  }
  for(const xx of [x+3.45,x+4.22,...(bakedCab?[]:[cb+.43,cb+1.73])]){const pp=P(xx,y+2.23,.39);oval(pp,scale*.31,scale*.35,'#24353c','#1e313b',.65);oval(pp,scale*.17,scale*.19,'#aabdb9','#536a72',.55);if(fine)oval(pp,scale*.06,scale*.07,'#40575f');}
  if(fine){for(const xx of [x+.1,x+4.8])block(xx,y+2.19,.48,.12,.035,.14,'#ec704c');}
 });
}
function flowEnlarge(x,y,k,fn){
 // Scale articulated parts about their own ground point, only in this schematic view.
 const old={scale,ox,oy},p=P(x,y,0);scale*=k;ox=p.x+(ox-p.x)*k;oy=p.y+(oy-p.y)*k;
 try{fn();}finally{({scale,ox,oy}=old);}
}
function flowMiniMachine(e){
 const b=(f,s,z,l,w,h,color)=>orient(e,f,s,z,l,w,h,color),col=e.color,dark='#314852',reach=e.type==='reach',trans=e.type==='trans';
 b(-1,-.50,.1,1.55,1.0,.30,dark);b(-.96,-.51,.39,.78,1.02,.67,col);
 if(!trans){for(const f of [-.88,.25])for(const ss of [-.46,.38])b(f,ss,.80,.09,.10,1.28,dark);b(-.9,-.51,2.06,1.36,1.02,.14,dark);}
 const h=trans?1.10:reach?Math.max(2.9,e.lift+1):2.05;
 for(const ss of [-.35,.26]){b(.62,ss,.15,.12,.12,h-.15,dark);b(.70+(e.extension||0),ss,e.lift+.03,1.15,.15,.10,'#9ba9a8');}
 const p=P(e.x,e.y,trans?1.45:1.58);oval(p,scale*.14,scale*.15,'#d9b18c','#4d5c5d',.5);oval({x:p.x,y:p.y-scale*.12},scale*.18,scale*.10,'#f4c94c');
 if(e.load){const off=payloadOffset(e);simplePallet(e.x+Math.cos(e.a)*off,e.y+Math.sin(e.a)*off,e.lift,e.load);}
}
function flowMachine(e,c){
 const data={...e,x:flowMapX(e.x),y:flowMapY(e.y,c),lift:e.lift*.39,extension:(e.extension||0)*.72};
 if(!visible(data.x-2.6,data.y-2.6,5.2,5.2,Math.max(5,machineTop(data)*1.12)))return;
 flowDrawnMachines++;
 queue(data.x,data.y,()=>{
  const detail=graphicsMode!=='light'&&scale>=3.8,k=scale>=4.0?1.18:1;
  contactSoft(P(data.x,data.y),scale*1.45,scale*.68,.46);
  if(selected===e.id)oval(P(data.x,data.y,0),scale*1.6,scale*.75,'#aff2d55a','#2f856c',1.6);
  const mini=scale<3.65||(Math.abs(c.i-flowAnchorCell)>1&&scale<6.2)||graphicsMode==='light'&&scale<6.5;
  flowEnlarge(data.x,data.y,k,()=>mini?flowMiniMachine(data):isoMachine(data,detail));
  const q=P(data.x,data.y,(machineTop(data)+.46)*k);hit.push({id:e.id,x:q.x,y:q.y,ground:P(data.x,data.y,0),side:Math.max(13,scale*.84)});
  if(selected===e.id&&!follow)sign(e.id,data.x,data.y,(machineTop(data)+1)*k,'#236e64',true);
  else if(e.maintenance)oval(q,4,4,'#e95d50','#fff5d6',1);
  if(c.i===selectedCell&&!follow&&scale>=4.45&&e.id!==selected)flowVehicleBadges.push({id:e.id,p:q,color:e.color});
 });
}
function flowCallout(text,x,y,c,dy=0){
 const p=P(x,y,0),q={x:p.x,y:p.y+dy};if(p.x<-4||p.x>W+4||p.y<40||p.y>H-23)return;const fs=clamp(W*.03,10,14);ctx.font='800 '+fs+'px sans-serif';const ww=ctx.measureText(text).width+15;
 q.x=clamp(q.x,ww/2+5,W-ww/2-8);q.y=clamp(q.y,36,H-25);
 line([p,{x:q.x,y:q.y}],c,1.1);roundRect(q.x-ww/2,q.y-10,ww,20,5,c,'#274e53');textAt(text,q,fs,'#fffced');
}
function flowWall(depth){
 // Single continuous rear facade, never walls between the live sectors.
 for(let x=-2;x<64;x+=6){const w=Math.min(6,64-x);if(!visible(x,-.5,w,.45,6.1))continue;
  block(x,-.4,0,w,.36,5.65,'#b4cdd0','#5e7e85');
  if(scale>=3.8&&graphicsMode!=='light'){for(let xx=x+.5;xx<x+w-.1;xx+=.55)line([P(xx,-.025,.28),P(xx,-.025,3.82)],'#8eafb6',.72);block(x,-.022,.12,w,.14,.43,'#809ca0','#637d81');}
  block(x,-.36,0,.24,.37,5.72,'#62838f','#486a75');
  const end=Math.min(x+w-.3,63.7);
  if(end>x+.8){poly([P(x+.58,.01,4.02),P(end,.01,4.02),P(end,.01,5.12),P(x+.58,.01,5.12)],'#a4d6e0','#6f9ba3',.65);line([P(x+.63,.015,4.85),P(end-.08,.015,4.85)],'#d9f1e5',.7);}
  block(x+.72,.04,5.20,Math.min(3.4,64-x-.72),.26,.13,'#fff2c3','#7c9293');
 }
 // Open front; low bollards rather than opaque side walls.
 for(const x of [-2,64]){block(x,-.65,0,.34,.36,5.75,'#517987');if(depth>80)for(let y=0;y<depth;y+=FLOW_PITCH){if(visible(x,y,.4,.4,4.7))block(x,y,0,.4,.4,4.1,'#78969e','#536e79');}}
}
function flowSectorFloor(c,o){
 const y=n=>o+n;
 for(const [x,w,col] of [[-2,16,'#e8d4b4'],[14,26,'#c4d5d6'],[40,13,'#dce2ce'],[53,11,'#add1c8']])poly(plane(x,y(2),w,20,.026),col,null);
 if(graphicsMode!=='light'&&scale>=3.5)for(let i=0;i<14;i++)for(let j=0;j<5;j++){const x=-2+i*4.7,yy=y(2+j*4);if(!visible(x,yy,4.65,3.95))continue;poly(plane(x,yy,4.65,3.95,.027),graphicHash(i*37+j*119+c.i*511)>.5?'#ffffff11':'#52685b09',null);if(scale>4.2)linesOnFloor(x,yy,x+4.65,yy,'#85948c40',.035);}
 for(const x of [14,40,53]){linesOnFloor(x,y(2),x,y(22),'#f3d57f',.12);if(scale>4)linesOnFloor(x+.24,y(2),x+.24,y(22),'#fff4ce',.045);}
 if(scale>=3.5&&graphicsMode!=='light'){
  for(const [x,w] of [[2,9],[41.5,10.5],[54,8]]){const yy=y(8.5);if(!visible(x,yy,w,7,0))continue;for(const xx of [x,x+w])linesOnFloor(xx,yy,xx,yy+7,'#e7c15a',.09);for(const d of [0,7])linesOnFloor(x,yy+d,x+w,yy+d,'#e7c15a',.09);}
  for(const x of [1.9,61.65])for(let j=0;j<7;j++){const yy=y(8.45+j*1.02);if(visible(x,yy,.8,.55))poly(plane(x,yy,.8,.50,.038),'#f4d486',null);}
 }
 for(const a of c.aisles){const ay=flowMapY(a.y,c);poly(plane(14,ay-1.37,26,2.74,.029),'#a2b0aa',null);linesOnFloor(14,ay,40,ay,'#fff9e5',.09,true);
  if(scale>=3.2){arrow(21,ay+.6,EAST,1.7);arrow(34,ay+.6,EAST,1.7);}
  for(const yy of [ay-2.6,ay+1.4]){
   poly(plane(14.20,yy-.23,25.35,2.13,.032),'#39475523',null);
   poly(plane(14.35,yy-.12,24.85,1.78,.033),'#39475542',null);
  }
 }
 poly(plane(-2,y(23),66,1.6,.031),'#438e77',null);linesOnFloor(-2,y(24.4),64,y(24.4),'#f4efc8',.09);
 if(scale>=3.3){for(const x of [8,17,44,57])arrow(x,y(23.8),EAST,1.8,'#fff4cf');for(const x of [2,11,42,54])boxMark(x,y(18.8),2.0,2.0,'#e1b146','#d0d4bc');}
 // Two loading aprons carry real dock activity. Zebra crossings meet every pedestrian corridor.
 for(const x of [-9,65]){poly(plane(x,y(8),10,8,.029),'#899b97',null);linesOnFloor(x,y(8),x+10,y(8),'#e7dfb7',.12);linesOnFloor(x,y(16),x+10,y(16),'#e7dfb7',.12);if(scale>3){for(let k=0;k<6;k++)poly(plane(x+k*1.3,y(22.7),.65,1.9,.04),'#fff5d8',null);}}
}
let flowVehicleBadges=[];
function flowSectorObjects(c,o){
 const y=n=>o+n,close=scale>=4.4&&graphicsMode!=='light';
 // Dock openings: no obstructing closed front panels.
 for(const inbound of [true,false]){
  const x=inbound?1.2:61.0,t=inbound?c.truckIn:c.truckOut,accent=inbound?'#da9557':'#4a9d96';
  if(!visible(x-1,y(8.2),2,7.7,4.8))continue;
  queue(x,y(12),()=>{
   for(const yy of [y(8.2),y(15.6)]){
    block(x-.16,yy,0,.32,.32,3.75,'#547785','#355865');
    block(x-.32,yy-.18,0,.65,.65,.40,'#eac454','#916b36');
    if(close){block(x-.23,yy-.10,.42,.13,.48,1.28,'#394d55');for(let z=.52;z<1.61;z+=.29)block(x-.245,yy-.105,z,.14,.49,.12,'#f2c64e');}
   }
   block(x-.37,y(8.2),3.75,.78,7.72,.27,'#8db2bb','#517581');
   block(x-.80,y(8.05),4.02,1.60,8.05,.20,accent,'#446b74');
   if(scale>=3.8&&graphicsMode!=='light'){
    // Ribbed canopy, parapet, metallic gutter and wall-mounted task lighting.
    for(let j=0;j<8;j++){const yy=y(8.25+j*.96);block(x-.83,yy,4.22,1.66,.095,.065,shade(accent,22),'#708e93');}
    block(x-.88,y(8.02),4.02,.12,8.14,.22,'#537784','#345c69');
    for(const yy of [y(8.4),y(15.30)]){block(x-.38,yy,3.42,.35,.34,.44,'#354e5a');block(x-.42,yy+.055,3.47,.10,.23,.20,'#ffe5a2');}
   }
   if(close){block(x-.81,y(8.12),4.20,1.61,7.9,.085,shade(accent,24),'#66888e');for(const yy of [y(9.1),y(14.65)])block(x-.62,yy,3.90,1.24,.23,.08,'#fff4c6');}
   const lamp=t.mode==='docked'?'#55bc78':t.mode==='away'?'#e9b852':'#eb775c';
   block(x-.17,y(15.78),2.75,.34,.46,.34,'#273f49');block(x-.19,y(15.79),2.82,.38,.36,.18,lamp);
   if(close)sign((inbound?'R':'D')+String(c.i+1).padStart(2,'0'),x,y(12),4.48,accent,true);
  });
 }
 for(const a of c.aisles){const ay=flowMapY(a.y,c);
  flowRack(a,a.rows[0],ay-2.6);flowRack(a,a.rows[1],ay+1.4);
  if(scale>=4.4&&visible(14.3,ay+1.4,.5,1.5,5.6))queue(14.3,ay+1.55,()=>{block(14.48,ay+1.42,4.62,.18,1.45,.85,SKUS[a.sku].color,'#34556a');if(scale>7)worldText(streetName(a.i),14.43,ay+1.98,5.03,'#fffdf0',9,13);});
 }
 // The real live staging and picking locations, including parcels waiting on a station.
 const plt=(p,x,yy)=>{if(p&&visible(x-1,yy-1,2,2,2))queue(x,yy,()=>simplePallet(x,yy,0,p));};
 plt(c.stage,flowMapX(11),y(12));for(const a of c.aisles){plt(a.in,13.1,flowMapY(a.y,c));plt(a.out,40.7,flowMapY(a.y,c));}plt(c.raw,45.2,y(12));plt(c.ship,52.7,y(12));
 if(visible(43.5,y(10.9),9,4,1.95))queue(47,y(14),()=>{if(close){desk(45.7,y(13.4));desk(48.0,y(13.4));}else{block(45.7,y(13.4),0,1.8,1.1,1.03,'#dfb577');block(48,y(13.4),0,1.8,1.1,1.03,'#dfb577');}
  if(close){for(const x of [44.0,46.4,48.8,51.0]){for(const yy of [y(11.55),y(12.35)])block(x,yy,0,.12,.12,.65,'#57717b');}for(const x of [45.9,48.2]){block(x,y(13.7),1.08,.40,.39,.05,'#54717c');block(x+.10,y(13.80),1.14,.12,.13,.24,'#455c65');block(x-.10,y(13.77),1.38,.50,.12,.37,'#364f5e');block(x-.07,y(13.90),1.42,.44,.018,.27,'#9cdbcf');} }
  block(43.6,y(11.5),.65,8.1,1,.18,'#698993');if(close)for(let x=43.8;x<51.4;x+=.55)block(x,y(11.6),.85,.32,.78,.06,'#bcd4cf','#65878b');
  for(let i=0;i<Math.min(c.cartons.length,9);i++){const box=c.cartons[i];let u=clamp((S.t-box.started)/3.2,0,1),x=u>=1?51.2-(i%5)*.51:lerp(43.9,50.6,u);block(x,y(11.75),.93,.43,.44,.38,SKUS[box.sku].color,'#6f6b56');}
 });
 flowTruck(c.truckIn,true,c);flowTruck(c.truckOut,false,c);
 for(const e of S.fleet)if(e.cell===c.i)flowMachine(e,c);
 for(const e of S.people)if(e.cell===c.i){const x=flowMapX(e.x),yy=flowMapY(e.y,c);if(!visible(x-.5,yy-.5,1,1,2))continue;queue(x,yy,()=>{drawingPerson(e,x,yy);const p=P(x,yy,1.5);hit.push({id:e.id,x:p.x,y:p.y,ground:P(x,yy,0),side:12});});}
 if(close){for(const [a,b] of [[-1,9],[11,13.5],[41,45],[47,63]])if(visible(a,y(22.7),b-a,.2,1.1))safetyRail(a,y(22.7),b,y(22.7));}
}
function flowCampusCar(x,y,color){
 // Parked service vehicles; not additional simulated fleet or cargo.
 if(!visible(x,y,3.25,1.52,1.35))return;queue(x+1.6,y+.8,()=>{block(x,y,.16,3.22,1.48,.46,color,'#3d5960');block(x+.73,y+.12,.62,1.65,1.22,.61,shade(color,14),'#406171');poly([P(x+.80,y+1.35,.70),P(x+2.32,y+1.35,.70),P(x+2.22,y+1.35,1.13),P(x+.90,y+1.35,1.13)],'#9dd0d7','#3b5a67',.6);for(const xx of [x+.58,x+2.68]){const p=P(xx,y+1.5,.28);oval(p,scale*.24,scale*.27,'#2b3d48','#233841',.5);oval(p,scale*.12,scale*.13,'#b5c5c0');}for(const yy of [y+.14,y+1.05])block(x+3.16,yy,.36,.07,.27,.15,'#fff1bc','#59737a');});
}
function flowForeground(depth){
 const y=depth+1.1;
 // Control office and actual visual scale cues along the open front edge.
 if(visible(48,y,9,2.6,3))queue(53,y+1.6,()=>{block(49,y,.01,7.2,2.35,2.40,'#e7ddbd','#7a9895');block(48.75,y-.12,2.42,7.7,2.59,.24,'#548b9d','#456f83');poly([P(49.75,y+2.37,.62),P(55.45,y+2.37,.62),P(55.45,y+2.37,1.85),P(49.75,y+2.37,1.85)],'#8ecbd4','#476d79',.65);for(const xx of [51.6,53.55])line([P(xx,y+2.39,.62),P(xx,y+2.39,1.85)],'#5d8c97',.8);block(56.6,y+.18,.01,.4,1.22,.2,'#a9bdb3');if(scale>4.5)sign('CONTROLE',52.5,y+2.45,2.83,'#2f6768',true);});
 for(const x of [4,9,14]){poly(plane(x,y,3.9,2.5,.033),'#a9b8ae','#e9edda',.7);}
 flowCampusCar(4.32,y+.35,'#df9850');flowCampusCar(9.32,y+.35,'#5da6bc');
 for(const [x,yy] of [[-4,y+1.5],[65,y+1.5]]){if(!visible(x-1,yy-1,2,2,3))continue;queue(x,yy,()=>{disk(x,yy,0,1.15,'#7d9c67');block(x-.12,yy-.12,0,.24,.24,1.45,'#946d47');const p=P(x,yy,2.5);oval(p,scale*.84,scale*1.01,'#5bab72','#527d5b',.65);oval({x:p.x-scale*.22,y:p.y-scale*.26},scale*.52,scale*.52,'#95ca89');});}
}
function drawFlow(){
 const c=S.cells[selectedCell];graphicsBegin();flowRender=true;flowDrawnSectors=flowDrawnMachines=flowFadedRacks=0;flowVehicleBadges=[];
 try{
  const mobile=W<680,module=flowLayout==='module',fit=flowLayout==='fit',depth=module?FLOW_PITCH:CFG.cells*FLOW_PITCH;
  flowAX=.80;flowAY=.36;flowBX=-.60;flowBY=.48;Z=.80;
  // 'fit' shows every module; the default frames the selected module closely while the other five extend behind it.
  const minX=flowAX*(-11)+flowBX*(depth+5),maxX=flowAX*78-flowBX*2,minY=flowAY*(-11)-8.2,maxY=flowAY*78+flowBY*(depth+5);
  if(fit||module){scale=Math.min((W-(mobile?28:94))/(maxX-minX),(H-85)/(maxY-minY))*flowZoom;ox=W*.5-(minX+maxX)*scale*.5+flowPanX;oy=H*.5-(minY+maxY)*scale*.5+flowPanY;}
  else{
   const tracking=follow?flowTrackedPoint():flowManualCenter,cx=tracking?tracking.x:34.0,cy=tracking?tracking.y:flowBase(S.cells[flowAnchorCell])+10.8;
   scale=Math.min((W-(mobile?12:80))/(flowAX*74-flowBX*FLOW_PITCH),(H-82)/(flowAY*74+flowBY*FLOW_PITCH))*flowZoom;
   ox=W*(tracking?.48:mobile?.44:.46)-(cx*flowAX+cy*flowBX)*scale+flowPanX;
   oy=H*(tracking?.55:flowAnchorCell===0?.70:flowAnchorCell===CFG.cells-1?.42:.55)-(cx*flowAY+cy*flowBY)*scale+flowPanY;
  }
  ctx.setTransform(DPR,0,0,DPR,0,0);flowCanvasBackground();things=[];hit=[];
  const pad=depth+5.0;
  block(-11,-1.1,-1.12,89,pad+1.1,.78,'#497d75','#325b5f');
  block(-10.9,-1.1,-.35,88.8,pad+1.1,.35,'#9bbab5','#547f80');poly(plane(-10.7,-.8,88.4,pad+.6,.015),'#d9dfd1',null);
  poly(plane(-10.5,-.4,8.5,depth+4.9,.021),'#7f9597',null);poly(plane(64.3,-.4,13.2,depth+4.9,.021),'#7f9597',null);
  if(scale>=3.2){linesOnFloor(-6.9,0,-6.9,depth+4.5,'#f3edcf',.10,true);linesOnFloor(71.7,0,71.7,depth+4.5,'#f3edcf',.10,true);}
  const cells=module?[c]:[...S.cells].reverse();
  for(const sector of cells){const o=flowBase(sector);if(!visible(-11,o,89,FLOW_PITCH,6.2))continue;flowDrawnSectors++;flowSectorFloor(sector,o);}
  const l0=lightNow();
  if(highFx()&&l0.dark>.12&&scale>=3.1){const o=flowBase(c);for(const [x,yy] of [[3,o+12],[45,o+12],[61,o+12]]){const p=P(x,yy,.04),rx=scale*4.2,ry=scale*2.0;if(p.x+rx<0||p.x-rx>W||p.y+ry<0||p.y-ry>H)continue;ctx.save();ctx.translate(p.x,p.y);ctx.scale(rx,ry);const g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(255,220,142,'+(l0.dark*.48)+')');g.addColorStop(1,'rgba(255,220,142,0)');ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();}}
  flowWall(depth);
  for(const sector of cells){const o=flowBase(sector);if(!visible(-11,o,89,FLOW_PITCH,6.2))continue;flowSectorObjects(sector,o);}
  flowForeground(depth);
  things.sort((a,b)=>a.d-b.d);for(const item of things)item.fn();
  // X-ray view: keep the followed machine readable over its deliberately ghosted foreground.
  if(follow&&flowFadedRacks){const e=getEntity(selected);if(e&&S.fleet.includes(e)){const c=S.cells[e.cell],data={...e,x:flowMapX(e.x),y:flowMapY(e.y,c),lift:e.lift*.39,extension:(e.extension||0)*.72};flowEnlarge(data.x,data.y,scale>=4?1.18:1,()=>graphicsMode==='light'?flowMiniMachine(data):isoMachine(data,scale>=3.8));}}
  graphicsFinish();const l=lightNow();
  if(l.dark>.2&&graphicsMode!=='light'){for(const x of [4,12,28,41,52,62]){const q=P(x,.2,5.3),r=Math.max(6,scale*2.8),g=ctx.createRadialGradient(q.x,q.y,0,q.x,q.y,r);g.addColorStop(0,'rgba(255,219,132,'+(l.dark*.65)+')');g.addColorStop(1,'#ffe7a200');ctx.fillStyle=g;ctx.fillRect(q.x-r,q.y-r,r*2,r*2);}}
  // Retain only the selected module's process annotations, other sectors remain uncluttered.
  if(!fit&&flowZoom<1.8){const o=flowBase(c);flowCallout('ENTRADA',5,o+22.7,'#aa643a',18);flowCallout('ESTOQUE',27,o+22.7,'#356b88',16);flowCallout('SEPARAÇÃO',47,o+22.7,'#56836f',18);flowCallout('SAÍDA',62,o+22.7,'#2c7a74',20);}
  if(!follow&&(fit||scale>=4)){for(const sector of cells){const p=P(1,flowBase(sector)+2.6,1.1);if(p.x<20||p.x>W-28||p.y<45||p.y>H-22)continue;const fs=fit?9:11;ctx.font='800 '+fs+'px sans-serif';const name=fit?'S'+(sector.i+1):'S'+(sector.i+1)+' · '+cellName(sector.i),ww=ctx.measureText(name).width+10;roundRect(p.x-ww/2,p.y-8,ww,16,4,sector.i===selectedCell?'#266b63':'#eeeadee8','#416d73');textAt(name,p,fs,sector.i===selectedCell?'#fffaf0':'#31565b');}}
  if(follow){const q=hit.find(v=>v.id===selected);if(q){const p={x:clamp(q.x,30,W-32),y:clamp(q.y-13,45,H-30)};roundRect(p.x-22,p.y-10,44,20,5,'#236e64','#d6f5da',1);textAt(selected,p,11,'#fffdf1');}}
  const used=[];for(const a of flowVehicleBadges){const p={x:a.p.x,y:a.p.y-9};if(p.x<23||p.x>W-36||p.y<64||p.y>H-42||used.some(q=>Math.abs(q.x-p.x)<35&&Math.abs(q.y-p.y)<22))continue;used.push(p);roundRect(p.x-14,p.y-8,28,16,4,'#fffdf2','#517477');textAt(a.id,p,9,'#345960');}
 }finally{flowRender=false;}
}
function flowUI(){
 const on=flowMode&&!townMode&&!streetMode;
 $('scene').classList.toggle('flow-mode',on);$('flowPanel').hidden=townMode||streetMode;$('flowView').setAttribute('aria-pressed',String(on&&flowLayout==='expanded'));$('flowView').classList.toggle('active',on&&flowLayout==='expanded');$('flowFit').setAttribute('aria-pressed',String(on&&flowLayout==='fit'));$('cdFit').setAttribute('aria-pressed',String(!on&&!townMode&&!streetMode&&camera.zoom<=1.1));
 const c=S.cells[selectedCell];$('flowSector').value=String(c.i);
 if(townMode||streetMode)return;
 if(on)$('cameraStatus').textContent=follow&&selected?'Acompanhando '+selected:flowLayout==='fit'?'6 setores · Galpão aberto':'Setor '+(c.i+1)+' · '+cellName(c.i);
 const whole=on&&flowLayout==='fit',cells=whole?S.cells:[c],sum=f=>cells.reduce((n,v)=>n+f(v),0);
 $('flowScope').textContent=whole?'CD inteiro · 18 ruas · 12 docas':'Setor '+(c.i+1)+' · 3 ruas · 2 docas';
 $('flowStock').textContent=fmt(sum(flowStock))+' / '+fmt(CFG.bays*CFG.levels*6*cells.length);
 $('flowReceived').textContent=fmt(sum(v=>v.received));$('flowPicked').textContent=fmt(sum(v=>v.picked));$('flowShipped').textContent=fmt(sum(v=>v.shipped));
 $('flowDemand').textContent=fmt(sum(v=>v.aisles.reduce((n,a)=>n+a.demand,0)))+' caixas pendentes';
 $('flowHint').textContent=on?(whole?'CD inteiro · indicadores dos 6 setores. Toque numa etapa para ampliar o setor selecionado.':follow?'Acompanhamento · estantes à frente ficam transparentes.':'Galpão aberto · arraste para explorar ou toque em uma etapa.'):'Visão aérea detalhada. Toque numa etapa para mudar de área.';
 const e=getEntity(selected);$('flowLive').textContent=whole?'Selecione um setor para acompanhar de perto':e?e.id+' · '+maintenanceLabel(e):c.holdPicking?'Separação pausada':c.queue?'Fila de recebimento: '+c.queue+' caminhões':'Acompanhe o fluxo real do setor';
}
$('flowView').addEventListener('click',()=>openFlow());$('flowFit').addEventListener('click',()=>openFlow(selectedCell,'fit'));$('flowSector').addEventListener('change',()=>openFlow($('flowSector').value));
