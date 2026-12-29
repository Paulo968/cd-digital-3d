// Hybrid scene: offline-rendered original 3D shells, dynamic simulation-driven components.
// The 2D geometry remains the complete fallback (loading, turns, pixel/classic and light profiles).
let atlasSource=null,atlasReady=false,atlasDraws=0;
function initVisualAtlas(){
 if(typeof Image!=='function'||!ATLAS_DATA)return;
 try{const img=new Image();img.onload=()=>{atlasSource=img;atlasReady=true;flowRackCacheSignature='';townCacheKey='';if(S&&W&&H)draw();};img.onerror=()=>{atlasReady=false;atlasSource=null;};img.src=ATLAS_DATA;}catch{/* complete local vector fallback */}
}
function atlasDraw(g,key,p,unit){
 const a=ATLAS_META[key];if(!atlasReady||!atlasSource||!a||!(unit>0))return false;
 const [x,y,w,h,extent,ax,ay]=a,k=extent*unit/192;
 g.drawImage(atlasSource,x,y,w,h,p.x-ax*k,p.y-ay*k,w*k,h*k);atlasDraws++;return true;
}
function atlasMachineKey(e){
 const n=Math.round(e.a/(Math.PI/2));
 if(Math.abs(angleDiff(e.a,n*Math.PI/2))>.045)return null;
 return e.type+((n%4+4)%4);
}
function atlasMachineReady(e){return atlasReady&&!!ATLAS_META[atlasMachineKey(e)];}
function drawAtlasMachine(e){return atlasDraw(ctx,atlasMachineKey(e),P(e.x,e.y,0),scale);}
function flowAtlasPallet(x,y,z,p){
 // Only the full standard loads use this sprite; mixed, partial, held or technical loads retain semantic geometry.
 return flowRender&&artMode==='illustrated'&&visualStyle==='vivid'&&graphicsMode!=='light'&&scale>=4&&p?.sku>=0&&p.units>=20&&p.status!=='Q'&&atlasDraw(ctx,'pallet'+p.sku,P(x,y,z),scale);
}
function flowAtlasShelf(x,y,z,sku,amount){
 return artMode==='illustrated'&&visualStyle==='vivid'&&graphicsMode!=='light'&&scale>=5.2&&amount>=.975&&atlasDraw(ctx,'shelf'+sku,P(x,y,z),scale);
}
