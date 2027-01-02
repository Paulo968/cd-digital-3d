// The visitor has a local close-up, not a second rendering mode.
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
const mix=(a,b,q)=>a+(b-a)*q;
export function visitorFrame(p,w,h){
 const t=p.t, size=Math.min(w,h),wide=Math.min(34,size/13.2),portrait=Math.min(112,w/3.7,h/3.8),pickup=Math.min(67,size/6.7),flight=Math.min(92,w/3.9,h/6.8);
 let x=p.car.x,y=p.car.y,z=.6,scale=wide;
 const shot=(actor,raise,zoom,q)=>{x=mix(x,actor.x,q);y=mix(y,actor.y,q);z=mix(z,(actor.z||0)+raise,q);scale=mix(scale,zoom,q)};
 shot(p.performer,1.05,portrait,ease((t-7.2)/2)*(1-ease((t-14.6)/1.1)));
 shot(p.performer,1.55,pickup,ease((t-14.9)/.85)*(1-ease((t-18.1)/1.35)));
 shot(p.performer,2.15,flight,ease((t-18.1)/1.35)*(1-ease((t-24.1)/1.7)));
 shot(p.driver,1.02,portrait,ease((t-24.1)/1.7)*(1-ease((t-28.1)/1.4)));
 return {x,y,z,scale};
}
