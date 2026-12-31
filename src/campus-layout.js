import {isLiveReceivingGap,PUTAWAY_SECTORS} from './putaway-layout.js';
// Conceptual, original distribution campus. Every coordinate is a simulated metre.
// The V7–V10 operating core stays at its original world coordinates.
export const CAMPUS=Object.freeze({width:250,depth:160,minX:-125,maxX:125,minZ:-9.5,maxZ:150.5,area:40000,eave:10.5,ridge:13.5,coreDocks:8,coreArea:2312});
export const CAMPUS_DOCKS=Array.from({length:17},(_,i)=>39+5*i).flatMap(x=>[-x,x]).sort((a,b)=>a-b);
export const CAMPUS_SECTORS=Object.freeze({
  ...PUTAWAY_SECTORS,aerial:[0,0,55],yard:[-75,0,-23],bulkWest:[-74,2,55],bulkEast:[74,2,55],
  highBay:[0,2,105],dispatchSupport:[14,0,43],packingSupport:[-17,0,43],
});
export function rackPlan(){
 const rows=[];
 const add=(x,start,end,zone)=>{for(let z=start;z<=end;z+=3.8){
  // Wide cross aisles at 27, 77 and 119 metres.
  if([27,77,119].some(a=>Math.abs(a-z)<4.8)||isLiveReceivingGap(x,z))continue;
  rows.push({x,z,zone});
 }};
 for(let i=0;i<9;i++)for(const s of [-1,1])add(s*(43+9*i),2,139,s<0?'bulkWest':'bulkEast');
 for(let i=0;i<7;i++)add(-27+9*i,71,139,'highBay');
 return rows;
}
export const CAMPUS_RACKS=rackPlan();
export const CAMPUS_BOUNDS={x0:-128,x1:128,z0:-44,z1:154,y0:-1.5,y1:14};
