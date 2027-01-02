import {mountBridgeVisit,linger} from './bridge-visit.js';
import {drawCrossings} from './bridge-art.js';
import {bridgeAt,mapRise,newBridge} from './bridge-model.js';
import {mountDiscoveries} from './discoveries.js';
import {fishingFrame} from './fishing-model.js';
import {createMysteries,stationIncident,confirmStation,advanceGhost,ghostObject,ghostBridge} from './logistics-mysteries.js';
import {mappedLandmarks,landmarkCenter,landmarkExcludes,visibleLandmarks,paintLandmarkGround,drawLandmark} from './landmark-art.js';
import {districtStyle,streetPalettes,paintStreetDetails,paintRiverBanks,drawStreetLamp,lampLight} from './street-art.js';
import {isSceneView,isHomeView,homeCity,rememberSceneReturn,outsideSceneTap,regionalDetail} from './scene-navigation.js';
import {createPress,startPress,advancePress,pressPhase,drawPress,pressDialogue,questionAt,questionEnd,speechAt,pressDuration} from './station-press.js';
import {legendPoint,createLegend,playLegend,advanceLegend,drawLegend,drawPhantomCanoe,legendDuration,legendNarrationAt,legendDialogue,legendAtmosphere,legendPhase,shouldIntroduceRiver} from './river-legend.js';
import {secret,secretContains,secretVisible,paintSecret,drawSecret} from './secret-station.js';
import {createTech,advanceTech,techPlot,techContains,techVisible,techSnapshot,techManager,techManagerPose,compareTech,techTruckPose} from './tech-cd.js';
import {paintTechGround,drawTech} from './tech-art.js';
import {theatre,theatreContains,theatreVisible,paintTheatreGround,drawTheatre} from './theatre.js';
import {mountTheatre} from './theatre-interior.js';
import {fishingPose,advanceFishingVisit,fishingDialogue,fishingDuration} from './fishing.js';
import {mountDock} from './menu-dock.js';
import {airport,airportContains,paintAirport,drawAirportBuildings,createRoutine,advanceRoutine,driverAvailable,managerAvailable,commuteObjects,drawBoat,drawFlight, economyLedger,fishingSegment,boatPose,flightPose} from './living-world.js';
import {homeNight,homeSource} from './night-life.js';
import {mountPauloHome} from './paulo-home.js';
import {ipeHouse,ipeContains,ipeDrive,paintIpeGround,drawIpeHouse,ipeLabel} from './ipe-house.js';
import {createPutaway,advancePutaway,putawaySnapshot,putawayObjects,putawayCommand} from './putaway-integrated.js';
import {createReceiving,advanceReceiving,receivingObjects,receivingSnapshot,receivingCommand,receivingLanes} from './receiving.js';
import {createManager,advanceManager,managerPose,managerObjects,managerSnapshot,managerCommand,startManagerChallenge,setManagerSLA,managerName} from './manager.js';
import {command,supervisorMetrics} from './supervisor.js';
import {compareFlow,labDefaults,liveProcessMetrics} from './process-lab.js';
import {createDistribution,advanceDistribution,distributionObjects,distributionSnapshot,requestRestocks,requestTrainingWave,replenishmentStatus,stores,purchase} from './distribution.js';
import {createCityLife,advanceCity,advanceCityWeather,residentObjects,lifeSnapshot,daylight} from './city-life.js';
import {createNeighborhood,seedNeighborhood,advanceNeighborhood,neighborhoodObjects,neighborhoodSnapshot,neighborhoodScenes,visitorObject,resumeVisitorRoute} from './neighborhood-life.js';
import {createVisitorShow,startVisitorShow,stopVisitorShow,advanceVisitorShow,visitorShowPose,visitorShowObjects,visitorStage,visitorDialogue,showDuration,visitorAudioRestart,departureAt} from './visitor-show.js';
import {makeAmbience} from './ambience.js';
import {createWave,advanceWave,waveSnapshot,smartWorkforce,skuCatalog} from './order-engine.js';
import {createWeather,updateWeather,drawWeather,treeSway,weatherName} from './weather.js';
import {atmosphereProfile,solarShadow} from './lighting.js';
import {drawWindowLights} from './window-lights.js';
import {bounds,towns,plot,access,roads,river,parks,halfRiver,visibleRoads,widthOf,project,unproject,viewRect,fit,zoomAt,cellRange,cellKey,CHUNK,hash,clamp,distanceToSegment,riverDistance} from './geography.js';
import {terrainChunk,treeCandidates,regionalTrees,createTreeAtlas} from './terrain.js';
import {city,paintLot,paintLotShadow,spriteRect,drawBuilding,yardTree,plazaPlans,paintPlaza,crosswalks,paintCrosswalk} from './city-art.js';
import {styles} from './urban.js';
import {detailLevel,makeFocusCompositor,lensDistance} from './focus.js';
import {lotPlan,paintLotDetails,lampsIn,drawCityProp,detailCacheStats,civicSpaces,civicFurniture,civicVegetation,paintCivic} from './city-detail.js';
import {visibleCD,paintCDGround,drawCD} from './cd-art.js';
import {createOperation,advance,operationSnapshot,focusActor,stages,pilot} from './cd-operation.js';
import {operationObjects,drawOperationObject} from './cd-live-art.js';
import {parcel,sectors,sectorById,sectorAt,capacity,local as cdLocal,inside,world as cdWorld,corridors,graphNodes} from './cd-layout.js';
// Camila occupies an existing mapped residential lot in Rialma, not a second city.
const camilaLot=city.lots.filter(l=>l.kind==='residencial'&&l.hx>0).reduce((best,l)=>!best||Math.hypot(l.hx-1198.1,l.hy+258)<Math.hypot(best.hx-1198.1,best.hy+258)?l:best,null);
const camilaHome=camilaLot?{x:camilaLot.hx,y:camilaLot.hy}:{x:1198.1,y:-258};
const land=document.querySelector('#land'),water=document.querySelector('#water'),g=land.getContext('2d',{alpha:false}),wg=water.getContext('2d'),labels=document.querySelector('#labels'),root=document.querySelector('#world');
const atlas=createTreeAtlas(), tiles=new Map(), vegetation=new Map(),focusCanvas=document.querySelector('#focus-layer'),compositor=makeFocusCompositor(focusCanvas);let focusEnabled=true,opCollapsed=true,lastDetails=0,lastProps=0;
const architecture=new Image(),architectureAlt=new Image(),cdImage=new Image();let artReady=false,baseReady=false,altReady=false,artFailed=false,cdReady=false,cdFailed=false,visibleBuildings=[],picked=null,roofOpen=true,showRoutes=false,selectedZone=null;
function loaded(){const n=document.querySelector('#notice');n.hidden=artReady&&cdReady;if(artFailed||cdFailed){n.hidden=false;n.textContent='Falha ao carregar uma textura. Recarregue a página.'}request()}
architecture.onload=()=>{baseReady=true;artReady=baseReady&&altReady;loaded()};architecture.onerror=()=>{artFailed=true;loaded()};architecture.src='assets/architecture.webp';
architectureAlt.onload=()=>{altReady=true;artReady=baseReady&&altReady;loaded()};architectureAlt.onerror=()=>{artFailed=true;loaded()};architectureAlt.src='assets/architecture-alt.webp';
cdImage.onload=()=>{cdReady=true;loaded()};cdImage.onerror=()=>{cdFailed=true;loaded()};cdImage.src='assets/cd-modules.webp';
const weather=createWeather(),weatherCanvas=document.querySelector('#weather-layer'),weatherG=weatherCanvas.getContext('2d');let wave=createWave(),workClock=0,workforce=smartWorkforce(wave),lastEnvironment=performance.now(),lastWorldFrame=0,lastRoster=0;
let routine=createRoutine(),dockUI=null,distribution=createDistribution(),life=createCityLife(),lights=[],dayMode='auto',lightingStyle='refined';const ambience=makeAmbience(),legend=createLegend(),pressScene=createPress();const mysteries=createMysteries();let stationSeen=false,riverIntroduced=false,playLegendAfterReading=false;advanceCity(life,0,distribution,wave);
let tech=createTech(),techOpen=true;let operation=createOperation(),running=true,speed=4,following=false,followingTruck=false,followingManager=false,managerHeat=false,manager=createManager(),receiving=createReceiving(),putaway=createPutaway();
let neighborhood=seedNeighborhood(createNeighborhood()),selectedLifeScene=null,followLocal=null;const visitorShow=createVisitorShow();let visitorReturn=null,visitorAudioPending=false;
let sceneReturn=null,cam,w=0,h=0,queued=false,animate=true,draws=0,lastRender=0,activeView='ceres',scenicFollow=false,lastRect;
let mode3D=false,renderer3D=null,threeLoading=null,threeStats=null,terrainTarget='',terrainToken=0,terrainPending=false;
const terrainCanvas=document.querySelector('#terrain3d'),terrainToggle=document.querySelector('#terrain-toggle'),terrainStatus=document.querySelector('#terrain-status');
const terrainAllowed=()=>['region','ceres','rialma','river'].includes(activeView)&&!visitorShow.active&&!interiorOpen();
function terrainFallback(message){setTerrainMode(false);terrainStatus.hidden=false;terrainStatus.textContent=message}
async function setTerrainMode(enabled){
 const token=++terrainToken;terrainPending=false;
 if(!enabled){mode3D=false;terrainToggle.setAttribute('aria-pressed','false');terrainToggle.removeAttribute('aria-busy');root.classList.remove('terrain-mode');terrainCanvas.hidden=true;terrainStatus.hidden=true;document.querySelector('#focus-toggle').disabled=false;groundCache=null;request();return}
 if(!terrainAllowed()){terrainFallback('3D disponível no mapa regional e nas cidades. Esta cena usa o modo pixel.');return}
 terrainPending=true;terrainToggle.setAttribute('aria-busy','true');terrainStatus.hidden=false;terrainStatus.textContent='Carregando relevo real…';
 try{
  if(!renderer3D){if(!threeLoading)threeLoading=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='terrain3d.js?v=59';script.onload=()=>window.Horizonte3D?.createWorld3D?resolve():reject(Error('Renderizador ausente'));script.onerror=()=>{script.remove();reject(Error('Falha ao baixar o renderizador'))};document.head.append(script)});await threeLoading;if(token!==terrainToken)return;renderer3D=window.Horizonte3D.createWorld3D(terrainCanvas)}
  if(token!==terrainToken||!terrainAllowed())return;
  terrainPending=false;mode3D=true;terrainToggle.removeAttribute('aria-busy');request();
 }catch(e){console.warn('Horizonte 3D:',e);threeLoading=null;if(token!==terrainToken)return;terrainFallback('3D indisponível neste dispositivo. Mapa pixel preservado.')}
}
terrainToggle.onclick=()=>setTerrainMode(!(mode3D||terrainPending));
terrainCanvas.addEventListener('webglcontextlost',e=>{e.preventDefault();renderer3D=null;terrainFallback('Relevo 3D interrompido. Mapa pixel preservado.')});
function renderTerrain(start){
 if(!mode3D||!renderer3D)return false;if(!terrainAllowed()){setTerrainMode(false);return false}
 try{
  const tp=techTruckPose(tech),actors=[...operationObjects(operation),...distributionObjects(distribution,wave),...residentObjects(life),...neighborhoodObjects(neighborhood),...commuteObjects(routine),...[ghostObject(mysteries)].filter(Boolean)].filter(a=>a.layer==='actor'&&!a.indoor).map(a=>{const [x,y]=cdWorld(a.x,a.y);return {...a,x,y}});if(tp)actors.push({...tp,kind:'truck',color:'#e6dee0'});
  threeStats=renderer3D.draw({cam,w,h,bridgeTime,boat:activeView==='river'?{...boatPose(routine),time:routine.fishingTime}:null,day:dayLight(),hour:visualHour(),weather,actors,quality,refined:lightingStyle==='refined'});root.classList.add('terrain-mode');terrainCanvas.hidden=false;terrainToggle.setAttribute('aria-pressed','true');document.querySelector('#focus-toggle').disabled=true;lastRect=viewRect(cam,w,h,120);terrainStatus.textContent=(terrainTarget?terrainTarget+' · ':'')+'Altitude '+threeStats.elevation+' m · DEM Copernicus · '+threeStats.tiles+' blocos';draws++;lastRender=performance.now()-start;lastWorldFrame=performance.now();return true;
 }catch(e){console.warn('Horizonte 3D:',e);terrainFallback('3D indisponível. Retornando ao mapa pixel.');return false;}
}
const terrainPlaces=Object.fromEntries(mappedLandmarks.map(l=>[l.id,[...landmarkCenter(l),l.id==='matriz-ceres'?'Matriz de Ceres':'Matriz de Rialma']]));
const LIMIT=768,VLIMIT=768,PIXEL=1.40,MAX_TILE_BYTES=24*1024*1024;let tileBytes=0;
const groundCanvas=document.createElement('canvas'),groundG=groundCanvas.getContext('2d',{alpha:false});let groundCache=null,groundHits=0,groundBuilds=0,quality='auto',requestedQuality='auto',renderMean=0,qualityStreak=0,frameBudget=140;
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
const interiorOpen=()=>document.getElementById('bridge-visit').open||document.querySelector('#paulo-home')?.open||document.querySelector('#theatre-interior')?.open;
function render(){queued=false;if(interiorOpen())return;const start=performance.now();if(renderTerrain(start))return;g.setTransform(1,0,0,1,0,0);const wet=weather.rain>.3,atmosphere=lightingStyle==='refined'?atmosphereProfile(visualHour(),weather.cloud):null,shadow=atmosphere?solarShadow(visualHour(),weather.cloud):null;const signature=[w,h,cam.u,cam.v,cam.scale,roofOpen,techOpen,showRoutes,focusEnabled,quality,wet,shadow?.key||'classic'].join('|');
 let r,cells,lots,plazas,details,cdVisible;
 lastProps=0;
 if(groundCache?.signature===signature){
  ({r,cells,lots,plazas,details,cdVisible}=groundCache);lastDetails=groundCache.detailCount;g.imageSmoothingEnabled=false;g.drawImage(groundCanvas,0,0);groundHits++;
 }else{
 g.fillStyle='#839858';g.fillRect(0,0,w,h);worldTransform();r=viewRect(cam,w,h,32);cells=cellRange(r).filter(([x,y])=>chunkVisible(x,y));const res=cam.scale<.10?16:cam.scale<.18?24:quality==='economy'?(cam.scale>2.6?256:cam.scale>.52?128:cam.scale>.17?64:32):(cam.scale>2.6?512:cam.scale>.52?192:cam.scale>.17?96:32);
 for(const [x,y] of cells){const key=cellKey(x,y)+':'+res;const tile=tileCache(key,()=>terrainChunk(x,y,res));g.drawImage(tile,x*CHUNK,y*CHUNK,CHUNK+.15,CHUNK+.15)}
 const visible=visibleRoads(r); lots=city.query(r).filter(l=>{const [x,y]=screen(l.hx,l.hy),margin=25*cam.scale;return !landmarkExcludes(l.hx,l.hy)&&x>=-margin&&x<=w+margin&&y>=-margin&&y<=h+margin}); // one road geometry set, all distances in metres
 // Broad urban verges, then greenery. The streets preserve their real shapes.
 for(const road of visible){if(road.kind<1||road.bridge)continue;const a=road.points[0],d=Math.min(Math.hypot(a[0]-towns.Ceres[0],a[1]-towns.Ceres[1]),Math.hypot(a[0]-towns.Rialma[0],a[1]-towns.Rialma[1]));if(d<2050)stroke(road.points,widthOf(road.kind)+7,'#a8a58a')}
 for(const park of parks){if(park.some(([x,y])=>x>=r.x0&&x<=r.x1&&y>=r.y0&&y<=r.y1))fill(park,'#6f9251')}
 const civic=civicSpaces.filter(p=>p.x>=r.x0-80&&p.x<=r.x1+80&&p.y>=r.y0-80&&p.y<=r.y1+80);for(const p of civic)paintCivic(g,p,cam.scale);
 plazas=plazaPlans.filter(p=>p.x>=r.x0&&p.x<=r.x1&&p.y>=r.y0&&p.y<=r.y1);for(const p of plazas)paintPlaza(g,p,cam.scale);
 lastDetails=0;details=new Map();for(const lot of lots){paintLot(g,lot,cam.scale);const [sx,sy]=screen(lot.hx,lot.hy),level=detailLevel(cam.scale,sx,sy,w,h,focusEnabled);details.set(lot.id,quality==='economy'?Math.min(1,level):level);if(level===2&&quality!=='economy'){paintLotDetails(g,lot,level);lastDetails++}}
 const regular=visible.filter(t=>!t.bridge),streetPalette=road=>streetPalettes[districtStyle(...road.points[Math.floor(road.points.length/2)])];
 for(const road of regular){const wid=widthOf(road.kind);stroke(road.points,wid+4.4,streetPalette(road).verge)}
 for(const road of regular){const wid=widthOf(road.kind);stroke(road.points,wid+2.4,streetPalette(road).curb)}
 for(const road of regular){const wid=widthOf(road.kind);stroke(road.points,Math.max(wid,road.kind>=2?.67/cam.scale:.4/cam.scale),road.kind===0?(wet?'#77776e':'#858375'):(wet?streetPalette(road).wet:streetPalette(road).asphalt))}
 paintStreetDetails(g,r,cam.scale,quality);
 if(wet&&cam.scale>.9&&quality!=='economy')for(const road of regular.filter(t=>t.kind>=2))stroke(road.points,.22,'#9ab6b66b',[2,19]);
 if(cam.scale>.16){g.lineCap='butt';for(const road of regular.filter(t=>t.kind>=2))stroke(road.points,cam.scale>.6?.27:.52,streetPalette(road).line,[4.3,7.3]);g.lineCap='round'}
 // Banks and water above non-bridge roads; only tagged bridges cross water.
 stroke(extended,halfRiver*2+34,'#567d47');stroke(extended,halfRiver*2+15,'#89ad70');stroke(extended,halfRiver*2+5,'#bcbd86');stroke(extended,halfRiver*2,'#387d86');stroke(extended,halfRiver*2-8,'#64aeb1');stroke(extended,halfRiver*2-19,'#4d9ca4');stroke(extended,halfRiver*2-35,'#448d99');paintRiverBanks(g,r,cam.scale,quality);
 for(const road of visible.filter(t=>t.bridge)){if(cam.scale>=.36&&(road.id===484||road.id===8))continue;const wid=widthOf(road.kind);stroke(road.points,wid+7,'#324d51');stroke(road.points,wid+4.2,'#c6bba0');stroke(road.points,wid,'#707778');if(cam.scale>.16)stroke(road.points,.65,'#efe0ae',[5,8])}
 if(cam.scale>.5)for(const c of crosswalks)if(c.x>=r.x0&&c.x<=r.x1&&c.y>=r.y0&&c.y<=r.y1)paintCrosswalk(g,c,cam.scale,wet);
 // Continuous city and CD, sharing one metric coordinate system.
 for(const lot of lots)paintLotShadow(g,lot,cam.scale,shadow);for(const l of visibleLandmarks(r))paintLandmarkGround(g,l);
 cdVisible=visibleCD(r);
 if(r.x1>=ipeHouse.x-35&&r.x0<=ipeHouse.x+35&&r.y1>=ipeHouse.y-65&&r.y0<=ipeHouse.y+35)paintIpeGround(g,cam.scale);
 if(r.x1>=airport.x-240&&r.x0<=airport.x+240&&r.y1>=airport.y-370&&r.y0<=airport.y+100)paintAirport(g,cam.scale);
 if(theatreVisible(r))paintTheatreGround(g);if(techVisible(r))paintTechGround(g);if(secretVisible(r))paintSecret(g);
 if(cdVisible){stroke(access,14,'#d2bd8d');stroke(access,10,'#676e65');stroke(access,.7,'#f0d696',[5,6]);paintCDGround(g,cam.scale,roofOpen,showRoutes)}
 g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;
 if(groundCanvas.width!==w||groundCanvas.height!==h){groundCanvas.width=w;groundCanvas.height=h}
 groundG.drawImage(land,0,0);groundCache={signature,r,cells,lots,plazas,details,cdVisible,detailCount:lastDetails};groundBuilds++;
 }
 lastRect=r;
 drawCrossings(g,screen,cam.scale,r,bridgeTime,dayLight(),activeView==='bridge-night'||mysteries.ghostAge>=0);
 const tp=techTruckPose(tech);const live=[...(tp?[{...tp,x:tp.x-plot.x,y:tp.y-plot.y,z:0,kind:'truck',id:'tech-truck',layer:'actor',indoor:false}]:[]),...operationObjects(operation),...distributionObjects(distribution,wave),...residentObjects(life),...neighborhoodObjects(neighborhood).filter(o=>!visitorShow.active||visitorShow.age>=showDuration||o.kind!=='limousine'),...visitorShowObjects(visitorShow),...commuteObjects(routine),...[ghostObject(mysteries)].filter(Boolean),...(cdVisible?[...receivingObjects(receiving),...putawayObjects(putaway,receiving)]:[]),...(roofOpen&&cdVisible?[...workforce.objects,...managerObjects(manager,wave).filter(o=>o.id!=='manager-paulo'||managerAvailable(routine))]:[])];
 if(techVisible(r))drawTech(g,screen,cam.scale,tech,techOpen,w,h);if(secretVisible(r)){drawSecret(g,screen,cam.scale,tech.time,dayLight());drawPress(g,screen,cam.scale,pressScene)}
 if(cdVisible)drawCD(g,screen,cam.scale,roofOpen,cdImage,w,h,live,following?focusActor(operation):followingManager?managerPose(manager):null);
 const trees=[],regional=regionalDetail(cam.scale)==='regional';for(const [x,y] of cells){const key=cellKey(x,y)+(regional?':regional':':local');for(const t of cache(vegetation,key,()=>(regional?regionalTrees(x,y):treeCandidates(x,y)).filter(t=>!landmarkExcludes(t.x,t.y)&&!city.at(t.x,t.y,1.8)&&!ipeContains(t.x,t.y,5)&&!theatreContains(t.x,t.y,2)&&!techContains(t.x,t.y,6)&&!secretContains(t.x,t.y,3)&&!airportContains(t.x,t.y,8)&&!civicSpaces.some(p=>Math.abs(t.x-p.x)<p.w/2+2&&Math.abs(t.y-p.y)<p.d/2+2)),VLIMIT)){const sx=(t.px-cam.u)*cam.scale+w/2,sy=(t.py-cam.v)*cam.scale+h/2;if(sx<-30||sx>w+30||sy<-10||sy>h+35)continue;trees.push({t,sx,sy,kind:'tree'})}}
 visibleBuildings=[];
 for(const t of civicVegetation){if(landmarkExcludes(t.x,t.y))continue;const [sx,sy]=screen(t.x,t.y);if(sx>=-40&&sx<=w+40&&sy>=-10&&sy<=h+40)trees.push({kind:'tree',t,sx,sy})}
 if(cam.scale>.65&&(quality!=='economy'||cam.scale>=4))for(const o of civicFurniture){if(landmarkExcludes(o.x,o.y))continue;const [x,y]=screen(o.x,o.y);if(x>=-45&&x<=w+45&&y>=-30&&y<=h+45){trees.push({kind:'prop',o,sx:x,sy:y});lastProps++}}
 for(const p of plazas)for(const t of p.trees){const [sx,sy]=screen(t.x,t.y);trees.push({kind:'tree',t,sx,sy})}
 if(baseReady)for(const lot of lots){const [sx,sy]=screen(lot.hx,lot.hy),rect=spriteRect(lot,sx,sy,cam.scale);trees.push({kind:'building',lot,sx,sy,rect});const t=regional?null:yardTree(lot);if(t){const [x,y]=screen(t.x,t.y);trees.push({kind:'tree',t,sx:x,sy:y})}
  if(details.get(lot.id)===2){const plan=lotPlan(lot);for(const o of [...plan.props,...plan.fences]){const [x,y]=screen(o.x,o.y);if(x>=-30&&x<=w+30&&y>=-20&&y<=h+25){trees.push({kind:'prop',o,sx:x,sy:y});lastProps++}}}
 }const streetLamps=cam.scale>.25?lampsIn(r).filter(o=>!city.at(o.x,o.y,.4)&&!ipeContains(o.x,o.y,3)&&!theatreContains(o.x,o.y,1)&&!techContains(o.x,o.y,2)&&!airportContains(o.x,o.y,2)).map(o=>({o,p:screen(o.x,o.y)})).filter(({p:[x,y]})=>x>=-18&&x<=w+18&&y>=-12&&y<=h+65).sort((a,b)=>Math.hypot(a.p[0]-w/2,a.p[1]-h/2)-Math.hypot(b.p[0]-w/2,b.p[1]-h/2)).slice(0,quality==='economy'?100:180):[];if(cam.scale>.6)for(const {o,p:[x,y]} of streetLamps){trees.push({kind:'prop',o,sx:x,sy:y});lastProps++}
 for(const o of live.filter(x=>!x.indoor)){const [sx,sy]=screen(...cdWorld(o.x,o.y)),height=(o.z||0)*cam.scale*.866;if(sx>=-100&&sx<=w+100&&sy-height>=-100&&sy-height<=h+100){
   const hit=cam.scale>=.36&&bridgeAt(...cdWorld(o.x,o.y));
   const lift=hit?mapRise(hit.b,hit.d)*cam.scale*.866:0;
   trees.push({kind:'live',o,sx,lift,sy:o.kind==='visitor-performer'&&o.z>3?1e6:sy})
  }}
 if(ipeHouse.x>=r.x0-25&&ipeHouse.x<=r.x1+25&&ipeHouse.y>=r.y0-25&&ipeHouse.y<=r.y1+25){const [sx,sy]=screen(ipeHouse.x,ipeHouse.y);trees.push({kind:'ipe-house',sx,sy})}
 if(r.x1>=airport.x-220&&r.x0<=airport.x+220&&r.y1>=airport.y-110&&r.y0<=airport.y+110)drawAirportBuildings(g,screen,cam.scale,dayLight(),weather);
 const bp=boatPose(routine);if(bp.x>=r.x0-15&&bp.x<=r.x1+15&&bp.y>=r.y0-15&&bp.y<=r.y1+15)drawBoat(g,screen,cam.scale,routine,dayLight(),weather);
 if(theatreVisible(r)){const [sx,sy]=screen(theatre.x,theatre.y);trees.push({kind:'theatre',sx,sy})}
 for(const l of visibleLandmarks(r)){const [sx,sy]=screen(...landmarkCenter(l));trees.push({kind:'landmark',l,sx,sy})}
 trees.sort((a,b)=>a.sy-b.sy||a.sx-b.sx);
 for(const item of trees){g.globalAlpha=1;const {t,sx,sy}=item;if(item.kind==='landmark'){drawLandmark(g,screen,cam.scale,item.l,dayLight());continue}if(item.kind==='theatre'){drawTheatre(g,screen,cam.scale,dayLight());continue}if(item.kind==='ipe-house'){drawIpeHouse(g,screen,cam.scale,dayLight(),routine.people[0].status==='Em casa');continue}if(item.kind==='live'){g.save();if(item.lift)g.translate(0,-item.lift);if(item.o.ghost)g.globalAlpha=item.o.opacity;drawOperationObject(g,screen,cam.scale,item.o,w,h);g.restore();continue}if(item.kind==='prop'){if(item.o.kind==='lamp')drawStreetLamp(g,screen,cam.scale,item.o,dayLight());else drawCityProp(g,screen,cam.scale,item.o);continue}if(item.kind==='building'){drawBuilding(g,item.rect.page&&altReady?architectureAlt:architecture,item.rect);if(atmosphere&&(!item.rect.page||altReady))drawWindowLights(g,item.lot,item.rect,item.rect.page,atmosphere,cam.scale,quality);visibleBuildings.push(item);continue}const dw=t.size*cam.scale,dh=dw*38/32;g.globalAlpha=Math.min(1,dw*dw*.55);if(animate&&quality!=='economy'&&cam.scale>.55&&dw>3){g.save();g.translate(Math.round(sx),Math.round(sy));g.transform(1,0,treeSway(t,weather.time,weather.wind),1,0,0);g.drawImage(atlas[t.variant],Math.round(-dw*.5),Math.round(-dh*32/38),Math.max(1,Math.round(dw)),Math.max(1,Math.round(dh)));g.restore()}else g.drawImage(atlas[t.variant],Math.round(sx-dw*.5),Math.round(sy-dh*32/38),Math.max(1,Math.round(dw)),Math.max(1,Math.round(dh)))}g.globalAlpha=1;
 if(flightPose(routine).z<4)drawFlight(g,w,h,screen,cam.scale,routine,weather,dayLight());
 lights=cam.scale>.25?[...streetLamps.map(({o})=>lampLight(o)),...civicFurniture.filter(o=>o.kind==='lamp'&&o.x>=r.x0&&o.x<=r.x1&&o.y>=r.y0&&o.y<=r.y1).map(lampLight)]:[];if(cdVisible){for(const x of [-155,-80,0,80,155])for(const y of [-119,107]){const [wx,wy]=cdWorld(x,y);lights.push({x:wx,y:wy,z:4.8,radius:12})}}if(ipeHouse.x>=r.x0-20&&ipeHouse.x<=r.x1+20&&ipeHouse.y>=r.y0-20&&ipeHouse.y<=r.y1+20)lights.push({x:ipeHouse.x,y:ipeHouse.y-6,z:2.65,radius:5});
 compositor.paint(land,focusEnabled&&activeView!=='river'&&activeView!=='mystery-station'&&!activeView.startsWith('tech')&&!(activeView==='cd'&&roofOpen),cam.scale);drawLabels();if(following&&operation.stage<7){const a=focusActor(operation);label(a.name,...cdWorld(a.x,a.y-3),'active-operator')}drawWater(performance.now());draws++;lastRender=performance.now()-start;renderMean=renderMean?renderMean*.9+lastRender*.1:lastRender;lastWorldFrame=performance.now();
}
function label(text,x,y,kind=''){const [a,b]=screen(x,y);if(a<20||a>w-20||b<77||b>h-42)return;const node=document.createElement('span');node.className='place '+kind;node.textContent=text;node.style.top=(b/h*100)+'%';labels.append(node);const half=(node.offsetWidth+10)/(2*PIXEL);node.style.left=(clamp(a,half,w-half)/w*100)+'%'}
function syncMysteryMarkers(){for(const [id,point,seen,view] of [['marker-station',secret,stationSeen,'mystery-station'],['marker-river',legendPoint,legend.seen,'mystery-river']]){const el=document.getElementById(id),[x,y]=screen(point.x,point.y);const yy=y-(cam.scale>1?Math.min(16,cam.scale*4):0);el.hidden=activeView===view||x<18||x>w-18||yy<56||yy>h-70;el.textContent=seen?'✓':'?';el.classList.toggle('discovered',seen);el.style.left=x/w*100+'%';el.style.top=yy/h*100+'%'}}
function showStation(){stationSeen=true;const panel=document.querySelector('#building');panel.hidden=false;document.querySelector('#building-title').textContent='Estação 07 · sinal perdido';document.querySelector('#building-kind').textContent='Mistério descoberto!';document.querySelector('#building-size').textContent='O diário está datado de 07/07. A estação foi desativada há anos, mas a antena ainda emite três pulsos ao anoitecer. Quem a mantém ligada?';syncMysteryMarkers()}
function drawLabels(){labels.replaceChildren();if(terrainTarget&&cam.scale>.7){const l=mappedLandmarks.find(l=>terrainPlaces[l.id][2]===terrainTarget);if(l){const [x,y]=landmarkCenter(l);label(terrainTarget,x+22,y-22,'sector')}}if(activeView==='theatre')label('Teatro das Almas',theatre.x,theatre.y-17,'sector');syncMysteryMarkers();if(selectedLifeScene&&!visitorShow.active&&cam.scale>=4){const area=neighborhoodScenes.find(s=>s.id===selectedLifeScene);if(area&&!followLocal)label(area.name,area.x-6,area.y+6,'local-life');if(followLocal){const a=neighborhoodObjects(neighborhood).find(o=>o.id===followLocal);if(a){const [x,y]=cdWorld(a.x,a.y);label(a.name+' · '+a.status,x-(a.kind==='limousine'?7:2.5),y+(a.kind==='limousine'?7:2.5),'local-life-focus')}}}if(activeView.startsWith('tech')){const p=techManagerPose(tech);if(activeView==='tech-manager'&&cam.scale>3)label(techManager+' · '+p.activity,techPlot.x+p.x,techPlot.y+p.y,'manager-label');if(cam.scale<1.8)label('HORIZONTE TECH · 40.000 m²',techPlot.x,techPlot.y,'cd')}else if(cam.scale<.5)label('HORIZONTE TECH',techPlot.x,techPlot.y,'cd');if(cam.scale<.6||activeView==='airport')label('AERÓDROMO HORIZONTE · fictício',airport.x,airport.y,'sector');if(activeView==='river'){const b=boatPose(routine);label('Rio das Almas',b.x-5,b.y+5,'river')}if(activeView==='aircraft'){const p=flightPose(routine);label(p.phase,p.x-7-p.z*1.225,p.y+7+p.z*1.225,'sector')}if(cam.scale>1.2&&activeView==='ipe')label(ipeLabel,ipeHouse.x,ipeHouse.y-15,'ipe-label');if(cam.scale>1.2&&activeView==='camila-home')label('Casa da Camila',camilaHome.x,camilaHome.y-12,'ipe-label');if(cam.scale<.42){label('CERES',...towns.Ceres);label('RIALMA',...towns.Rialma);label('RIO DAS ALMAS',460,170,'river')}if(!roofOpen||activeView!=='cd')label('CD HORIZONTE · 40.000 m²',plot.x,plot.y,'cd');if(roofOpen&&activeView==='cd'&&cam.scale>1.1){const z=selectedZone?sectorById[selectedZone]:null;if(z)label(z.name,...cdWorld((z.x0+z.x1)/2,(z.y0+z.y1)/2),'sector')}if(roofOpen&&activeView==='cd'){const p=managerPose(manager);if(cam.scale>3&&managerAvailable(routine))label(managerName+' · Gerente',...cdWorld(p.x,p.y-2),'manager-label');if(managerHeat&&cam.scale>.3)for(const c of managerSnapshot(manager,wave).cells){const status=c.hold||c.paused?'critical':c.queued&&c.pick<3?'warning':'ok';label((cam.scale<2?c.name.replace('Picking de caixas ','Cx ').replace('Flow Rack ','FR '):c.name)+' · '+(c.hold?'Divergência':c.paused?'Pausada':c.queued+' fila'),...cdWorld(c.output.x,c.output.y),'cell-state '+status)}}if(roofOpen&&activeView==='cd'&&cam.scale>2.5&&selectedZone==='recebimento')for(const dock of receivingSnapshot(receiving).docks)label(dock.id+' · '+(dock.active?'Em operação':dock.paused?'Pausada':'Livre'),...cdWorld(dock.x,-82),'receiving-label');const m=[2,5,10,20,50,100,200,500,1000,2000].find(v=>v*cam.scale*PIXEL>=35)||2000;const el=document.querySelector('#scale');el.textContent=m+' m';el.style.setProperty('--bar',Math.round(m*cam.scale*PIXEL)+'px')}
function drawWater(t){if(mode3D||interiorOpen())return;wg.clearRect(0,0,w,h);if(animate&&cam.scale>=.055){const light=lightingStyle==='refined'?atmosphereProfile(visualHour(),weather.cloud):null;wg.fillStyle=light?.riverColor||'#bce0c7';for(const a of glints){const phase=(t/3600+a.phase)%1;if(phase>.55)continue;const [x,y]=screen(a.x,a.y);if(x<0||x>w||y<0||y>h)continue;wg.globalAlpha=Math.sin(phase/.55*Math.PI)*(light?.riverGlow??.48)*(focusEnabled?Math.max(.16,1-lensDistance(x,y,w,h)*.8):1);wg.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(a.size*cam.scale*(light&&weather.rain<.3?1.45:1))),light&&cam.scale>2&&light.twilight>.09?2:1)}wg.globalAlpha=1}if(cam.scale<.35){const a=focusActor(operation),[x,y]=screen(...cdWorld(a.x,a.y));if(x>=0&&x<=w&&y>=0&&y<=h){wg.fillStyle='#263b34';wg.fillRect(Math.round(x)-3,Math.round(y)-3,7,7);wg.fillStyle='#f2c76c';wg.fillRect(Math.round(x)-2,Math.round(y)-2,5,5)}}}
function request(){if(interiorOpen())return;if((!artReady&&!artFailed)||(!cdReady&&!cdFailed))return;if(!queued){queued=true;requestAnimationFrame(render)}}
function zoomScene(factor,x,y){if(!['river','aircraft'].includes(activeView))return zoomAt(cam,factor,x,y,w,h);const u=cam.u+(x-w/2)/cam.scale,v=cam.v+(y-h/2)/cam.scale,scale=clamp(cam.scale*factor,.022,activeView==='river'?112:28);return {u:u-(x-w/2)/scale,v:v-(y-h/2)/scale,scale}}
function cameraClamp(){const maxSpan=Math.max(w,h)/16000;cam.scale=clamp(cam.scale,Math.max(.022,maxSpan),selectedLifeScene==='ceres-visitor'?48:activeView==='river'?112:['aircraft','mystery-station'].includes(activeView)?28:12);const [x,y]=unproject(cam.u,cam.v);[cam.u,cam.v]=project(clamp(x,bounds[0]-2300,bounds[2]+2300),clamp(y,bounds[1]-2300,bounds[3]+2300))}
function syncPressCaption(){const caption=opEl('press-caption'),line=pressScene.inside&&cam.scale>=.75&&!mode3D?pressDialogue(pressScene):null;if(!line){caption.hidden=true;return}const speaker=opEl('press-caption-speaker'),words=opEl('press-caption-text');if(speaker.textContent!==line.speaker)speaker.textContent=line.speaker;if(words.textContent!==line.text)words.textContent=line.text;caption.hidden=false}
function aimFishing(){
 const boat=boatPose(routine),[u,v]=project(boat.x,boat.y);
 const {scale,offset,rise}=fishingFrame(routine.fishingTime,w,h);
 cam.u=u+offset;cam.v=v-rise+(h>w?Math.min(30,h*.06)/scale:0);cam.scale=scale;
}
function setView(view){if(visitorShow.active){if(visitorShow.age>=19.55&&visitorShow.age<showDuration)resumeVisitorRoute(neighborhood,visitorShowPose(visitorShow.age).car.distance);stopVisitorShow(visitorShow);ambience.silenceVisitorShow();opEl('visitor-controls').hidden=true;opEl('visitor-caption').hidden=true;visitorReturn=null}selectedLifeScene=null;followLocal=null;if(terrainPlaces[view]){const [x,y,name]=terrainPlaces[view];setView(view==='matriz-ceres'?'ceres':'rialma');[cam.u,cam.v]=project(x,y);cam.scale=Math.min(10,w/(view==='matriz-ceres'?69:60),h/77);cam.v-=5;terrainTarget=name;for(const btn of document.querySelectorAll('[data-view]'))btn.classList.toggle('selected',btn.dataset.view===view);request();return}if((mode3D||terrainPending)&&!['region','ceres','rialma','river'].includes(view))setTerrainMode(false);terrainTarget='';sceneReturn=rememberSceneReturn(sceneReturn,activeView,view,cam,{roofOpen,selectedZone});if(activeView==='mystery-station'&&view!=='mystery-station'){ambience.silencePress();pressScene.age=pressDuration;pressScene.inside=false;syncPressCaption()}if((activeView==='mystery-river'&&view!=='mystery-river')||(legend.age<legendDuration&&view!=='mystery-river')){legend.age=legendDuration;ambience.silenceLegend();opEl('legend-caption').hidden=true}if(activeView==='river'&&view!=='river'){ambience.silenceFishing();opEl('fishing-caption').hidden=true}if(view==='river'){ambience.silenceFishing();routine.boatTime=0;routine.fishingTime=0;routine.fishingNear=false;opEl('fishing-caption').hidden=true}scenicFollow=view==='aircraft'||view==='river';following=false;followingTruck=false;followingManager=false;opCollapsed=view!=='cd';syncOperation();activeView=view;document.querySelector('#scene-exit').hidden=!['aircraft','airport','ipe','camila-home','theatre','bridge-night'].includes(view);document.querySelector('#tech-controls').hidden=!view.startsWith('tech');document.querySelector('#fishing-controls').hidden=view!=='river';document.querySelector('#mystery-controls').hidden=view!=='mystery-river';document.querySelector('#press-controls').hidden=view!=='mystery-station';roofOpen=view==='cd';selectedZone=null;document.querySelector('#building').hidden=true;syncCD();const a=[-1490,-280],b=[1198.1,-258],p=plot;let box=view==='ceres'?[a[0]-85,a[1]-85,a[0]+85,a[1]+85]:view==='rialma'?[b[0]-85,b[1]-85,b[0]+85,b[1]+85]:view==='cd'?[p.x-219,p.y-135,p.x+181,p.y+135]:view==='tech'?[techPlot.x-155,techPlot.y-110,techPlot.x+155,techPlot.y+110]:view==='tech-detail'?[techPlot.x+42,techPlot.y-22,techPlot.x+79,techPlot.y-4]:view==='tech-pack'?[techPlot.x+96,techPlot.y-22,techPlot.x+116,techPlot.y-9]:view==='tech-storage'?[techPlot.x-89,techPlot.y-25,techPlot.x-46,techPlot.y-2]:view==='tech-dock'?[techPlot.x+100,techPlot.y-94,techPlot.x+151,techPlot.y-56]:view==='tech-manager'?[techPlot.x-30,techPlot.y+58,techPlot.x+25,techPlot.y+80]:view==='mystery-station'?[secret.x-12,secret.y-19,secret.x+18,secret.y+7]:view==='mystery-river'?[legendPoint.x-39,legendPoint.y-23,legendPoint.x+39,legendPoint.y+49]:view==='airport'?[airport.x-220,airport.y-140,airport.x+220,airport.y+100]:view==='river'?(()=>{const b=boatPose(routine);return[b.x-19,b.y-19,b.x+19,b.y+19]})():view==='aircraft'?(()=>{const p=flightPose(routine);return[p.x-35,p.y-35,p.x+35,p.y+35]})():view==='theatre'?[theatre.x-24,theatre.y-27,theatre.x+24,theatre.y+24]:view==='camila-home'?[camilaHome.x-20,camilaHome.y-20,camilaHome.x+20,camilaHome.y+20]:view==='ipe'?[ipeHouse.x-21,ipeHouse.y-25,ipeHouse.x+21,ipeHouse.y+16]:[bounds[0]+320,bounds[1]+300,bounds[2]-90,bounds[3]-260];cam=fit(box,w,h,Math.min(w*.06,40));if((view==='ceres'||view==='rialma')&&w<h*.8)cam.scale=Math.max(cam.scale,3);if(view==='region'&&w<h*.8){cam.scale=Math.max(cam.scale,.075);cam.u=-100;cam.v=210}if(view==='mystery-station'){cam.scale=Math.min(24,Math.min(w,h)/31);[cam.u,cam.v]=project(secret.x+5,secret.y-6)}if(view==='aircraft'||view==='river'){const p=view==='aircraft'?flightPose(routine):boatPose(routine);cam.scale=Math.min(28,Math.min(w,h)/(view==='aircraft'?24:16));cam.v-=(p.z||0)*.866}
 if(view==='river')aimFishing();
 if(view==='bridge-night'){
  // Start on the approach to the bridge, just before the truck enters the frame.
  mysteries.ghostNight=true;mysteries.ghostAge=6.8;
  [cam.u,cam.v]=project(ghostBridge.x,ghostBridge.y);
  cam.scale=Math.min(5,Math.min(w,h)/63);
 }
 cameraClamp();for(const btn of document.querySelectorAll('[data-view]'))btn.classList.toggle('selected',btn.dataset.view===view);if(['ipe','camila-home'].includes(view))dockUI?.open('locais');if(view==='mystery-station'){stationSeen=true;startPress(pressScene);stationIncident(mysteries,pressScene.plays);opEl('press-status').textContent=pressPhase(pressScene)}if(view!=='river'&&shouldIntroduceRiver(view,riverIntroduced)){riverIntroduced=true;showRiverHistory(view==='mystery-river')}else if(view==='mystery-river'){playLegend(legend);ambience.legendCue()}request()}
function exploreHomeArea(){if(!isHomeView(activeView))return;const nearby={...cam},cityView=homeCity(activeView);dockUI?.close();setView(cityView);cam=nearby;cameraClamp();request()}
function leaveScene(){if(!isSceneView(activeView))return false;const previous=sceneReturn;dockUI?.close();setView(previous?.view||'region');if(previous){cam={...previous.cam};roofOpen=previous.roofOpen;selectedZone=previous.selectedZone;cameraClamp();syncCD()}request();return true}
function resize(){const rect=root.getBoundingClientRect();w=Math.round(rect.width/PIXEL);h=Math.round(rect.height/PIXEL);land.width=water.width=weatherCanvas.width=w;land.height=water.height=weatherCanvas.height=h;if(!cam)setView('ceres');else request()}
const zonePicker=document.querySelector('#cd-zone');for(const s of sectors){const o=document.createElement('option');o.value=s.id;o.textContent=s.name;zonePicker.append(o)}
function syncCD(){dockUI?.context(activeView);const residential=isHomeView(activeView);document.querySelector('#scene-exit').hidden=!['aircraft','airport','ipe','camila-home','theatre','bridge-night'].includes(activeView);document.querySelector('#scene-exit-hint').hidden=residential||['theatre','bridge-night'].includes(activeView);document.querySelector('#enter-theatre').hidden=activeView!=='theatre';for(const id of ['scene-enter','scene-back','scene-explore'])document.querySelector('#'+id).hidden=!residential&&!(id==='scene-back'&&['theatre','bridge-night'].includes(activeView));document.querySelector('#home-tools').hidden=!['ipe','camila-home'].includes(activeView);document.querySelector('#cd-tools').hidden=activeView!=='cd';document.querySelector('#cd-roof').textContent=roofOpen?'Fechar telhado':'Abrir telhado';document.querySelector('#cd-roof').setAttribute('aria-pressed',String(!roofOpen));document.querySelector('#cd-routes').disabled=!roofOpen;document.querySelector('#cd-routes').setAttribute('aria-pressed',String(showRoutes&&roofOpen));zonePicker.value=selectedZone||''}
function focusSector(id){document.querySelector('#fishing-controls').hidden=true;scenicFollow=false;following=false;followingTruck=false;followingManager=false;syncOperation();if(!id){setView('cd');return}const z=sectorById[id];if(!z)return;roofOpen=true;activeView='cd';selectedZone=id;const a=cdWorld(z.x0-7,z.y0-7),b=cdWorld(z.x1+7,z.y1+7);cam=fit([...a,...b],w,h,Math.min(w*.10,45));cameraClamp();syncCD();request()}
zonePicker.onchange=()=>focusSector(zonePicker.value);
document.querySelector('#cd-roof').onclick=()=>{roofOpen=!roofOpen;syncCD();request()};
document.querySelector('#cd-routes').onclick=()=>{showRoutes=!showRoutes;syncCD();request()};
const pointer=new Map();let lastPinch=0,press=null,moved=false;function local(e){const r=root.getBoundingClientRect();return [(e.clientX-r.left)*w/r.width,(e.clientY-r.top)*h/r.height]}
land.addEventListener('pointerdown',e=>{land.setPointerCapture(e.pointerId);pointer.set(e.pointerId,local(e));if(pointer.size===1){press=local(e);moved=false}else moved=true;if(pointer.size===2){const [a,b]=[...pointer.values()];lastPinch=Math.hypot(a[0]-b[0],a[1]-b[1])}});
land.addEventListener('pointermove',e=>{if(!pointer.has(e.pointerId))return;const old=pointer.get(e.pointerId),p=local(e);if(press&&Math.hypot(p[0]-press[0],p[1]-press[1])>4)moved=true;pointer.set(e.pointerId,p);if(moved){scenicFollow=false;followLocal=null;}if(moved&&(following||followingTruck||followingManager)){following=false;followingTruck=false;followingManager=false;syncOperation()}if(pointer.size===1){cam.u-=(p[0]-old[0])/cam.scale;cam.v-=(p[1]-old[1])/cam.scale}else if(pointer.size===2){const [a,b]=[...pointer.values()],dist=Math.hypot(a[0]-b[0],a[1]-b[1]);if(lastPinch>4)cam=zoomScene(dist/lastPinch,(a[0]+b[0])/2,(a[1]+b[1])/2);lastPinch=dist}cameraClamp();request()});
land.addEventListener('pointerup',e=>{if((mode3D&&activeView!=='river')||moved||pointer.size!==1||visitorShow.active)return;const [x,y]=local(e);if(outsideSceneTap(activeView,x,y,w,h)){leaveScene();return}if(activeView==='river'||activeView==='bridge-night')return;if(cam.scale<.5)return;const [wx,wy]=unproject(cam.u+(x-w/2)/cam.scale,cam.v+(y-h/2)/cam.scale);if(['region','ceres','rialma'].includes(activeView)){
  // A tap on the elevated road projects north-west of its footprint.
  const hit=bridgeAt(wx,wy,3)||bridgeAt(wx+8,wy-8,3);
  if(hit){visitBridges(false,hit.b===newBridge?'nova':'old');return}
 }const [lx,ly]=cdLocal(wx,wy);const passingVisitor=visitorObject(neighborhood);if(passingVisitor&&Math.hypot(wx-passingVisitor.x,wy-passingVisitor.y)<5.5){beginVisitorVisit();return}if(isHomeView(activeView)){const onHouse=activeView==='ipe'?ipeContains(wx,wy,2):Math.hypot(wx-camilaHome.x,wy-camilaHome.y)<12;if(onHouse)document.querySelector('#enter-home').click();return}if(theatreContains(wx,wy,2)){if(activeView==='theatre')document.querySelector('#enter-theatre').click();else setView('theatre');return}if(secretContains(wx,wy,4)){if(activeView!=='mystery-station')setView('mystery-station');else showStation();return}if(techContains(wx,wy)&&!activeView.startsWith('tech')){setView('tech');return}if(airportContains(wx,wy)){setView('airport');return}if(ipeContains(wx,wy)){setView('ipe');return}if(inside(parcel,lx,ly)){if(activeView!=='cd'){setView('cd');return}if(!roofOpen){roofOpen=true;syncCD();request();return}const z=sectorAt(lx,ly);if(z){picked=null;selectedZone=z.id;syncCD();document.querySelector('#building').hidden=false;document.querySelector('#building-title').textContent=z.name;document.querySelector('#building-kind').textContent=Math.round((z.x1-z.x0)*(z.y1-z.y0)).toLocaleString('pt-BR')+' m² · setor';document.querySelector('#building-size').textContent=z.desc;request()}else document.querySelector('#building').hidden=true;return}let hit=null;for(let i=visibleBuildings.length-1;i>=0;i--){const a=visibleBuildings[i],[bx,by,bw,bh]=a.rect.dst;if(x>=bx&&x<=bx+bw&&y>=by&&y<=by+bh){hit=a.lot;break}}if(!hit){const [wx,wy]=unproject(cam.u+(x-w/2)/cam.scale,cam.v+(y-h/2)/cam.scale);hit=city.at(wx,wy)}if(hit&&camilaLot&&hit.id===camilaLot.id){setView('camila-home');return}if(hit){picked=hit;const panel=document.querySelector('#building');panel.hidden=false;document.querySelector('#building-title').textContent=styles[hit.style].name;document.querySelector('#building-kind').textContent=hit.kind+' · lote '+(hit.id+1);document.querySelector('#building-size').textContent=styles[hit.style].w+' × '+styles[hit.style].d+' m · acesso viário conectado';}else document.querySelector('#building').hidden=true});
document.querySelector('#building-close').onclick=()=>{document.querySelector('#building').hidden=true};
document.querySelector('#scene-enter').onclick=()=>document.querySelector('#enter-home').click();document.querySelector('#scene-back').onclick=()=>leaveScene();document.querySelector('#scene-explore').onclick=exploreHomeArea;
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!interiorOpen()&&!document.querySelector('#river-history').open){if(mode3D||terrainPending)setTerrainMode(false);else leaveScene()}});
for(const type of ['pointerup','pointercancel','lostpointercapture'])land.addEventListener(type,e=>pointer.delete(e.pointerId));
land.addEventListener('wheel',e=>{e.preventDefault();scenicFollow=false;followLocal=null;following=false;followingTruck=false;followingManager=false;syncOperation();const [x,y]=local(e);cam=zoomScene(Math.exp(-e.deltaY*.0015),x,y);cameraClamp();request()},{passive:false});
function showRiverHistory(replay=false){const d=document.querySelector('#river-history');if(d.open)return;playLegendAfterReading=replay;if(replay||legend.age<legendDuration){legend.age=legendDuration;ambience.silenceLegend();opEl('legend-caption').hidden=true}dockUI?.close();d.showModal()}
const riverHistoryDialog=document.querySelector('#river-history');
for(const b of document.querySelectorAll('[data-river-history]'))b.onclick=()=>showRiverHistory(false);
document.querySelector('#river-history-continue').onclick=()=>riverHistoryDialog.close();
document.querySelector('#river-history-close').onclick=()=>riverHistoryDialog.close();
riverHistoryDialog.addEventListener('close',()=>{if(playLegendAfterReading&&activeView==='mystery-river'){playLegend(legend);ambience.legendCue()}playLegendAfterReading=false;request()});
document.querySelector('#press-replay').onclick=()=>{unlockSound();ambience.silencePress();startPress(pressScene);syncPressCaption();request()};
document.querySelector('#legend-replay').onclick=()=>{unlockSound();playLegend(legend);ambience.legendCue();opEl('legend-caption').hidden=true;request()};
const homeUI=mountPauloHome({getView:()=>activeView,getNight:()=>homeNight(life.hour,dayMode)});
mountTheatre({getNight:()=>homeNight(life.hour,dayMode),onExit:request});
document.querySelector('#paulo-home').addEventListener('close',request);
document.querySelector('#fishing-back').onclick=leaveScene;
document.querySelector('#fishing-replay').onclick=()=>{unlockSound();scenicFollow=true;startEgg();ambience.silenceFishing();routine.boatTime=0;routine.fishingTime=0;routine.fishingNear=false;aimFishing();opEl('fishing-caption').hidden=true;request()};
const discover=mountDiscoveries(document.querySelector('#egg-list'));
let bridgeTime=0;
const midnightVisit={seconds:0,shown:false};
const bridgeVisit=mountBridgeVisit({discover,onReturn:request,showMap:view=>{
 setView('ceres');
 const [x,y]=view==='nova'?[87,-431]:[95.5,-507.5];
 [cam.u,cam.v]=project(x,y);cam.scale=Math.min(7,w/103,h/104);cam.v-=4;cameraClamp();
}});
function visitBridges(past,initialView='old'){
 dockUI?.close();
 ambience.silenceFishing();ambience.silencePress();ambience.silenceLegend();
 if(visitorShow.active)setView('ceres');
 if(past)midnightVisit.shown=true;
 bridgeVisit.open(past,dayLight()<.3,initialView);
}
document.getElementById('view-bridges').onclick=()=>visitBridges(false);
document.querySelector('[data-egg="bridge-past"]').onclick=()=>visitBridges(true);
function startEgg(){
 if(!animate)opEl('anim').click();
}
document.querySelector('[data-egg="ceres-visitor"]').onclick=()=>{startEgg();beginVisitorVisit()};
for(const b of document.querySelectorAll('[data-view]'))b.addEventListener('click',()=>{
 if(b.dataset.egg)startEgg();
 setView(b.dataset.view);
});
document.querySelector('#marker-station').onclick=()=>{dockUI?.close();setView('mystery-station')};document.querySelector('#marker-river').onclick=()=>{dockUI?.close();setView('mystery-river')};
for(const [id,factor] of [['in',1.4],['out',1/1.4]])document.querySelector('#'+id).onclick=()=>{scenicFollow=false;following=false;followingTruck=false;followingManager=false;syncOperation();cam=zoomScene(factor,w/2,h/2);cameraClamp();request()};
document.querySelector('#home').onclick=()=>setView('region');
document.querySelector('#anim').onclick=e=>{animate=!animate;e.currentTarget.setAttribute('aria-pressed',String(animate));drawWater(performance.now())};
document.querySelector('#info').onclick=()=>document.querySelector('#panel').hidden=!document.querySelector('#panel').hidden;
document.querySelector('#close').onclick=()=>document.querySelector('#panel').hidden=true;
const opEl=id=>document.querySelector('#'+id);
opEl('focus-toggle').onclick=()=>{focusEnabled=!focusEnabled;opEl('focus-toggle').setAttribute('aria-pressed',String(focusEnabled));request()};
opEl('op-toggle').onclick=()=>{opCollapsed=!opCollapsed;syncOperation()};

function syncOperation(){opEl('operation').classList.toggle('collapsed',opCollapsed);opEl('op-toggle').setAttribute('aria-expanded',String(!opCollapsed));opEl('op-toggle').textContent=opCollapsed?'Operação +':'−';const s=operationSnapshot(operation);opEl('op-stage').textContent=s.stageName;opEl('op-person').textContent=s.operator;opEl('op-label').textContent=s.stage===8?'12 caixas entregues · HZ-001':s.label;opEl('op-count').textContent=s.stock.market+' / '+s.quantity+' entregues';opEl('op-progress').value=s.time/s.duration;opEl('op-play').textContent=running?'Ⅱ Pausar':s.blocked?'Bloqueado':'▶ Retomar';opEl('op-follow').setAttribute('aria-pressed',String(following||followingTruck||followingManager));opEl('op-follow').textContent=following||followingTruck||followingManager?'Parar câmera':'Acompanhar piloto';opEl('op-speed').textContent=speed+'×';opEl('op-ledger').textContent='Conferidas '+s.checked+'/'+s.quantity+' · '+(s.dispatched?'Despachado':s.released?'Liberado':'Em processo');}
function followTruckNow(){const a=distributionObjects(distribution,wave).find(o=>o.kind==='truck');if(!a)return;[cam.u,cam.v]=project(...cdWorld(a.x,a.y));cam.scale=5;cameraClamp()}
function followNow(){const a=focusActor(operation),[x,y]=cdWorld(a.x,a.y),[u,v]=project(x,y);cam.u=u;cam.v=v;cam.scale=operation.stage<7?10:5.8;cameraClamp();roofOpen=true;selectedZone=null;activeView=operation.stage>=7?'delivery':'cd';for(const b of document.querySelectorAll('[data-view]'))b.classList.toggle('selected',b.dataset.view===activeView);syncCD()}
opEl('op-play').onclick=()=>{if(!operation.blocked)running=!running;lastEnvironment=performance.now();syncOperation();request()};
opEl('op-speed').onclick=()=>{const rates=[1,4,8,16,32];speed=rates[(rates.indexOf(speed)+1)%rates.length];syncOperation()};
opEl('op-follow').onclick=()=>{if(followingTruck||followingManager){followingTruck=false;followingManager=false;syncOperation();request();return}following=!following;if(following){opCollapsed=false;if(speed>4)speed=4;followNow()}syncOperation();request()};
function resetScenario(){if(visitorShow.active){stopVisitorShow(visitorShow);ambience.silenceVisitorShow();opEl('visitor-controls').hidden=true;opEl('visitor-caption').hidden=true;visitorReturn=null}neighborhood=seedNeighborhood(createNeighborhood());selectedLifeScene=null;followLocal=null;tech=createTech();workClock=0;manager=createManager();receiving=createReceiving();putaway=createPutaway();followingManager=false;wave=createWave();distribution=createDistribution();life=createCityLife();routine=createRoutine();advanceCity(life,0,distribution,wave);workforce=smartWorkforce(wave);operation=createOperation();running=true;lastEnvironment=performance.now();syncOperation();syncWave();request()}
opEl('op-reset').onclick=()=>{resetScenario();setView('cd')};
opEl('weather-mode').onchange=e=>{weather.mode=e.target.value};
opEl('environment-toggle').onclick=()=>{const n=opEl('environment-controls');n.hidden=!n.hidden;opEl('environment-toggle').setAttribute('aria-expanded',String(!n.hidden))};
opEl('quality-mode').onchange=e=>{requestedQuality=e.target.value;quality=requestedQuality;qualityStreak=0;groundCache=null;request()};
opEl('workforce-toggle').onclick=()=>{const list=opEl('workforce-list');list.hidden=!list.hidden;opEl('workforce-toggle').setAttribute('aria-expanded',String(!list.hidden));lastRoster=0};
let wavePointer=false;document.querySelector('#wave-content').addEventListener('pointerdown',()=>{wavePointer=true});window.addEventListener('pointerup',()=>{wavePointer=false});window.addEventListener('pointercancel',()=>{wavePointer=false});let waveTab='orders';const tabs=['receiving','putaway','orders','stock','events','manager','supervisor','network','study','closeout'];
opEl('day-mode').onchange=e=>{dayMode=e.target.value;groundCache=null;request();syncNeighborhoodPanel()};
opEl('lighting-style').onchange=e=>{lightingStyle=e.target.value;groundCache=null;request()};
// All scenes share automatic audio; browser policy may require the first real gesture.
let soundUnlocked=false;
function unlockSound(){if(ambience.audible)return;try{if(!ambience.start())return}catch{return}
 if(!soundUnlocked){soundUnlocked=true;if(visitorShow.active){request()}else if(activeView==='mystery-station'){if(pressScene.age>=pressDuration)startPress(pressScene);request()}else if(activeView==='mystery-river'&&!riverHistoryDialog.open){playLegend(legend);ambience.legendCue();request()}}
}
function gestureSound(e){if(e.isTrusted)unlockSound()}
for(const event of ['pointerdown','pointerup','touchend','click','keydown'])document.addEventListener(event,gestureSound,{capture:true,passive:true});
const visualHour=()=>activeView==='bridge-night'?2:visitorShow.active?12:activeView==='mystery-river'?22:(({dawn:6.15,day:12,dusk:18.15,night:22,zero:0,midnight:2})[dayMode]??life.hour);
const dayLight=()=>activeView==='bridge-night'?0:visitorShow.active?1:activeView==='mystery-river'||['night','midnight','zero'].includes(dayMode)?0:dayMode==='day'?1:daylight(visualHour());
const clock=()=>String(Math.floor(life.hour)).padStart(2,'0')+':'+String(Math.floor(life.hour%1*60)).padStart(2,'0');
const row=(title,...lines)=>{const d=makeEl('div','','wave-lot');d.append(makeEl('strong',title),...lines.map(s=>makeEl('span',s)));return d};

const makeEl=(tag,text,cls)=>{const el=document.createElement(tag);el.textContent=text;if(cls)el.className=cls;return el};
function syncWave(){
 const s=waveSnapshot(wave),panel=opEl('wave-content'),offset=panel.scrollTop;
 opEl('wave-clock').textContent='Onda HZ · '+(s.finished?'separação concluída · '+distribution.phase:Math.floor(s.time/60)+' min '+Math.floor(s.time%60)+' s simulados');
 opEl('wave-metrics').replaceChildren(...[['Na fila',s.queued],['Em processo',s.active],['Liberados',s.checked+'/'+s.orders.length],['Caixas no picking',s.stock.pick],['Reposições',s.replenishments],['Caixas em quarentena',s.stock.quarantine]].map(([label,value])=>{const d=makeEl('div','');d.append(makeEl('strong',String(value)),makeEl('span',label));return d}));
 for(const key of tabs)opEl('wave-'+key+'-tab').setAttribute('aria-pressed',String(key===waveTab));
 opEl('putaway-controls').hidden=waveTab!=='putaway';opEl('closeout-controls').hidden=waveTab!=='closeout';opEl('receiving-controls').hidden=waveTab!=='receiving';opEl('manager-controls').hidden=waveTab!=='manager';opEl('supervisor-controls').hidden=waveTab!=='supervisor';opEl('network-controls').hidden=waveTab!=='network';opEl('study-controls').hidden=waveTab!=='study';
 let rows=[];
 if(waveTab==='orders'){rows=s.orders.slice().sort((a,b)=>Number(b.status==='conferindo'||b.status==='separando'||b.status==='reservado')-Number(a.status==='conferindo'||a.status==='separando'||a.status==='reservado')||a.id.localeCompare(b.id)).map(o=>{const d=makeEl('div','','wave-row');const status=o.status==='fila'&&o.arrival>s.time?'Programado':o.status;d.append(makeEl('b',o.id+' · '+skuCatalog.find(k=>k.sku===o.sku).name),makeEl('em',status,status==='liberado'?'ok':''),makeEl('small',o.qty+' caixas · '+(o.lot||'Lote a reservar')),makeEl('small',o.priority==='urgente'?'Urgente':'Normal',o.priority==='urgente'?'urgent':''));return d})}
 else if(waveTab==='stock'){rows=s.cells.flatMap(c=>c.lots.map(l=>{const d=makeEl('div','','wave-lot');d.append(makeEl('strong',l.id+' · '+l.quality),makeEl('span','Validade '+l.expiry+' · picking '+l.pick+' · reserva '+l.reserve+' · reservado '+l.reserved),makeEl('span','Em operação '+(l.picking+l.replenishing)+' · buffer '+l.staged+' · transporte '+((l.cart||0)+(l.truck||0))+' · mercado '+(l.market||0)+' · vendido '+(l.sold||0)+' · total '+l.initial));return d}))}
 else if(waveTab==='manager'){rows=managerRows();}
 else if(waveTab==='receiving'){rows=receivingRows();}
 else if(waveTab==='putaway'){rows=putawayRows();}
 else if(waveTab==='closeout'){rows=closeoutRows();}
 else if(waveTab==='supervisor'){
 const m=supervisorMetrics(wave),c=opEl('sup-cell'),o=opEl('sup-order');
 if(c.options.length!==wave.cells.length)c.replaceChildren(...wave.cells.map(x=>new Option(x.id,x.id)));
 if(o.options.length!==wave.orders.length){const selected=o.value;o.replaceChildren(...wave.orders.map(x=>new Option(x.id,x.id)));if(selected)o.value=selected}
 opEl('sup-threshold').value=String(wave.supervisor.threshold);opEl('sup-auto').textContent=wave.supervisor.auto?'Suspender novas tarefas':'Retomar novas tarefas';opEl('sup-cell-toggle').textContent=wave.supervisor.pausedCells.includes(c.value)?'Retomar célula':'Pausar célula';
 rows=[row('Indicadores do turno',m.rate.toFixed(1)+' caixas/h · '+m.released+' pedidos conferidos','Fila média '+m.avgQueue.toFixed(1)+' s · ciclo até buffer '+m.avgCycle.toFixed(1)+' s','Células ocupadas '+Math.round(m.utilization*100)+'% · '+m.paused+' pausadas · '+m.divergences+' divergências'),row('Células',wave.cells.map(c=>c.id+': '+(wave.supervisor.pausedCells.includes(c.id)?'pausa':c.active?'ocupada':'livre')).join(' · ')),...wave.supervisor.audit.slice().reverse().map(a=>row(a.msg,Math.round(a.time)+' s'))];
 }else if(waveTab==='network'){
 const d=distributionSnapshot(distribution),l=lifeSnapshot(life),k=economyLedger(distribution,wave);const money=n=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
 rows=[row('Economia simulada',money(k.revenue)+' vendas · '+money(k.transport+k.handling)+' custos estimados',money(k.net)+' resultado estimado · '+(k.fillRate*100).toFixed(0)+'% da procura atendida',k.km.toFixed(1)+' km de viagens entregues (ida e volta estimadas) · premissas fictícias: R$35/caixa, R$4,50/km, R$1,20/caixa recebida'),row('Turnos e deslocamentos',...routine.people.map(p=>p.id==='paulo'?'Paulo · '+p.status:'Leandro · '+p.status)),row('Expedição · '+d.phase,d.delivered+' caixas recebidas · '+d.sold+' vendidas · '+d.reorders+' novas ordens',d.active?'Destino atual: '+d.active:'Caminhão no CD'),...d.stores.map((m,i)=>{const p=replenishmentStatus(distribution,wave,i);return row(m.name,skuCatalog[i].name+' · estoque '+p.stock+' · recebido '+m.received+' · vendido '+m.sold,'Demanda não atendida acumulada '+p.lost+' · ponto de pedido '+p.point+' · alvo '+p.target+' · reposição em curso '+p.pending+' caixas',p.shortage?'Sem lote livre suficiente no picking':p.batches?'Reposição sugerida: '+p.batches*3+' caixas':'Cobertura acompanhada')}),row('Moradores · dia '+(l.day+1)+' · '+clock(),l.population+' moradores · '+l.walking+' andando · '+l.visits+' visitas · '+l.shopping+' compras'),...l.people.map(p=>row(p.name,p.status+' · '+p.store,'Residência '+p.home))];
 }else if(waveTab==='study'){
 rows=studyRows();
 }else{rows=s.events.slice().reverse().map(e=>{const d=makeEl('div','','wave-lot');d.append(makeEl('strong',e.type+' · '+e.order),makeEl('span',Math.round(e.time)+'s · '+e.cell+' · '+e.lot));return d})}
 if(['supervisor','receiving','manager','events'].includes(waveTab)){const clues=[];if(mysteries.stationVisits){const c=row('Doca 07 · '+(mysteries.stationPending?'Conferência manual pendente':'Conferência manual registrada'),'Etiqueta: Conhecimento – Não violar','Registro reservado · '+mysteries.stationVisits+' ocorrência(s) · sem movimentação de estoque');c.classList.add('mystery-wms');if(mysteries.stationPending){const btn=makeEl('button','Conferir manualmente');btn.type='button';btn.onclick=()=>{confirmStation(mysteries);syncWave()};c.append(btn)}clues.push(c)}if(mysteries.ghostReport){const c=row('BR-153 · veículo não identificado','Registro de passagem na madrugada · nenhuma OT vinculada','Sinal perdido antes das docas de entrada');c.classList.add('mystery-wms');clues.push(c)}rows.unshift(...clues)}
 panel.replaceChildren(...rows);panel.scrollTop=offset;
}

const studyFields=['orders','lines','units','pickers','checkers','packers','totes','arrivalGap','returnSeconds','recountEvery','regroupSeconds','sortSeconds'];
let labCache=null,labKey='';
const minutes=n=>(n/60).toFixed(1)+' min';
function studyRows(){
 const input=Object.fromEntries(studyFields.map(k=>[k,opEl('study-'+k).value===''?labDefaults[k]:Number(opEl('study-'+k).value)])),key=JSON.stringify(input);
 if(key!==labKey){labKey=key;labCache=compareFlow(input)}
 const {traditional:a,intermediate:b,percent,effortSavings}=labCache,health=liveProcessMetrics(wave);
 opEl('wave-clock').textContent='Laboratório · comparação de métodos · cenário hipotético';
 opEl('wave-metrics').replaceChildren(...[['Pedidos iguais',a.done],['Unidades de picking',a.units],['Tempo AS-IS',minutes(a.makespan)],['Tempo TO-BE',minutes(b.makespan)],['Variação de prazo',(percent>=0?'−':'+')+Math.abs(percent).toFixed(1)+'%'],['Recontagens por cenário',a.recounts]].map(([label,value])=>{const d=makeEl('div','');d.append(makeEl('strong',String(value)),makeEl('span',label));return d}));
 const rows=[row('Mesmo trabalho, dois métodos','Caixa final (AS-IS) versus caixa retornável segregada por SKU (TO-BE). Mesmas chegadas, volumes, equipe, leituras e recontagens.','A unidade de picking pode representar a caixinha de 6 esmaltes; não equivale a seis leituras individuais.')];
 const comparison=makeEl('div','','lab-compare');
 for(const [title,s,cls] of [['AS-IS · caixa final',a,'baseline'],['TO-BE · caixa retornável',b,'proposed']]){
  const d=makeEl('section','','lab-method '+cls);d.append(makeEl('strong',title),makeEl('b',minutes(s.makespan)),makeEl('span',s.throughput.toFixed(1)+' pedidos/h'),makeEl('span','P90 do pedido: '+minutes(s.p90)),makeEl('span',(s.workSeconds/3600).toFixed(2)+' horas-pessoa'),makeEl('span',s.touches+' manuseios estimados'));
  const meter=makeEl('div','','lab-meter'),fill=makeEl('i','');fill.style.width=(100*s.makespan/Math.max(a.makespan,b.makespan))+'%';meter.append(fill);d.append(meter);comparison.append(d);
 }
 rows.push(comparison,row('Conferência independente',a.scans+' leituras de SKU equivalentes em ambos · '+a.walk+' m estimados de caminhada por cenário','O conferente conta todas as unidades e reconta os pedidos programados; somente depois libera para fechar. Não altera o WMS principal.'));
 for(let i=0;i<3;i++){const x=a.stages[i],y=b.stages[i],d=row(x.name,'AS-IS: '+Math.round(x.utilization*100)+'% ocupado · '+x.peakQueue+' em pico de fila · '+minutes(x.averageWait)+' de espera média','TO-BE: '+Math.round(y.utilization*100)+'% ocupado · '+y.peakQueue+' em pico de fila · '+minutes(y.averageWait)+' de espera média');d.classList.add('lab-stage');for(const [s,cls] of [[x,'baseline'],[y,'proposed']]){const meter=makeEl('div','','lab-meter '+cls),fill=makeEl('i','');fill.style.width=(100*s.utilization)+'%';meter.append(fill);d.append(meter)}rows.push(d)}
 rows.push(row('Caixas retornáveis',b.totes.peak+'/'+b.parameters.totes+' simultaneamente em uso · '+b.totes.returned+' retornos · '+b.totes.free+' disponíveis após retorno final',minutes(b.totes.blockedWorkerSeconds)+' de tempo-pessoa bloqueado por falta de caixa.'));
 const advice=b.totes.blockedWorkerSeconds>0?'Teste mais caixas retornáveis antes de aumentar a equipe.':b.bottleneck==='Conferência cega'?'Teste um conferente adicional e compare as filas.':b.bottleneck==='Separação'?'Teste o balanceamento da separação, sem mudar a conferência.':'Teste capacidade adicional de fechamento.';
 rows.push(row('Hipótese de melhoria',percent>=0?'Prazo simulado '+percent.toFixed(1)+'% menor.':'Prazo simulado '+Math.abs(percent).toFixed(1)+'% maior.',Math.abs(effortSavings/3600).toFixed(2)+' horas-pessoa '+(effortSavings>=0?'a menos':'a mais')+' · gargalo por ocupação: '+a.bottleneck+' → '+b.bottleneck,advice));
 const timeline=makeEl('div','','lab-timeline');timeline.append(makeEl('strong','Sequência dos primeiros seis pedidos · barra em escala comum'),makeEl('span','Separação / conferência / fechamento; espaços representam espera.'));
 for(const [s,cls] of [[a,'baseline'],[b,'proposed']]){timeline.append(makeEl('b',cls==='baseline'?'AS-IS':'TO-BE'));for(const o of s.orders.slice(0,6)){const line=makeEl('div','','lab-time-row');line.append(makeEl('span','P'+o.id));const track=makeEl('div','','lab-time-track');for(let i=0;i<o.steps.length;i++){const x=o.steps[i],bar=makeEl('i','','lab-task task-'+i);bar.style.left=(100*x.start/Math.max(a.makespan,b.makespan))+'%';bar.style.width=(100*(x.end-x.start)/Math.max(a.makespan,b.makespan))+'%';bar.title=x.stage+' · '+minutes(x.start)+'–'+minutes(x.end);track.append(bar)}line.append(track);timeline.append(line)}}
 rows.push(timeline,row('Premissas de tempo','3 s retirada/unidade · 1 s contagem/unidade · 2 s leitura/SKU · 1,2 s transferência/unidade · 18 m por pedido a 1,2 m/s · fechamento 18 s/pedido · recontagem extra 30 s.','Manuseios são proxies (4 vs 2 por unidade); retorno da caixa não consome um trabalhador no modelo. Sem medição real ou promessa de ganho.'));
 rows.push(row('Operação atual · leitura do WMS',health.queued+' em fila · '+health.buffer+' aguardando coleta · '+health.holds+' divergências','Dados observados no motor do CD; não são resultados do laboratório.'));
 for(const c of health.cells){const d=row(c.sku+' · '+c.reason,c.queued+' pedidos em fila · '+Math.round(c.oldest)+' s de espera máxima · '+c.buffer+' aguardando coleta',c.p90===null?'Nenhum pedido conferido':'P90 observado até conferência: '+minutes(c.p90),'Picking '+c.pick+' · reserva livre '+c.reserve+' · quarentena '+c.quarantine);d.classList.add('manager-card',c.holds?'critical':c.queued?'warning':'info');const btn=makeEl('button','Localizar célula');btn.onclick=()=>showCell(managerSnapshot(manager,wave,distribution).cells.find(x=>x.id===c.id));d.append(btn);rows.push(d)}
 return rows;
}

function centerCD(x,y,scale){[cam.u,cam.v]=project(...cdWorld(x,y));cam.scale=scale;cameraClamp();request()}
function followManagerNow(){const car=commuteObjects(routine).find(o=>o.id==='commute-paulo');const p=managerPose(manager);const point=car?cdWorld(car.x,car.y):managerAvailable(routine)?cdWorld(p.x,p.y):[ipeHouse.x,ipeHouse.y];[cam.u,cam.v]=project(...point);cam.scale=car?6:10;cameraClamp()}
function showCell(c){setView('cd');centerCD(c.output.x,c.output.y,8);opEl('wave-panel').hidden=true}
function focusReceivingDock(id){const l=receivingLanes.find(x=>x.id===id);setView('cd');selectedZone='recebimento';centerCD(l.x,-76,9);syncCD();opEl('wave-panel').hidden=true}
function receivingRows(){
 const m=receivingSnapshot(receiving),rows=[];
 opEl('wave-clock').textContent='Recebimento · '+Math.floor(m.time/60)+' min '+Math.floor(m.time%60)+' s simulados';
 opEl('wave-metrics').replaceChildren(...[['Agendados',m.planned],['Em fila',m.queued],['Docas ocupadas',m.active+'/3'],['Conferidos',m.checked+'/'+m.planned],['Liberadas · caixas',m.free],['Quarentena · caixas',m.quarantine]].map(([label,value])=>{const d=makeEl('div','');d.append(makeEl('strong',String(value)),makeEl('span',label));return d}));
 const card=(title,detail,status='info')=>{const d=row(title,...detail);d.classList.add('manager-card',status);return d};
 const btn=(d,title,fn)=>{const b=makeEl('button',title);b.type='button';b.onclick=fn;d.append(b)};
 rows.push(card('Recebimento · agenda de 6 veículos',[m.departed+' veículos liberados · '+m.received+' paletes recebidos','3 docas de treinamento em paralelo; 12 caixas por palete. Saldo segregado da onda de saída até a armazenagem.']));
 for(const d of m.docks){const o=m.appointments.find(x=>x.id===d.active),r=card(d.id+' · '+(o?o.status:d.paused?'Novas entradas suspensas':'Doca livre'),[d.queue+' na fila'+(o?' · '+o.id+' · '+o.carrier:''),d.paused?'Suspensão não interrompe a descarga em curso.':'Novos agendamentos autorizados.'],d.paused?'warning':o?'rec-queued':'rec-ok');btn(r,'Ver '+d.id,()=>focusReceivingDock(d.id));btn(r,d.paused?'Retomar '+d.id:'Pausar novas entradas '+d.id,()=>{receivingCommand(receiving,'pause',d.id);opEl('receiving-feedback').textContent='Decisão registrada por '+managerName;syncWave();request()});rows.push(r)}
 rows.push(card('Manifestos e rastreabilidade',['Cada lote tem seu próprio endereço de entrada e situação de qualidade.']));
 for(const o of m.appointments){const r=card(o.id+' · '+o.product,[o.dock+' · '+o.carrier+' · '+o.pallet+' · '+o.qty+' caixas','Lote '+o.lot+' · validade '+o.expiry,'Status: '+o.status+(o.address?' · '+o.address:'')+' · fila '+Math.round(o.wait)+' s'],o.receivedAt!==null?(o.approved?'rec-ok':'rec-hold'):'rec-queued');rows.push(r)}
 rows.push(card('Decisões da gerência',[m.audit.length?m.audit.length+' registros':'Nenhuma decisão registrada.']),...m.audit.slice(0,8).map(a=>row(a.msg,a.actor+' · '+Math.round(a.time)+' s')),card('Eventos de entrada',['Últimos eventos registrados pelo motor de recebimento.']),...m.events.map(e=>row(e.id+' · '+e.msg,Math.round(e.time)+' s')));
 return rows
}
function putawayRows(){
 const m=putawaySnapshot(putaway,receiving,wave),rows=[];
 opEl('wave-clock').textContent='Armazenagem · '+Math.floor(m.time/60)+' min simulados';
 opEl('wave-metrics').replaceChildren(...[['Caixas recebidas',m.received],['Em quarentena',m.quarantine],['No fluxo de OT',m.pending],['Integradas ao WMS',m.transferred],['Endereços aéreos',m.inventory.length],['OTs concluídas',m.jobs.filter(j=>j.finishedAt!==null).length+'/4']].map(([label,value])=>{const d=makeEl('div','');d.append(makeEl('strong',String(value)),makeEl('span',label));return d}));
 opEl('putaway-pause').textContent=m.paused?'Retomar novas OTs':'Suspender novas OTs';
 rows.push(row('Sequência de operação',m.done?'Armazenagem e reposição concluídas.':m.active?m.active.status+' · '+m.active.lot:'Aguardando encerramento do piloto, descarga e onda inicial.', 'Recebimento → aéreo → reserva 210 → Flow Rack 211 (unitário) ou picking de caixas. A expedição aguarda o término das OTs para separar os fluxos de veículos.'));
 for(const j of m.jobs)rows.push(row(j.receipt+' · '+j.lot,j.address+' · '+j.status,j.transferred+'/'+j.qty+' caixas confirmadas no WMS'));
 for(const i of m.inventory)rows.push(row('Estoque aéreo · '+i.address,i.lot+' · '+i.qty+' caixas armazenadas'));
 rows.push(row('Trilha de movimentações','Endereço reservado, coleta, elevação, depósito, reabastecimento e confirmação de caixas.'),...m.audit.map(e=>row(e.receipt+' · '+e.msg,Math.round(e.time)+' s')));return rows;
}
function closeoutRows(){
 const w=waveSnapshot(wave),r=receivingSnapshot(receiving),p=putawaySnapshot(putaway,receiving,wave),d=distributionSnapshot(distribution),m=managerSnapshot(manager,wave,distribution),initial=144;
 const integratedDelivered=wave.orders.filter(o=>o.lot?.startsWith('IN-')&&o.status==='entregue').reduce((n,o)=>n+o.qty,0);
 const pending=r.appointments.reduce((n,o)=>n+o.qty,0)-p.transferred;
 const actual=Object.entries(w.stock).filter(([k])=>k!=='total').reduce((n,[,v])=>n+v,0);
 opEl('wave-clock').textContent='Fechamento · dia '+(life.day+1)+' · '+clock();
 opEl('wave-metrics').replaceChildren(...[['Recebidas',r.free+r.quarantine],['Integradas',p.transferred],['Entregues',d.delivered],['Do novo recebimento',integratedDelivered],['Vendidas',d.sold],['Quarentena total',w.stock.quarantine+r.quarantine]].map(([label,value])=>{const n=makeEl('div','');n.append(makeEl('strong',String(value)),makeEl('span',label));return n}));
 opEl('closeout-wave').disabled=!putaway.done||!distribution.finished||!wave.finished;
 return [row('Paulo Zaqueu · Fechamento do turno',putaway.done&&distribution.finished&&wave.finished?'Ciclo concluído · novas ondas podem ser programadas.':'Operação em andamento · as metas mudam com o turno.','Equipe em operação: '+(workforce.workers+7+(putaway.jobs.length?2:0))+' colaboradores representados · '+Math.round(m.time/60)+' min simulados'),
 row('Conciliação de estoque',initial+' caixas iniciais WMS + 72 previstas na entrada = 216 caixas do cenário','WMS '+actual+' + manifestos ainda fora do WMS '+pending+' = '+(actual+pending),'O piloto HZ-001 (12 caixas) é independente e não entra nesta soma.'),
 row('Recebimento e qualidade',r.departed+'/6 veículos liberados · '+r.quarantine+' caixas bloqueadas localmente',p.transferred+' caixas ingressaram no mesmo WMS por transferência física.'),
 row('Expedição e mercados',d.shipments.length+' viagens · '+d.delivered+' caixas entregues · '+integratedDelivered+' do recebimento V13','Pedidos conferidos '+w.checked+'/'+w.orders.length+' · '+m.late+' atrasos abertos'),
 row('Saldo por SKU e origem',...wave.cells.map(c=>c.sku+' · '+c.lots.filter(l=>l.id.startsWith('IN-')).map(l=>l.id+': '+(l.pick+l.reserve)+' disponíveis / '+((l.market||0)+(l.sold||0))+' entregues').join(' · ')).filter(x=>!x.endsWith(' · '))),
 row('Laboratório Flow Rack 2.0','Comparação de filas, capacidade, prazo e circulação das caixas retornáveis na aba Flow Rack 2.0. Modelo de premissas, ainda não teste de campo.')];
}
function managerRows(){
 const m=managerSnapshot(manager,wave,distribution);opEl('manager-sla').value=String(m.sla);
 opEl('wave-clock').textContent='Gerência · '+Math.floor(m.time/60)+' min '+Math.floor(m.time%60)+' s simulados';
 opEl('wave-metrics').replaceChildren(...[['Onda liberada',m.initialReleased+'/'+m.initialTotal],['No prazo',m.onTime+'/'+m.completed],['Atrasados abertos',m.late],['Alertas críticos',m.alerts.filter(a=>a.level==='critical').length],['Ocorrências resolvidas',m.closed+'/'+m.incidents],['Caixas entregues',m.delivered]].map(([label,value])=>{const d=makeEl('div','');d.append(makeEl('strong',String(value)),makeEl('span',label));return d}));
 const btn=(d,text,fn)=>{const b=makeEl('button',text);b.type='button';b.onclick=fn;d.append(b)};
 const card=(title,detail,status='info')=>{const d=row(title,...detail);d.classList.add('manager-card',status);return d};
 const a=[card(managerName+' · Gerente de operações',[m.activity,'Decisões registradas · meta simulada de '+m.sla+' s por pedido',m.challenge?(m.challenge.solved?(m.allClosed?'Desafio concluído · onda liberada':'Ocorrências resolvidas · onda em andamento'):'Desafio ativo · resolva os bloqueios sem pular a conferência'):'Turno normal · inicie o desafio para testar decisões.'])];
 const r=receivingSnapshot(receiving),rec=card('Recebimento e qualidade',[r.active+' docas ativas · '+r.queued+' veículos em fila',r.free+' caixas liberadas para armazenagem · '+r.quarantine+' em quarentena'],r.quarantine||r.queued?'warning':'info');btn(rec,'Abrir recebimento',()=>{waveTab='receiving';opEl('wave-content').scrollTop=0;syncWave()});a.push(rec);const pt=putawaySnapshot(putaway,receiving,wave),pr=card('Armazenagem e reposição',[pt.transferred+' caixas integradas · '+pt.pending+' aguardando transferência',pt.active?pt.active.status+' · '+pt.active.lot:pt.done?'OTs concluídas':'Aguardando liberação do fluxo'],pt.pending?'warning':'info');btn(pr,'Abrir armazenagem',()=>{waveTab='putaway';syncWave()});btn(pr,'Fechamento do turno',()=>{waveTab='closeout';syncWave()});a.push(pr);
 const health=liveProcessMetrics(wave);const hp=card('Gargalos observados',[health.queued+' pedidos em fila · '+health.buffer+' liberados no buffer · '+health.holds+' divergências',health.top?health.top.sku+' · '+health.top.reason+' · '+Math.round(health.top.oldest)+' s de espera máxima':'Nenhuma fila ou bloqueio neste momento'],health.holds?'critical':health.queued?'warning':'info');btn(hp,'Abrir laboratório de processos',()=>{waveTab='study';opEl('wave-content').scrollTop=0;syncWave()});if(health.top)btn(hp,'Localizar célula',()=>showCell(m.cells.find(c=>c.id===health.top.id)));a.push(hp);
 a.push(card('Central de exceções',[m.alerts.length?m.alerts.length+' alertas operacionais':'Nenhuma exceção operacional no momento.']));
 for(const alert of m.alerts){const d=card(alert.title,[alert.detail],alert.level);if(alert.action)btn(d,alert.button,()=>{const ok=managerCommand(manager,wave,alert.action,alert.target);opEl('manager-feedback').textContent=ok?'Decisão registrada por '+managerName:'Decisão indisponível neste estado.';syncWave();request()});if(alert.cell)btn(d,'Ver célula',()=>showCell(m.cells.find(c=>c.id===alert.cell)));a.push(d)}
 for(const c of m.cells){const d=card(c.name+' · '+c.status,[c.sku+' · '+c.queued+' em fila · '+c.ready+' no buffer','Picking '+c.pick+' · reserva '+c.reserve+(c.active?' · '+c.active:'')],c.hold||c.paused?'critical':c.queued&&c.pick<3?'warning':'info');btn(d,'Ver célula',()=>showCell(c));a.push(d)}
 a.push(card('Histórico de decisões',[m.audit.length?m.audit.length+' registros':'Nenhuma decisão registrada.']),...m.audit.slice(0,12).map(a=>row(a.msg,a.actor+' · '+Math.round(a.time)+' s')));return a
}
opEl('putaway-open').onclick=()=>{waveTab='putaway';opEl('wave-panel').hidden=false;opEl('wave-content').scrollTop=0;syncWave()};
opEl('putaway-view').onclick=()=>{const a=putawayObjects(putaway,receiving).find(a=>a.id==='putaway-reach');if(a){setView('cd');centerCD(a.x,a.y,8)}else focusSector('aereo');opEl('wave-panel').hidden=true;request()};
opEl('putaway-pause').onclick=()=>{putawayCommand(putaway);opEl('putaway-feedback').textContent='Decisão registrada por '+managerName;syncWave()};
for(const id of ['putaway-fast','closeout-fast'])opEl(id).onclick=()=>{speed=32;running=!operation.blocked;lastEnvironment=performance.now();syncOperation();syncWave();request()};
opEl('closeout-wave').onclick=()=>{const n=requestTrainingWave(distribution,wave);opEl('closeout-feedback').textContent=n?n+' pedidos de reposição programados.':'Sem saldo de picking disponível ou turno em andamento.';syncWave();request()};
opEl('receiving-open').onclick=()=>{waveTab='receiving';opEl('wave-panel').hidden=false;opEl('wave-content').scrollTop=0;syncWave()};
opEl('receiving-view').onclick=()=>{focusSector('recebimento');opEl('wave-panel').hidden=true;request()};
opEl('manager-open').onclick=()=>{waveTab='manager';opEl('wave-panel').hidden=false;opEl('wave-content').scrollTop=0;syncWave()};
opEl('manager-follow').onclick=()=>{setView('cd');followingManager=true;if(speed>4)speed=4;followManagerNow();opEl('wave-panel').hidden=true;syncOperation();request()};
opEl('manager-map').onclick=()=>{setView('cd');managerHeat=!managerHeat;opEl('manager-map').textContent=managerHeat?'Ocultar mapa de células':'Mapa de células';opEl('wave-panel').hidden=true;request()};
opEl('manager-sla').onchange=e=>{setManagerSLA(manager,e.target.value);syncWave()};
opEl('manager-challenge').onclick=()=>{resetScenario();startManagerChallenge(manager,wave);speed=4;opEl('manager-feedback').textContent='Novo turno iniciado · acompanhe a central de exceções.';syncOperation();syncWave();request()};
opEl('wave-open').onclick=()=>{waveTab='orders';opEl('wave-panel').hidden=false;syncWave()};
opEl('wave-close').onclick=()=>{opEl('wave-panel').hidden=true};
for(const key of tabs)opEl('wave-'+key+'-tab').onclick=()=>{waveTab=key;opEl('wave-content').scrollTop=0;syncWave()};
opEl('wave-reset').onclick=resetScenario;
const doCommand=(action,value)=>{const ok=command(wave,action,value);opEl('sup-feedback').textContent=ok?'Comando registrado.':'Comando indisponível no estado atual.';syncWave();request()};
opEl('sup-auto').onclick=()=>doCommand('auto',!wave.supervisor.auto);
opEl('sup-cell-toggle').onclick=()=>doCommand('cell',opEl('sup-cell').value);
opEl('sup-cell').onchange=syncWave;opEl('sup-priority').onclick=()=>doCommand('priority',opEl('sup-order').value);
opEl('sup-inject').onclick=()=>doCommand('inject',opEl('sup-order').value);opEl('sup-recount').onclick=()=>doCommand('recount',opEl('sup-order').value);
opEl('sup-threshold').onchange=e=>doCommand('threshold',e.target.value);
for(const k of studyFields)opEl('study-'+k).oninput=syncWave;
opEl('study-defaults').onclick=()=>{for(const k of studyFields)opEl('study-'+k).value=String(labDefaults[k]);syncWave()};
opEl('study-stress').onclick=()=>{opEl('study-totes').value='1';opEl('study-returnSeconds').value='180';syncWave()};
opEl('lab-open').onclick=()=>{waveTab='study';opEl('wave-panel').hidden=false;opEl('wave-content').scrollTop=0;syncWave()};
opEl('network-store').replaceChildren(...stores.map((s,i)=>new Option(s.name,i)));
opEl('network-buy').onclick=()=>{const i=Number(opEl('network-store').value),n=purchase(distribution,wave,i,skuCatalog[i].sku,1);opEl('network-feedback').textContent=n?'Compra registrada.':'Sem estoque disponível.';syncWave()};
opEl('network-truck').onclick=()=>{following=false;followingManager=false;followingTruck=true;activeView='delivery';roofOpen=false;selectedZone=null;opCollapsed=false;if(speed>4)speed=4;followTruckNow();syncCD();syncOperation();opEl('wave-panel').hidden=true;request()};
function beginVisitorVisit(){if(!visitorStage)return;discover('ceres-visitor');const previous={view:activeView,cam:{...cam},roofOpen,selectedZone};if(mode3D)setTerrainMode(false);setView('ceres');visitorReturn=previous;selectedLifeScene='ceres-visitor';followLocal=null;startVisitorShow(visitorShow);try{ambience.start()}catch{}visitorAudioPending=!ambience.audible;opEl('visitor-controls').hidden=false;opEl('visitor-caption').hidden=true;aimVisitorCamera(visitorShowPose(0),true);dockUI?.close();request()}
function aimVisitorCamera(p,instant=false){if(!p)return;const t=p.t,blend=x=>Math.max(0,Math.min(1,x)),ground=blend((t-4.0)/3),sky=blend((t-19.55)/3)*(1-blend((t-24.4)/1.6)),close=blend((t-7.5)/1.9)*(1-blend((t-14.9)/1.8)),leave=blend((t-departureAt)/1.2),[cx,cy]=[p.car.x+(visitorStage.x+4-p.car.x)*ground*(1-leave),p.car.y+(visitorStage.y-p.car.y)*ground*(1-leave)],target=Math.max(sky,close),wx=cx+(p.performer.x-cx)*target,wy=cy+(p.performer.y-cy)*target,[u,v]=project(wx,wy),wide=Math.min(22,Math.max(4,Math.min(w,h)/(20+sky*13))),portrait=Math.min(48,Math.min(w,h)/6.8),zoom=wide+(portrait-wide)*close,vv=v-p.performer.z*.866*sky*.7-close*.80;const k=instant?1:.18;cam.u+=(u-cam.u)*k;cam.v+=(vv-cam.v)*k;cam.scale+=(zoom-cam.scale)*k;cameraClamp()}
function closeVisitorVisit(){const prior=visitorReturn;setView(prior?.view||'ceres');if(prior){cam={...prior.cam};roofOpen=prior.roofOpen;selectedZone=prior.selectedZone;cameraClamp();syncCD()}request()}
opEl('visitor-replay').onclick=()=>{unlockSound();ambience.silenceVisitorShow();startVisitorShow(visitorShow);visitorAudioPending=!ambience.audible;opEl('visitor-caption').hidden=true;aimVisitorCamera(visitorShowPose(0),true);request()};opEl('visitor-back').onclick=closeVisitorVisit;
function observeLife(id){
 const scene=neighborhoodScenes.find(s=>s.id===id);if(!scene)return;
 if(scene.type==='visitor'){beginVisitorVisit();return}
 if(mode3D)setTerrainMode(false);setView(scene.town.toLowerCase());selectedLifeScene=id;[cam.u,cam.v]=project(scene.x,scene.y);cam.scale=Math.min(12,Math.max(7,Math.min(w,h)/38));cameraClamp();syncNeighborhoodPanel();dockUI?.close();request()
}
function syncNeighborhoodPanel(){
 const panel=opEl('life-panel');if(!panel)return;const snap=neighborhoodSnapshot(neighborhood);
 const summaryText=snap.visible+' ativos / '+snap.total+' moradores locais'+(snap.wet?' · chuva':'');if(opEl('life-summary').textContent!==summaryText)opEl('life-summary').textContent=summaryText;
 for(const b of panel.querySelectorAll('[data-life-time]'))b.setAttribute('aria-pressed',String(b.dataset.lifeTime===dayMode));
 for(const b of opEl('life-scenes').querySelectorAll('button')){const s=snap.scenes.find(s=>s.id===b.dataset.scene);if(!s)continue;const n=s.people.filter(p=>p.phase!=='away').length;b.textContent=s.name+' · '+n;b.setAttribute('aria-pressed',String(s.id===selectedLifeScene))}
 const scene=snap.scenes.find(s=>s.id===selectedLifeScene)||snap.scenes[0];if(!scene)return;
 const list=opEl('life-people'),summary=scene.people.map(p=>p.id+':'+p.status+':'+p.phase).join('|')+'|'+followLocal;
 if(list.dataset.key===summary)return;list.dataset.key=summary;
 list.replaceChildren(...scene.people.map(p=>{const b=document.createElement('button');b.type='button';const title=document.createElement('strong');title.textContent=p.name;const status=document.createElement('span');status.textContent=p.status;b.append(title,status);b.disabled=p.phase==='away';b.onclick=()=>{if(selectedLifeScene!==scene.id)observeLife(scene.id);followLocal=followLocal===p.id?null:p.id;dockUI?.close();request()};return b}))
}
function initNeighborhoodPanel(){
 const list=opEl('life-scenes'),all=opEl('life-area-select');for(const s of neighborhoodScenes){if(s.type==='visitor')continue;const option=document.createElement('option');option.value=s.id;option.textContent=s.name;all.append(option);if(!s.featured)continue;const b=document.createElement('button');b.type='button';b.dataset.scene=s.id;b.textContent=s.name;b.onclick=()=>observeLife(s.id);list.append(b)}
 all.onchange=()=>{if(all.value)observeLife(all.value);all.value=''};
 for(const b of opEl('life-panel').querySelectorAll('[data-life-time]'))b.onclick=()=>{const select=opEl('day-mode');select.value=b.dataset.lifeTime;select.dispatchEvent(new Event('change'))};
 syncNeighborhoodPanel()
}
function tickEnvironment(){
 const now=performance.now(),dt=Math.min(.25,(now-lastEnvironment)/1000);lastEnvironment=now;if(!cam||document.hidden){ambience.updateHome(null);ambience.updateVisitor(0);return;}
 if(interiorOpen()){ambience.quietExterior();ambience.updateVisitor(0);ambience.updateHome(homeUI.open&&homeUI.playing?{id:homeUI.view==='camila-home'?'radio':'violin',level:1,token:homeUI.session}:null);return;}
 if(animate)bridgeTime+=dt;
 if(!visitorShow.active&&!riverHistoryDialog.open&&!root.classList.contains('dock-open')&&
    ['ceres','rialma','region'].includes(activeView)&&linger(midnightVisit,dt,visualHour(),...unproject(cam.u,cam.v),cam.scale)){
  visitBridges(true);return;
 }
 if(running){if(!operation.done){advance(operation,dt*speed);if(operation.blocked)running=false}if(following)followNow();workClock+=dt*speed;advanceTech(tech,dt*speed);advanceWave(wave,dt*speed);advanceRoutine(routine,dt*speed,life.hour,distribution,weather);advanceDistribution(distribution,wave,dt*speed,operation.done&&!operation.blocked&&putaway.done,driverAvailable(routine)&&life.hour>=6.3&&life.hour<18);advanceCityWeather(life,dt*speed,distribution,wave,weather);if(putaway.done)requestRestocks(distribution,wave);advanceManager(manager,wave,dt*speed,managerAvailable(routine));advanceReceiving(receiving,dt*speed);advancePutaway(putaway,receiving,wave,dt*speed,operation.done&&wave.finished);if(followingManager)followManagerNow();if(followingTruck)followTruckNow();workforce=smartWorkforce(wave,workClock)}
 if(scenicFollow&&activeView==='aircraft'){const p=flightPose(routine),[u,v]=project(p.x,p.y),vv=v-(p.z||0)*.866;if(Math.hypot(u-cam.u,vv-cam.v)*cam.scale>12){cam.u=u;cam.v=vv;request()}}
 if(animate){
  updateWeather(weather,dt);
  const boat=boatPose(routine),[bx,by]=screen(boat.x,boat.y),visible=bx>=-100&&bx<=w+100&&by>=-100&&by<=h+100,near=visible?Math.min(1,cam.scale/5):0;
  const ready=weather.storm<=.5;const nearby=visible&&cam.scale>=1&&Math.hypot(bx-w/2,by-h/2)/cam.scale<45;
  const wasFishing=routine.fishingNear;if(!riverHistoryDialog.open)for(const cue of advanceFishingVisit(routine,dt,{near:nearby,ready}))ambience.fishingCue(cue.id,near);if(wasFishing&&!routine.fishingNear||!ready)ambience.silenceFishing();
  if(scenicFollow&&activeView==='river')aimFishing();
  if(routine.fishingTime>.25&&routine.fishingNear&&(!mode3D||activeView==='river'))discover('river');
  const fisherCaption=opEl('fishing-caption'),fisherLine=activeView==='river'&&ready&&routine.fishingNear&&!riverHistoryDialog.open?fishingDialogue(routine.fishingTime):null;if(fisherLine){const words=opEl('fishing-caption-text');if(words.textContent!==fisherLine.text)words.textContent=fisherLine.text;fisherCaption.hidden=false}else fisherCaption.hidden=true;
  const [listenerX,listenerY]=unproject(cam.u,cam.v),riverNear=cam.scale>.3?clamp(1-riverDistance(listenerX,listenerY,170)/170,0,1):0;ambience.update(weather,dayLight(),Math.max(near,riverNear),legendAtmosphere(legend.age));
  opEl('fishing-controls').hidden=activeView!=='river';if(activeView==='river')opEl('fishing-status').textContent=ready?(routine.fishingTime>=fishingDuration-.01?'Pescaria concluída':fishingPose(routine.fishingTime).phase):'Pescaria pausada pelo clima';
 }
 if(visitorShow.active&&visitorShow.age<showDuration){// No audio prompt or pause. Like the other easter eggs, the normal city gesture unlocks sound.
 if(visitorAudioPending&&ambience.audible){if(visitorAudioRestart(visitorShow.age,true,true)){ambience.silenceVisitorShow();startVisitorShow(visitorShow);aimVisitorCamera(visitorShowPose(0),true)}visitorAudioPending=false}
 for(const cue of advanceVisitorShow(visitorShow,dt))if(ambience.audible)ambience.showCue(cue.id,visitorShow.age-cue.at);const p=visitorShowPose(visitorShow.age),caption=opEl('visitor-caption'),line=visitorDialogue(p.t);if(line){const words=opEl('visitor-caption-text');if(words.textContent!==line)words.textContent=line;caption.hidden=false}else caption.hidden=true;const status=opEl('visitor-status');const phase=p.phase;if(status.textContent!==phase)status.textContent=phase;aimVisitorCamera(p);if(visitorShow.age>=showDuration){resumeVisitorRoute(neighborhood,p.car.distance);ambience.silenceVisitorShow();caption.hidden=true}if(now-lastWorldFrame>Math.max(60,lastRender*2.2))request()}
 const followingDeparture=visitorShow.active&&visitorShow.age>=showDuration;
 if(animate||followingDeparture){const traffic=visitorObject(neighborhood)?[...distributionObjects(distribution,wave),...commuteObjects(routine)].filter(o=>['car','truck'].includes(o.kind)):[];advanceNeighborhood(neighborhood,dt,{hour:visualHour(),rain:weather.rain,storm:weather.storm,traffic,onlyVisitor:!animate})}
 if(followingDeparture){const car=visitorObject(neighborhood),status=opEl('visitor-status');if(car){const [u,v]=project(car.x,car.y);cam.u+=(u-cam.u)*.18;cam.v+=(v-cam.v)*.18;cameraClamp();const phase=car.status==='Aguardando o trânsito'?'Motorista aguardando o trânsito…':'A limusine segue pela cidade';if(status.textContent!==phase)status.textContent=phase;if(now-lastWorldFrame>Math.max(60,lastRender*2.2))request()}else if(status.textContent!=='A limusine concluiu o passeio')status.textContent='A limusine concluiu o passeio'}
 if(followLocal){const a=neighborhoodObjects(neighborhood).find(o=>o.id===followLocal);if(a){[cam.u,cam.v]=project(...cdWorld(a.x,a.y));cameraClamp()}else followLocal=null}
 const [homeX,homeY]=unproject(cam.u,cam.v),visit=visitorObject(neighborhood);ambience.updateVisitor(visitorShow.active?visitorShowPose(visitorShow.age).music:visit&&!visit.passengerGone&&!homeUI.open&&cam.scale>.5?clamp(1-Math.hypot(visit.x-homeX,visit.y-homeY)/65,0,1):0,visitorShow.active);ambience.updateHome(homeSource({night:homeNight(life.hour,dayMode),view:homeUI.open?homeUI.view:activeView,dialog:homeUI.open,preview:homeUI.playing,x:homeX,y:homeY,scale:cam.scale,saulov:ipeHouse,camila:camilaHome}));
 // Pausing visuals does not change the persistent user audio preference.
 const [legendX,legendY]=unproject(cam.u,cam.v),priorLegend=legend.age;const autoLegend=advanceLegend(legend,dt,{x:legendX,y:legendY,scale:cam.scale,enabled:(animate||activeView==='mystery-river')&&!riverHistoryDialog.open,night:activeView!=='mystery-river'&&dayLight()<.28&&visualHour()>.05&&visualHour()<23.99,day:life.day});if(!mode3D&&legend.age<legendDuration)discover('mystery-river');if(autoLegend){ambience.legendCue();syncMysteryMarkers()}if(priorLegend<legendNarrationAt&&legend.age>=legendNarrationAt&&legend.age<legendDuration)ambience.narrateLegend(legend.age-legendNarrationAt);if(priorLegend<legendDuration&&legend.age>=legendDuration)ambience.silenceLegend();const legendCaption=opEl('legend-caption'),legendLine=!riverHistoryDialog.open&&legend.age<legendDuration?legendDialogue(legend.age):null;if(legendLine){const words=opEl('legend-caption-text');if(words.textContent!==legendLine)words.textContent=legendLine;legendCaption.hidden=false}else legendCaption.hidden=true;if(activeView==='mystery-river'){const status=opEl('legend-status'),phase=riverHistoryDialog.open&&playLegendAfterReading?'Conheça as histórias do rio.':legendPhase(legend.age);if(status.textContent!==phase)status.textContent=phase;if(legend.age<legendDuration&&now-lastWorldFrame>Math.max(65,lastRender*2.2))request()}
 const wasPressNear=pressScene.inside,prevPressAge=wasPressNear?pressScene.age:0;const replyCue=advancePress(pressScene,dt,{x:legendX,y:legendY,scale:cam.scale,enabled:animate||activeView==='mystery-station'});stationIncident(mysteries,pressScene.plays);advanceGhost(mysteries,dt,{hour:visualHour(),x:legendX,y:legendY,enabled:animate&&!interiorOpen()});if(pressScene.inside&&!mode3D)discover('mystery-station');
 if(mysteries.ghostAge>=0){
  const ghost=ghostObject(mysteries);
  if(ghost){
   const [gx,gy]=screen(ghost.x+plot.x,ghost.y+plot.y);
   if(cam.scale>.6&&gx>=0&&gx<w&&gy>=0&&gy<h)discover('bridge-night');
  }
 }
 if(pressScene.inside&&prevPressAge<questionAt&&pressScene.age>=questionAt&&pressScene.age<questionEnd)ambience.reporterCue(pressScene.age-questionAt);if(replyCue)ambience.pressCue(pressScene.age-speechAt);if(wasPressNear&&!pressScene.inside)ambience.silencePress();syncPressCaption();if(activeView==='mystery-station'){const status=opEl('press-status'),phase=pressDialogue(pressScene)?'Entrevista em andamento…':pressPhase(pressScene);if(status.textContent!==phase)status.textContent=phase;if(pressScene.age<pressDuration&&now-lastWorldFrame>Math.max(60,lastRender*2.2))request()}
 if(!mode3D){drawWeather(weatherG,w,h,weather,cam,screen,roofOpen,lastRect&&visibleCD(lastRect),focusEnabled,dayLight(),lights,techOpen&&lastRect&&techVisible(lastRect)?techPlot:null,{refined:lightingStyle==='refined',hour:visualHour(),quality});if(animate&&flightPose(routine).z>=4)drawFlight(weatherG,w,h,screen,cam.scale,routine,weather,dayLight());if((animate||activeView==='mystery-river')&&legend.age<legendDuration){drawLegend(weatherG,screen,cam.scale,legend.age,dayLight());drawPhantomCanoe(weatherG,screen,cam.scale,legend.age,dayLight())}}
 if(now-lastRoster>500){lastRoster=now;syncTech();syncOperation();if(!opEl('dock-vida')?.hidden)syncNeighborhoodPanel();const sky=opEl('sky-clock');sky.textContent=(dayLight()>.4?'☀':'☾')+' '+(dayMode==='auto'&&activeView!=='mystery-river'&&activeView!=='bridge-night'&&!visitorShow.active?clock():String(Math.floor(visualHour())).padStart(2,'0')+':'+String(Math.round(visualHour()%1*60)).padStart(2,'0'));sky.title=dayLight()>.4?'Sol · período diurno':'Lua · período noturno';opEl('routine-status').textContent=routine.people.map(p=>(p.id==='paulo'?'Saulo':'Leandro')+': '+p.status).join(' · ');if(requestedQuality==='auto'){const slow=quality==='auto'&&renderMean>52,fast=quality==='economy'&&renderMean<22;qualityStreak=slow||fast?qualityStreak+1:0;if(qualityStreak>= (slow?8:24)){quality=slow?'economy':'auto';qualityStreak=0;groundCache=null;request()}}opEl('render-status').textContent='Quadro '+lastRender.toFixed(0)+' ms · '+(quality==='economy'?'econômico':'auto');if(!opEl('wave-panel').hidden&&!wavePointer)syncWave();opEl('weather-status').textContent=animate?weatherName(weather):'Ambiente pausado';opEl('city-clock').textContent='Dia '+(life.day+1)+' · '+clock();opEl('workforce-status').textContent=(workforce.workers+7+(putaway.jobs.length?2:0))+' colaboradores · '+workforce.tasks.length+' células · '+waveSnapshot(wave).checked+'/'+wave.orders.length+' liberados';const list=opEl('workforce-list');if(!list.hidden){list.replaceChildren(...workforce.tasks.map(t=>{const d=document.createElement('button');d.type='button';d.textContent=t.names.join(' e ')+' · '+t.role+' — '+t.activity;d.onclick=()=>{const a=workforce.objects.find(o=>o.layer==='actor'&&o.name===t.names[0]);if(!a)return;setView('cd');const [u,v]=project(...cdWorld(a.x,a.y));cam.u=u;cam.v=v;cam.scale=12;cameraClamp();request()};return d}))}}
 // Bounded world redraw rate, lower on expensive/crowded views.
 frameBudget=Math.max(activeView==='river'?45:mode3D?100:cam.scale>.55?(quality==='economy'?125:55):cam.scale>.17?180:550,lastRender*(activeView==='river'?1.4:2.2));if((mode3D&&(animate||running)||cam.scale>.55&&(animate||running)||running&&cam.scale>.055&&(!distribution.finished||life.people.some(p=>p.pos)))&&now-lastWorldFrame>frameBudget)request()
}
function syncTech(){dockUI?.context(activeView);const a=techSnapshot(tech);opEl('tech-play').textContent=running?'Pausar turno':'Retomar turno';opEl('tech-speed').textContent='Velocidade '+speed+'×';opEl('tech-progress').textContent=a.completed+' caixas processadas · '+a.delivered+' entregues · '+a.pallets+' paletes prontos';opEl('tech-manager-status').textContent=techManager+' · '+a.manager.activity;opEl('tech-title').textContent=({'tech':'Horizonte Tech · visão geral','tech-pack':'Paletização · operadores','tech-detail':'Classificação · robôs','tech-storage':'Armazenagem · elevadores','tech-dock':'Expedição · transporte','tech-manager':'Gerência · Camila Nogueira'})[activeView]||'Horizonte Tech';opEl('tech-cell').textContent='Célula 3: '+a.cells[2].phase;opEl('tech-inventory').textContent=a.assembling+' caixas aguardando completar palete · '+a.waiting+' prontas · '+a.inTransit+' em transporte · '+a.transferred+' transferidas';}
opEl('tech-play').onclick=()=>{opEl('op-play').click();syncTech()};opEl('tech-speed').onclick=()=>{opEl('op-speed').click();syncTech()};
opEl('tech-roof').onclick=()=>{techOpen=!techOpen;opEl('tech-roof').textContent=techOpen?'Fechar cobertura':'Abrir cobertura';request()};
opEl('tech-compare').onclick=()=>{const a=compareTech();opEl('tech-comparison').hidden=!opEl('tech-comparison').hidden;opEl('tech-comparison').textContent='Teste sintético · 1.000 pedidos por CD · 6 células. Manual: '+Math.round(a.manual.perHour)+' pedidos/h; Tech: '+Math.round(a.tech.perHour)+' pedidos/h. '+a.assumptions};
dockUI=mountDock();dockUI.context(activeView);initNeighborhoodPanel();
setInterval(tickEnvironment,50);
new ResizeObserver(()=>{const r=root.getBoundingClientRect();if(Math.round(r.width/PIXEL)!==w||Math.round(r.height/PIXEL)!==h)resize()}).observe(root);resize();if(new URLSearchParams(location.search).get('local')==='ponte')setView('bridge-night');syncOperation();setInterval(()=>{if(!document.hidden&&cam&&animate)drawWater(performance.now())},125);
window.horizonteDiagnostics={visitorShow:()=>({state:{...visitorShow},pose:visitorShowPose(visitorShow.age),audio:ambience.audible,audioPending:visitorShow.active&&visitorAudioPending}),neighborhood:()=>neighborhoodSnapshot(neighborhood),lighting:()=>({style:lightingStyle,hour:visualHour(),profile:lightingStyle==='refined'?atmosphereProfile(visualHour(),weather.cloud):null,frameMs:lastRender,meanMs:renderMean,quality,weather:{...weather},cam:{...cam}}),advanceReceiving:(seconds)=>{running=false;advanceReceiving(receiving,seconds);syncWave();request();return receivingSnapshot(receiving)},advanceWave:(seconds)=>{running=false;advanceWave(wave,seconds);advanceManager(manager,wave,seconds);workforce=smartWorkforce(wave);syncWave();request();return waveSnapshot(wave)},advanceTech:(seconds)=>{running=false;advanceTech(tech,seconds);syncTech();request();return techSnapshot(tech)},snapshot:()=>({terrain3D:mode3D,threeStats,press:{...pressScene,phase:pressPhase(pressScene)},tech:techSnapshot(tech),wave:waveSnapshot(wave),distribution:distributionSnapshot(distribution),city:lifeSnapshot(life),supervisor:supervisorMetrics(wave),manager:managerSnapshot(manager,wave,distribution),receiving:receivingSnapshot(receiving),putaway:putawaySnapshot(putaway,receiving,wave),cam:{...cam},draws,lastRender,frameBudget,groundHits,groundBuilds,quality,tiles:tiles.size,tileBytes,vegetation:vegetation.size,view:activeView,plot,roads:roads.length,lots:city.lots.length,plazas:plazaPlans.length,crosswalks:crosswalks.length,visibleBuildings:visibleBuildings.length,artReady,cdReady,roofOpen,showRoutes,selectedZone,capacity,graph:{nodes:graphNodes().size,edges:corridors.length},focusEnabled,focusPixels:compositor.pixels(),detailedLots:lastDetails,props:lastProps,detailCache:detailCacheStats(),opCollapsed,workforce:{workers:workforce.workers,tasks:workforce.tasks,time:workClock},weather:{...weather},routine:structuredClone(routine),economy:economyLedger(distribution,wave),operation:operationSnapshot(operation),running,speed,following,followingTruck,picked:picked?.id??null,anim:animate,rect:lastRect}),view:setView,advanceOperation:(seconds)=>{running=false;advance(operation,seconds);if(following)followNow();syncOperation();request();return operationSnapshot(operation)},pickTargets:()=>visibleBuildings.filter(v=>v.sx>w*.18&&v.sx<w*.82&&v.sy>h*.22&&v.sy<h*.78).map(v=>({id:v.lot.id,x:v.sx/w,y:(v.sy-3*cam.scale)/h}))};


