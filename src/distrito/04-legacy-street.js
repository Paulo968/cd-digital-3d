// Vista imersiva original: projeção em perspectiva do MESMO estado do depósito.
// Sem malhas, texturas ou bibliotecas de terceiros; uma janela de geometria por rua.
let streetMode=false,streetIndex=1,streetFollow=true,streetTour=false,streetCam=0,streetZoom=1,streetLast=0,streetTourAt=0,streetTourIndex=0;
let streetFaces=[],streetF=0,streetEye=2.10,streetHorizon=0,streetNear=.65,streetFar=75,streetDir=1,streetY=0,streetDrawn=0;
const streetColors={floor:'#abb8b4',steel:'#3c779d',beam:'#e89c50',post:'#234f70',roof:'#c5d3d0'};
function streetAisle(){return S.aisles[streetIndex];}
function streetSelect(i,keepTour=false){flowMode=false;exitTown();streetIndex=clamp(Number(i)||0,0,CFG.aisles-1);streetMode=true;streetFollow=true;if(!keepTour)streetTour=false;const a=streetAisle();selected=a.r.id;selectedCell=a.r.cell;follow=false;wmsHighlight=null;streetDir=1;streetCam=a.r.x-7.5;streetLast=0;streetZoom=1;updateUI();}
function streetExit(){flowMode=false;exitTown();streetMode=false;streetTour=false;streetFollow=false;streetLast=0;}
function streetSetView(name){if(name==='street'){streetSelect(streetMode?streetIndex:Math.min(17,selectedCell*3+1));return;}streetExit();if(name==='overview'){resetCam();return;}gotoArea(name);}
function streetDepth(p){return (p[0]-streetCam)*streetDir;}
function streetProject(p){const d=streetDepth(p);return{x:W*.5+streetF*(p[1]-streetY)*streetDir/d,y:streetHorizon+streetF*(streetEye-p[2])/d,d};}
function streetClip(points){let out=[];for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length],da=streetDepth(a),db=streetDepth(b),ia=da>=streetNear,ib=db>=streetNear;if(ia)out.push(a);if(ia!==ib){const t=(streetNear-da)/(db-da);out.push(a.map((x,j)=>lerp(x,b[j],t)));}}return out;}
function streetFace(points,color,edge=null,width=.55,queueFace=true,material=null){const clipped=streetClip(points);if(clipped.length<3)return;const ps=clipped.map(streetProject);let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity,depth=0;for(const q of ps){minX=Math.min(minX,q.x);maxX=Math.max(maxX,q.x);minY=Math.min(minY,q.y);maxY=Math.max(maxY,q.y);depth+=q.d;}if(maxX<-4||minX>W+4||maxY<-4||minY>H+4||Math.max(maxX-minX,maxY-minY)<.4)return;
 const face={ps,color,edge,width,depth:depth/ps.length,material,bounds:{minX,maxX,minY,maxY}};if(queueFace)streetFaces.push(face);else streetPaint(face);}
function streetPaint(f){if(f.custom){f.custom();return;}ctx.beginPath();f.ps.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.fillStyle=materialColor(f);ctx.fill();if(f.edge&&f.ps.length<8){ctx.strokeStyle=f.edge;ctx.lineWidth=f.width;ctx.stroke();}}
function streetPlane(x,y,w,d,z,color,queue=false){streetFace([[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]],color,null,.5,queue);}
function streetLine(points,color,w=1){for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],da=streetDepth(a),db=streetDepth(b);if(da<streetNear&&db<streetNear)continue;const aa=da<streetNear?a.map((v,j)=>lerp(v,b[j],(streetNear-da)/(db-da))):a;const bb=db<streetNear?b.map((v,j)=>lerp(v,a[j],(streetNear-db)/(da-db))):b;const p=streetProject(aa),q=streetProject(bb);if((p.x<-100&&q.x<-100)||(p.x>W+100&&q.x>W+100))continue;line([p,q],color,w);}}
function streetBoxCorners(c,z,h,color,edge='#476169',detail=true,material=null){const low=c.map(p=>[p[0],p[1],z]),high=c.map(p=>[p[0],p[1],z+h]);const cam=[streetCam,streetY,streetEye];for(let i=0;i<4;i++){const j=(i+1)%4,a=c[i],b=c[j],nx=b[1]-a[1],ny=a[0]-b[0];if(nx*(cam[0]-a[0])+ny*(cam[1]-a[1])<=.00001)continue;streetFace([low[i],low[j],high[j],high[i]],shade(color,i%2?-10:-22),detail?edge:null,.55,true,material);}
 if(streetEye>z+h)streetFace(high,shade(color,17),detail?edge:null,.55,true,material);else if(streetEye<z)streetFace(low,shade(color,-34),detail?edge:null);
}
function streetBox(x,y,z,w,d,h,color,edge='#476169',detail=true,material=null){if(h<=0)return;if(Math.max(streetDepth([x]),streetDepth([x+w]))<streetNear||Math.min(streetDepth([x]),streetDepth([x+w]))>streetFar)return;streetBoxCorners([[x,y],[x+w,y],[x+w,y+d],[x,y+d]],z,h,color,edge,detail,material);}
function streetOrient(e,f,s,z,l,w,h,color,edge='#40545d'){const a=e.a,c=Math.cos(a),sn=Math.sin(a);streetBoxCorners([[f,s],[f+l,s],[f+l,s+w],[f,s+w]].map(([i,j])=>[e.x+i*c-j*sn,e.y+i*sn+j*c]),z,h,color,edge,true,'paint');}
function streetPallet(x,y,z,p,near=true){if(!p)return;let color=p.sku<0?'#cdb898':p.status==='Q'?'#d4ad52':visualStyle==='vivid'&&p.id%4===0?shade(SKUS[p.sku].color,20):['#c9a477','#d6b78d','#cfb18e','#b99572'][p.id%4];let h=.3+.75*clamp(p.units/24,0,1);
 streetBox(x-.58,y-.53,z,1.16,1.06,.12,'#a97c48','#745a40',near);if(!near){streetBox(x-.55,y-.49,z+.12,1.10,.98,h,color,null,false);return;}
 streetBox(x-.55,y-.49,z+.12,1.10,.98,h,color,'#806e57',true,'carton');const inner=y>streetY?y-.501:y+.501,dir=y>streetY?-.009:.009;
 // Individual carton seams and stretch-wrap strips, laid on the visible faces.
 for(let i=1;i<3;i++){const zz=z+.12+h*i/3;streetFace([[x-.55,inner,zz],[x+.55,inner,zz],[x+.55,inner+dir,zz+.013],[x-.55,inner+dir,zz+.013]],shade(color,-30),null);}
 streetFace([[x-.009,inner,z+.13],[x+.009,inner,z+.13],[x+.009,inner,z+.12+h],[x-.009,inner,z+.12+h]],shade(color,-29),null);
 streetFace([[x-.37,inner,z+.23],[x-.12,inner,z+.23],[x-.12,inner,z+.42],[x-.37,inner,z+.42]],p.status==='Q'?'#ffdb40':'#fff8e5','#9a8d64',.35);
 const faceX=x-streetDir*.552;for(let i=1;i<3;i++){const zz=z+.12+h*i/3;streetFace([[faceX,y-.49,zz],[faceX,y+.49,zz],[faceX,y+.49,zz+.013],[faceX,y-.49,zz+.013]],shade(color,-34),null);}
 streetFace([[faceX,y-.013,z+.13],[faceX,y+.013,z+.13],[faceX,y+.013,z+.12+h],[faceX,y-.013,z+.12+h]],shade(color,-26),null);
 streetFace([[faceX,y-.40,z+.20],[faceX,y-.16,z+.20],[faceX,y-.16,z+.43],[faceX,y-.40,z+.43]],p.status==='Q'?'#ffdb40':'#fff8e5','#ad9872',.35);
 if(graphicsMode!=='light'&&streetDepth([x])<11){
 const xx=faceX-streetDir*.004;
 streetFace([[xx,y-.08,z+.15],[xx,y+.08,z+.15],[xx,y+.08,z+.12+h-.01],[xx,y-.08,z+.12+h-.01]],'#f3d4a749',null);
 streetFace([[xx,y-.48,z+.13],[xx,y+.48,z+.13],[xx,y+.48,z+.19],[xx,y-.48,z+.19]],'#352e2928',null);
 if(highFx()){for(let k=0;k<3;k++){const zz=z+.12+h*.27+h*k*.17;streetFace([[xx,y+.18,zz],[xx,y+.41,zz],[xx,y+.41,zz+.012],[xx,y+.18,zz+.012]],'#fff7d628',null);}}
 }
 if(illustrated()&&graphicsMode!=='light'&&streetDepth([x])<10){
 for(let k=0;k<3;k++){const zz=z+.20+h*(.15+k*.30);streetFace([[faceX-streetDir*.006,y-.46,zz],[faceX-streetDir*.006,y+.47,zz],[faceX-streetDir*.006,y+.47,zz+.018],[faceX-streetDir*.006,y-.46,zz+.018]],'#fff0cc70',null);}
 streetFace([[faceX-streetDir*.01,y+.18,z+.20],[faceX-streetDir*.01,y+.38,z+.20],[faceX-streetDir*.01,y+.38,z+.32],[faceX-streetDir*.01,y+.18,z+.32]],'#edddb3','#aa936e',.32);
 }
 if(streetDepth([x])<12){for(let k=0;k<4;k++){const yy=y-.37+k*.042;streetFace([[faceX-streetDir*.002,yy,z+.24],[faceX-streetDir*.002,yy+.016,z+.24],[faceX-streetDir*.002,yy+.016,z+.37],[faceX-streetDir*.002,yy,z+.37]],'#6c6c5d',null);}streetFace([[faceX,y-.49,z+.12+h*.82],[faceX,y+.49,z+.12+h*.82],[faceX,y+.49,z+.12+h*.87],[faceX,y-.49,z+.12+h*.87]],'#ffffff36',null);}
 
}
function streetTarget(e){const steps=[e.step,...e.steps].filter(Boolean);return steps.find(s=>s.rackTarget)?.rackTarget||null;}
function streetRacks(a){const target=streetTarget(a.r),wallH=rz(7)+1.28;let n=0;
 for(const row of a.rows){let inner=row.y<streetY?row.y+.62:row.y-.62,outer=row.y<streetY?row.y-.62:row.y+.62,sku=SKUS[a.sku];
  for(let b=0;b<CFG.bays;b++){const x=bx(b),depth=streetDepth([x]);if(depth<-1.8||depth>streetFar)continue;n++;const near=depth<gfx().detail;
   // Uprights and horizontal beams remain tied to each actual address.
   for(let l=0;l<CFG.levels;l++){const z=rz(l),p=row.slots[b][l],by=inner-.065;
    if(depth>26){const yy=inner;streetFace([[x-1.12,yy,z-.095],[x+1.12,yy,z-.095],[x+1.12,yy,z+.01],[x-1.12,yy,z+.01]],streetColors.beam,null,.5);if(p){const cc=p.status==='Q'?'#d4ad52':visualStyle==='vivid'&&p.id%4===0?shade(sku.color,5):['#c0a883','#d0b38c','#bda184'][p.id%3];streetFace([[x-.56,yy,z+.13],[x+.56,yy,z+.13],[x+.56,yy,z+1.10],[x-.56,yy,z+1.10]],cc,null,.5);}}
    else{streetBox(x-1.12,by,z-.095,2.24,.13,.105,streetColors.beam,'#805d44',near,'steel');if(p)streetPallet(x,row.y,z,p,near);}
    
    if(depth<19&&l!==0)streetBox(x-1.07,Math.min(inner,outer)+.08,z-.13,2.14,1.07,.045,graphicsMode==='light'?'#a5b3af':'#849b9c',null,false);
    if(graphicsMode!=='light'&&depth<12&&l>0){const yy=inner+(row.y<streetY?.007:-.007);streetFace([[x-1.04,yy,z-.13],[x+1.04,yy,z-.13],[x+1.04,yy,z-.075],[x-1.04,yy,z-.075]],'#253a4a',null);}

    const isTarget=target&&target.aisle===a.i&&target.side===row.side&&target.bay===b&&target.level===l;
    if(isTarget){const color='#e9d041';streetBox(x-1.07,by-.03,z+.01,.075,.18,1.21,color,'#926e2c');streetBox(x+1.0,by-.03,z+.01,.075,.18,1.21,color,'#926e2c');streetBox(x-1.05,by-.035,z+1.17,2.10,.18,.07,color,'#926e2c');}
   }
   streetBox(x-1.12,inner-.07,0,.115,.14,wallH,streetColors.steel,'#244a64',near,'steel');streetBox(x+1.02,inner-.07,0,.115,.14,wallH,streetColors.steel,'#244a64',near,'steel');
   if(near){streetBox(x-1.12,outer-.055,0,.11,.11,wallH,streetColors.steel,'#244a64');streetBox(x+1.02,outer-.055,0,.11,.11,wallH,streetColors.steel,'#244a64');streetBox(x-1.20,inner-.12,0,.32,.25,.33,'#edbb45','#986e32');streetBox(x+1.01,inner-.12,0,.28,.25,.33,'#edbb45','#986e32');}
   if(near&&depth<16){const xx=x-streetDir*1.125,yy=inner,zz=.48;streetFace([[xx,yy-.11,zz],[xx,yy+.11,zz],[xx,yy+.11,zz+.27],[xx,yy-.11,zz+.27]],'#f1d96d','#6f713c',.4);}
   if(graphicsMode!=='light'&&depth>1.2&&depth<12){
    const xx=x-streetDir*1.125,yy=inner,zz=.45;
    for(let k=0;k<3;k++){let z=zz+k*.085;streetFace([[xx-streetDir*.003,yy-.10,z],[xx-streetDir*.003,yy+.08,z+.055],[xx-streetDir*.003,yy+.08,z+.025],[xx-streetDir*.003,yy-.10,z-.03]],'#37464b',null);}
    if(highFx()&&b%2===0){for(let l=1;l<4;l++){const z=rz(l)-.055;for(const off of [-.04,.035])streetFace([[xx-streetDir*.004,yy+off-.012,z],[xx-streetDir*.004,yy+off+.012,z],[xx-streetDir*.004,yy+off+.012,z+.024],[xx-streetDir*.004,yy+off-.012,z+.024]],'#c0c8bc',null);}}
   }
   if(b%10===0&&depth<50){const signY=inner+(row.y<streetY?.022:-.022),zz=wallH-1.15;streetFace([[x-1.0,signY,zz-1.50],[x+1.0,signY,zz-1.50],[x+1.0,signY,zz],[x-1.0,signY,zz]],sku.color,'#284c58',.65);}
  }
 }
 streetDrawn=n;drawn=n;
}
function streetFloor(a){
 const ambience=ctx.createLinearGradient(0,0,0,H);ambience.addColorStop(0,night?'#52646c':'#d2e3e0');ambience.addColorStop(.65,night?'#657679':'#eef2de');ambience.addColorStop(1,night?'#4a6065':'#b2beb5');ctx.fillStyle=ambience;ctx.fillRect(0,0,W,H);const x0=streetCam-1*streetDir,x1=streetCam+(streetFar+5)*streetDir,lo=Math.min(x0,x1),len=Math.abs(x1-x0),y=a.y;
 const concrete=ctx.createLinearGradient(0,streetHorizon,0,H);concrete.addColorStop(0,night?'#6d8181':'#c5d3c9');concrete.addColorStop(1,night?'#4e656a':'#91a29c');streetPlane(lo,y-8,len,16,0,concrete);streetConcrete(a,lo,len);
 if(highFx()&&artMode!=='pixel'){
  // Perspective-correct strip glints on polished floor, layered underneath the racks & traffic.
  for(let x=Math.floor(lo/6)*6+2;x<lo+len;x+=6){const d=streetDepth([x]);if(d<2||d>28)continue;
   streetPlane(x,y-.087,2.4,.174,.015,'#fff2c628');
   streetPlane(x+.15,y-.035,2.1,.070,.016,'#fff8dd44');
  }
 }
 if(gfx().lights){for(let i=Math.floor(lo/6)*6+1.8;i<lo+len;i+=6)streetLightPool(i,y);}
 // Receding concrete seams, lane markings and warm industrial roof.
 streetPlane(lo,y-1.86,len,.10,.023,'#f2c44d');streetPlane(lo,y+1.76,len,.10,.023,'#f2c44d');
 for(let i=Math.floor(lo/5)*5;i<lo+len;i+=5){streetPlane(i,y-7,.018,14,.009,'#8c9e9a');streetPlane(i,y-.075,2.2,.15,.026,'#f8f8e9');}
 for(let i=Math.floor(lo/10)*10+2;i<lo+len;i+=10){const d=streetDepth([i]);if(d>1.2&&d<48){const tip=i+1.3,base=i-.55;streetFace([[base,y-.10,.032],[i+.35,y-.10,.032],[i+.35,y-.30,.032],[tip,y,.032],[i+.35,y+.30,.032],[i+.35,y+.10,.032],[base,y+.10,.032]],'#f6f7e9',null,.5,false);}}
 const roofH=13.3;const ceiling=ctx.createLinearGradient(0,0,0,streetHorizon);ceiling.addColorStop(0,night?'#425760':'#a8c3c4');ceiling.addColorStop(1,night?'#7e8f91':'#e5e9dd');streetPlane(lo,y-9,len,18,roofH,ceiling);
 // Steel purlins and pendant LED lights follow the aisle.
 for(let i=Math.floor(lo/6)*6;i<lo+len;i+=6){if(streetDepth([i])<-.5)continue;streetBox(i,y-8,12.80,.20,16,.28,night?'#334951':'#758d90','#58737a',false);streetBox(i+.22,y-.23,12.25,.18,.46,.10,'#526e75',null,false);streetBox(i+.4,y-.17,12.22,2.8,.34,.09,night?'#fff0ac':'#fffce5',null,false);}
 streetBeams(a,lo,len);streetBox(lo,y-5.1,13.02,len,.09,.16,'#7d9a9d',null,false);streetBox(lo,y+5.0,13.02,len,.09,.16,'#7d9a9d',null,false);
 // Back of the fictitious aisle, open to the depot apron. Render only if in view.
 const end=streetDir===1?221:19;if(streetDepth([end])>1&&streetDepth([end])<streetFar){streetBox(end,y-3.25,0,.15,.26,11.9,'#45748d',null,false);streetBox(end,y+3.0,0,.15,.26,11.9,'#45748d',null,false);streetBox(end,y-3.25,10.8,.18,6.50,.25,'#d49654',null,false);}
}
function streetWheel(e,f,s,r,z=r+.012){const F=Math.cos(e.a),G=Math.sin(e.a),side=Math.sign(s);
 const sideVisible=side*(-G*(streetCam-e.x)+F*(streetY-e.y))>0;
 if(!sideVisible)return;
 const disk=(radius,offset,fill,edge)=>{const pts=[];for(let i=0;i<16;i++){const t=i*TAU/16,ff=f+Math.cos(t)*radius,ss=s+offset*side;pts.push([e.x+F*ff-G*ss,e.y+G*ff+F*ss,z+Math.sin(t)*radius]);}streetFace(pts,fill,edge,.75,true);};
 disk(r,.018,'#24343e','#192a30');disk(r*.67,.030,'#455964','#253a44');disk(r*.42,.045,'#a7b4b1','#2a4652');disk(r*.16,.060,'#546e77',null);if(graphicsMode!=='light'){for(let k=0;k<3;k++){const t=(e.wheelDistance||0)/r+k*TAU/3,ss=s+.064*side,pts=[];for(const [rr,tt] of [[r*.16,t-.10],[r*.40,t-.10],[r*.40,t+.10],[r*.16,t+.10]]){const ff=f+Math.cos(tt)*rr;pts.push([e.x+F*ff-G*ss,e.y+G*ff+F*ss,z+Math.sin(tt)*rr]);}streetFace(pts,'#4a6570',null);}}
}
function streetVehicle(e){const d=streetDepth([e.x]);if(d<.4||d>streetFar)return;const a=e.a,F=Math.cos(a),G=Math.sin(a),reach=e.type==='reach',trans=e.type==='trans',col=e.color;
 // Contact shadow lies on the actual ground point.
 const sh=streetProject([e.x,e.y,.02]);if(sh.d>streetNear){const r=streetF/sh.d;contactSoft(sh,r*1.25,r*.38,.48);}
 if(highFx()||(night&&graphicsMode==='balanced')){
 if(highFx()&&e.step?.kind==='move'&&artMode!=='pixel'){
  const tail=streetProject([e.x-F*.9,e.y-G*.9,.09]),echo=streetProject([e.x-F*1.25,e.y-G*1.25,.09]);if(tail.d>streetNear&&echo.d>streetNear)line([tail,echo],'#536f7136',Math.max(.7,streetF/sh.d*.012));
 }
 const head=streetProject([e.x+F*1.1,e.y+G*1.1,.06]);if(head.d>streetNear){const u=streetF/head.d;ctx.save();ctx.translate(head.x,head.y);ctx.scale(Math.max(2,u*.55),Math.max(1,u*.23));const glow=ctx.createRadialGradient(0,0,0,0,0,1);glow.addColorStop(0,'#fff0ad66');glow.addColorStop(1,'#fff0ad00');ctx.fillStyle=glow;ctx.fillRect(-1,-1,2,2);ctx.restore();}
 }
 const o=(f,s,z,l,w,h,c)=>streetOrient(e,f,s,z,l,w,h,c);
 const head=(f,s,z)=>{const hp=streetProject([e.x+F*f-G*s,e.y+G*f+F*s,z]);if(hp.d<=streetNear)return;const u=streetF/hp.d;streetFaces.push({depth:hp.d,custom:()=>{const rx=u*.174,ry=u*.195;oval(hp,rx,ry,'#d4a07a','#41515a',.75);oval({x:hp.x,y:hp.y-ry*.70},rx*1.16,ry*.55,'#f1c44c','#4d5d58',.75);line([{x:hp.x-rx*1.22,y:hp.y-ry*.44},{x:hp.x+rx*1.22,y:hp.y-ry*.44}],'#c79630',Math.max(1,u*.038));if(F*streetDir<-.2){for(const j of [-1,1]){oval({x:hp.x+j*rx*.40,y:hp.y},rx*.20,ry*.23,'#fffaf0');oval({x:hp.x+j*rx*.40,y:hp.y},rx*.09,ry*.10,'#34454a');}}}});};
 machineParts(e,o,(f,s,r,z)=>streetWheel(e,f,s,r,z),head,graphicsMode!=='light'&&d<24);
 if(e.load)streetPallet(e.x+F*payloadOffset(e),e.y+G*payloadOffset(e),e.lift,e.load,d<20);
}
function streetTag(text,x,y,z,color){const p=streetProject([x,y,z]);if(p.d<1.1||p.x<10||p.x>W-10||p.y<34||p.y>H-50)return;const size=clamp(streetF/p.d*.20,10,15);ctx.font='800 '+size+'px sans-serif';const w=ctx.measureText(text).width+14;roundRect(p.x-w/2,p.y-10,w,20,5,color,'#345965');textAt(text,p,size,'#fffdf0');}
function drawStreet(now=performance.now()){if(!W||!H)return;const a=streetAisle(),e=a.r,dt=streetLast?clamp((now-streetLast)/1000,0,.12):.04;streetLast=now;
 if(streetTour&&now>streetTourAt){streetTourAt=now+12500;const busy=S.aisles.filter(q=>q.r.busy&&!q.r.maintenance);if(busy.length){const q=busy[streetTourIndex++%busy.length];if(q.i!==streetIndex){streetSelect(q.i,true);return;}}}
 if(streetFollow){const target=e.x-streetDir*(7.0/streetZoom);if(Math.abs(streetCam-target)>14||streetDepth([e.x])<2.8||streetDepth([e.x])>16)streetCam=target;else streetCam=lerp(streetCam,target,Math.min(1,dt*9));}
 streetY=a.y;streetF=Math.min(W*.94,H*.88)*streetZoom;streetHorizon=H*.60;streetEye=2.18;streetFar=W<680?gfx().farMobile:gfx().farDesktop;graphicsBegin();ctx.setTransform(DPR,0,0,DPR,0,0);streetFaces=[];hit=[];streetFloor(a);streetRacks(a);
 // Actual machine and any real staging pallet visible at the two ends.
 const c=S.cells[e.cell];for(const m of [e,c.ti,c.to])if(Math.abs(m.y-a.y)<1.55)streetVehicle(m);
 if(a.in)streetPallet(19.1,a.y,0,a.in);if(a.out)streetPallet(219.8,a.y,0,a.out);
 prioritizeMaterials(streetFaces);streetFaces.sort((a,b)=>b.depth-a.depth);for(const f of streetFaces)streetPaint(f);
 // Local luminous halos on ceiling lights, stylized rather than physically rendered.
 let lights=0;for(let i=Math.floor(streetCam/6)*6;i<streetCam+streetFar+6;i+=6){if(lights>=(graphicsMode==='light'?2:gfx().lights+2))break;const p=streetProject([i+1.8,a.y,12.21]);if(p.d<3||p.d>45||p.y<0||p.y>streetHorizon-10)continue;const r=clamp(streetF/p.d*(highFx()?.78:.40),3,highFx()?38:24),gg=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r);gg.addColorStop(0,night?'#fff0c8c0':'#fffbe6a8');gg.addColorStop(1,'#fffbe600');ctx.fillStyle=gg;ctx.fillRect(p.x-r,p.y-r,r*2,r*2);lights++;}
 
 graphicsFinish();
 // Labels and target cues are screen-space, so they stay readable without altering geometry.
 const target=streetTarget(e);if(target){const row=a.rows[target.side];streetTag(address(a,row,target.bay,target.level),bx(target.bay),row.y,rz(target.level)+1.22,'#7b632e');}
 if(streetDepth([e.x])>1.05){streetTag(e.id,e.x,e.y,machineTop(e)+.22,'#235969');const p=streetProject([e.x,e.y,1.25]);hit.push({id:e.id,x:p.x,y:p.y,ground:streetProject([e.x,e.y,.1]),side:Math.max(26,streetF/p.d*.75)});}
 if(night){ctx.fillStyle='#17394a20';ctx.fillRect(0,0,W,H);}
 // A compact orientation marker uses the real vehicle x within the simulated 250 m hall.
 const y=H-28,left=14,len=Math.min(W-28,210),ratio=clamp((e.x-19)/(219-19),0,1);roundRect(left,y-7,len,9,4,'#fdf9e7ee','#708a80');roundRect(left+ratio*(len-8),y-9,8,13,3,e.color,'#315f68');textAt('ENTRADA', {x:left,y:y+8},8,'#24463f','left');textAt('SAÍDA',{x:left+len,y:y+8},8,'#24463f','right');
}
function streetUpdate(){if(!$('streetSelect'))return;const a=streetAisle(),e=a.r,c=S.cells[e.cell],active=streetMode; $('scene').classList.toggle('street-mode',active);$('streetControls').hidden=!active;$('streetLive').hidden=!active;$('streetSelect').value=String(streetIndex);$('streetOpen').classList.toggle('active',active);$('streetOverview').classList.toggle('active',!active);$('streetOpen').setAttribute('aria-pressed',String(active));$('streetOverview').setAttribute('aria-pressed',String(!active));$('streetTour').classList.toggle('active',streetTour);$('streetTour').setAttribute('aria-pressed',String(streetTour));$('streetFollow').textContent=streetFollow?'Câmera seguindo':'Câmera livre';$('streetFollow').setAttribute('aria-pressed',String(streetFollow));$('streetDirection').textContent=streetDir===1?'Virar para entrada':'Virar para saída';
 if(active){$('cameraStatus').textContent=streetName(a.i)+' · '+(streetFollow?'Acompanhando retrátil':'Câmera livre');$('streetTitle').textContent=streetName(a.i)+' · '+SKUS[a.sku].name+' · Setor '+(e.cell+1);$('streetTask').textContent=maintenanceLabel(e);$('streetLoad').textContent=e.load?'#'+e.load.id+' · '+e.load.units+' un.':'Sem carga';$('streetLift').textContent=e.lift.toFixed(2).replace('.',',')+' m / '+e.extension.toFixed(2).replace('.',',')+' m';const cap=CFG.bays*CFG.levels*2,n=a.rows.reduce((s,r)=>s+r.counts.reduce((n,k)=>n+k,0),0);$('streetStock').textContent=fmt(n)+' / '+fmt(cap);const t=streetTarget(e);$('streetTarget').textContent=t?address(a,a.rows[t.side],t.bay,t.level):'—';let phase=e.step?.kind,phaseName=phase==='move'?(e.step.reverse?'Recuando':'Deslocando') :phase==='turn'?'Girando':phase==='lift'?(e.step.z>e.lift?'Elevando':'Baixando') :phase==='extend'?(e.step.extension>e.extension?'Avançando carro porta-garfos':'Recolhendo carro porta-garfos'):phase==='act'?'Transferindo carga':e.maintenance?'Parada técnica':'Aguardando';$('streetPhase').textContent=phaseName;const prog=e.step?.duration?clamp(e.step.elapsed/e.step.duration*100,0,100):0;$('streetProgress').style.width=prog+'%';}
 const sig=S.aisles.map(q=>q.r.maintenance?'m':q.r.busy?'b':'i').join('')+'|'+streetIndex+'|'+active+'|'+selected;if($('streetGrid').dataset.sig!==sig){$('streetGrid').dataset.sig=sig;$('streetGrid').innerHTML=S.aisles.map(q=>'<button type="button" data-street="'+q.i+'" class="'+((active&&q.i===streetIndex||selected===q.r.id)?'active ':'')+'" aria-pressed="'+((active&&q.i===streetIndex||selected===q.r.id))+'"><i style="background:'+(q.r.maintenance?'#de7653':q.r.busy?'#2b9f79':'#a6b4ad')+'"></i>'+streetName(q.i)+'</button>').join('');}
}
function selectAisleOverview(i){streetIndex=clamp(Number(i)||0,0,CFG.aisles-1);const a=S.aisles[streetIndex];selectedCell=a.r.cell;selectEntity(a.r.id,true);follow=false;updateUI();}
function streetInit(){$('townDay').addEventListener('click',()=>{const modes=['morning','sunset','night','auto'];const idx=modes.indexOf(lightMode);setLightMode(modes[(idx+1)%modes.length]);});$('streetOverview').addEventListener('click',()=>openFlow());$('streetGrid').addEventListener('click',ev=>{const b=ev.target.closest('[data-street]');if(b)selectAisleOverview(b.dataset.street);});openFlow();}
