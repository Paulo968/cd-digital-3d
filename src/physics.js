// Lightweight, deterministic collision world: oriented boxes + height intervals.
// Units in metres. Contact (touching faces) is not penetration.
export const EPS=.012;
export const collider=(id,x,y,z,hx,hy,hz,yaw=0,owner=id,kind='solid')=>({id,x,y,z,hx,hy,hz,yaw,owner,kind});
export function intersects(a,b,eps=EPS){
 if(Math.abs(a.y-b.y)>=a.hy+b.hy-eps)return false;
 const ca=Math.cos(a.yaw),sa=Math.sin(a.yaw),cb=Math.cos(b.yaw),sb=Math.sin(b.yaw),dx=b.x-a.x,dz=b.z-a.z;
 const axes=[[ca,-sa],[sa,ca],[cb,-sb],[sb,cb]];
 for(const [x,z] of axes){const ra=a.hx*Math.abs(x*ca-z*sa)+a.hz*Math.abs(x*sa+z*ca),rb=b.hx*Math.abs(x*cb-z*sb)+b.hz*Math.abs(x*sb+z*cb);if(Math.abs(dx*x+dz*z)>=ra+rb-eps)return false;}
 return true;
}
export const footprint=c=>({x:c.x,z:c.z,hx:Math.abs(Math.cos(c.yaw))*c.hx+Math.abs(Math.sin(c.yaw))*c.hz,hz:Math.abs(Math.sin(c.yaw))*c.hx+Math.abs(Math.cos(c.yaw))*c.hz});
export function spatialIndex(items,size=2){
 const grid=new Map();const keys=c=>{const b=footprint(c),out=[];for(let x=Math.floor((b.x-b.hx)/size);x<=Math.floor((b.x+b.hx)/size);x++)for(let z=Math.floor((b.z-b.hz)/size);z<=Math.floor((b.z+b.hz)/size);z++)out.push(x+':'+z);return out};
 for(const item of items)for(const key of keys(item)){if(!grid.has(key))grid.set(key,[]);grid.get(key).push(item)}
 return {query:c=>[...new Set(keys(c).flatMap(key=>grid.get(key)||[]))]};
}
export function permitted(a,b){
 // Parts of the same articulated/attached assembly are one body. Fork tips may
 // enter the slots below the pallet deck; the actual fork and pallet body remain separate.
 if(a.owner===b.owner)return true;
 if((a.kind==='tines'&&b.kind==='pallet')||(b.kind==='tines'&&a.kind==='pallet'))return true;
 return false;
}
export function contacts(bodies,index,allow=permitted){
 const hits=[];
 for(let i=0;i<bodies.length;i++){
  const a=bodies[i];
  for(const b of index.query(a))if(!allow(a,b)&&intersects(a,b))hits.push([a.id,b.id]);
  for(let j=0;j<i;j++){const b=bodies[j];if(!allow(a,b)&&intersects(a,b))hits.push([a.id,b.id]);}
 }
 return hits;
}
export function sweptContact(a,b,others){
 const n=Math.max(1,Math.ceil(Math.max(Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z),Math.abs(Math.atan2(Math.sin(b.yaw-a.yaw),Math.cos(b.yaw-a.yaw)))*Math.hypot(a.hx,a.hz))/.035));
 let last=a;
 for(let i=1;i<=n;i++){const f=i/n,q={...a,x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,z:a.z+(b.z-a.z)*f,yaw:a.yaw+Math.atan2(Math.sin(b.yaw-a.yaw),Math.cos(b.yaw-a.yaw))*f};const hit=others.find(o=>!permitted(q,o)&&intersects(q,o));if(hit)return{safe:last,hit};last=q}
 return{safe:b,hit:null};
}
// Semi-implicit gravity for freely released packages; supporting deck/floor
// heights are supplied by collision geometry, with an inelastic landing.
export function fall(body,dt,support=0){const v=body.v-9.81*dt,y=body.y+v*dt;return y<=support?{y:support,v:0,grounded:true}:{y,v,grounded:false}}

// A small, controlled release over a receiving surface; no bounce or tunnelling.
export function settleOn(support,time,height=.012){let q={y:support+height,v:0};while(time>1e-7&&!q.grounded){const dt=Math.min(time,1/120);q=fall(q,dt,support);time-=dt;}return q.y;}
