// Small deterministic motion programs. Turns are explicit, travel stays on the
// validated centreline and loaded reversing keeps the same fork heading.
const dist=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
const angle=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]);
export const deltaAngle=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
export const interp=(a,b,t)=>a+(b-a)*t;
export const pose=(x,y,z=0,a=0)=>({x,y,z,a});
export const offset=(p,x,y,z=0)=>pose(p.x+Math.cos(p.a)*x-Math.sin(p.a)*y,p.y+Math.sin(p.a)*x+Math.cos(p.a)*y,(p.z||0)+z,p.a);
export const blend=(a,b,t)=>pose(interp(a.x,b.x,t),interp(a.y,b.y,t),interp(a.z||0,b.z||0,t),a.a+deltaAngle(a.a,b.a)*t);
const smooth=t=>t*t*(3-2*t);
export function motionPlan(points,{speed=2,turnSpeed=1.9,startAngle,endAngle,reverse=false,ease=false}={}){
 const path=points.filter((p,i)=>!i||dist(p,points[i-1])>1e-6);
 const start=pose(...path[0],0,startAngle??(path.length>1?angle(path[0],path[1])+(reverse?Math.PI:0):0));
 let current=start,duration=0;const segments=[];
 const add=(to,seconds,kind)=>{if(seconds<1e-7)return;segments.push({from:current,to,start:duration,end:duration+seconds,kind});duration+=seconds;current=to};
 const turn=a=>add({...current,a:current.a+deltaAngle(current.a,a)},Math.abs(deltaAngle(current.a,a))/turnSpeed,'turn');
 for(let i=1;i<path.length;i++){turn(angle(path[i-1],path[i])+(reverse?Math.PI:0));add({...current,x:path[i][0],y:path[i][1]},dist(path[i-1],path[i])/speed*(ease?1.5:1),'move')}
 if(endAngle!==undefined)turn(endAngle);
 return {segments,start,end:current,duration,ease};
}
export function sampleMotion(plan,time){
 if(time<=0||!plan.segments.length)return {...plan.start,moving:false};if(time>=plan.duration)return {...plan.end,moving:false};
 let lo=0,hi=plan.segments.length-1;while(lo<hi){const m=(lo+hi)>>1;if(plan.segments[m].end<time)lo=m+1;else hi=m}
 const s=plan.segments[lo],f=(time-s.start)/(s.end-s.start),t=s.kind==='turn'||plan.ease?smooth(f):f;
 return {...blend(s.from,s.to,t),moving:s.kind==='move'};
}
// Each carton group is carried with a single, explicit support. The actor is
// stationary during lift/set-down, and the load tracks his hands while walking.
export const handPose=a=>offset(a,.46,0,1.03);
export function handlingPlan(source,target,walkPoints,{speed=1.45,initialAngle,finalAngle}={}){
 const take=pose(...walkPoints[0],0,initialAngle),drop=pose(...walkPoints.at(-1),0,finalAngle);
 const walk=motionPlan(walkPoints,{speed,startAngle:take.a,endAngle:drop.a});
 const back=motionPlan(walkPoints.slice().reverse(),{speed,startAngle:drop.a,endAngle:take.a});
 const transfer=.85,deposit=transfer+walk.duration+transfer;
 return {source,target,take,drop,walk,back,transfer,deposit,duration:deposit+back.duration};
}
export function sampleHandling(plan,t){
 const {source,target,take,drop,walk,back,transfer,deposit}=plan;
 if(t<0)return {actor:take,cargo:source,support:'source'};
 if(t<transfer)return {actor:take,cargo:blend(source,handPose(take),smooth(t/transfer)),support:'handling'};
 if(t<transfer+walk.duration){const actor=sampleMotion(walk,t-transfer);return {actor,cargo:handPose(actor),support:'hand'}}
 if(t<deposit)return {actor:drop,cargo:blend(handPose(drop),target,smooth((t-transfer-walk.duration)/transfer)),support:'handling'};
 return {actor:sampleMotion(back,t-deposit),cargo:target,support:'target'};
}
