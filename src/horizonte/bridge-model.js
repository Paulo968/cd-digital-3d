// Local east/north coordinates in metres. Roads 8 and 484 are the two
// crossings in Horizonte's OSM extract. Measure along each actual polyline.
import {roads,clamp} from './geography.js';
function crossing(id,name,width,height){
 const path=[...roads[id].points].reverse(),at=[0];
 for(let i=1;i<path.length;i++)at.push(at[i-1]+Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]));
 const length=at.at(-1);
 function sample(d,lateral=0){
  let i=1;while(i<at.length-1&&at[i]<d)i++;
  const [x,y]=path[i-1],[a,b]=path[i],len=at[i]-at[i-1],u=(a-x)/len,v=(b-y)/len;
  return [x+u*(d-at[i-1])-v*lateral,y+v*(d-at[i-1])+u*lateral,Math.atan2(v,u)];
 }
 function nearest(x,y){
  let best=Infinity,d=0;
  for(let i=1;i<path.length;i++){
   const [a,b]=path[i-1],[u,v]=path[i],len=at[i]-at[i-1];
   const t=clamp(((x-a)*(u-a)+(y-b)*(v-b))/(len*len),0,1);
   const r=(a+(u-a)*t-x)**2+(b+(v-b)*t-y)**2;
   if(r<best){best=r;d=at[i-1]+len*t}
  }
  return {d,distance:Math.sqrt(best)};
 }
 return {id,name,width,height,length,path,at,sample,nearest};
}
export const oldBridge=crossing(484,'Ponte Velha',9.2,9.8);
export const newBridge=crossing(8,'Ponte Nova',12.4,16.8);
export const crossings=[newBridge,oldBridge];
export function bridgeAt(x,y,margin=0){
 if(x< -45-margin||x>249+margin||y< -535-margin||y> -384+margin)return;
 for(const b of crossings){
  const {d,distance}=b.nearest(x,y);
  if(distance<=b.width/2+margin)return {b,d};
 }
}
export function deckHeight(b,d){
 return b.height-(b===newBridge?2.6*clamp((d-185)/(b.length-185),0,1):0);
}
export function mapRise(b,d){
 return b===oldBridge?Math.max(0,Math.min(6,d*.55,(b.length-d)*.55)):Math.max(0,Math.min(9,d*.38,(b.length-d)*.25));
}
// Each coloured face can be projected into the illustrated map, the
// river panorama or the merged terrain mesh. The side nearest the viewer
// is painted last so traffic passes behind the parapet.
export function bridgeFaces(b,level=d=>deckHeight(b,d),bed=-.35){
 const old=b===oldBridge,W=b.width/2,L=b.length,under=[],road=[],front=[],lamps=[];
 let layer=under;
 const P=(d,y,h=0)=>{const [x,n]=b.sample(d,y);const z=level(d);return [x,n,z+(bed===0&&h<0?h*Math.min(1,z/b.height):h)]};
 function face(c,...p){layer.push({c,p})}
 function wall(a,k,y,z,h,c){face(c,P(a,y,z),P(k,y,z),P(k,y,h),P(a,y,h))}
 function top(a,k,l,r,z,c){face(c,P(a,l,z),P(k,l,z),P(k,r,z),P(a,r,z))}
 function post(d,y,z,h,w,c){wall(d-w/2,d+w/2,y,z,h,c)}
 for(const d of old?[9,L-9]:[40,80,120,160,198,222,244,266]){
  const cylindrical=!old&&d<=160,R=old?1.18:cylindrical?1.05:.48;
  for(const y of old?[2.6,-2.6]:cylindrical?[0]:[3.5,-3.5]){
   const n=cylindrical?12:4,ring=[];
   for(let i=0;i<=n;i++){
    const a=i*2*Math.PI/n+Math.PI/4;
    const q=P(d+R*Math.cos(a),y+(cylindrical?R:1.2)*Math.sin(a),-1.3);
    ring.push(q);
    if(i){
     const p=ring[i-1];
     face(Math.sin(a)<0?(Math.cos(a)<0?'#b3a288':'#827764'):'#615c51',p,q,[q[0],q[1],bed],[p[0],p[1],bed]);
    }
   }
  }
  wall(d-2,d+2,-W+.8,-2.45,-1.3,old?'#ac8662':'#9b907c');
  wall(d-1.8,d+1.8,-W+.79,-1.95,-1.45,'#655445');
 }
 if(old){
  // Two parabolic ribs below the deck, with open spandrels.
  for(const y of [W-1.3,-W+1.3]){
   const arc=t=>-1.5-7.8*(2*t-1)**2;
   for(let i=0;i<32;i++){
    const t=i/32,u=(i+1)/32,a=9+(L-18)*t,k=9+(L-18)*u;
    face('#785339',P(a,y,arc(t)),P(k,y,arc(u)),P(k,y,arc(u)-.92),P(a,y,arc(t)-.92));
    face('#daac76',P(a,y,arc(t)),P(k,y,arc(u)),P(k,y,arc(u)-.67),P(a,y,arc(t)-.67));
    if(i%4===0)post(a,y,arc(t),-1,.45,'#af825a');
   }
  }
 }
 const cuts=[0];
 for(let i=1;i<b.at.length;i++){
  const n=Math.ceil((b.at[i]-b.at[i-1])/10);
  for(let j=1;j<=n;j++)cuts.push(b.at[i-1]+(b.at[i]-b.at[i-1])*j/n);
 }
 for(let i=1;i<cuts.length;i++){
  const a=cuts[i-1],k=cuts[i];
  layer=under;
  wall(a,k,-W+.54,old?-1.34:-1.9,-.15,old?'#854f32':'#766958');
  wall(a,k,-W,-.52,0,old?'#d2955b':'#bcab8e');
  layer=road;top(a,k,-W,W,0,'#616667');
  for(const side of [1,-1]){
   top(a,k,side*(W-1.22),side*W,.13,'#c2b59a');
   top(a,k,side*(W-1.49),side*(W-1.36),.025,'#fff4cb');
   if(!old||i%2)top(a,k,side*.05,side*.16,.035,'#efbf55');
   layer=side===1?road:front;
   const y=side*(W-.12),c=old?'#ffedcc':'#e3d7b8';
   wall(a,k,y,.12,.32,c);
   wall(a,k,y,1.07,1.25,c);
   wall(a,k,y,.67,.76,c);
   const steps=Math.ceil((k-a)/(old?3:2));
   for(let j=0;j<steps;j++)post(a+(k-a)*j/steps,y,.25,1.18,old?.29:.16,c);
  }
 }
 for(let d=6;d<L;d+=old?20:28){
  const y=W-.26;layer=road;
  post(d,y,.16,5,.14,'#454b45');
  wall(d,d+1.15,y,4.92,5.1,'#505651');
  wall(d+.72,d+1.55,y,4.8,5.04,'#f8dc94');
  lamps.push(P(d+1.1,y,4.86));
 }
 return {under,road,front,lamps};
}
export function traffic(b,t){
 const list=[],L=b.length;
 for(const dir of [1,-1]){
  for(let i=0;i<(b===oldBridge?1:3);i++){
   const speed=dir>0?8.4:9.8,u=(t*speed+35+i*97+(dir<0?23:0))%L,d=dir>0?u:L-u;
   list.push({d,dir,side:-dir*1.84,color:['#f9f3df','#ba4733','#568193','#de943d','#c8d5d3','#587062'][i+(dir>0?0:3)]});
  }
  for(let i=0;i<3;i++){
   const d=((L*(.2+.31*i)+dir*t*1.13)%L+L)%L;
   list.push({d,dir,side:dir*(b.width/2-.7),walker:true,color:['#ffb34f','#f7f3da','#6bc0a1'][i]});
  }
 }
 return list.sort((a,b)=>b.side-a.side);
}
