// Shared pixel pilot layout: art and collision bodies use the same coordinates.
import {collider} from './physics.js';
export const LIVE_RACKS=[
 ...[-43,-35,-27,-21.6].flatMap(x=>Array.from({length:5},(_,i)=>({x,z:32.4+i*3.8}))),
 ...[-35,-27,-21.6].flatMap(x=>[19.5,23.3,27.1].map(z=>({x,z})))
];
export const FLOOR_STACKS=[-57,-52].flatMap(x=>[33.5,37.3,41.1,44.9,48.7].flatMap(z=>[-.7,.7].map(dz=>({x,z:z+dz,h:2.56}))));
export const RECEIVING_STACKS=[-63,-60.6].flatMap(x=>[2.5,5,7.5,15,17.5].map(z=>({x,z,h:1.28})));
export const POSTS=[-57,-50.3,-37,-27].map(x=>({x,z:25})); // shifted clear of the live retrátil aisle
export const rackId=(x,z)=>'rack:'+x+':'+z.toFixed(2);
const box=(id,x,z,w,d,h)=>collider(id,x,h/2,z,w/2,h/2,d/2,0,id,'solid');
export const PIXEL_SOLIDS=[
 ...LIVE_RACKS.map(({x,z})=>box(rackId(x,z),x,z,3.1,3.58,8.76)),
 ...FLOOR_STACKS.map(({x,z,h},i)=>box('reserve-floor:'+i,x,z,1.12,1.1,h)),
 ...RECEIVING_STACKS.map(({x,z,h},i)=>box('receiving-floor:'+i,x,z,1.12,1.1,h)),
 ...POSTS.map(({x,z},i)=>box('column:'+i,x,z,.64,.64,5.4)),
 box('receiving-desk',-61.5,-3.325,2.2,1.15,1.5),
 ...[4.2,8.1,12].map(z=>box('flowrack:'+z,-34.775,z+1.65,1.05,3.3,2.45)),
 box('pick-bench',-31.5,8.295,2.2,1.15,1.45),
 box('check-bench',-24,8.295,2.2,1.15,1.5),
 box('belt',-27.35,8.34,3.1,.78,1.07),
 box('wall-east',-19.075,20.5,.25,59,3),
 box('wall-north',-42,49.835,46,.27,3.6),
 ...[-60,-56,-52,-48,-44,-40,-36,-32,-28,-24].map(x=>box('dock:'+x,x,-9.145,3.60,.35,3.50))
];
