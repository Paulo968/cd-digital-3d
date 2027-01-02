// Original hand-drawn pixel-art performer with hinged arms, violin and score-driven bow.
// The coordinate grid is intentionally small: each unit is a crisp two-pixel block.
import {paganiniNotes,recitalTiming} from './recital-score.js';
const clamp=x=>Math.max(0,Math.min(1,x));
export function performerPose(t,phase){
 const now=t-recitalTiming.intro;let i=0;
 while(i+1<paganiniNotes.length&&paganiniNotes[i+1].at<=now)i++;
 const note=paganiniNotes[i],progress=clamp((now-note.at)/note.duration);
 const stroke=phase==='playing'?(i%2?1-progress:progress):.5;
 const bowing=phase==='applause'?Math.sin(clamp((t-recitalTiming.musicEnd-.25)/1.85)*Math.PI):0;
 return {stroke,finger:phase==='playing'?clamp((note.pitches[0]-57)/36):0,bowing,playing:phase==='playing'||phase==='intro'};
}
export function drawPaganiniSprite(g,t,phase){
 const pose=performerPose(t,phase);
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
 const poly=(pts,c)=>{g.fillStyle=c;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(Math.round(x),Math.round(y)):g.moveTo(Math.round(x),Math.round(y)));g.closePath();g.fill()};
 const line=(a,b,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(Math.round(a[0]),Math.round(a[1]));g.lineTo(Math.round(b[0]),Math.round(b[1]));g.stroke()};
 const dark='#171722',black='#211e28',coat='#282837',light='#434455',glint='#555362',shirt='#f3dfb6',skin='#d7a16e',shade='#996444',highlight='#f1c595';
 g.save();g.translate(480,370);
 // Contact shadow is painted before the character and remains still during the bow.
 rect(-41,-3,82,8,'#6b4435');rect(-33,0,66,5,'#51372f');
 g.scale(2,2);g.rotate(pose.bowing*.28);
 // Slim, elegant trousers and polished period shoes.
 poly([[-11,-30],[-1,-30],[-2,-4],[-4,0],[-13,0],[-12,-7]],dark);
 poly([[1,-30],[12,-31],[12,-6],[14,0],[4,0],[1,-5]],dark);
 rect(-9,-29,4,22,coat);rect(5,-27,5,20,coat);rect(-10,-25,1,19,light);rect(10,-24,1,18,light);
 poly([[-11,-5],[-4,-5],[-3,1],[-7,3],[-17,3],[-18,1],[-16,-2]],'#11141d');
 poly([[4,-5],[12,-5],[18,-1],[19,2],[7,3],[3,1]],'#11141d');
 rect(-15,-1,7,1,'#61554f');rect(9,-1,7,1,'#61554f');
 // Tailcoat: long split tails, visible lining, lapels, waistcoat, cuff links.
 poly([[-14,-74],[-8,-78],[9,-78],[15,-73],[18,-48],[13,-31],[10,-15],[3,-22],[0,-36],[-4,-22],[-12,-16],[-16,-36],[-19,-49]],dark);
 poly([[-13,-73],[-6,-76],[-8,-48],[-11,-34],[-6,-25],[-12,-20],[-15,-38],[-17,-53]],coat);
 poly([[7,-76],[14,-72],[16,-53],[13,-38],[11,-24],[5,-28],[5,-40],[9,-56]],coat);
 rect(-12,-67,2,15,light);rect(11,-65,2,12,light);
 poly([[-7,-77],[8,-77],[7,-48],[2,-43],[-5,-48]],'#aa926d');
 poly([[-5,-75],[5,-75],[6,-51],[0,-47],[-5,-51]],shirt);
 poly([[-8,-78],[-14,-73],[-6,-64],[-10,-60],[-3,-49],[-5,-69]],glint);
 poly([[8,-78],[14,-73],[7,-64],[11,-60],[4,-48],[6,-69]],light);
 rect(-2,-68,4,3,'#2d252c');rect(-1,-64,2,3,'#4f3b32');rect(0,-58,2,2,'#75604a');rect(0,-53,2,2,'#75604a');
 rect(-12,-47,5,1,'#6b6770');rect(8,-45,5,1,'#77707a');
 // Face: a long, narrow historical silhouette, dark curls, large nose and sideburns.
 poly([[-8,-91],[-8,-79],[-5,-75],[4,-75],[8,-79],[8,-90]],shade);
 poly([[-7,-89],[5,-89],[5,-78],[1,-76],[-5,-80]],skin);
 poly([[-10,-108],[-5,-112],[6,-112],[12,-108],[15,-101],[12,-90],[8,-87],[3,-86],[-3,-88],[-8,-91],[-12,-97]],'#412a27');
 poly([[-8,-106],[-4,-109],[6,-109],[10,-105],[11,-98],[9,-91],[5,-88],[-1,-88],[-6,-92],[-8,-98]],skin);
 poly([[-5,-107],[3,-107],[7,-104],[8,-100],[5,-97],[5,-93],[2,-91],[-2,-93],[-3,-98]],highlight);
 rect(-8,-100,2,5,shade);rect(8,-98,2,5,shade);
 rect(-4,-101,4,1,'#4b312b');rect(4,-101,4,1,'#4b312b');rect(-3,-99,3,2,'#261f22');rect(5,-99,2,2,'#261f22');rect(-2,-99,1,1,'#fff1cf');rect(5,-99,1,1,'#fff1cf');
 poly([[1,-98],[3,-96],[4,-94],[1,-93],[-1,-94]],'#b97e52');rect(1,-94,2,1,'#e4b18a');rect(-2,-91,6,1,'#835447');rect(0,-90,3,1,'#f2c292');
 // Articulated pixels for wavy, shoulder-length dark hair, not a generic helmet.
 poly([[-16,-108],[-13,-114],[-6,-117],[5,-117],[12,-114],[16,-109],[17,-101],[15,-97],[15,-90],[12,-85],[8,-88],[10,-96],[10,-104],[5,-109],[-1,-110],[-5,-106],[-9,-106],[-10,-97],[-9,-91],[-11,-86],[-15,-89],[-17,-96]],'#25222b');
 const curls=[[-14,-110,3,4],[-10,-114,4,3],[-5,-115,4,2],[1,-115,4,3],[7,-113,4,3],[12,-109,3,4],[-16,-103,3,5],[-14,-95,3,5],[12,-101,3,5],[12,-92,3,4],[-11,-106,2,3],[5,-111,3,2]];
 for(const [x,y,w,h] of curls){rect(x,y,w,h,'#4c3a37');rect(x,y,Math.max(1,w-1),1,'#755846')}
 // Collar above the coat, under the jaw.
 poly([[-7,-81],[-1,-77],[-5,-73],[-10,-77]],shirt);poly([[6,-81],[1,-77],[6,-73],[9,-77]],'#c8b690');rect(-2,-76,5,2,'#25232b');
 const violin=pose.playing,elbow=violin?[-28,-56]:[-19,-49],left=violin?[-43+pose.finger*9,-71-2*pose.finger]:[-25,-31];
 // Left arm and little cuff; the hand follows the position on the fingerboard.
 line([-13,-72],elbow,dark,10);line([-13,-73],elbow,coat,7);line(elbow,left,dark,9);line(elbow,left,light,6);
 rect(left[0]-3,left[1]-3,6,6,shirt);rect(left[0]-4,left[1]-4,6,5,skin);rect(left[0]-4,left[1]-4,5,1,highlight);
 // Violin: figure-eight belly, ebony fingerboard and chinrest, bridge, f holes and four strings.
 g.save();g.translate(violin?-10:-25,violin?-75:-28);g.rotate(violin?-.16:1.40);
 poly([[-19,-9],[-14,-13],[-7,-14],[-2,-10],[2,-7],[6,-9],[11,-9],[17,-6],[19,-1],[18,5],[14,9],[8,10],[3,7],[-2,8],[-7,13],[-14,12],[-19,8],[-22,2],[-21,-5]],'#5c3026');
 poly([[-18,-8],[-13,-11],[-7,-12],[-3,-8],[1,-5],[6,-7],[11,-7],[16,-4],[17,2],[14,6],[9,8],[4,5],[-1,6],[-7,11],[-13,10],[-18,6],[-19,1]],'#a65d2e');
 poly([[-17,-7],[-12,-10],[-7,-10],[-4,-6],[-7,0],[-5,5],[-9,9],[-14,7],[-18,3]],'#d38943');
 poly([[2,-3],[7,-5],[12,-4],[15,0],[14,4],[9,6],[4,3]],'#cb7d34');
 rect(-15,-6,7,1,'#f6bd69');rect(-17,-3,1,5,'#ed9f50');rect(-13,7,5,1,'#7e3c28');
 // Neck extends toward the player's left hand, pegs and scroll are readable.
 rect(-39,-3,23,6,'#744a34');rect(-40,-3,24,4,'#30272b');rect(-44,-5,6,9,'#92532f');rect(-46,-4,3,4,'#bf7b3e');rect(-45,-7,3,3,'#30272b');rect(-40,4,3,3,'#30272b');
 rect(6,-3,9,6,'#4c2c2b');rect(0,-6,2,12,'#ebc484');rect(2,-6,1,11,'#785033');
 for(const yy of [-2,-1,0,1])rect(-43,yy,50,1,yy%2?'#deb98a':'#f2dfb4');
 // Tiny f-holes, bridge and tailpiece details.
 rect(-6,-9,2,3,'#522c29');rect(-7,-6,2,3,'#522c29');rect(-5,-5,1,2,'#522c29');
 rect(-6,5,2,4,'#522c29');rect(-7,3,2,2,'#522c29');rect(13,4,3,3,'#33272b');
 g.restore();
 // Right arm tracks the bow's actual fixed line at the strings.
 const slide=(pose.stroke-.5)*27,right=violin?[10+slide*.3,-46+slide]:[19,-35],re=violin?[25+slide*.2,-57+slide*.3]:[20,-56];
 line([13,-71],re,dark,11);line([13,-70],re,coat,8);line(re,right,dark,10);line(re,right,light,7);
 rect(right[0]-3,right[1]-4,6,7,shirt);rect(right[0]-2,right[1]-3,6,5,skin);rect(right[0],right[1]-3,4,1,highlight);
 // Hair and wooden stick travel together, crossing the instrument rather than floating.
 const top=violin?[right[0]-21,right[1]-64]:[right[0]+5,right[1]-22];
 line([right[0]-1,right[1]],top,'#71412d',2.3);
 line([right[0]+1,right[1]-1],[top[0]+2,top[1]],'#f5e4c6',1.2);
 rect(right[0]-3,right[1]-2,4,4,'#38262a');
 g.restore();
}
