import {CHUNK,hash,noise,clamp,roadDistance,riverDistance,inLot,urban,project,plot,access,distanceToSegment} from './geography.js';
// A single continuous seed and fixed metric chunks. No alternative map image.
const palette=[[75,113,67],[91,128,70],[111,145,76],[133,156,83],[150,164,93],[166,171,103],[181,171,114]];
export function terrainColor(x,y){
 const broad=noise(x,y,860,1),mid=noise(x,y,245,2),fine=noise(x,y,63,3),detail=noise(x,y,13,4);
 const v=broad*.52+mid*.30+fine*.13+detail*.05,h=clamp(Math.floor(v*palette.length),0,palette.length-1),c=palette[h];
 const speck=(hash(Math.floor(x/2),Math.floor(y/2),7)-.5)*10,rural=urban(x,y)<.12,field=noise(x+y*.22,y-x*.18,390,19),band=noise(x,y,1300,24);
 // Continuous procedural Cerrado surface: field boundaries fade into scrub, with
 // alternating rows only on cultivated patches; this is NOT a real elevation model.
 const edge=clamp((field-.57)*12,0,1)*clamp((band-.36)*8,0,1),row=Math.floor((x+y*.18)/8)%3===0?3:-2;
 const cultivated=[143+band*24+row,147+band*16+row,83+band*12];
 const soil=[137,119,79],bare=rural?clamp((detail-.68)*2.5,0,.55)*clamp((.47-mid)*2,0,1):0;
 const grit=(noise(x,y,7,32)-.5)*8+(noise(x,y,2.8,54)-.5)*4;
 return c.map((n,i)=>{const grass=n*(1-bare)+soil[i]*bare,a=rural?edge:0;return Math.round(grass*(1-a)+cultivated[i]*a+speck+grit+(fine-.5)*5)});
}
export function terrainChunk(ix,iy,res){const canvas=document.createElement('canvas');canvas.width=canvas.height=res;const ctx=canvas.getContext('2d'),im=ctx.createImageData(res,res);for(let j=0;j<res;j++)for(let i=0;i<res;i++){const c=terrainColor(ix*CHUNK+(i+.5)*CHUNK/res,iy*CHUNK+(j+.5)*CHUNK/res),k=(j*res+i)*4;im.data[k]=c[0];im.data[k+1]=c[1];im.data[k+2]=c[2];im.data[k+3]=255}ctx.putImageData(im,0,0);return canvas}
export function treeCandidates(ix,iy){const result=[],spacing=24;const x0=ix*CHUNK,y0=iy*CHUNK;for(let gx=Math.floor(x0/spacing);gx<Math.ceil((x0+CHUNK)/spacing);gx++)for(let gy=Math.floor(y0/spacing);gy<Math.ceil((y0+CHUNK)/spacing);gy++){const x=(gx+hash(gx,gy,10))*spacing,y=(gy+hash(gx,gy,11))*spacing;if(x<x0||x>=x0+CHUNK||y<y0||y>=y0+CHUNK||inLot(x,y,9))continue;const u=urban(x,y),r=riverDistance(x,y),grove=noise(x,y,200,8)*.7+noise(x,y,67,9)*.3;if(r<31||access.slice(1).some((b,i)=>distanceToSegment(x,y,access[i],b)<12))continue;const chance=r<100?.87:grove>.59?.66:grove>.49?.12:.008;if(hash(gx,gy,12)>chance*(1-u*.8)||roadDistance(x,y,65)<6)continue;const [px,py]=project(x,y);result.push({x,y,px,py,size:8+hash(gx,gy,13)*10,variant:r<100?(hash(gx,gy,14)>.72?5:3):Math.floor(hash(gx,gy,14)*6)})}return result}
// Original hand-pixellated tree sprites with grounded pivots, ambient-contact shadow,
// sunlit crowns and limited material palette. Same silhouette at every zoom level.
export function createTreeAtlas(){return Array.from({length:6},(_,v)=>{
 const c=document.createElement('canvas');c.width=64;c.height=76;const g=c.getContext('2d');
 const palettes=[
 ['#355e39','#477741','#5d8d46','#79a957','#a1bc68','#bdd17c'],
 ['#3a603a','#527a40','#789448','#a0aa4e','#cebd62','#e4d57c'],
 ['#3f5b37','#577747','#749653','#99b36a','#b9c589','#d0cf9b'],
 ['#3a5840','#496e42','#648b4f','#82ad65','#a5c985','#c2d895'],
 ['#4b5743','#695f54','#9a6f79','#bd8797','#e0a4b0','#f0c6cb'],
 ['#365e49','#44774f','#598d54','#72a35e','#96c274','#bbd58c']
 ],pal=palettes[v];
 const ellipse=(cx,cy,rx,ry,col)=>{g.fillStyle=col;for(let y=Math.ceil(cy-ry);y<=cy+ry;y++){const w=Math.floor(rx*Math.sqrt(Math.max(0,1-((y-cy)/ry)**2)));g.fillRect(Math.round(cx-w),y,2*w+1,1)}};
 ellipse(38,64,24,8,'#2d46394c');ellipse(33,65,15,5,'#2e46383a');
 g.fillStyle='#70543b';g.fillRect(28,40,8,24);g.fillStyle='#ba9864';g.fillRect(28,40,2,22);g.fillStyle='#92734b';g.fillRect(32,43,2,18);
 if(v===5){
  // Original palm silhouette with angled fronds and individual sunlit leaflets.
  g.fillStyle='#9f8955';g.fillRect(31,19,4,45);for(let y=25;y<63;y+=5){g.fillStyle='#6e6240';g.fillRect(31,y,4,1)}
  const ends=[[4,30],[6,10],[20,3],[35,2],[53,10],[60,27],[49,40],[17,41]];
  for(let i=0;i<ends.length;i++){const [x,y]=ends[i],dx=x-33,dy=y-19;for(let n=0;n<=12;n++){const t=n/12,px=Math.round(33+dx*t),py=Math.round(19+dy*t+5*Math.sin(t*Math.PI));const w=Math.max(1,Math.round((1-t)*5));g.fillStyle=pal[(i+1)%4];g.fillRect(px-w,py-w,w*2+1,w*2+1);g.fillStyle=pal[4];g.fillRect(px-w,py-w,Math.max(1,w),1)}}
 }else{
  // Overlapping crown volumes, coherent sun direction, fine limited-palette foliage clusters.
  ellipse(31,34,27,25,pal[0]);ellipse(19,29,15,18,pal[1]);ellipse(41,27,18,19,pal[1]);ellipse(28,16,19,15,pal[2]);
  const lobes=[[13,34,10,11],[22,24,12,13],[39,20,13,13],[48,30,12,14],[34,38,14,12],[17,15,11,10],[30,7,11,7]];
  for(let i=0;i<lobes.length;i++){const [x,y,rx,ry]=lobes[i];ellipse(x,y,rx,ry,pal[i<4?2:3]);ellipse(x-3,y-4,Math.max(4,rx*.66),Math.max(4,ry*.53),pal[i<3?3:4]);ellipse(x-4,y-6,Math.max(2,rx*.32),Math.max(2,ry*.25),pal[5])}
  for(let k=0;k<365;k++){const x=6+Math.floor(hash(k,v,21)*51),y=4+Math.floor(hash(k,v,22)*51);if(((x-31)/27)**2+((y-29)/25)**2>.91)continue;const l=hash(k,v,23),color=pal[l>.74?4:l>.45?3:l>.20?2:1];g.fillStyle=color;g.fillRect(x,y,1+Math.floor(hash(k,v,24)*3),1+Math.floor(hash(k,v,25)*2))}
 }
 return c
})}

// Regional zoom cannot show an individual tree clearly. Sample the same seeded landscape
// at a much larger spacing, avoiding expensive fine-scale road/lot filtering for each sapling.
export function regionalTrees(ix,iy){const out=[],spacing=96,x0=ix*CHUNK,y0=iy*CHUNK;for(let gx=Math.floor(x0/spacing);gx<Math.ceil((x0+CHUNK)/spacing);gx++)for(let gy=Math.floor(y0/spacing);gy<Math.ceil((y0+CHUNK)/spacing);gy++){const x=(gx+hash(gx,gy,10))*spacing,y=(gy+hash(gx,gy,11))*spacing;if(x<x0||x>=x0+CHUNK||y<y0||y>=y0+CHUNK||inLot(x,y,9))continue;const grove=noise(x,y,200,8)*.7+noise(x,y,67,9)*.3;const r=riverDistance(x,y,110);if(r<31)continue;const chance=r<100?.82:grove>.59?.82:grove>.49?.26:.015;if(hash(gx,gy,12)>chance*(1-urban(x,y)*.8))continue;const [px,py]=project(x,y);out.push({x,y,px,py,size:14+hash(gx,gy,13)*11,variant:r<100?(hash(gx,gy,14)>.72?5:3):Math.floor(hash(gx,gy,14)*6)})}return out}
