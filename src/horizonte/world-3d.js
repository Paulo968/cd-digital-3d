import {bridgeFaces,crossings,bridgeAt,oldBridge,deckHeight,traffic} from './bridge-model.js';
import {makeFishingBuffer,bakeFishing} from './fishing-render.js';
import {fishingPose} from './fishing.js';
import {churchModel} from './church-model.js';
import {limousineParts} from './limousine-art.js';
// Optional WebGL renderer. Same metric map, same live simulation, loaded only on request.
import * as T from 'three';
import {atmosphereProfile} from './lighting.js';
import {roads,river,plot,access,widthOf,unproject,viewRect,hash,clamp,CHUNK,cellRange} from './geography.js';
import {techPlot,techAccess} from './tech-cd.js';
import {city} from './city-art.js';
import {styles} from './urban.js';
import {terrainColor,treeCandidates,regionalTrees} from './terrain.js';
import {DEM,elevationAt,originHeight,terrainHeight,riverSurface,groundActorHeight,mappedLandmarks,landmarkCenter,landmarkExcludes} from './elevation.js';
const TILE=480,LOW=60;
// Roads and actors follow the very same triangular mesh as the rendered ground.
const heightSamples=new Map();
function meshHeight(x,y){const i=Math.floor((x-DEM.x0)/LOW),j=Math.floor((y-DEM.y0)/LOW),a=(x-DEM.x0)/LOW-i,b=(y-DEM.y0)/LOW-j;const at=(i,j)=>{const k=i+","+j;if(!heightSamples.has(k))heightSamples.set(k,terrainHeight(DEM.x0+i*LOW,DEM.y0+j*LOW));return heightSamples.get(k)};return a+b<=1?at(i,j)*(1-a-b)+at(i+1,j)*a+at(i,j+1)*b:at(i+1,j)*(1-b)+at(i,j+1)*(1-a)+at(i+1,j+1)*(a+b-1)};
function spanElevation(b,d){
 const join=Math.min(1,d/19,(b.length-d)/19);
 const level=deckHeight(b,d)+3.6;
 if(join>=1)return level;
 const [x,y]=d<b.length/2?b.path[0]:b.path.at(-1);
 return level*join+(meshHeight(x,y)+.65)*(1-join);
}
function actorHeight(x,y){
 const hit=bridgeAt(x,y);
 if(hit)return spanElevation(hit.b,hit.d)+.05;
 return meshHeight(x,y)+.3+Math.max(0,groundActorHeight(x,y)-terrainHeight(x,y));
}
function concreteBridges(){
 const coords=[],cols=[],lit=[],rgb=new T.Color();
 for(const b of crossings){
  const {under,road,front,lamps}=bridgeFaces(b,d=>spanElevation(b,d),1.9);
  for(const {p,c} of [...under,...road,...front]){
   rgb.set(c);
   for(let j=1;j<p.length-1;j++)for(const [x,y,z] of [p[0],p[j],p[j+1]]){
    coords.push(x,z,-y);cols.push(rgb.r,rgb.g,rgb.b);
   }
  }
  for(const [x,y,z] of lamps)lit.push(x,z,-y);
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(coords,3));
 geometry.setAttribute('color',new T.Float32BufferAttribute(cols,3));
 geometry.computeVertexNormals();
 const structure=new T.Mesh(geometry,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
 const bulbs=new T.BufferGeometry();
 bulbs.setAttribute('position',new T.Float32BufferAttribute(lit,3));
 const lights=new T.Points(bulbs,new T.PointsMaterial({color:'#ffcf73',size:4,sizeAttenuation:false}));
 return {structure,lights};
}
const roofColors=['#a85d39','#b96f44','#536c77','#a86745','#91705c','#647b7f','#9aab9e','#637577'];
const wallColors=['#eac998','#e0c3a0','#a6c5cf','#dfc3a4','#e4d7b4','#e0d1b8','#c7d7ca','#d5cfc0'];
const material=(extra={})=>new T.MeshLambertMaterial(extra);
const xyz=(x,y,h)=>[x,h,-y];
function geometry(positions,colors=null,indices=null){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));if(colors)g.setAttribute('color',new T.Float32BufferAttribute(colors,3));if(indices)g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();return g;
}
// The 60 m terrain triangles can span both banks above the water.
// Refine only the fishing tile and blend its bed back into the original grid.
const fishingX=(river[33][0]+river[34][0])/2,fishingY=(river[33][1]+river[34][1])/2;
function terrainMesh(x,y,step,mat){
 const fishingTile=fishingX>=x&&fishingX<x+TILE&&fishingY>=y&&fishingY<y+TILE;
 if(fishingTile)step=10;
 const n=TILE/step,P=[],C=[],I=[],c=new T.Color();
 for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const a=x+i*step,b=y+j*step,rgb=terrainColor(a,b);
  let z=meshHeight(a,b);
  if(fishingTile){
   const weight=clamp((46-Math.hypot(a-fishingX,b-fishingY))/22,0,1);
   if(weight>0)z+=weight*Math.min(0,terrainHeight(a,b)-z);
  }
  P.push(...xyz(a,b,z));c.setRGB(rgb[0]/255,rgb[1]/255,rgb[2]/255,T.SRGBColorSpace);C.push(c.r,c.g,c.b)}
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+1,d=a+n+1,e=d+1;I.push(a,b,d,b,e,d)}
 const mesh=new T.Mesh(geometry(P,C,I),mat);mesh.receiveShadow=true;return mesh;
}
function ribbon(paths,mat,level){
 const P=[],I=[];
 for(const {points,width,bridge} of paths){for(let k=1;k<points.length;k++){
  const a=points[k-1],b=points[k],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);if(len<.01)continue;
  const n=Math.ceil(len/15),ox=-dy/len*width/2,oy=dx/len*width/2;
  for(let j=0;j<=n;j++){const t=j/n,x=a[0]+dx*t,y=a[1]+dy*t,z=level(x,y,bridge);const id=P.length/3;P.push(...xyz(x+ox,y+oy,bridge?z:level(x+ox,y+oy,bridge)),...xyz(x-ox,y-oy,bridge?z:level(x-ox,y-oy,bridge)));if(j)I.push(id-2,id-1,id,id-1,id+1,id)}
 }}
 const mesh=new T.Mesh(geometry(P,null,I),mat);mesh.receiveShadow=true;return mesh;
}
const cube=new T.BoxGeometry(1,1,1),canopy=new T.IcosahedronGeometry(1,1);
function roofGeometry(){// Gabled roof with closed triangular ends, normalized to one metre.
 const p=[-.5,0,.5,.5,0,.5,.5,0,-.5,-.5,0,-.5,0,.5,.5,0,.5,-.5];
 return geometry(p,null,[0,1,4,3,5,2,0,4,5,0,5,3,1,2,5,1,5,4]);}
const roof=roofGeometry(),matWall=material(),matRoof=material({side:T.DoubleSide}),matTree=material(),matDark=material();
const obj=new T.Object3D(),col=new T.Color();
function instance(items,geo,mat,shadow=true){
 const m=new T.InstancedMesh(geo,mat,items.length);
 for(let i=0;i<items.length;i++){const a=items[i];obj.position.set(a.x,a.z,-a.y);obj.rotation.set(0,a.a||0,0);obj.scale.set(a.w,a.h,a.d);obj.updateMatrix();m.setMatrixAt(i,obj.matrix);col.set(a.color);m.setColorAt(i,col)}
 m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;m.castShadow=shadow;m.receiveShadow=true;m.computeBoundingSphere();return m;
}
function box(g,x,y,z,w,d,h,color,a=0){const m=new T.Mesh(cube,material({color}));m.position.set(x,z+h/2,-y);m.scale.set(w,h,d);m.rotation.y=a;m.castShadow=m.receiveShadow=true;g.add(m);return m}
function buildingBatches(lots,trees){
 const walls=[],roofs=[],windows=[],leaves=[],trunks=[];
 for(const l of lots){if(landmarkExcludes(l.hx,l.hy))continue;const s=styles[l.style],x=l.hx,y=l.hy,a=l.turn*Math.PI/4,h=s.h*.72,base=meshHeight(x,y);
 const bottom=Math.min(base,...[-1,1].flatMap(i=>[-1,1].map(j=>meshHeight(x+i*s.w/2,y+j*s.d/2))))-.45;
 walls.push({x,y,z:(bottom+base+h)/2,w:s.w,d:s.d,h:base+h-bottom,color:wallColors[l.style],a});
 roofs.push({x,y,z:base+h,w:s.w+.7,d:s.d+.7,h:s.h-h,color:roofColors[l.style],a});
 if(s.kind==='residencial'){const count=s.h>7?2:1;for(let floor=0;floor<count;floor++)for(const side of [-1,1]){const wx=side*s.w*.23,wy=-s.d/2-.04;windows.push({x:x+Math.cos(a)*wx-Math.sin(a)*wy,y:y+Math.sin(a)*wx+Math.cos(a)*wy,z:base+1.7+floor*2.5,w:1.4,d:.12,h:1.05,color:'#526b72',a})}}
 }
 for(const t of trees){const h=t.size*.9,z=meshHeight(t.x,t.y),c=['#527b43','#759145','#71974f','#477d4d','#b884a2','#568765'][t.variant];trunks.push({x:t.x,y:t.y,z:z+h*.24,w:h*.09,d:h*.09,h:h*.48,color:'#765944'});leaves.push({x:t.x,y:t.y,z:z+h*.69,w:h*.44,d:h*.44,h:h*.44,color:c})}
 const g=new T.Group();if(walls.length)g.add(instance(walls,cube,matWall),instance(roofs,roof,matRoof));if(windows.length){const w=instance(windows,cube,matDark,false);w.name='detail';g.add(w)}if(leaves.length)g.add(instance(leaves,canopy,matTree),instance(trunks,cube,matTree));return g;
}
// Flat, convex faces share a single vertex-colour mesh per material.
// The plinth follows the high side of the local terrain to prevent clipping.
function church(l,glass){
 const g=new T.Group(),[x,y]=landmarkCenter(l),{faces,foundation}=churchModel(l.id);
 const base=Math.max(...foundation.map(([u,v])=>meshHeight(x+u,y+v)),meshHeight(x,y));
 g.position.set(x,base,-y);
 for(const windows of [false,true]){
  const P=[],C=[],c=new T.Color();
  for(const {points,color,lit} of faces){
   if(lit!==windows)continue;
   c.set(color);
   for(let i=1;i<points.length-1;i++){
    for(const [u,v,z] of [points[0],points[i],points[i+1]]){
     P.push(u,z<0?meshHeight(x+u,y+v)-base-.4:z,-v);
     C.push(c.r,c.g,c.b);
    }
   }
  }
  const mesh=new T.Mesh(geometry(P,C),windows?glass:material({side:T.DoubleSide,vertexColors:true}));
  mesh.castShadow=mesh.receiveShadow=!windows;
  g.add(mesh);
 }
 return g;
}
function campus(s,color){
 const g=new T.Group(),z=meshHeight(s.x,s.y);box(g,s.x,s.y,z-.42,310,224,.42,'#9d9f98');box(g,s.x,s.y,z,250,160,10,color);
 box(g,s.x,s.y,z+10,253,163,1.1,'#cbd4d6');for(const x of [-103,-58,-13,32,77])box(g,s.x+x,s.y,z+11.1,5,143,0.35,'#7697a1');
 for(let i=0;i<18;i++){const x=s.x-112+i*13.1;box(g,x,s.y-80.4,z,7,1.2,4.5,'#36454a');box(g,x,s.y-91,z,5,11,.18,'#d0c7aa')}return g;
}
// One dynamic mesh for the complete close-up. Reuse its attributes and
// avoid allocating hundreds of Three objects whenever the dog moves.
function createFishingMesh(){
 const buffer=makeFishingBuffer(),geo=new T.BufferGeometry();
 const position=new T.BufferAttribute(buffer.positions,3).setUsage(T.DynamicDrawUsage);
 const color=new T.BufferAttribute(new Float32Array(buffer.rgb.length),3).setUsage(T.DynamicDrawUsage);
 const linear=Float32Array.from({length:256},(_,i)=>new T.Color().setRGB(i/255,0,0,T.SRGBColorSpace).r);
 geo.setAttribute('position',position);geo.setAttribute('color',color);
 const boat=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
 boat.frustumCulled=false;
 return {boat,update(p,z,day){
  bakeFishing(buffer,fishingPose(p.time),p.a);
  for(let i=0;i<buffer.count*3;i++)color.array[i]=linear[buffer.rgb[i]];
  position.needsUpdate=color.needsUpdate=true;
  geo.setDrawRange(0,buffer.count);
  boat.material.color.setRGB(.38+.62*day,.45+.55*day,.58+.42*day);
  boat.position.set(p.x,z+.025,-p.y);
 }};
}
export function createWorld3D(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'low-power',alpha:false});renderer.setPixelRatio(1);renderer.outputColorSpace=T.SRGBColorSpace;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const scene=new T.Scene();scene.background=new T.Color('#afc2ad');scene.fog=new T.Fog('#aebfac',7000,25000);
 const view=new T.OrthographicCamera(-1,1,1,-1,.1,40000),ambient=new T.HemisphereLight('#e2ecff','#9a835e',1.5),sun=new T.DirectionalLight('#fff1d1',2.1);scene.add(ambient,sun,sun.target);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.5;
 const landMat=material({vertexColors:true}),roadMat=material({color:'#555f60',side:T.DoubleSide}),waterMat=material({color:'#328c9d',side:T.DoubleSide});
 const allRoads=[...roads.map(r=>({...r,width:widthOf(r.kind)})),{points:access,width:10},{points:techAccess,width:10}];
 const ordinary=allRoads.filter(r=>!r.bridge),bridges=allRoads.filter(r=>r.bridge&&!crossings.some(b=>b.id===r.id));
 const spans=concreteBridges();scene.add(spans.structure,spans.lights);
 scene.add(ribbon(ordinary,roadMat,(x,y)=>meshHeight(x,y)+.65),ribbon(bridges,roadMat,(x,y)=>actorHeight(x,y)+.8),ribbon([{points:river,width:46,bridge:true}],waterMat,(x,y)=>riverSurface(x,y).level-originHeight));
 scene.add(campus(plot,'#d8d4c8'),campus(techPlot,'#b5c3c5'));const glass=material({vertexColors:true,side:T.DoubleSide,emissive:'#ffc866',emissiveIntensity:0});
 for(const l of mappedLandmarks)scene.add(church(l,glass));
 const chunks=new Map(),live=new T.Group();scene.add(live);
 const liveMat=material(),moving=new T.InstancedMesh(cube,liveMat,640);moving.count=0;moving.frustumCulled=false;moving.castShadow=true;live.add(moving);
 // Low resolution region uses only coarse mesh. Local tiles are built lazily.
 for(let y=DEM.y0;y<DEM.y0+(DEM.ny-1)*DEM.step;y+=TILE)for(let x=DEM.x0;x<DEM.x0+(DEM.nx-1)*DEM.step;x+=TILE){
  const k=x+','+y,b=terrainMesh(x,y,LOW,landMat);scene.add(b);chunks.set(k,{x,y,low:b,high:null,buildings:null});
 }
 const ensure=(p,high)=>{if(p.buildings&&p.detail!==high){scene.remove(p.buildings);p.buildings.traverse(o=>{if(o.isInstancedMesh)o.dispose()});p.buildings=null}if(!p.buildings){p.detail=high;const lots=city.query({x0:p.x,y0:p.y,x1:p.x+TILE,y1:p.y+TILE}).filter(l=>l.hx>=p.x&&l.hx<p.x+TILE&&l.hy>=p.y&&l.hy<p.y+TILE);
 // Coarse and close tree populations share the existing seeded positions.
 const trees=cellRange({x0:p.x,y0:p.y,x1:p.x+TILE,y1:p.y+TILE},CHUNK).flatMap(([x,y])=>(high?treeCandidates:regionalTrees)(x,y)).filter(t=>t.x>=p.x&&t.x<p.x+TILE&&t.y>=p.y&&t.y<p.y+TILE&&!landmarkExcludes(t.x,t.y)&&!city.at(t.x,t.y,1.8));p.buildings=buildingBatches(lots,trees);scene.add(p.buildings)}
 };
 let topology='',lastW=0,lastH=0,fishing=null;
 function draw({cam,w,h,day,hour,weather,actors,quality,refined=false,boat=null,bridgeTime=0}){
  const [cx,cy]=unproject(cam.u,cam.v),waterZ=boat?riverSurface(boat.x,boat.y).level-originHeight:0,
    cz=boat&&Math.hypot(boat.x-cx,boat.y-cy)<15?waterZ:meshHeight(cx,cy),r=viewRect(cam,w,h,600),visible=cam.scale>.28;
  if(boat&&!fishing){fishing=createFishingMesh();scene.add(fishing.boat)}
  if(fishing){
   fishing.boat.visible=!!boat;
   if(boat)fishing.update(boat,waterZ,day);
  }
  if(w!==lastW||h!==lastH){renderer.setSize(w,h,false);lastW=w;lastH=h}
  view.left=-w/(2*cam.scale);view.right=-view.left;view.top=h/(2*cam.scale);view.bottom=-view.top;view.position.set(cx+6124,cz+5000,-cy+6124);view.lookAt(cx,cz,-cy);view.updateProjectionMatrix();
  const snap=(v,o,upper=false)=>o+(upper?Math.ceil((v-o)/TILE):Math.floor((v-o)/TILE))*TILE;const span={x0:snap(r.x0,DEM.x0),y0:snap(r.y0,DEM.y0),x1:snap(r.x1,DEM.x0,true),y1:snap(r.y1,DEM.y0,true)};const key=[span.x0,span.y0,span.x1,span.y1,visible,cam.scale>.8].join('/');
  if(key!==topology){topology=key;for(const p of chunks.values()){
   const near=p.x<span.x1&&p.x+TILE>span.x0&&p.y<span.y1&&p.y+TILE>span.y0;
   if(near)ensure(p,visible);p.low.visible=near;if(p.buildings){p.buildings.visible=near;for(const b of p.buildings.children)if(b.name==='detail')b.visible=cam.scale>.8}
   // bounded tile memory, shared geometry/materials are retained; per-tile instance buffers released.
   if(!near&&p.high){scene.remove(p.high);p.high.geometry.dispose();p.high=null}
   if(!near&&p.buildings){scene.remove(p.buildings);p.buildings.traverse(o=>{if(o.isInstancedMesh)o.dispose()});p.buildings=null}
  }}
  glass.emissiveIntensity=clamp((.4-day)*2.5,0,1);
  const ang=(hour-6)*Math.PI/12;sun.position.set(cx+Math.cos(ang)*600,Math.max(160,Math.sin(ang)*900)+cz,-cy-500);sun.target.position.set(cx,cz,-cy);sun.intensity=.12+day*1.75;ambient.intensity=.68+day*.76;ambient.color.set(day<.25?'#8ba7d5':'#d9e8ff');sun.color.set(day<.4?'#f2bd83':'#fff1d1');scene.background.set(day<.25?'#394e68':'#aabfab');scene.fog.color.copy(scene.background);roadMat.color.set(weather.rain>.3?'#40555e':'#606967');
  if(refined){const a=atmosphereProfile(hour,weather.cloud);sun.intensity=.08+a.day*1.7*(1-.7*weather.cloud);ambient.intensity=.45+a.day*.9+weather.cloud*.12;ambient.color.set('#849fda').lerp(new T.Color('#e5eeff'),a.day);sun.color.set(a.sunColor);scene.background.set('#293d60').lerp(new T.Color('#aabfab'),a.day).lerp(new T.Color('#daac8c'),a.twilight);scene.fog.color.copy(scene.background)}
  renderer.shadowMap.enabled=cam.scale>2.5&&quality!=='economy'&&day>.3;sun.shadow.camera.left=sun.shadow.camera.bottom=-160;sun.shadow.camera.right=sun.shadow.camera.top=160;sun.shadow.camera.near=5;sun.shadow.camera.far=2200;sun.shadow.camera.updateProjectionMatrix();
  spans.lights.visible=day<.33;
  const localActors=actors.slice();
  for(const b of crossings){
   if(cam.scale<.3||r.x0>250||r.x1< -45||r.y0> -385||r.y1< -535||b===oldBridge&&actors.some(a=>a.ghost))continue;
   for(const m of traffic(b,bridgeTime)){
    const [x,y,a]=b.sample(m.d,m.side);
    localActors.push({kind:m.walker?'human':'car',x,y,a,color:m.color});
   }
  }
  moving.count=0;for(const a of localActors){if(moving.count>=640||a.x<r.x0||a.x>r.x1||a.y<r.y0||a.y>r.y1)continue;if(a.kind==='limousine'){const base=actorHeight(a.x,a.y),angle=a.a||0,cs=Math.cos(angle),sn=Math.sin(angle);for(const p of limousineParts(a.time||0,a.roofOpen!==false,a.moving,a.open||0,a.frontDoor||0,a.hidePassenger)){if(moving.count>=640)break;obj.position.set(a.x+p.x*cs-p.y*sn,base+p.z+p.h/2,-(a.y+p.x*sn+p.y*cs));obj.rotation.set(0,angle,0);obj.scale.set(p.l,p.h,p.w);obj.updateMatrix();moving.setMatrixAt(moving.count,obj.matrix);col.set(p.color);moving.setColorAt(moving.count++,col)}continue}const truck=a.kind==='truck',human=a.kind==='human',car=a.kind==='car',dog=a.kind==='dog',ball=a.kind==='ball',limo=a.kind==='limousine',z=actorHeight(a.x,a.y),h=human?1.7:truck?3.7:dog?.58:ball?.26:limo?1.65:1.5;obj.position.set(a.x,z+h/2+(a.z||0),-a.y);obj.rotation.set(0,a.a||0,0);obj.scale.set(truck?9:limo?9.35:car?4.2:human?.55:dog?1:ball?.26:2,h,truck?2.5:limo?2.05:car?1.8:human?.45:dog?.35:ball?.26:1);obj.updateMatrix();moving.setMatrixAt(moving.count,obj.matrix);col.set(a.color||'#dfb66c');moving.setColorAt(moving.count++,col)}
  moving.instanceMatrix.needsUpdate=true;if(moving.instanceColor)moving.instanceColor.needsUpdate=true;renderer.render(scene,view);
  return {elevation:Math.round(elevationAt(cx,cy)),drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles,tiles:[...chunks.values()].filter(p=>p.high?.visible||p.low.visible).length};
 }
 return {draw};
}
if(typeof window!=='undefined')window.Horizonte3D={createWorld3D};

