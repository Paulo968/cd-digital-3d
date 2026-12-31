// Original image-generated atlas, converted to compact WebP and raster sprite cells.
// No remote resources. Each cell has its own alpha-trimmed bounds and ground anchor.
const cells=[[0,0,220,222],[220,0,220,222],[440,0,221,222],[661,0,226,222],
 [0,222,220,222],[220,222,220,222],[440,222,221,222],[661,222,226,222]];
export function createUrbanAtlas(){
 const source=new Image(),sprites=[];let ready=false;
 source.onload=()=>{
  for(const [sx,sy,w,h] of cells){
   const raw=document.createElement('canvas');raw.width=w;raw.height=h;const c=raw.getContext('2d',{willReadFrequently:true});
   c.drawImage(source,sx,sy,w,h,0,0,w,h);
   let left=w,top=h,right=0,bottom=0;const data=c.getImageData(0,0,w,h).data;
   for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(data[(y*w+x)*4+3]>90){left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x);bottom=Math.max(bottom,y);}
   const sw=right-left+1,sh=bottom-top+1;if(sw<8||sh<8){sprites.push(null);continue;}
   const sprite=document.createElement('canvas'),width=128;sprite.width=width;sprite.height=Math.max(1,Math.round(sh/sw*width));const sc=sprite.getContext('2d');sc.imageSmoothingEnabled=false;sc.drawImage(raw,left,top,sw,sh,0,0,sprite.width,sprite.height);sprites.push(sprite);
  }
  ready=sprites.length===8;
 };
 source.src='./assets/urban-atlas.webp';
 function type(b){
  if(b.type==='market')return 6;
  if(b.type==='shop')return b.seed%2?3:6;
  if(b.type==='office')return b.seed%3?5:4;
  if(b.w>22||b.d>22)return b.seed%3===0?7:4;
  if(b.w>11&&b.d>11&&b.seed%8===0)return 4;
  return (b.seed||0)%5===0?2:(b.seed||0)%2;
 }
 function draw(ctx,project,b){const sprite=sprites[type(b)];if(!ready||!sprite)return false;
  const [u,v]=project(b.x,b.z),w=(b.w+b.d)*15*.94,h=w*sprite.height/sprite.width;
  // Front corner is the sprite's heel; the ground plane remains the collision footprint.
  const anchor=v+(b.w+b.d)*3.75;
  ctx.imageSmoothingEnabled=false;ctx.drawImage(sprite,Math.round(u-w/2),Math.round(anchor-h),Math.round(w),Math.round(h));return true;
 }
 return {draw,ready:()=>ready};
}
const tone=['#f0bc92','#d79a70','#a66c4d','#80503d'];
const shadowTone=['#b17e5c','#9b6244','#704d3d','#533529'];
const palette=['#253841','#364454','#475967'];
function shade(hex,k){const n=parseInt(hex.slice(1),16);return '#'+[n>>16&255,n>>8&255,n&255].map(v=>Math.min(255,Math.round(v*k)).toString(16).padStart(2,'0')).join('');}
const people=new Map();
// Small deliberate pixel clusters with eight headings and four-step walk cycles.
export function personArt(ctx,project,v,time){
 const angle=Math.round(((v.yaw||0)+Math.PI*2)/(Math.PI/4))%8,frame=v.walking?Math.floor(time*5.8+v.seed)%4:0,key=[v.color,v.skin,angle,frame,v.walking?'w':'s'].join('|');
 if(!people.has(key)){
  const c=document.createElement('canvas');c.width=17;c.height=28;const g=c.getContext('2d'),front=angle<=2||angle===7,side=angle===2||angle===6,flip=angle>3,bob=v.walking&&frame%2?1:0,skin=tone[v.skin%4||0],darkSkin=shadowTone[v.skin%4||0],t=v.color||'#4f9c86',dark=shade(t,.68),light=shade(t,1.08);
  const r=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(flip?17-x-w:x,y,w,h);};
  const step=v.walking?[0,2,0,-2][frame]:0;
  // offset legs, soles, arms, hands, a neck, hair, and face clusters
  r(5,17,3,7-step,palette[1]);r(9,17,3,7+step,palette[0]);r(4,23-step,4,2,'#222b30');r(9,23+step,4,2,'#222b30');
  r(5,10+bob,7,8,dark);r(6,10+bob,5,6,t);r(6,10+bob,4,1,light);
  r(3,11+bob,2,5,dark);r(12,11+bob,2,5,t);r(3,15+bob+(step>0?1:0),2,2,skin);r(12,15+bob+(step<0?1:0),2,2,darkSkin);
  r(7,8+bob,3,2,darkSkin);r(5,3+bob,7,6,darkSkin);r(6,4+bob,6,5,skin);
  r(5,2+bob,7,2,'#46382f');r(5,4+bob,2,3,'#46382f');r(6,1+bob,5,2,'#46382f');
  if(front){r(8,5+bob,1,1,'#3c3d3a');r(11,5+bob,1,1,'#3c3d3a');r(9,8+bob,2,1,darkSkin);}
  else if(side){r(11,5+bob,1,1,'#3c3d3a');r(12,6+bob,1,2,skin);}
  else{r(6,3+bob,6,5,'#4a3b31');}
  if(people.size>900)people.clear();people.set(key,c);
 }
 const [u,p]=project(v.x,v.z);ctx.fillStyle='#23382b46';ctx.fillRect(Math.round(u-5),Math.round(p-2),10,4);
 ctx.imageSmoothingEnabled=false;ctx.drawImage(people.get(key),Math.round(u-8),Math.round(p-25),17,28);
}
const foliage=new Map();
export function treeArt(ctx,project,x,z,seed,scale=1.6){
 const variant=Math.abs(seed)%12;
 if(!foliage.has(variant)){
  const c=document.createElement('canvas');c.width=41;c.height=51;const g=c.getContext('2d');
  const noise=(a,b)=>{const h=Math.imul(a+112+variant*49,374761393)^Math.imul(b+91,668265263);return ((h^(h>>>16))>>>0)/4294967296;};
  g.fillStyle='#533f31';g.fillRect(18,30,5,17);g.fillStyle='#937151';g.fillRect(18,32,2,13);g.fillStyle='#493e32';g.fillRect(12,45,15,2);
  const pal=variant===3?['#415842','#657a35','#a1a52d','#d6c354','#f4d669']:variant===7?['#4e5941','#777c52','#a8768f','#ce98ad','#efb9ce']:['#315a3c','#497b43','#64984b','#86b45c','#a9c76b'];
  for(const [cx,cy,rx,ry] of [[12,24,11,13],[29,24,11,12],[20,12,12,12],[10,15,9,10],[29,12,9,10],[20,26,13,11]]){
   for(let yy=cy-ry;yy<=cy+ry;yy+=2)for(let xx=cx-rx;xx<=cx+rx;xx+=2){const d=((xx-cx)/rx)**2+((yy-cy)/ry)**2;if(d>1+noise(xx,yy)*.30)continue;
    const t=Math.max(0,Math.min(4,Math.floor(2.5-(yy-cy)*.14-(xx-cx)*.04+noise(xx+7,yy+3)*1.7-(d>.78?1:0))));g.fillStyle=pal[t];g.fillRect(xx,yy,2,2);}
  }
  foliage.set(variant,c);
 }
 const [u,v]=project(x,z),w=Math.round(41*scale),h=Math.round(51*scale);
 ctx.fillStyle='#3a4c3455';ctx.fillRect(Math.round(u-w*.31),Math.round(v-2),Math.round(w*.66),Math.max(2,Math.round(w*.10)));ctx.imageSmoothingEnabled=false;ctx.drawImage(foliage.get(variant),Math.round(u-w/2),Math.round(v-h*.92),w,h);
}
