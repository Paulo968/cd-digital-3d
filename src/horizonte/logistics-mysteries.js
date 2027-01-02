// An isolated fictional incident ledger. Never creates stock, orders or transport assignments.
import {roads,plot} from './geography.js';
const road=id=>roads.find(r=>r.id===id).points;
const path=[...road(38).slice(-5),...road(946).slice().reverse(),...road(484).slice().reverse(),...road(721).slice().reverse(),...road(723).slice().reverse(),...road(57).slice(2,6)];
const segments=[];let length=0;
for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d>.01){segments.push({a,b,start:length,d});length+=d}}
export const ghostBridge={x:95.5,y:-507.5};
export const ghostDuration=length/18;
export const createMysteries=()=>({lastPlay:0,stationVisits:0,stationPending:false,ghostAge:-1,ghostNight:false,ghostSeen:false,ghostReport:false});
export function stationIncident(s,plays){if(plays<=s.lastPlay)return false;s.stationVisits+=plays-s.lastPlay;s.lastPlay=plays;s.stationPending=true;return true}
export function confirmStation(s){s.stationPending=false}
export function advanceGhost(s,dt,{hour,x,y,enabled=true}){
 const night=hour>=1&&hour<4;
 if(!night){s.ghostNight=false;s.ghostAge=-1;return}
 if(!enabled)return;
 if(!s.ghostNight&&Math.hypot(x-ghostBridge.x,y-ghostBridge.y)<500){s.ghostNight=true;s.ghostAge=0}
 if(s.ghostAge>=0){s.ghostAge+=Math.max(0,dt);if(s.ghostAge>=ghostDuration){s.ghostAge=-1;s.ghostSeen=true;s.ghostReport=true}}
}
export function ghostObject(s){
 if(s.ghostAge<0||s.ghostAge>=ghostDuration)return null;
 const dist=s.ghostAge*18,seg=segments.find(v=>dist<v.start+v.d)||segments.at(-1),t=(dist-seg.start)/seg.d;
 const x=seg.a[0]+(seg.b[0]-seg.a[0])*t,y=seg.a[1]+(seg.b[1]-seg.a[1])*t;
 return {id:'ghost-br153',kind:'truck',layer:'actor',indoor:false,x:x-plot.x,y:y-plot.y,a:Math.atan2(seg.b[1]-seg.a[1],seg.b[0]-seg.a[0]),z:0,color:'#e1e7e6',ghost:true,opacity:Math.min(.93,.25+s.ghostAge,Math.max(0,(ghostDuration-s.ghostAge)/2.5))};
}
