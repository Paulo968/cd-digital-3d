// Independent receiving manifest: inspected, moved to validation, physically
// stored in a dedicated ground-level reserve. Not silently allocated to picking.
export const MANIFEST=Object.freeze(['RE-101','RE-102','RE-103']);
export const INBOUND_TIMES={inspect:9,transfer:13,store:6,putaway:17,return:12};
export function inboundAt(t){
 const cycle=Object.values(INBOUND_TIMES).reduce((a,b)=>a+b,0),elapsed=Math.max(0,t-4);
 const completed=Math.min(MANIFEST.length,Math.floor(elapsed/cycle)),index=completed;
 if(index===MANIFEST.length)return {phase:'done',completed,stored:completed,index,progress:1,id:null};
 if(t<4)return {phase:'waiting',completed,stored:0,index,progress:0,id:MANIFEST[index]};
 let rem=elapsed%cycle;
 for(const [phase,duration] of Object.entries(INBOUND_TIMES)){if(rem<duration)return {phase,completed,stored:completed+(phase==='return'?1:0),index,progress:rem/duration,id:MANIFEST[index]};rem-=duration;}
 return {phase:'return',completed,stored:completed+1,index,progress:1,id:MANIFEST[index]};
}
