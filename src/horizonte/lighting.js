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
 g.fillStyle='rgba('+(profile.refined?'15,27,57':'22,34,63')+','+profile.exteriorShade+')';g.fillRect(0,0,w,h);
 if(profile.twilight>0){
  if(profile.refined){const east=profile.warmSide==='east',warm=g.createLinearGradient(east?w:0,0,east?0:w,h*.65);warm.addColorStop(0,'rgba(255,174,89,'+profile.twilight+')');warm.addColorStop(.55,'rgba(255,198,130,'+profile.twilight*.48+')');warm.addColorStop(1,'rgba(255,210,160,0)');g.fillStyle=warm}
  else g.fillStyle='rgba(255,186,107,'+profile.twilight+')';g.fillRect(0,0,w,h)
 }
 if(profile.refined){const haze=g.createLinearGradient(0,0,0,h);haze.addColorStop(0,'rgba(151,183,211,'+(profile.haze+profile.blueHour)+')');haze.addColorStop(.62,'rgba(151,183,211,0)');g.fillStyle=haze;g.fillRect(0,0,w,h)}
 g.restore();
 if(mask){g.save();g.beginPath();for(const p of masks(mask))tracePolygon(g,p);g.clip();g.fillStyle='rgba(53,70,85,'+profile.interiorShade+')';g.fillRect(0,0,w,h);g.restore()}
}
export function paintStreetLights(g,w,h,profile,lights,screen,scale,mask,wet=0){
 if(profile.streetGlow<.015||scale<.25)return;
 g.save();g.beginPath();g.rect(0,0,w,h);for(const p of masks(mask))tracePolygon(g,p);g.clip('evenodd');
 const candidates=profile.refined?lights.map(l=>({l,p:screen(l.x,l.y)})).filter(({p:[x,y]})=>x>=-50&&x<=w+50&&y>=-50&&y<=h+50).sort((a,b)=>Math.hypot(a.p[0]-w/2,a.p[1]-h/2)-Math.hypot(b.p[0]-w/2,b.p[1]-h/2)).slice(0,profile.lightBudget||110).map(v=>v.l):lights;
 for(const l of candidates){const cool=l.tint==='cool',pool=cool?'196,230,255':'255,211,136',edge=cool?'180,220,255':'255,192,102',core=cool?'227,249,255':'255,241,193';const [x,y]=screen(l.x,l.y),r=Math.min(45,Math.max(3,scale*(l.radius||6)));if(x<-r||x>w+r||y<-r||y>h+r)continue;
  // Ground pool in the same 2:1 projection rather than a giant floating light.
  g.save();g.translate(x,y);g.scale(1,.55);const floor=g.createRadialGradient(0,0,0,0,0,r);floor.addColorStop(0,'rgba('+pool+','+profile.streetGlow*.46+')');floor.addColorStop(1,'rgba('+edge+',0)');g.fillStyle=floor;g.fillRect(-r,-r,r*2,r*2);g.restore();
  if(wet>.08){g.save();g.translate(x,y);g.scale(1,.42);const rr=r*1.7,reflection=g.createRadialGradient(0,0,0,0,0,rr);reflection.addColorStop(0,'rgba('+pool+','+(profile.streetGlow*wet*.19)+')');reflection.addColorStop(1,'rgba('+pool+',0)');g.fillStyle=reflection;g.fillRect(-rr,-rr,rr*2,rr*2);g.restore()}
  const yy=y-(l.z||0)*scale*.866,small=Math.max(1.3,Math.min(5,scale*.7)),halo=g.createRadialGradient(x,yy,0,x,yy,small*2.6);halo.addColorStop(0,'rgba('+core+','+profile.streetGlow+')');halo.addColorStop(1,'rgba('+pool+',0)');g.fillStyle=halo;g.fillRect(x-small*2.6,yy-small*2.6,small*5.2,small*5.2);g.fillStyle='rgba('+core+','+profile.night*.9+')';g.fillRect(Math.round(x)-small*.36,Math.round(yy)-small*.36,Math.max(1,small*.72),Math.max(1,small*.72))
 }
 g.restore();
}

// Interior lighting stays on at night; only bounded visible pools are drawn,
// and they are clipped to the cutaway, separate from the exterior darkness.
export function paintIndoorLights(g,w,h,profile,screen,scale,sites){
 if(scale<.55||!sites.length||profile.night+profile.interiorShade<.025)return;
 const strength=.045+profile.night*.095+profile.interiorShade*.25;
 for(const site of sites){
  g.save();g.beginPath();tracePolygon(g,cutawayPolygon(screen,scale,site,12));g.clip();
  for(const l of warehouseLights){
   const [x,y]=screen(site.x+l.x,site.y+l.y),r=Math.min(65,scale*l.radius*.8);
   if(x<-r||x>w+r||y<-r||y>h+r)continue;
   g.save();g.translate(x,y);g.scale(1,.52);
   const glow=g.createRadialGradient(0,0,0,0,0,r);glow.addColorStop(0,'rgba(222,240,252,'+strength+')');glow.addColorStop(1,'rgba(222,240,252,0)');g.fillStyle=glow;g.fillRect(-r,-r,2*r,2*r);g.restore();
  }
  g.restore();
 }
}

 // Hour-driven outdoor light. The old profile stays available for A/B comparison.
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
export function atmosphereProfile(hour,cloud=0){
 const h=((hour%24)+24)%24,c=clamp(cloud,0,1);
 const sun=smooth((h-5)/2.4)*smooth((19.4-h)/2.4),night=1-sun;
 const dawn=Math.exp(-Math.pow((h-6.15)/1.05,2)),dusk=Math.exp(-Math.pow((h-18.15)/1.15,2)),gold=Math.max(dawn,dusk)*(1-c*.76);
 const blue=Math.max(Math.exp(-Math.pow((h-5.15)/.85,2)),Math.exp(-Math.pow((h-19.45)/.9,2)));
 return {refined:true,hour:h,day:sun,night,exteriorShade:.49*night+.12*c,interiorShade:.042*night+.024*c,
  streetGlow:smooth((night-.23)/.72)*.92,windowGlow:smooth((night-.18)/.65)*.94,
  twilight:gold*.27,blueHour:blue*.10,haze:.035+.075*c,
  warmSide:dawn>dusk?'east':'west',riverColor:gold>.30?'#ffd29a':night>.57?'#a2c8f4':'#d5eee4',
  riverGlow:(.22+.36*gold+.12*sun)*(1-.55*c),sunColor:gold>.3?'#ffb36e':'#fff2d9'};
}
export function solarShadow(hour,cloud=0){
 const h=Math.round((((hour%24)+24)%24)*2)/2,c=Math.round(clamp(cloud,0,1)*4)/4;
 const sun=Math.max(0,Math.sin((h-6)*Math.PI/12)),angle=(h-6)*Math.PI/12;
 const extent=(.28+1.35*(1-sun))*(1-c*.58)*smooth(sun*5);
 return {key:h+'|'+c,x:-Math.cos(angle)*extent,y:(.38+.3*Math.sin(angle))*extent,opacity:(.11+.19*sun)*(1-.74*c)};
}
export function windowLit(id,component,hour){
 const n=Math.abs(Math.sin(id*12.9898+component*78.233)*43758.5453)%1;
 const h=((hour%24)+24)%24,occupancy=h>=23||h<5?.29:h>=19||h<7?.72:.47;
 return n<occupancy;
}

