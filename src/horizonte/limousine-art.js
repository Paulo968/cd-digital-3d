// Original pixel-dimetric stretch car and fictional eccentric musician.
// Shared geometry keeps the roof and passenger consistent in 2D and experimental 3D.
export function limousineParts(time=0,open=true,moving=true,showDoor=0,frontDoor=0,hidePassenger=false){
 const parts=[],b=(x,y,z,l,w,h,color)=>parts.push({x,y,z,l,w,h,color});
 const cream='#f9f6eb',glass='#425c65',chrome='#aab6b3';
 for(const x of [-3.35,3.4])for(const y of [-.96,.96]){b(x,y,.035,.74,.32,.72,'#303b3c');b(x,y*1.065,.19,.40,.09,.40,chrome)}
 b(0,0,.38,9.35,2.05,.66,'#f0ebdb');
 // cabin pillars, glass and roof perimeter; central opening is genuine geometry.
 b(-.25,0,1.04,6.4,1.83,.10,'#35434b');
 for(const x of [-3.45,2.95])b(x,0,1.14,.12,1.73,.39,glass);
 for(const y of [-.925,.925]){
  for(const x of [-2.67,-1.62,-.57,.48,1.53,2.45]){
   b(x,y,1.15,.91,.06,.36,glass);b(x,y,1.12,.91,.07,.045,chrome);
   b(x+.14,y*1.11,.83,.22,.04,.035,'#8d9a99');
  }
  for(const x of [-3.38,-2.13,-1.08,-.03,1.02,2.07,2.92])b(x,y,1.13,.13,.12,.42,cream);
  b(0,y*1.12,.49,8.65,.045,.09,chrome);
  b(-.25,y*.84,1.52,6.4,.29,.13,cream);
 }
 b(-2.62,0,1.52,1.66,1.83,.13,cream);b(1.03,0,1.52,3.84,1.83,.13,cream);
 // Opening spans -1.79 to -.89; visible dark sliding panel if weather closes it.
 b(-1.34,0,1.48,.94,1.24,.06,'#27363b');
 if(!open)b(-1.34,0,1.54,.95,1.25,.10,'#68828c');
 if(open&&!hidePassenger){
  // Original blocky retro outfit and bowl-shaped hair. Torso emerges above roof.
  const x=-1.34,sk='#e5b391',hair='#483026',jacket='#ad416b',sleeves='#574d8b',shirt='#e5b76b';
  b(x,0,1.3,.43,.53,.36,'#658ba5');b(x,0,1.62,.43,.66,.49,jacket);
  b(x,0,1.95,.44,.66,.15,sleeves);b(x+.23,0,1.72,.035,.045,.33,shirt);b(x,0,2.08,.23,.27,.15,sk);
  b(x+.03,0,2.22,.45,.48,.39,sk);
  b(x-.045,0,2.47,.58,.60,.13,hair);b(x-.045,0,2.60,.48,.49,.09,hair);b(x-.05,0,2.67,.33,.36,.04,'#4b3427');b(x-.22,0,2.25,.15,.55,.27,hair);
  for(const y of [-.255,.255]){b(x-.06,y,2.33,.39,.10,.23,hair);b(x+.267,y*.46,2.38,.035,.16,.075,'#a63547');b(x+.29,y*.46,2.38,.035,.13,.05,'#24232c')}
  b(x+.268,0,2.275,.045,.14,.04,'#9a5843');
  const wave=(moving?Math.sin(time*3.8):0)*.10;
  b(x,.43,1.79,.24,.23,.30,sleeves);b(x+.06,.62,1.86,.22,.30,.19,sleeves);b(x+.11,.76,1.84,.20,.16,.17,sk);
  b(x,-.42,1.81,.24,.23,.34,sleeves);b(x+.05,-.56,2.06+wave,.19,.20,.42,sleeves);b(x+.05,-.56,2.45+wave,.20,.20,.18,sk);
 }
 // Stepped hinged door overlays for the original staged event (left side).
 for(const [x,q] of [[-1.55,showDoor],[2.55,frontDoor]])if(q>.02){b(x,-1.075,.55,.88,.065,.89,'#34454a');const angle=q*1.19;for(let i=0;i<7;i++){const u=(i+.5)/7*.88;b(x-.44+u*Math.cos(angle),-1.09-u*Math.sin(angle),.55,.15,.13,.56,cream);b(x-.44+u*Math.cos(angle),-1.09-u*Math.sin(angle),1.11,.15,.10,.33,glass)}}
 b(3.03,0,.99,2.35,1.87,.10,'#fffbec');b(-4.03,0,1.03,1.1,1.85,.09,'#fff9ed');
 b(4.71,0,.50,.10,2.04,.15,chrome);b(-4.71,0,.50,.10,2.04,.15,chrome);
 for(const y of [-.75,.75]){b(4.69,y,.78,.06,.39,.17,'#ffefb1');b(-4.69,y,.78,.06,.37,.17,'#b2524d')}
 return parts;
}

