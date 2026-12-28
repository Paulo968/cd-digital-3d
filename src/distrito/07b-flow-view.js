// Didactic cutaway of one real simulated sector. Spatial compression is visual only.
// Every machine, pallet, truck, stock aggregate and count reads the existing S model.
let flowMode=false,flowRender=false,flowZoom=1,flowPanX=0,flowPanY=0,flowAX=.58,flowAY=.78,flowBX=-.91,flowBY=.40;
const FLOW_PHASES=[{key:'in',label:'Recebimento',detail:'Descarregar e transferir os paletes',color:'#bd753a',x:5},{key:'rack',label:'Estoque',detail:'Armazenar e reabastecer',color:'#397da4',x:29},{key:'pick',label:'Separação',detail:'Separar e conferir volumes',color:'#688d71',x:49},{key:'out',label:'Expedição',detail:'Consolidar e carregar',color:'#33877f',x:61}];
function flowMapX(x){
 const cuts=[[-20,-4],[0,2],[21,14],[217,40],[230,46],[240,53],[250,60],[275,69]];
 for(let i=1;i<cuts.length;i++)if(x<=cuts[i][0]){const [a,b]=cuts[i-1],[c,d]=cuts[i];return lerp(b,d,clamp((x-a)/(c-a),0,1));}return 69;
}
function flowMapY(y,c){return clamp(12+(y-c.y)*.95,-1,25);}
function openFlow(cell=selectedCell){
 streetExit();flowMode=true;selectedCell=clamp(Number(cell)||0,0,CFG.cells-1);selected=null;follow=false;wmsHighlight=null;flowZoom=1;flowPanX=flowPanY=0;updateUI();
}
function flowStock(c){return c.aisles.reduce((v,a)=>v+a.rows.reduce((q,r)=>q+r.counts.reduce((n,k)=>n+k,0),0),0);}
function flowSetZoom(k){flowZoom=clamp(flowZoom*k,.75,2.9);}
function flowCanvasBackground(){
 const l=lightNow(),g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,l.dark>.5?'#213e5c':l.warm>.55?'#f5cfaa':'#a7dce0');g.addColorStop(.56,l.dark>.5?'#506477':'#e1ebd8');g.addColorStop(1,l.dark>.5?'#57695e':'#cadcb4');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 if(graphicsMode==='light'||l.dark>.5)return;ctx.save();ctx.globalAlpha=.40;for(let i=0;i<4;i++){const xx=W*(.13+.27*i),yy=H*(.11+(i%2)*.09),r=W*.13;oval({x:xx,y:yy},r,r*.25,'#fffdf1');oval({x:xx-r*.20,y:yy-r*.13},r*.56,r*.26,'#fffdf1');}ctx.restore();
}
function flowRack(a,row,y){
 const x0=14.6,dx=3.07,d=1.52,h=5.10,color=SKUS[a.sku].color;
 // Eight 10-bay modules aggregate each side's 640 live addresses; no invented slot identities.
 for(let j=0;j<8;j++){
  const x=x0+j*dx,count=row.counts[j],fill=count/(CFG.baysPerBlock*CFG.levels);
  if(!visible(x,y,dx,d,h))continue;
  queue(x+dx*.5,y,()=>{
   block(x,y,0,dx-.10,d,.10,'#a1acaa','#647e85');
   // Four illustrative shelves; total fill is computed from live aggregate, not a fabricated pallet ID.
   for(let l=0;l<4;l++){
    const zz=.16+l*1.22;block(x,y,zz-.06,dx-.10,d,.09,'#a9b5af','#5e7378');
    const amount=clamp(fill*4-l,0,1);
    if(amount>.02){const w=(dx-.34)*(.26+.74*amount),boxColor=visualStyle==='vivid'?blendHex(paletteCarton(color,a.i*37+j*11+l*5),color,.43):paletteCarton(color,a.i*37+j*11+l*5);block(x+.13,y+.12,zz+.04,w,d-.23,.96,boxColor,'#795f47');
     if(scale>3.5){line([P(x+.18,y+d-.10,zz+.50),P(x+w+.10,y+d-.10,zz+.50)],'#f4e4c187',.65);line([P(x+w*.52,y+d-.10,zz+.1),P(x+w*.52,y+d-.10,zz+.80)],'#9e805c',.5);}
    }
    block(x,y+d-.11,zz-.07,dx-.10,.15,.13,'#e48d48','#a26a42');
    if(scale>5.5)line([P(x+.07,y+d+.05,zz+.04),P(x+dx-.19,y+d+.05,zz+.04)],'#f5c07d',.65);
   }
   for(const xx of [x,x+dx-.21]){block(xx,y,0,.12,.14,h,'#397ea5','#305c77');block(xx,y+d-.10,0,.13,.14,h,'#397ea5','#305c77');block(xx-.06,y+d-.16,0,.25,.27,.24,'#eebc42','#926e3a');}
   if(scale>7)line([P(x+.08,y+.12,.2),P(x+.08,y+d-.06,4.95)],'#6f9ab2',.7);
  });
 }
}
function flowTruck(t,inbound,c){
 if(t.mode==='away')return;const x=inbound?flowMapX(t.offset-3.8):flowMapX(250+t.offset),y=flowMapY(c.y,c)-1.0,dir=inbound?-1:1;
 // Cutaway trailer exposes the original cargo list, with no separate animation timeline.
 const cb=inbound?x-2.05:x+5.0,color=inbound?'#de8845':'#4c9c90';
 queue(x+2.5,y,()=>{
  block(x,y,.08,5.0,2.0,.20,'#81969a','#46606a');block(x,y,.29,5.0,.10,2.10,'#d8e2dc','#7f969a');
  for(let j=0;j<Math.min(t.cargo.length,6);j++){const q=t.cargo[j],xx=x+.5+j*.74;
   block(xx,y+.39,.29,.61,1.10,.12,'#bd945f','#87664e');block(xx+.03,y+.42,.41,.55,1.04,.77,SKUS[q.p.sku]?.color||'#cfb28b','#716956');
   if(scale>5)line([P(xx+.26,y+1.49,.52),P(xx+.26,y+1.49,1.15)],'#f8e8c7',.65);
  }
  block(cb,y,.10,2.05,1.99,2.08,color,'#415d68');block(cb+.22,y+1.99,1.16,1.60,.06,.66,'#a7d6df','#527784');
  const front=inbound?cb-.05:cb+2.05;poly([P(front,y+.21,1.18),P(front,y+1.79,1.18),P(front,y+1.79,1.78),P(front,y+.21,1.78)],'#a5d9df','#466d7a',.65);
  block(cb+.4,y+.35,2.18,1.07,1.26,.12,'#d8dfcb','#718f96');
  for(const xx of [x+.88,x+4.2,cb+.37,cb+1.48]){const p=P(xx,y+2.01,.30);oval(p,scale*.29,scale*.31,'#283d47','#1e323b',.65);oval(p,scale*.14,scale*.16,'#b8c6bd','#526e77',.55);}
  for(const yy of [y+.16,y+1.55])block(front+(dir<0?-.07:0),yy,.48,.08,.25,.15,'#fff1b2','#697a70');
 });
}
function flowMachine(e,c){
 const data={...e,x:flowMapX(e.x),y:flowMapY(e.y,c),lift:e.lift*.39,extension:(e.extension||0)*.72};
 if(!visible(data.x-2.2,data.y-2.2,4.4,4.4,Math.max(4,machineTop(data))))return;
 queue(data.x,data.y,()=>{contactSoft(P(data.x,data.y),scale*1.4,scale*.65,.46);isoMachine(data,graphicsMode!=='light'&&scale>=3.8);
  const q=P(data.x,data.y,machineTop(data)+.46);hit.push({id:e.id,x:q.x,y:q.y,ground:P(data.x,data.y,0),side:Math.max(13,scale*.65)});
  if(selected===e.id){oval(P(data.x,data.y,0),scale*1.5,scale*.65,'#aff2d55a','#2f856c',1.6);sign(e.id,data.x,data.y,machineTop(data)+.9,'#236e64',true);}
  else if(e.maintenance)oval(q,4,4,'#e95d50','#fff5d6',1);
 });
}
function flowCallout(text,x,y,c,dy=0){
 const p=P(x,y,0),q={x:p.x,y:p.y+dy};const fs=clamp(W*.03,10,14);ctx.font='800 '+fs+'px sans-serif';const ww=ctx.measureText(text).width+15;
 q.x=clamp(q.x,ww/2+5,W-ww/2-49);q.y=clamp(q.y,36,H-25);
 line([p,{x:q.x,y:q.y}],c,1.1);roundRect(q.x-ww/2,q.y-10,ww,20,5,c,'#274e53');textAt(text,q,fs,'#fffced');
}
function drawFlow(){
 const c=S.cells[selectedCell];graphicsBegin();flowRender=true;
 try{
  const mobile=W<680;flowAX=mobile?.67:.87;flowAY=mobile?.48:.45;flowBX=mobile?-.78:-.88;flowBY=mobile?.59:.45;
  const minX=flowAX*(-5)+flowBX*26,maxX=flowAX*69+flowBX*(-2),minY=flowAY*(-5)+flowBY*(-2)-6.7,maxY=flowAY*69+flowBY*26;
  scale=Math.min((W-(mobile?28:100))/(maxX-minX),(H-90)/(maxY-minY))*flowZoom;Z=.83;
  ox=(W-(mobile?18:24))*.5-(minX+maxX)*scale*.5+flowPanX;oy=H*.50-(minY+maxY)*scale*.5+flowPanY;
  ctx.setTransform(DPR,0,0,DPR,0,0);flowCanvasBackground();things=[];hit=[];
  // Continuous slab with distinct process zones. The cutaway omits the roof for legibility.
  block(-4,-1,-.9,70,26,.65,'#56857e','#325b5f');block(-4.2,-1.1,-.26,70.4,26.2,.26,'#a9c5c2','#648781');
  poly(plane(-3.8,-.8,69.6,25.6,.015),'#d6dcd0',null);
  for(const [x,w,col] of [[-2,16,'#e4caa8'],[14,26,'#c4d5d6'],[40,13,'#d7dec5'],[53,11,'#accfc5']])poly(plane(x,2,w,20,.025),col,null);
  // Concrete expansion joints and a stable procedural surface: no per-frame random flicker.
  if(graphicsMode!=='light')for(let i=0;i<14;i++)for(let j=0;j<5;j++){const x=-2+i*4.7,y=2+j*4;poly(plane(x,y,4.65,3.95,.026),graphicHash(i*37+j*119)>.5?'#ffffff11':'#52685b09',null);if(scale>4.2)linesOnFloor(x,y,x+4.65,y,'#85948c40',.035);}
  for(const x of [14,40,53])linesOnFloor(x,2,x,22,'#efdb96',.18);
  for(let i=0;i<3;i++){const y=6+i*6;poly(plane(14,y-1.3,26,2.6,.028),'#9fafad',null);linesOnFloor(14,y,40,y,'#fff9e5',.09,true);arrow(21,y+.6,EAST,1.7);arrow(34,y+.6,EAST,1.7);}
  for(let i=0;i<4;i++)arrow([8,17,44,57][i],23.5,EAST,2.4,'#fff4cf');
  poly(plane(-2,23,66,1.6,.031),'#549a84',null);linesOnFloor(-2,24.4,64,24.4,'#f4efc8',.12);
  // Industrial back wall, ribbed panels and clerestory windows.
  block(-2,-.4,0,66,.36,4.6,'#b4cdd0','#5e7e85');
  for(let x=-2;x<64;x+=6){block(x,-.32,0,.24,.34,4.6,'#668a95','#486a75');const end=Math.min(x+5.7,63.5);
   if(end>x+1)poly([P(x+.65,.01,3.26),P(end,.01,3.26),P(end,.01,4.11),P(x+.65,.01,4.11)],'#b5e3e8','#6f9ba3',.55);
   block(x+.85,.04,4.16,Math.min(3.4,64-x-.85),.26,.13,'#fff2c3','#7c9293');
  }
  // Receiving and shipping loading platforms stay attached to the real process.
  for(const x of [0,61]){block(x,-.1,0,.3,4.0,3.2,'#63838b');block(x,20.5,0,.3,2.3,3.2,'#63838b');block(x-.42,4.0,3.2,1.15,16.5,.30,'#709ca8');}
  if(scale>3.5){for(let x=0;x<62;x+=6)linesOnFloor(x,21.3,x+3.8,21.3,'#d1ab52',.10);for(const x of [2,11,42,54])boxMark(x,18.8,2.0,2.0,'#e3b04d','#d0d4bc');}
  for(const a of c.aisles){const ay=flowMapY(a.y,c);
   for(const yy of [ay-2.6,ay+1.4])poly(plane(14.35,yy-.18,24.85,1.9,.033),'#39475528',null);
   flowRack(a,a.rows[0],ay-2.6);flowRack(a,a.rows[1],ay+1.4);
   if(scale>=4.1)queue(14.3,ay+1.55,()=>{block(14.55,ay+1.42,3.87,.16,1.45,.78,SKUS[a.sku].color,'#34556a');if(scale>6.5)worldText(streetName(a.i),14.45,ay+1.98,4.30,'#fffdf0',9,13);});}
  // Live staging pallets, raw pick pallet and shipping pallet.
  const plt=(p,x,y)=>{if(p)queue(x,y,()=>simplePallet(x,y,0,p));};
  plt(c.stage,flowMapX(11),12);for(const a of c.aisles){plt(a.in,13.1,flowMapY(a.y,c));plt(a.out,40.7,flowMapY(a.y,c));}
  plt(c.raw,45.2,12);plt(c.ship,52.7,12);
  queue(47,14,()=>{desk(45.7,13.4);desk(48.0,13.4);block(43.6,11.5,.65,8.1,1,.18,'#6d8d96');for(let x=43.8;x<51.4;x+=.55)block(x,11.6,.85,.32,.78,.06,'#bcd4cf','#65878b');
    for(let i=0;i<Math.min(c.cartons.length,9);i++){const box=c.cartons[i];let u=clamp((S.t-box.started)/3.2,0,1),x=u>=1?51.2-(i%5)*.51:lerp(43.9,50.6,u);block(x,11.75,.93,.43,.44,.38,SKUS[box.sku].color,'#6f6b56');}
  });
  flowTruck(c.truckIn,true,c);flowTruck(c.truckOut,false,c);
  for(const e of S.fleet)if(e.cell===c.i)flowMachine(e,c);
  for(const e of S.people)if(e.cell===c.i){const x=flowMapX(e.x),y=flowMapY(e.y,c);queue(x,y,()=>{drawingPerson(e,x,y);const q=P(x,y,1.5);hit.push({id:e.id,x:q.x,y:q.y,ground:P(x,y,0),side:12});});}
  for(const [a,b] of [[-1,9],[11,27],[29,45],[47,63]])if(scale>3)safetyRail(a,22.7,b,22.7);
  // An office, signage, and trees give the model the friendly identity of a miniature campus.
  queue(53,25.2,()=>{block(49,22.9,0,7.2,1.9,2.25,'#e7ddbd');block(48.8,22.75,2.25,7.6,2.2,.24,'#699eaa');poly([P(49.8,24.81,.65),P(55.4,24.81,.65),P(55.4,24.81,1.75),P(49.8,24.81,1.75)],'#93c8d1','#4d7b83',.6);});
  things.sort((a,b)=>a.d-b.d);for(const q of things)q.fn();
  graphicsFinish();const l=lightNow();
  if(l.dark>.2&&graphicsMode!=='light'){for(const x of [4,12,28,41,52,62]){const q=P(x,.2,4.25),r=Math.max(6,scale*2.7),g=ctx.createRadialGradient(q.x,q.y,0,q.x,q.y,r);g.addColorStop(0,'rgba(255,219,132,'+(l.dark*.65)+')');g.addColorStop(1,'#ffe7a200');ctx.fillStyle=g;ctx.fillRect(q.x-r,q.y-r,r*2,r*2);}}
  // Process callouts are fixed to the mapped stage, not arbitrary decoration.
  if(flowZoom<1.55){flowCallout('ENTRADA',5,23,'#aa643a',24);flowCallout('ESTOQUE',27,23,'#356b88',25);flowCallout('SEPARAÇÃO',47,23,'#56836f',28);flowCallout('SAÍDA',62,23,'#2c7a74',26);}
 }finally{flowRender=false;}
}
function flowUI(){
 const on=flowMode&&!townMode&&!streetMode;
 $('scene').classList.toggle('flow-mode',on);$('flowPanel').hidden=townMode||streetMode;$('flowView').setAttribute('aria-pressed',String(on));$('flowView').classList.toggle('active',on);$('cdFit').setAttribute('aria-pressed',String(!on&&!townMode&&!streetMode&&camera.zoom<=1.1));
 const c=S.cells[selectedCell];$('flowSector').value=String(c.i);
 if(townMode||streetMode)return;
 if(on)$('cameraStatus').textContent='Setor '+(c.i+1)+' · '+cellName(c.i);
 $('flowStock').textContent=fmt(flowStock(c))+' / '+fmt(CFG.bays*CFG.levels*6);
 $('flowReceived').textContent=fmt(c.received);$('flowPicked').textContent=fmt(c.picked);$('flowShipped').textContent=fmt(c.shipped);
 $('flowDemand').textContent=fmt(c.aisles.reduce((n,a)=>n+a.demand,0))+' caixas pendentes';
 $('flowHint').textContent=on?'Maquete esquemática · posições agrupadas. Toque numa etapa para aproximar.':'Visão aérea detalhada. Toque numa etapa para mudar de área.';
 const e=getEntity(selected);$('flowLive').textContent=e?e.id+' · '+maintenanceLabel(e):c.holdPicking?'Separação pausada':c.queue?'Fila de recebimento: '+c.queue+' caminhões':'Acompanhe o fluxo real do setor';
}
$('flowView').addEventListener('click',()=>openFlow());$('flowSector').addEventListener('change',()=>openFlow($('flowSector').value));
