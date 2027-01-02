// V47 — static world-space streetscape. All measurements are metres, not screen pixels.
import {towns,river,hash,widthOf,nearbyRoadSegments,roadDistance,riverDistance,halfRiver} from './geography.js';
export function districtStyle(x,y){
 const a=towns.Ceres,b=towns.Rialma;
 return Math.hypot(x-a[0],y-a[1])<=Math.hypot(x-b[0],y-b[1])?'ceres':'rialma';
}
export const streetPalettes={
 ceres:{verge:'#aaa187',curb:'#c7b997',walk:'#c8bba0',asphalt:'#4d5555',wet:'#33494e',edge:'#e5d9b9',line:'#f3d47e',garden:'#8da46b'},
 rialma:{verge:'#939e96',curb:'#b7c2b9',walk:'#b8c3bd',asphalt:'#434c50',wet:'#283f48',edge:'#dbe4df',line:'#e9cc74',garden:'#91a9a0'}
};
const polygon=(g,pts,col)=>{g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=col;g.fill()};
const line=(g,p,color,w)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.lineWidth=w;g.strokeStyle=color;g.stroke()};
const inside=(r,x,y,p=0)=>x>=r.x0-p&&x<=r.x1+p&&y>=r.y0-p&&y<=r.y1+p;
function clipSpan(a,b,r,pad=12){
 const dx=b[0]-a[0],dy=b[1]-a[1];let lo=0,hi=1;
 for(const [p,q] of [[-dx,a[0]-r.x0+pad],[dx,r.x1+pad-a[0]],[-dy,a[1]-r.y0+pad],[dy,r.y1+pad-a[1]]]){
  if(Math.abs(p)<1e-9){if(q<0)return null;continue}
  const t=q/p;if(p<0)lo=Math.max(lo,t);else hi=Math.min(hi,t);if(lo>hi)return null;
 }
 return [lo,hi];
}
export function streetDetails(rect,scale,quality='auto'){
 if(scale<.48)return [];
 const budget=quality==='economy'?600:scale<1.3?1350:2500,out=[];
 const emit=o=>{if(out.length<budget)out.push(o)};
 const cx=(rect.x0+rect.x1)/2,cy=(rect.y0+rect.y1)/2;
 for(const seg of nearbyRoadSegments(rect).sort((a,b)=>Math.hypot((a.points[0][0]+a.points[1][0])/2-cx,(a.points[0][1]+a.points[1][1])/2-cy)-Math.hypot((b.points[0][0]+b.points[1][0])/2-cx,(b.points[0][1]+b.points[1][1])/2-cy))){
  if(out.length>=budget)break;
  if(seg.bridge||seg.kind===0)continue;
  const [a,b]=seg.points,len=Math.hypot(b[0]-a[0],b[1]-a[1]),span=clipSpan(a,b,rect);if(!span||len<.5)continue;
  const dx=(b[0]-a[0])/len,dy=(b[1]-a[1])/len,half=widthOf(seg.kind)/2,seed=Math.round(a[0]*31+a[1]*11),P=(u,v)=>[a[0]+dx*u-dy*v,a[1]+dy*u+dx*v];
  const city=districtStyle(...a),pal=streetPalettes[city],lo=span[0]*len,hi=span[1]*len;
  // Narrow road-edge bands; gaps at the junctions keep the geometry clean.
  if(seg.kind>=2&&len>9){for(const sign of [-1,1]){const start=Math.max(3,lo),end=Math.min(len-3,hi);if(end>start)emit({kind:'edge',a:P(start,sign*(half-.36)),b:P(end,sign*(half-.36)),color:pal.edge,w:.13})}}
  const step=quality==='economy'?5.5:scale<1.3?4:2.4;
  for(let k=Math.max(0,Math.floor(lo/step));k<=Math.ceil(hi/step)&&out.length<budget;k++){
   const u=(k+.45)*step;if(u<1||u>len-1)continue;
   const v=(hash(seed,k,7)-.5)*(2*half-1.05),len2=.24+hash(seed,k,13)*1.2,w=.10+hash(seed,k,4)*.32;
   emit({kind:'grain',a:P(u,v),b:P(Math.min(len,u+len2),v),color:hash(seed,k,33)>.5?'#b1b9b41d':'#111a211e',w});
   // Patches, tar seams and drainage are visible only at local zoom.
   if(scale>1.25&&quality!=='economy'&&hash(seed,k,45)>.94&&u>4&&u<len-4){const q=Math.min(half-.85,Math.max(-half+.85,v)),d=.45+hash(seed,k,48)*.45;emit({kind:'patch',points:[P(u-1.1,q-d),P(u+1.1,q-d-.08),P(u+1.4,q+d),P(u-1.3,q+d+.1)],color:'#20292e42'})}
   if(scale>1.5&&quality!=='economy'&&seg.kind>=2&&k%9===0&&u>5&&u<len-5){const sign=k%2?1:-1,q=sign*(half+.12);
    const [x,y]=P(u,q);if(roadDistance(x,y,8)>.02){emit({kind:'drain',points:[P(u-.43,q-.14),P(u+.43,q-.14),P(u+.43,q+.14),P(u-.43,q+.14)],color:'#343b3d'});for(const m of [-.24,0,.24])emit({kind:'edge',a:P(u+m,q-.1),b:P(u+m,q+.1),color:'#89908c',w:.07})}
   }
   if(scale>1.4&&quality!=='economy'&&k%2===0&&u>4&&u<len-4){for(const sign of [-1,1]){
    const q=sign*(half+.76),[x,y]=P(u,q);if(roadDistance(x,y,8)>.45)emit({kind:'joint',a:P(u,sign*(half+.43)),b:P(u,sign*(half+1.2)),color:city==='ceres'?'#8a7c6766':'#7e918d66',w:.08})
   }}
  }
 }
 return out;
}
export function paintStreetDetails(g,rect,scale,quality){
 const marks=streetDetails(rect,scale,quality);g.save();g.lineCap='butt';
 for(const m of marks){if(m.points)polygon(g,m.points,m.color);else line(g,[m.a,m.b],m.color,m.w)}
 g.restore();
}
export function lampProfile(o){
 const classic=o.civic||districtStyle(o.x,o.y)==='ceres',h=classic?4.65:5.9,reach=o.civic?0:classic?.68:1.20,a=o.a||0;
 return {classic,h,reach,headX:o.x+Math.cos(a)*reach,headY:o.y+Math.sin(a)*reach,radius:classic?6.5:8.5,tint:classic?'warm':'cool'};
}
export function lampLight(o){const p=lampProfile(o);return {x:p.headX,y:p.headY,z:p.h,radius:p.radius,tint:p.tint}}
export function drawStreetLamp(g,screen,scale,o,day=1){
 const p=lampProfile(o),a=o.a||0,c=Math.cos(a),s=Math.sin(a);const V=(u,v,z)=>{const [x,y]=screen(o.x+c*u-s*v,o.y+s*u+c*v);return [Math.round(x),Math.round(y-z*scale*.866)]};
 const L=(pts,col,w)=>line(g,pts.map(q=>V(...q)),col,Math.max(.8,w*scale));
 const F=(pts,col)=>polygon(g,pts.map(q=>V(...q)),col);
 const box=(u,v,z,w,d,h,col,side,top)=>{const x=u-w/2,y=v-d/2;
  F([[x,y,z],[x+w,y,z],[x+w,y,z+h],[x,y,z+h]],col);
  F([[x+w,y,z],[x+w,y+d,z],[x+w,y+d,z+h],[x+w,y,z+h]],side);
  F([[x,y,z+h],[x+w,y,z+h],[x+w,y+d,z+h],[x,y+d,z+h]],top);
 };
 const shadow=[[-.25,-.2,0],[.25,-.2,0],[1.45,.6,0],[.9,.8,0]];
 F(shadow,'#26363738');
 if(p.classic){
  box(0,0,0,.57,.57,.12,'#827d69','#605e52','#aaa58d');
  box(0,0,.12,.35,.35,.55,'#414a44','#283b36','#7b8172');
  box(0,0,.65,.22,.22,3.42,'#465b52','#293d38','#849389');
  for(const z of [.72,1.05,3.65,4.02])box(0,0,z,.31,.31,.10,'#4a5649','#354639','#a4a18a');
  if(p.reach>0){L([[0,0,4.04],[.19,0,4.36],[.43,0,4.48],[p.reach,0,4.48]],'#283b36',.19);L([[0,0,4.06],[.19,0,4.36],[.43,0,4.48],[p.reach,0,4.48]],'#687a68',.08)}
  const u=p.reach,h=p.h;
  box(u,0,h-.30,.42,.42,.11,'#333d36','#27342d','#677a63');
  box(u,0,h-.19,.35,.35,.42,day<.45?'#ffe0a0':'#b5bca5',day<.45?'#e4b763':'#909a8e','#e8d5b0');
  for(const x of [-.17,.17])for(const y of [-.17,.17])L([[u+x,y,h-.19],[u+x,y,h+.23]],'#34483d',.06);
  F([[u-.27,-.27,h+.23],[u+.27,-.27,h+.23],[u+.27,.27,h+.23],[u-.27,.27,h+.23]],'#46594d');F([[u-.27,-.27,h+.23],[u+.27,-.27,h+.23],[u,0,h+.43]],'#697a64');F([[u+.27,-.27,h+.23],[u+.27,.27,h+.23],[u,0,h+.43]],'#34483d');
  box(u,0,h+.43,.08,.08,.13,'#45574b','#293e35','#859285');
 }else{
  box(0,0,0,.54,.54,.16,'#838d91','#606e73','#c2c9c6');
  box(0,0,.16,.33,.33,.65,'#7c8b91','#4f636c','#b5c4c7');
  box(0,0,.81,.19,.19,4.18,'#9aa9ab','#566a73','#dce6e5');
  const path=[[0,0,4.90],[.12,0,5.27],[.43,0,5.58],[.83,0,5.80],[p.reach,0,p.h+.06]];
  L(path,'#4d606b',.22);L(path,'#b4c4c9',.10);
  const u=p.reach,h=p.h;
  F([[u-.45,-.20,h+.06],[u+.50,-.17,h+.06],[u+.62,.08,h+.05],[u+.44,.24,h+.06],[u-.42,.22,h+.06],[u-.6,.04,h+.06]],'#3f515c');
  F([[u-.38,-.14,h+.17],[u+.41,-.12,h+.16],[u+.51,.06,h+.12],[u+.36,.16,h+.16],[u-.35,.17,h+.17]],'#b7c8ca');
  F([[u-.39,-.15,h-.035],[u+.44,-.12,h-.035],[u+.43,.15,h-.035],[u-.39,.16,h-.035]],day<.45?'#e9faff':'#a1b9bb');
 }
}

// Small riverbank vegetation and rocks, above the water but outside streets.
export function paintRiverBanks(g,rect,scale,quality='auto'){
 if(scale<.55)return;let budget=quality==='economy'?80:220;
 for(let i=1;i<river.length&&budget>0;i++){const a=river[i-1],b=river[i],len=Math.hypot(b[0]-a[0],b[1]-a[1]),span=clipSpan(a,b,rect,halfRiver+20);if(!span||len<1)continue;const dx=(b[0]-a[0])/len,dy=(b[1]-a[1])/len;
  for(let k=Math.max(1,Math.ceil(span[0]*len/8));k*8<span[1]*len&&budget>0;k++)for(const side of [-1,1]){const u=k*8+hash(i,k,33)*3,offset=(halfRiver+2.6+hash(i,k,21)*5)*side,x=a[0]+dx*u-dy*offset,y=a[1]+dy*u+dx*offset;if(!inside(rect,x,y,5)||roadDistance(x,y,18)<4||riverDistance(x,y,65)<halfRiver+.6)continue;budget--;
   if(hash(i,k,16)>.69){polygon(g,[[x-.65,y-.35],[x+.25,y-.51],[x+.77,y+.09],[x+.1,y+.56],[x-.6,y+.36]],'#8d9379');polygon(g,[[x-.65,y-.35],[x+.25,y-.51],[x+.31,y+.02],[x-.28,y+.23]],'#c0b89a')}
   else for(let j=0;j<4;j++){const a=j*.95+hash(i,k,18);line(g,[[x,y],[x+Math.cos(a)*(.65+j*.19),y+Math.sin(a)*(.65+j*.19)]],j%2?'#648748':'#9bad63',.16)}
  }
 }
}
