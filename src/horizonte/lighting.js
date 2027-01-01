// One ambient pass per frame, with independent indoor and exterior light.
import {plot,clamp} from './geography.js';
export const warehouseLights=Object.freeze(Array.from({length:6},(_,row)=>Array.from({length:10},(_,col)=>({x:-112+col*25,y:-66+row*26,radius:14}))).flat());
export function lightingProfile(day,cloud){
 const d=clamp(day,0,1),c=clamp(cloud,0,1),night=1-d;
 return {day:d,night,exteriorShade:.42*night+.09*c,interiorShade:.065*night+.025*c,streetGlow:night*.53,twilight:Math.max(0,1-Math.abs(d-.68)*3)*.095};
}
// The cutaway mask includes the elevated racks and rear walls, not just the floor.
export function cutawayPolygon(screen,scale,site=plot,height=11){
 const p=[[-125,-80],[125,-80],[125,80],[-125,80]].map(([x,y])=>screen(site.x+x,site.y+y));
 const pts=[...p,...p.map(([x,y])=>[x,y-height*scale*.866])].sort((a,b)=>a[0]-b[0]||a[1]-b[1]),cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 const hull=q=>{const r=[];for(const v of q){while(r.length>1&&cross(r.at(-2),r.at(-1),v)<=0)r.pop();r.push(v)}return r.slice(0,-1)};
 return [...hull(pts),...hull(pts.reverse())];
}
export function tracePolygon(g,p){if(!p?.length)return;g.moveTo(...p[0]);for(const v of p.slice(1))g.lineTo(...v);g.closePath()}
const masks=mask=>!mask?[]:Array.isArray(mask[0]?.[0])?mask:[mask];
export function paintAmbient(g,w,h,profile,mask){
 g.save();g.beginPath();g.rect(0,0,w,h);for(const p of masks(mask))tracePolygon(g,p);g.clip('evenodd');
 g.fillStyle='rgba(22,34,63,'+profile.exteriorShade+')';g.fillRect(0,0,w,h);
 if(profile.twilight>0){g.fillStyle='rgba(255,186,107,'+profile.twilight+')';g.fillRect(0,0,w,h)}
 g.restore();
 if(mask){g.save();g.beginPath();for(const p of masks(mask))tracePolygon(g,p);g.clip();g.fillStyle='rgba(53,70,85,'+profile.interiorShade+')';g.fillRect(0,0,w,h);g.restore()}
}
export function paintStreetLights(g,w,h,profile,lights,screen,scale,mask){
 if(profile.streetGlow<.015||scale<.25)return;
 g.save();g.beginPath();g.rect(0,0,w,h);for(const p of masks(mask))tracePolygon(g,p);g.clip('evenodd');
 for(const l of lights){const [x,y]=screen(l.x,l.y),r=Math.min(45,Math.max(3,scale*(l.radius||6)));if(x<-r||x>w+r||y<-r||y>h+r)continue;
  // Ground pool in the same 2:1 projection rather than a giant floating light.
  g.save();g.translate(x,y);g.scale(1,.55);const floor=g.createRadialGradient(0,0,0,0,0,r);floor.addColorStop(0,'rgba(255,211,136,'+profile.streetGlow*.46+')');floor.addColorStop(1,'rgba(255,192,102,0)');g.fillStyle=floor;g.fillRect(-r,-r,r*2,r*2);g.restore();
  const yy=y-(l.z||0)*scale*.866,small=Math.max(1.3,Math.min(5,scale*.7)),halo=g.createRadialGradient(x,yy,0,x,yy,small*2.6);halo.addColorStop(0,'rgba(255,241,193,'+profile.streetGlow+')');halo.addColorStop(1,'rgba(255,215,150,0)');g.fillStyle=halo;g.fillRect(x-small*2.6,yy-small*2.6,small*5.2,small*5.2);g.fillStyle='rgba(255,242,211,'+profile.night*.9+')';g.fillRect(Math.round(x)-small*.36,Math.round(yy)-small*.36,Math.max(1,small*.72),Math.max(1,small*.72))
 }
 g.restore();
}
