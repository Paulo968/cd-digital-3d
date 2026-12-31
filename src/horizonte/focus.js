// A real screen-space focus lens, independent of world geography and simulation.
// Peripheral image = downsampled frame; no duplicate terrain or replacement map.
export function lens(w,h){return {cx:w*.5,cy:h*.48,rx:w*.50,ry:h*.53,inner:.49,outer:1}}
export function lensDistance(x,y,w,h){const l=lens(w,h);return Math.hypot((x-l.cx)/l.rx,(y-l.cy)/l.ry)}
export function detailLevel(scale,x,y,w,h,enabled=true){
 if(scale<.52)return 0;
 if(scale<1.7)return 1;
 return !enabled||lensDistance(x,y,w,h)<.93?2:1;
}
export function makeFocusCompositor(canvas){
 const ctx=canvas.getContext('2d'),low=document.createElement('canvas'),lc=low.getContext('2d',{alpha:false});let pixels=0;
 function paint(source,enabled,scale){
  const w=source.width,h=source.height;
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w,h);
  if(!enabled||scale<.11){pixels=0;return}
  // Two-pass smooth minification and magnification approximates an optical blur
  // without expensive per-pixel CPU filters. The original sharp frame is untouched.
  const down=scale>2.5?5:4,sw=Math.max(1,Math.ceil(w/down)),sh=Math.max(1,Math.ceil(h/down));
  if(low.width!==sw||low.height!==sh){low.width=sw;low.height=sh}
  lc.imageSmoothingEnabled=true;lc.imageSmoothingQuality='high';lc.drawImage(source,0,0,sw,sh);
  ctx.globalCompositeOperation='source-over';ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  ctx.drawImage(low,0,0,w,h);
  const {cx,cy,rx,ry,inner,outer}=lens(w,h);
  ctx.globalCompositeOperation='destination-in';ctx.setTransform(rx,0,0,ry,cx,cy);
  const mask=ctx.createRadialGradient(0,0,inner,0,0,outer);
  mask.addColorStop(0,'#0000');mask.addColorStop(.32,'rgba(0,0,0,.12)');mask.addColorStop(.73,'rgba(0,0,0,.86)');mask.addColorStop(1,'rgba(0,0,0,.98)');
  ctx.fillStyle=mask;ctx.fillRect(-cx/rx,-cy/ry,w/rx,h/ry);
  ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation='source-over';pixels=sw*sh;
 }
 return {paint,pixels:()=>pixels}
}
