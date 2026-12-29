// Surrounding district, projected in the same world space as the cutaway.
// Everything here is scenic, except departures read directly from the actual town trip ledger.
let campusDrawnBuildings=0,campusDrawnTrees=0,campusDrawnCars=0,campusDrawnWalkers=0,campusDrawnTrips=0,campusTerrainTiles=0,campusLights=[];
const CAMPUS_GRASS=['#9cb77b','#a6bf83','#99b77b','#b4c68d','#9fba82','#a9c38a'];
const CAMPUS_CAR=['#d59a48','#528ca4','#e9e4d4','#b26e60','#4f8b7e','#8799ab','#d9b8dc','#687980'];
function campusHash(x,y,k=0){return graphicHash(Math.imul(x,73856093)^Math.imul(y,19349663)^Math.imul(k,83492791));}
function campusReset(){campusDrawnBuildings=campusDrawnTrees=campusDrawnCars=campusDrawnWalkers=campusDrawnTrips=campusTerrainTiles=0;campusLights=[];}
function campusWorldBounds(){
 const det=flowAX*flowBY-flowBX*flowAY,world=(sx,sy)=>{const a=(sx-ox)/scale,b=(sy-oy)/scale;return{x:(a*flowBY-b*flowBX)/det,y:(b*flowAX-a*flowAY)/det};};
 const ps=[world(-60,-60),world(W+60,-60),world(-60,H+60),world(W+60,H+60)];
 return {x0:Math.min(...ps.map(p=>p.x)),x1:Math.max(...ps.map(p=>p.x)),y0:Math.min(...ps.map(p=>p.y)),y1:Math.max(...ps.map(p=>p.y))};
}
function campusRect(x,y,w,d,c,z=-.04){if(w>0&&d>0&&visible(x,y,w,d))poly(plane(x,y,w,d,z),c,null);}
function campusRoad(x,y,w,d){campusRect(x-.65,y-.65,w+1.3,d+1.3,'#d9d6bc',-.035);campusRect(x,y,w,d,'#6c8081',-.03);}
function campusMark(x1,y1,x2,y2,dash=true,c='#f2e7b9',w=.085){if(!visible(Math.min(x1,x2),Math.min(y1,y2),Math.abs(x2-x1),Math.abs(y2-y1)))return;linesOnFloor(x1,y1,x2,y2,c,w,dash);}
function campusCrossing(x,y,vertical=false){if(!visible(x,y,4,5))return;for(let i=0;i<6;i++)if(vertical)campusRect(x+i*.65,y,.31,3.4,'#f6efda',-.018);else campusRect(x,y+i*.65,3.4,.31,'#f6efda',-.018);}
function campusOnRoad(x,y,depth,margin=0){
 return [[-24,-16],[84,92],[-56,-52.9],[109,112.1]].some(([a,b])=>x>=a-margin&&x<=b+margin)||[[-18,-10],[depth+12,depth+20],[depth+27,depth+36]].some(([a,b])=>y>=a-margin&&y<=b+margin);
}
function campusTerrain(depth){
 campusReset();
 // No artificial sky or island edge. The ground underneath every camera position is continuous.
 const b=campusWorldBounds(),tile=24;
 ctx.fillStyle='#a5bd84';ctx.fillRect(0,0,W,H);
 const ix0=Math.floor(b.x0/tile),ix1=Math.ceil(b.x1/tile),iy0=Math.floor(b.y0/tile),iy1=Math.ceil(b.y1/tile);
 for(let ix=ix0;ix<=ix1;ix++)for(let iy=iy0;iy<=iy1;iy++){
  const x=ix*tile,y=iy*tile;if(!visible(x,y,tile,tile))continue;campusTerrainTiles++;
  const h=campusHash(ix,iy,7),c=CAMPUS_GRASS[Math.floor(h*CAMPUS_GRASS.length)];
  campusRect(x,y,tile+.025,tile+.025,c,-.15);
  if(scale>=2.3&&graphicsMode!=='light'){
   // Thin, world-seeded grass flecks, not screen noise; respect the scene's level of detail.
   for(let j=0;j<6;j++){const xx=x+campusHash(ix,iy,j*2+20)*tile,yy=y+campusHash(ix,iy,j*2+21)*tile;campusRect(xx,yy,.6+campusHash(ix,iy,j+42)*1.4,.18,'#789c6a45',-.125);}
  }
  // Developed parcels are hand placed below. Remote fields contain irregular orchard/woodland patches.
  if(x+tile< -76||x>129||y+tile< -48||y>depth+59){
   const xx=x+tile*.10,yy=y+tile*.14,w=tile*.76,d=tile*.70;
   if(h>.48){campusRect(xx,yy,w,d,h>.76?'#c1bb88':'#87a86d',-.11);
    if(scale>=1.5&&graphicsMode!=='light')for(let k=1;k<7;k++){let p=xx+k*w/7;campusMark(p,yy+.5,p,yy+d-.5,false,h>.76?'#a4a27177':'#72966377',.04);}
   }
   if(h<.58&&scale>=1.1)for(let j=0;j<3;j++){const tx=x+3+campusHash(ix,iy,100+j*2)*(tile-6),ty=y+3+campusHash(ix,iy,101+j*2)*(tile-6);if(!campusOnRoad(tx,ty,depth,2.2))campusTree(tx,ty,1.05+campusHash(ix,iy,j+40)*.6,ix*31+iy*73+j);}
  }
 }
 // Perimeter ring and its continuing road grid. Extend arterials outside the world-space viewport.
 const top=-18,bottom=depth+12,west=-24,east=84,rw=8,arterial=depth+27;
 const loX=Math.min(west-90,b.x0-15),hiX=Math.max(east+rw+90,b.x1+15),loY=Math.min(top-35,b.y0-15),hiY=Math.max(arterial+40,b.y1+15);
 for(const x of [west,east])campusRoad(x,loY,rw,hiY-loY);
 for(const y of [top,bottom])campusRoad(loX,y,hiX-loX,rw);
 campusRoad(loX,arterial,hiX-loX,9);
 // Narrow streets serve the two rows of homes and workshops.
 for(const x of [-56,109])campusRoad(x,top+8,3.1,bottom-top-8);
 // Asphalt intersection surfaces remove the crossing curb seams.
 for(const x of [west,east])for(const y of [top,bottom,arterial])campusRect(x,y-.04,rw,y===arterial?9.08:rw+.08,'#6c8081',-.016);
 // Driveways join the receiving/shipping aprons to the gate.
 for(const x of [-10,65]){campusRoad(x,-10,8,10);campusRoad(x,depth+4.7,8,8);campusRoad(x,depth+20,8,7);}
 for(const x of [west+4,east+4]){campusMark(x,loY,x,top-1);campusMark(x,top+9,x,bottom-1);campusMark(x,bottom+9,x,arterial-1);campusMark(x,arterial+10,x,hiY);}
 for(const y of [top+4,bottom+4,arterial+4.5]){campusMark(loX,y,west-1,y);campusMark(west+9,y,east-1,y);campusMark(east+9,y,hiX,y);}
 // Footpaths and verge, separated by kerbs, plus actual internal pavement extension.
 campusRect(-14,-9,96,1.45,'#d5d6b9');
 campusRect(-14,depth+8.8,96,1.45,'#dcdac7');
 campusRect(west+9,top+9,1.5,bottom-top-9,'#d7d9bd');
 campusRect(east-2,top+9,1.5,bottom-top-9,'#d7d9bd');
 campusRect(west+9,depth+21.4,99,1.6,'#d7d9bd');
 for(const x of [-10,65]){campusCrossing(x,depth+12.3,true);campusCrossing(x,-17.5,true);}
 // Planted setbacks and parking lots, laid out on both sides of the CD.
 campusRect(-14,0,3,depth+4.5,'#91ad73');
 campusRect(78,0,4,depth+4.5,'#91ad73');
 campusRect(-10,depth+5,88,3.8,'#a0afaa');
 if(scale>=2)for(let x=-.5;x<65;x+=3.45){if(x>45&&x<57)continue;campusMark(x,depth+5.25,x,depth+8.5,false,'#edf0d6',.055);}
}
function campusTree(x,y,r,seed){
 if(!visible(x-r*1.5,y-r*1.5,r*3,r*3,r*3.3))return;campusDrawnTrees++;
 queue(x,y,()=>{
  if(scale>=3)contactSoft(P(x,y),scale*r*1.12,scale*r*.53,.24);else disk(x,y,.005,r*.88,'#53764b30');
  const kind=((seed%3)+3)%3;
  if(artMode==='illustrated'&&graphicsMode!=='light'&&scale>=1.8&&atlasDraw(ctx,'tree'+kind,P(x,y,0),scale*r*.90))return;
  const c=['#6c9d59','#528d65','#82a64e'][kind];block(x-.075*r,y-.075*r,0,.15*r,.15*r,1.6*r,'#8c6945');
  if(scale*r<3){disk(x,y,1.0*r,r,c);return;}
  for(const [dx,dy,k] of [[-.3,0,.98],[.28,.05,.82],[0,-.25,.82]]){const p=P(x+dx*r,y+dy*r,r*(1.6+k*.3));oval(p,scale*r*k*.69,scale*r*k*.78,c,'#577b51',.5);}
  const p=P(x-.18*r,y-.12*r,r*2.0);oval(p,scale*r*.44,scale*r*.51,shade(c,25));
 });
}
function campusLamp(x,y,side=1){
 if(!visible(x-.4,y-.4,1,1,3.8)||scale<1.8)return;
 queue(x,y,()=>{block(x-.065,y-.065,0,.13,.13,3.45,'#708887','#566d71');block(x-.08,y-.08,0,.16,.16,.13,'#8d9e90');const q=P(x+side*.52,y,3.35);line([P(x,y,3.35),q],'#637782',Math.max(.7,scale*.095));oval(q,Math.max(1.2,scale*.16),Math.max(.7,scale*.09),'#fff2bd','#657d80',.55);if(lightNow().dark>.25)campusLights.push({...q,pool:P(x+side*.52,y,0)});});
}
function campusBuilding(x,y,w,d,h,kind,seed){
 if(!visible(x-1,y-1,w+2,d+2,h+2.5))return;campusDrawnBuildings++;
 queue(x+w*.5,y+d*.5,()=>{
  const colors=['#e0b780','#e4d0a8','#8eb7b2','#c7a4a1','#c5c4a6','#b2c5d0'],col=colors[seed%colors.length],roof=['#9c6251','#b57854','#6f9195','#8b847c'][seed%4],fine=graphicsMode!=='light'&&scale>=3.1;
  contactSoft(P(x+w*.55,y+d*.6),scale*w*.65,scale*d*.35,.23);
  block(x,y,0,w,d,h,col,'#7a8c87');
  if(kind==='home'){
   const ridge=h+1.5;
   poly([P(x-.32,y-.3,h),P(x+w*.5,y-.3,ridge),P(x+w*.5,y+d+.3,ridge),P(x-.32,y+d+.3,h)],shade(roof,15),'#72675d',.65);
   poly([P(x+w*.5,y-.3,ridge),P(x+w+.32,y-.3,h),P(x+w+.32,y+d+.3,h),P(x+w*.5,y+d+.3,ridge)],shade(roof,-13),'#72675d',.65);
   poly([P(x-.02,y+d,h),P(x+w*.5,y+d,ridge),P(x+w+.02,y+d,h)],shade(col,9),'#7f8b7c',.55);
   if(fine){for(let i=1;i<5;i++){const k=i/5;line([P(x+w*.5*k,y-.27,h+1.5*k+.025),P(x+w*.5*k,y+d+.27,h+1.5*k+.025)],'#ffffff24',.65);line([P(x+w*.5+w*.5*k,y-.27,ridge-1.5*k+.025),P(x+w*.5+w*.5*k,y+d+.27,ridge-1.5*k+.025)],'#263d3d28',.65);}}
   block(x+w*.38,y+d-.04,0,w*.22,.09,h*.58,'#64817e','#455f62');
  }else{
   block(x-.28,y-.28,h,w+.56,d+.56,.25,'#779399','#526d75');
   if(fine){for(let i=1;i<7;i++){const xx=x+i*w/7;line([P(xx,y-.28,h+.252),P(xx,y+d+.28,h+.252)],'#b6c9c9',.65);}block(x+w*.18,y+d*.2,h+.25,w*.28,d*.28,.12,'#3f7186','#638f9c');for(let i=1;i<4;i++)line([P(x+w*.18+i*w*.07,y+d*.2,h+.39),P(x+w*.18+i*w*.07,y+d*.48,h+.39)],'#98bfc4',.6);}
   block(x+w*.06,y+d-.03,.04,w*.25,.12,h*.68,'#557783','#466774');
   block(x+w*.03,y+d-.18,h*.73,w*.92,.75,.14,kind==='shop'?'#d79558':'#87aaa8','#617f86');
  }
  const glass=lightNow().dark>.5&&seed%3!==1?'#ffe1a0':'#85b4bc';
  for(const k of kind==='home'?[.16,.72]:[.37,.57,.77]){
   const xx=x+w*k,ww=Math.min(w*.14,1.25),zz=h*.38,hh=h*.35;
   poly([P(xx,y+d+.015,zz),P(xx+ww,y+d+.015,zz),P(xx+ww,y+d+.015,zz+hh),P(xx,y+d+.015,zz+hh)],glass,'#678990',.55);
   if(fine)line([P(xx+ww*.5,y+d+.02,zz),P(xx+ww*.5,y+d+.02,zz+hh)],'#d7eee6',.65);
  }
  if(fine&&kind!=='home'){for(let j=0;j<3;j++){const yy=y+d*(.15+j*.25);poly([P(x+w+.016,yy,h*.36),P(x+w+.016,yy+.9,h*.36),P(x+w+.016,yy+.9,h*.70),P(x+w+.016,yy,h*.70)],glass,'#6a8c90',.55);}}
 });
}
function campusVehicle(p,color,kind='car',actualId=null,parked=false){
 const truck=kind==='truck',bus=kind==='bus',len=truck?6.5:bus?5.1:3.0,w=truck?1.95:bus?1.7:1.38,h=truck?2.55:bus?2.18:1.15,c=Math.cos(p.a),s=Math.sin(p.a);
 if(!visible(p.x-len*.6,p.y-len*.6,len*1.2,len*1.2,h))return;campusDrawnCars++;if(actualId)campusDrawnTrips++;
 queue(p.x,p.y,()=>{
  const body=(f,l,z,lf,ww,hh,cl)=>orient(p,f,l,z,lf,ww,hh,cl,'#50666a'),point=(f,l,z=0)=>P(p.x+c*f-s*l,p.y+s*f+c*l,z);
  contactSoft(P(p.x,p.y),scale*len*.55,scale*w*.42,.22);
  // Layered car/van/truck body; no separate simulated inventory, except actualId below.
  body(-len*.48,-w*.50,.14,len*.96,w,.27,'#425c65');
  if(truck){body(-len*.48,-w*.48,.41,len*.65,w*.96,1.96,'#d0d9d2');body(len*.17,-w*.5,.38,len*.30,w,1.72,color);body(len*.46,-w*.44,1.22,.04,w*.88,.66,'#8db6c1');if(scale>3)for(let j=1;j<6;j++)body(-len*.48+j*len*.10,w*.47,.49,.025,.025,1.77,'#afc4c5');}
  else if(bus){body(-len*.48,-w*.49,.38,len*.96,w*.98,1.55,color);body(-len*.46,-w*.48,1.40,len*.88,w*.96,.53,'#a8c7c6');body(-len*.37,-w*.44,1.94,len*.73,w*.88,.09,'#d7ded0');}
  else{body(-len*.48,-w*.49,.37,len*.96,w*.98,.37,color);body(-len*.24,-w*.43,.72,len*.48,w*.86,.39,'#8cbdc6');body(-len*.20,-w*.37,1.10,len*.39,w*.74,.065,shade(color,18));}
  for(const f of [-len*.33,len*.32]){const q=point(f,w*.49,.27);oval(q,Math.max(.6,scale*.20),Math.max(.7,scale*.23),'#34494e','#263b40',.4);if(scale>=3)oval(q,scale*.10,scale*.11,'#b8c5bf');}
  for(const l of [-w*.28,w*.28]){const q=point(len*.48,l,.55);oval(q,Math.max(.7,scale*.085),Math.max(.5,scale*.065),'#fff0be');if(!parked&&lightNow().dark>.3&&scale>2.5)campusLights.push(q);}
  if(actualId&&scale>=4.2)sign(actualId,p.x,p.y,2.85,'#236e64',true);
 });
}
// Two disjoint lanes of the same perimeter road: deterministic, evenly spaced scenery.
function campusLoopPose(depth,direction,index,time=S.t){
 // Right-hand side lanes and true rounded corners with constant arc-length speed.
 const outer=direction===-1,rx=outer?-22:-18,ry=outer?-16:-12,ex=outer?90:86,ey=depth+(outer?18:14),r=outer?6:2,wl=ex-rx-2*r,hl=ey-ry-2*r,arc=Math.PI*r/2;
 const total=2*(wl+hl)+4*arc,n=5,u=((index*total/n+time*2.6)%total+total)%total;
 let d=direction===1?u:(total-u)%total;
 const segments=[
  {len:wl,fn:t=>({x:rx+r+t,y:ry,a:0})},
  {len:arc,fn:t=>({x:ex-r+r*Math.sin(t/r),y:ry+r-r*Math.cos(t/r),a:t/r})},
  {len:hl,fn:t=>({x:ex,y:ry+r+t,a:Math.PI/2})},
  {len:arc,fn:t=>({x:ex-r+r*Math.cos(t/r),y:ey-r+r*Math.sin(t/r),a:Math.PI/2+t/r})},
  {len:wl,fn:t=>({x:ex-r-t,y:ey,a:Math.PI})},
  {len:arc,fn:t=>({x:rx+r-r*Math.sin(t/r),y:ey-r+r*Math.cos(t/r),a:Math.PI+t/r})},
  {len:hl,fn:t=>({x:rx,y:ey-r-t,a:-Math.PI/2})},
  {len:arc,fn:t=>({x:rx+r-r*Math.cos(t/r),y:ry+r-r*Math.sin(t/r),a:-Math.PI/2+t/r})}
 ];
 for(const seg of segments){if(d<=seg.len){const p=seg.fn(d);if(direction===-1)p.a+=Math.PI;return p;}d-=seg.len;}
 return {x:rx+r,y:ry,a:direction===1?0:Math.PI};
}
function campusTripPose(trip,depth){
 // Projection of the first stretch of the registered town trip onto a separate outbound arterial.
 // The town engine still owns position, waits, timing and delivery; this is not another trip.
 if(!trip||trip.finished!==null||!trip.onRoad||trip.kind!=='truck'||trip.pos>240)return null;
 const p=lerp(Number.isFinite(trip.previousPos)?trip.previousPos:trip.pos,trip.pos,clamp((S.town.trafficAcc||0)/.1,0,1));
 return{x:78+p*.34,y:depth+32.9,a:0};
}
function campusObjects(depth){
 // Industrial neighbourhood: alternating houses, shops and support workshops outside the ring.
 const cols=[[-49,11],[-65,11],[96,12],[112,11]];
 for(const [xx,w] of cols)for(let i=0;i<Math.ceil(depth/21)+1;i++){
  const y=i*21-4;if(y+17.5>depth+11)continue;const seed=Math.abs(Math.round(xx)*7+i*17),kind=(i+Math.round(xx))%4===0?'shop':((i%3===0&&xx>80)?'shed':'home');
  if(!visible(xx-2,y-2,w+5,18,6))continue;
  campusRect(xx-1.2,y-1.1,w+2.6,17.5,'#b3c096');
  campusRect(xx+.8,y+10.7,w-1.6,4.7,'#d0cdb8');
  if(xx===-49)campusRect(xx+w,y+12.1,-24-(xx+w),2.2,'#c2c4b6');else if(xx===96)campusRect(92,y+12.1,xx-92,2.2,'#c2c4b6');
  campusBuilding(xx,y+1,w,9,kind==='home'?3.0:3.6,kind,seed);
  campusTree(xx+w*.22,y+14.8,1.0+(seed%4)*.13,seed);
  if(i%2===0)campusTree(xx+w*.82,y+14.8,1.1,seed+3);
  if(i%3===1)campusVehicle({x:xx+w*.62,y:y+12.2,a:0},CAMPUS_CAR[seed%CAMPUS_CAR.length],'car',null,true);
 }
 // The staff area in front of the cutaway, a service plaza and a greenbelt behind it.
 for(const [x,y,w,d,h,kind,seed] of [[-3,-34,12,12,3.5,'shed',1],[19,-34,14,12,4,'shed',4],[42,-34,15,12,3.8,'shed',2],[66,-34,12,12,3.4,'shop',5],[-7,depth+39,15,10,3.4,'shop',1],[17,depth+39,13,10,3.6,'home',2],[36,depth+39,15,10,3.6,'shop',3],[61,depth+39,12,11,3.4,'shed',5]]){
  campusRect(x-1,y-1,w+2,d+6,'#b8c6a2');campusRect(x,y+d,w,4,'#c9cab7');campusBuilding(x,y,w,d,h,kind,seed);
 }
 for(let i=0;i<Math.ceil(depth/11);i++){const y=i*11+4;campusTree(-12.5,y,1.1+(i%3)*.16,i);campusTree(80,y+2,1.10+(i%4)*.14,i+11);if(i%2===0){campusLamp(-14.2,y,1);campusLamp(82.2,y+4,-1);}}
 for(let x=0;x<78;x+=7){campusTree(x+1,-8.3,1.15+(x%3)*.15,x);if(x%14===0){campusTree(x+1,depth+22.7,1.2,x+17);campusLamp(x+3,depth+10.4,1);}}
 // Actual parking bays with sparse parked cars, leaving the gates free.
 for(let i=0;i<19;i++){const x=1.1+i*3.45;if(x<5||x>45&&x<57||i%4===2)continue;campusVehicle({x,y:depth+6.9,a:0},CAMPUS_CAR[i%CAMPUS_CAR.length],'car',null,true);}
 // A pocket park at the industrial neighbourhood edge, with plaza, lake and winding footpaths.
 const px=-43,py=depth+39;
 if(visible(px-3,py-2,20,16,4)){
  campusRect(px,py,20,15,'#88ad75');campusRect(px+2,py+6,16,2,'#d5cdb1');
  campusRect(px+8.8,py+1,2,13,'#d5cdb1');
  const water=P(px+15,py+11);oval(water,scale*2.7,scale*1.35,'#6ca8b1','#799d88',.65);
  if(scale>2.2){oval({x:water.x-scale*.2,y:water.y-scale*.14},scale*1.8,scale*.7,'#8bc1c4');}
  for(const [a,b] of [[2,2],[17,3],[3,12],[7,12],[16,11]])campusTree(px+a,py+b,1.45+(a%3)*.15,a+b);
  if(visible(px+6,py+4,2,1,1))queue(px+7,py+4.5,()=>{block(px+6,py+4,0,2,.12,.47,'#758e87');block(px+6,py+4.3,.47,2,.45,.10,'#c1a377');});
 }
 // Original portaria and bus shelter: clear of all active dock roadways.
 campusBuilding(-.9,depth+5.1,4.6,2.7,2.35,'shop',2);
 if(visible(27,depth+9.5,5.4,1.7,2.4))queue(29.5,depth+10.1,()=>{for(const x of [27.2,32.1])block(x,depth+9.8,0,.14,.14,2.25,'#5e8187');block(27,depth+9.55,2.25,5.4,1.4,.18,'#6fa8ab');block(27.6,depth+10.1,.48,4.2,.5,.14,'#b9aa85');});
 // Moving streets and the first segment of actual departed loads. They never affect the fleet count.
 for(const dir of [1,-1])for(let i=0;i<5;i++)campusVehicle(campusLoopPose(depth,dir,i),CAMPUS_CAR[(i+(dir===1?0:4))%CAMPUS_CAR.length],i===4?'bus':'car');
 for(const trip of S.town.trips){const p=campusTripPose(trip,depth);if(p)campusVehicle(p,'#4d9b88','truck',trip.id);}
 // Walkers move on dedicated sidewalks; no crossing of the forklift or truck travel corridors.
 if(scale>=2.1)for(let i=0;i<8;i++){
  const side=i%2,span=side?42:55,u=(S.t*.65+i*11.6)%(span*2),x=(side?15:5)+(u<=span?u:2*span-u),y=depth+(side?22:9.6)+(i%3)*.20;
  if(!visible(x-.5,y-.5,1,1,1.9))continue;campusDrawnWalkers++;
  queue(x,y,()=>drawingPerson({id:'campus-'+i,color:['#d5a14c','#6a9fb0','#b87283','#539d7d'][i%4],skin:['#d2a47f','#96684e','#e2b28e'][i%3],hair:'#3f4744',busy:true,step:{kind:'move'},walk:S.t*5+i,role:'Entorno'},x,y));
 }
}
function campusAfterLight(){
 if(graphicsMode!=='light'&&lightNow().dark>.25)for(const q of campusLights.slice(0,24)){if(q.pool&&scale>=3){const pr=Math.max(10,scale*2.3),pg=ctx.createRadialGradient(q.pool.x,q.pool.y,0,q.pool.x,q.pool.y,pr);pg.addColorStop(0,'#ffdb852e');pg.addColorStop(1,'#ffdb8500');ctx.fillStyle=pg;ctx.fillRect(q.pool.x-pr,q.pool.y-pr,pr*2,pr*2);}const r=Math.max(3,scale*.65),g=ctx.createRadialGradient(q.x,q.y,0,q.x,q.y,r);g.addColorStop(0,'#fff1b4ce');g.addColorStop(1,'#ffeeb000');ctx.fillStyle=g;ctx.fillRect(q.x-r,q.y-r,r*2,r*2);}
 // A small stylised flock moves above the greenbelt, following simulation time and pause.
 if(graphicsMode==='light'||scale<2.7||lightNow().dark>.4)return;
 for(let i=0;i<4;i++){
  const x=-27+Math.sin(S.t*.045+i*.19)*7+i*.65,y=flowBase(S.cells[flowAnchorCell])+6+Math.cos(S.t*.034+i*.29)*10+i*.7,p=P(x,y,5.0+i*.28),wing=scale*.32;
  if(p.x<0||p.x>W||p.y<0||p.y>H)continue;
  const dy=Math.sin(S.t*5+i*1.7)*wing*.65;line([{x:p.x-wing,y:p.y-dy},{x:p.x,y:p.y},{x:p.x+wing,y:p.y-dy}],'#415e5c',Math.max(.7,scale*.07));
 }
}
