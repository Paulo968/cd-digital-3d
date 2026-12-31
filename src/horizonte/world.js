import {bounds,towns,plot,access,roads,river,parks,halfRiver,visibleRoads,widthOf,project,unproject,viewRect,fit,zoomAt,cellRange,cellKey,CHUNK,hash,clamp,distanceToSegment} from './geography.js';
import {terrainChunk,treeCandidates,createTreeAtlas} from './terrain.js';
import {city,paintLot,spriteRect,drawBuilding,yardTree,plazaPlans,paintPlaza,crosswalks,paintCrosswalk} from './city-art.js';
import {styles} from './urban.js';
import {visibleCD,paintCDGround,drawCD} from './cd-art.js';
import {parcel,sectors,sectorById,sectorAt,capacity,local as cdLocal,inside,world as cdWorld,corridors,graphNodes} from './cd-layout.js';
const land=document.querySelector('#land'),water=document.querySelector('#water'),g=land.getContext('2d',{alpha:false}),wg=water.getContext('2d'),labels=document.querySelector('#labels'),root=document.querySelector('#world');
const atlas=createTreeAtlas(), tiles=new Map(), vegetation=new Map();
const architecture=new Image(),cdImage=new Image();let artReady=false,artFailed=false,cdReady=false,cdFailed=false,visibleBuildings=[],picked=null,roofOpen=true,showRoutes=false,selectedZone=null;
function loaded(){const n=document.querySelector('#notice');n.hidden=artReady&&cdReady;if(artFailed||cdFailed){n.hidden=false;n.textContent='Falha ao carregar uma textura. Recarregue a página.'}request()}
architecture.onload=()=>{artReady=true;loaded()};architecture.onerror=()=>{artFailed=true;loaded()};architecture.src='assets/architecture.webp';
cdImage.onload=()=>{cdReady=true;loaded()};cdImage.onerror=()=>{cdFailed=true;loaded()};cdImage.src='assets/cd-modules.webp';
let cam,w=0,h=0,queued=false,animate=true,draws=0,lastRender=0,activeView='cd',lastRect;
const LIMIT=768,VLIMIT=768,PIXEL=1.40,MAX_TILE_BYTES=24*1024*1024;let tileBytes=0;
function cache(map,k,make,max){if(map.has(k)){let v=map.get(k);map.delete(k);map.set(k,v);return v}let v=make();map.set(k,v);if(map.size>max)map.delete(map.keys().next().value);return v}
function tileCache(key,make){if(tiles.has(key)){const v=tiles.get(key);tiles.delete(key);tiles.set(key,v);return v}const v=make();tiles.set(key,v);tileBytes+=v.width*v.height*4;while(tiles.size>LIMIT||tileBytes>MAX_TILE_BYTES){const k=tiles.keys().next().value,t=tiles.get(k);tileBytes-=t.width*t.height*4;tiles.delete(k)}return v}
const screen=(x,y)=>{const [u,v]=project(x,y);return [(u-cam.u)*cam.scale+w/2,(v-cam.v)*cam.scale+h/2]};
function path(points,close=false){g.beginPath();for(let i=0;i<points.length;i++){const [x,y]=points[i];i?g.lineTo(x,y):g.moveTo(x,y)}if(close)g.closePath()}
function stroke(p,width,color,dash=[]){path(p);g.lineWidth=width;g.strokeStyle=color;g.setLineDash(dash);g.stroke();g.setLineDash([])}
function fill(p,color){path(p,true);g.fillStyle=color;g.fill()}
function rect(x,y,ww,hh,fillColor,strokeColor){g.fillStyle=fillColor;g.fillRect(x-ww/2,y-hh/2,ww,hh);if(strokeColor){g.strokeStyle=strokeColor;g.lineWidth=Math.max(1.3,1/cam.scale);g.strokeRect(x-ww/2,y-hh/2,ww,hh)}}
function chunkVisible(ix,iy){const x=ix*CHUNK,y=iy*CHUNK,p=[[x,y],[x+CHUNK,y],[x,y+CHUNK],[x+CHUNK,y+CHUNK]].map(t=>screen(...t));return !(Math.max(...p.map(t=>t[0]))<0||Math.min(...p.map(t=>t[0]))>w||Math.max(...p.map(t=>t[1]))<0||Math.min(...p.map(t=>t[1]))>h+30)}
function worldTransform(){const s=cam.scale*Math.SQRT1_2;g.setTransform(s,s*.5,s,-s*.5,w/2-cam.u*cam.scale,h/2-cam.v*cam.scale);g.lineJoin='round';g.lineCap='round';g.imageSmoothingEnabled=false}
// Continue river outside the extracted extent as an illustrative landscape, not geography.
const extended=[...river];for(const end of [0,1]){const p=end?river.at(-1):river[0],q=end?river.at(-2):river[1],dx=p[0]-q[0],dy=p[1]-q[1],l=Math.hypot(dx,dy),a=[];for(let i=1;i<=40;i++)a.push([p[0]+dx/l*i*180+Math.sin(i*.4)*i*8,p[1]+dy/l*i*180+Math.sin(i*.31)*i*12]);if(end)extended.push(...a);else extended.unshift(...a.reverse())}
const bridges=roads.filter(r=>r.bridge);
const glints=[];for(let i=1;i<river.length;i++){const a=river[i-1],b=river[i],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);for(let k=7;k<len;k+=12+hash(i,k,38)*14){const t=k/len,off=(hash(i,k,39)-.5)*28,x=a[0]+dx*t-dy/len*off,y=a[1]+dy*t+dx/len*off;if(bridges.some(r=>r.points.slice(1).some((p,j)=>distanceToSegment(x,y,r.points[j],p)<20)))continue;glints.push({x,y,phase:hash(i,k,40),size:3+hash(i,k,41)*8})}}
function render(){queued=false;const start=performance.now();g.setTransform(1,0,0,1,0,0);g.fillStyle='#839858';g.fillRect(0,0,w,h);worldTransform();const r=viewRect(cam,w,h,32);lastRect=r;const cells=cellRange(r).filter(([x,y])=>chunkVisible(x,y));const res=cam.scale>2.6?512:cam.scale>.52?192:cam.scale>.17?96:32;
 for(const [x,y] of cells){const key=cellKey(x,y)+':'+res;const tile=tileCache(key,()=>terrainChunk(x,y,res));g.drawImage(tile,x*CHUNK,y*CHUNK,CHUNK+.15,CHUNK+.15)}
 const visible=visibleRoads(r), lots=city.query(r).filter(l=>{const [x,y]=screen(l.hx,l.hy),margin=25*cam.scale;return x>=-margin&&x<=w+margin&&y>=-margin&&y<=h+margin}); // one road geometry set, all distances in metres
 // Broad urban verges, then greenery. The streets preserve their real shapes.
 for(const road of visible){if(road.kind<1||road.bridge)continue;const a=road.points[0],d=Math.min(Math.hypot(a[0]-towns.Ceres[0],a[1]-towns.Ceres[1]),Math.hypot(a[0]-towns.Rialma[0],a[1]-towns.Rialma[1]));if(d<2050)stroke(road.points,widthOf(road.kind)+7,'#a8a58a')}
 for(const park of parks){if(park.some(([x,y])=>x>=r.x0&&x<=r.x1&&y>=r.y0&&y<=r.y1))fill(park,'#6f9251')}
 const plazas=plazaPlans.filter(p=>p.x>=r.x0&&p.x<=r.x1&&p.y>=r.y0&&p.y<=r.y1);for(const p of plazas)paintPlaza(g,p,cam.scale);
 for(const lot of lots)paintLot(g,lot,cam.scale);
 const regular=visible.filter(t=>!t.bridge);
 for(const road of regular){const wid=widthOf(road.kind);stroke(road.points,wid+4.4,'#96977c')}
 for(const road of regular){const wid=widthOf(road.kind);stroke(road.points,wid+2.4,'#cbbfa3')}
 for(const road of regular){const wid=widthOf(road.kind);stroke(road.points,Math.max(wid,road.kind>=2?.67/cam.scale:.4/cam.scale),road.kind===0?'#858375':'#535e5c')}
 if(cam.scale>.16)for(const road of regular.filter(t=>t.kind>=2))stroke(road.points,.62,'#e3cf91',[5,8]);
 // Banks and water above non-bridge roads; only tagged bridges cross water.
 stroke(extended,halfRiver*2+34,'#63834e');stroke(extended,halfRiver*2+15,'#87a76c');stroke(extended,halfRiver*2+5,'#b3b77d');stroke(extended,halfRiver*2,'#427d87');stroke(extended,halfRiver*2-8,'#4e97a1');stroke(extended,halfRiver*2-19,'#438c98');stroke(extended,halfRiver*2-35,'#3f8392');
 for(const road of visible.filter(t=>t.bridge)){const wid=widthOf(road.kind);stroke(road.points,wid+7,'#324d51');stroke(road.points,wid+4.2,'#c6bba0');stroke(road.points,wid,'#707778');if(cam.scale>.16)stroke(road.points,.65,'#efe0ae',[5,8])}
 if(cam.scale>.5)for(const c of crosswalks)if(c.x>=r.x0&&c.x<=r.x1&&c.y>=r.y0&&c.y<=r.y1)paintCrosswalk(g,c);
 // Continuous city and CD, sharing one metric coordinate system.
 const cdVisible=visibleCD(r);
 if(cdVisible){stroke(access,14,'#d2bd8d');stroke(access,10,'#676e65');stroke(access,.7,'#f0d696',[5,6]);paintCDGround(g,cam.scale,roofOpen,showRoutes)}
 g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;
 if(cdVisible)drawCD(g,screen,cam.scale,roofOpen,cdImage,w,h);
 const trees=[];for(const [x,y] of cells){const key=cellKey(x,y);for(const t of cache(vegetation,key,()=>treeCandidates(x,y).filter(t=>!city.at(t.x,t.y,1.8)),VLIMIT)){const sx=(t.px-cam.u)*cam.scale+w/2,sy=(t.py-cam.v)*cam.scale+h/2;if(sx<-30||sx>w+30||sy<-10||sy>h+35)continue;trees.push({t,sx,sy,kind:'tree'})}}
 visibleBuildings=[];
 for(const p of plazas)for(const t of p.trees){const [sx,sy]=screen(t.x,t.y);trees.push({kind:'tree',t,sx,sy})}
 if(artReady)for(const lot of lots){const [sx,sy]=screen(lot.hx,lot.hy),rect=spriteRect(lot,sx,sy,cam.scale);trees.push({kind:'building',lot,sx,sy,rect});const t=yardTree(lot);if(t){const [x,y]=screen(t.x,t.y);trees.push({kind:'tree',t,sx:x,sy:y})}}
 trees.sort((a,b)=>a.sy-b.sy||a.sx-b.sx);
 for(const item of trees){const {t,sx,sy}=item;if(item.kind==='building'){drawBuilding(g,architecture,item.rect);visibleBuildings.push(item);continue}const dw=t.size*cam.scale,dh=dw*38/32;g.globalAlpha=Math.min(1,dw*dw*.55);g.drawImage(atlas[t.variant],Math.round(sx-dw*.5),Math.round(sy-dh*32/38),Math.max(1,Math.round(dw)),Math.max(1,Math.round(dh)))}g.globalAlpha=1;
 drawLabels();drawWater(performance.now());draws++;lastRender=performance.now()-start;
}
function label(text,x,y,kind=''){const [a,b]=screen(x,y);if(a<20||a>w-20||b<77||b>h-42)return;const node=document.createElement('span');node.className='place '+kind;node.textContent=text;node.style.top=(b/h*100)+'%';labels.append(node);const half=(node.offsetWidth+10)/(2*PIXEL);node.style.left=(clamp(a,half,w-half)/w*100)+'%'}
function drawLabels(){labels.replaceChildren();if(cam.scale<.42){label('CERES',...towns.Ceres);label('RIALMA',...towns.Rialma);label('RIO DAS ALMAS',460,170,'river')}if(!roofOpen||activeView!=='cd')label('CD HORIZONTE · 40.000 m²',plot.x,plot.y,'cd');if(roofOpen&&activeView==='cd'&&cam.scale>1.1){const z=selectedZone?sectorById[selectedZone]:null;if(z)label(z.name,...cdWorld((z.x0+z.x1)/2,(z.y0+z.y1)/2),'sector')}const m=[2,5,10,20,50,100,200,500,1000,2000].find(v=>v*cam.scale*PIXEL>=35)||2000;const el=document.querySelector('#scale');el.textContent=m+' m';el.style.setProperty('--bar',Math.round(m*cam.scale*PIXEL)+'px')}
function drawWater(t){wg.clearRect(0,0,w,h);if(!animate||cam.scale<.055)return;wg.fillStyle='#bce0c7';for(const a of glints){const phase=(t/3600+a.phase)%1;if(phase>.55)continue;const [x,y]=screen(a.x,a.y);if(x<0||x>w||y<0||y>h)continue;wg.globalAlpha=Math.sin(phase/.55*Math.PI)*.48;wg.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(a.size*cam.scale)),1)}wg.globalAlpha=1}
function request(){if((!artReady&&!artFailed)||(!cdReady&&!cdFailed))return;if(!queued){queued=true;requestAnimationFrame(render)}}
function cameraClamp(){const maxSpan=Math.max(w,h)/16000;cam.scale=clamp(cam.scale,Math.max(.022,maxSpan),7);const [x,y]=unproject(cam.u,cam.v);[cam.u,cam.v]=project(clamp(x,bounds[0]-2300,bounds[2]+2300),clamp(y,bounds[1]-2300,bounds[3]+2300))}
function setView(view){activeView=view;roofOpen=view==='cd';selectedZone=null;document.querySelector('#building').hidden=true;syncCD();const a=[-1018,-189],b=[1123,-246],p=plot;let box=view==='ceres'?[a[0]-170,a[1]-170,a[0]+170,a[1]+170]:view==='rialma'?[b[0]-170,b[1]-170,b[0]+170,b[1]+170]:view==='cd'?[p.x-181,p.y-135,p.x+181,p.y+135]:[bounds[0]+320,bounds[1]+300,bounds[2]-90,bounds[3]-260];cam=fit(box,w,h,Math.min(w*.06,40));if((view==='ceres'||view==='rialma')&&w<h*.8)cam.scale=Math.max(cam.scale,1.15);if(view==='region'&&w<h*.8){cam.scale=Math.max(cam.scale,.075);cam.u=-100;cam.v=210}cameraClamp();for(const btn of document.querySelectorAll('[data-view]'))btn.classList.toggle('selected',btn.dataset.view===view);request()}
function resize(){const rect=root.getBoundingClientRect();w=Math.round(rect.width/PIXEL);h=Math.round(rect.height/PIXEL);land.width=water.width=w;land.height=water.height=h;if(!cam)setView('cd');else request()}
const zonePicker=document.querySelector('#cd-zone');for(const s of sectors){const o=document.createElement('option');o.value=s.id;o.textContent=s.name;zonePicker.append(o)}
function syncCD(){document.querySelector('#cd-tools').hidden=activeView!=='cd';document.querySelector('#cd-roof').textContent=roofOpen?'Fechar telhado':'Abrir telhado';document.querySelector('#cd-roof').setAttribute('aria-pressed',String(!roofOpen));document.querySelector('#cd-routes').disabled=!roofOpen;document.querySelector('#cd-routes').setAttribute('aria-pressed',String(showRoutes&&roofOpen));zonePicker.value=selectedZone||''}
function focusSector(id){if(!id){setView('cd');return}const z=sectorById[id];if(!z)return;roofOpen=true;activeView='cd';selectedZone=id;const a=cdWorld(z.x0-7,z.y0-7),b=cdWorld(z.x1+7,z.y1+7);cam=fit([...a,...b],w,h,Math.min(w*.10,45));cameraClamp();syncCD();request()}
zonePicker.onchange=()=>focusSector(zonePicker.value);
document.querySelector('#cd-roof').onclick=()=>{roofOpen=!roofOpen;syncCD();request()};
document.querySelector('#cd-routes').onclick=()=>{showRoutes=!showRoutes;syncCD();request()};
const pointer=new Map();let lastPinch=0,press=null,moved=false;function local(e){const r=root.getBoundingClientRect();return [(e.clientX-r.left)*w/r.width,(e.clientY-r.top)*h/r.height]}
land.addEventListener('pointerdown',e=>{land.setPointerCapture(e.pointerId);pointer.set(e.pointerId,local(e));if(pointer.size===1){press=local(e);moved=false}else moved=true;if(pointer.size===2){const [a,b]=[...pointer.values()];lastPinch=Math.hypot(a[0]-b[0],a[1]-b[1])}});
land.addEventListener('pointermove',e=>{if(!pointer.has(e.pointerId))return;const old=pointer.get(e.pointerId),p=local(e);if(press&&Math.hypot(p[0]-press[0],p[1]-press[1])>4)moved=true;pointer.set(e.pointerId,p);if(pointer.size===1){cam.u-=(p[0]-old[0])/cam.scale;cam.v-=(p[1]-old[1])/cam.scale}else if(pointer.size===2){const [a,b]=[...pointer.values()],dist=Math.hypot(a[0]-b[0],a[1]-b[1]);if(lastPinch>4)cam=zoomAt(cam,dist/lastPinch,(a[0]+b[0])/2,(a[1]+b[1])/2,w,h);lastPinch=dist}cameraClamp();request()});
land.addEventListener('pointerup',e=>{if(moved||pointer.size!==1||cam.scale<.5)return;const [x,y]=local(e);const [wx,wy]=unproject(cam.u+(x-w/2)/cam.scale,cam.v+(y-h/2)/cam.scale);const [lx,ly]=cdLocal(wx,wy);if(inside(parcel,lx,ly)){if(activeView!=='cd'){setView('cd');return}if(!roofOpen){roofOpen=true;syncCD();request();return}const z=sectorAt(lx,ly);if(z){picked=null;selectedZone=z.id;syncCD();document.querySelector('#building').hidden=false;document.querySelector('#building-title').textContent=z.name;document.querySelector('#building-kind').textContent=Math.round((z.x1-z.x0)*(z.y1-z.y0)).toLocaleString('pt-BR')+' m² · setor';document.querySelector('#building-size').textContent=z.desc;request()}else document.querySelector('#building').hidden=true;return}let hit=null;for(let i=visibleBuildings.length-1;i>=0;i--){const a=visibleBuildings[i],[bx,by,bw,bh]=a.rect.dst;if(x>=bx&&x<=bx+bw&&y>=by&&y<=by+bh){hit=a.lot;break}}if(!hit){const [wx,wy]=unproject(cam.u+(x-w/2)/cam.scale,cam.v+(y-h/2)/cam.scale);hit=city.at(wx,wy)}if(hit){picked=hit;const panel=document.querySelector('#building');panel.hidden=false;document.querySelector('#building-title').textContent=styles[hit.style].name;document.querySelector('#building-kind').textContent=hit.kind+' · lote '+(hit.id+1);document.querySelector('#building-size').textContent=styles[hit.style].w+' × '+styles[hit.style].d+' m · acesso viário conectado';}else document.querySelector('#building').hidden=true});
document.querySelector('#building-close').onclick=()=>document.querySelector('#building').hidden=true;
for(const type of ['pointerup','pointercancel','lostpointercapture'])land.addEventListener(type,e=>pointer.delete(e.pointerId));
land.addEventListener('wheel',e=>{e.preventDefault();const [x,y]=local(e);cam=zoomAt(cam,Math.exp(-e.deltaY*.0015),x,y,w,h);cameraClamp();request()},{passive:false});
for(const b of document.querySelectorAll('[data-view]'))b.addEventListener('click',()=>setView(b.dataset.view));
for(const [id,factor] of [['in',1.4],['out',1/1.4]])document.querySelector('#'+id).onclick=()=>{cam=zoomAt(cam,factor,w/2,h/2,w,h);cameraClamp();request()};
document.querySelector('#home').onclick=()=>setView('region');
document.querySelector('#anim').onclick=e=>{animate=!animate;e.currentTarget.setAttribute('aria-pressed',String(animate));drawWater(performance.now())};
document.querySelector('#info').onclick=()=>document.querySelector('#panel').hidden=!document.querySelector('#panel').hidden;
document.querySelector('#close').onclick=()=>document.querySelector('#panel').hidden=true;
new ResizeObserver(()=>{const r=root.getBoundingClientRect();if(Math.round(r.width/PIXEL)!==w||Math.round(r.height/PIXEL)!==h)resize()}).observe(root);resize();setInterval(()=>{if(!document.hidden&&cam&&animate)drawWater(performance.now())},125);
window.horizonteDiagnostics={snapshot:()=>({cam:{...cam},draws,lastRender,tiles:tiles.size,tileBytes,vegetation:vegetation.size,view:activeView,plot,roads:roads.length,lots:city.lots.length,plazas:plazaPlans.length,crosswalks:crosswalks.length,visibleBuildings:visibleBuildings.length,artReady,cdReady,roofOpen,showRoutes,selectedZone,capacity,graph:{nodes:graphNodes().size,edges:corridors.length},picked:picked?.id??null,anim:animate,rect:lastRect}),view:setView,pickTargets:()=>visibleBuildings.filter(v=>v.sx>w*.18&&v.sx<w*.82&&v.sy>h*.22&&v.sy<h*.78).map(v=>({id:v.lot.id,x:v.sx/w,y:(v.sy-3*cam.scale)/h}))};
