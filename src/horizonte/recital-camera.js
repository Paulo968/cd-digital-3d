import {recitalTiming} from './recital-score.js';
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)};
export function recitalCamera(t,w=960,h=600){
 const start=recitalTiming.intro,end=recitalTiming.musicEnd;
 // Hold the portrait through the virtuoso passage; return to the seats for applause.
 const approach=ease((t-start-.25)/2.8),retreat=1-ease((t-end+1.6)/1.6),close=approach*retreat;
 const portrait=h>w,base=portrait?h/600:Math.min(w/960,h/600),zoom=base*(1+close*(portrait?.66:.76));
 return {zoom,x:480,y:300-close*(portrait?52:65),close};
}
export function recitalViewport(width,height){return width<600&&height>width?{width:640,height:720}:{width:960,height:600}}
