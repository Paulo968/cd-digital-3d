import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
const html=readFileSync(new URL('../public/vila/distrito/index.html',import.meta.url),'utf8'),code=html.split('<script>')[1].split('</script>')[0]
const nodes=new Map(),gradient={addColorStop(){}},painter=new Proxy({measureText:s=>({width:String(s).length*6}),createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},{get:(o,k)=>k in o?o[k]:(()=>{})})
let width=1120,height=690,serial=0
function node(id){if(nodes.has(id))return nodes.get(id);const n={id,style:{},dataset:{},innerHTML:'',textContent:'',value:'',classList:{toggle(){},add(){},remove(){}},addEventListener(){},setAttribute(){},appendChild(c){nodes.set(c.id,c)},querySelector(q){return node(id+q)},getBoundingClientRect(){return{width,height}}};if(id==='map')n.getContext=()=>painter;nodes.set(id,n);return n}
const cx=vm.createContext({window:{devicePixelRatio:3},document:{getElementById:node,querySelectorAll:()=>[],createElement:()=>{const el=node('n'+serial++);el.getContext=()=>painter;el.toDataURL=()=>'';return el}},performance:{now:()=>0},requestAnimationFrame(){},ResizeObserver:class{observe(){}}})
vm.runInContext(code,cx)
const call=s=>vm.runInContext(s,cx)
const result=call(`(()=>{
 const check=(v,m)=>{if(!v)throw Error(m)};
 const j={offset:0};check(townSignal(j,0)==='x'&&townSignal(j,11)==='clear'&&townSignal(j,16)==='y'&&townSignal(j,24)==='clear','semaphore phase');
 const road=roadRoute(townRoad("west","east"));check(road.crossings.length>=5,'intermediate intersection detection');
 for(const w of WALKERS){check(w.route.length>0,'pedestrian route');for(let d=0;d<w.route.length;d+=1){const p=townAlong(w.route,d);check(Math.abs(p.x-riverX(p.y))>32,'pedestrian in pond');check(Math.hypot(p.x-357,p.y-220)>13.5,'pedestrian in fountain');}}
 resetState();S.loads=[];S.loadSerial=0;S.nextLoadWave=1e9;
 const planned=['Mercado Aurora','Comércio Central','Terminal Horizonte','Rio Verde','Brasília','Goiânia'].map((destination,i)=>addLoad({destination,volumes:6,sector:i,arrival:0,deadline:600}));
 check(planned.every(Boolean),'scheduled test loads');
 let maxLocks=0,waitSamples=0,minDistance=Infinity,stoppedSamples=0;const prior=new Map();const busMotion=new Set();
 for(let i=0;i<48000;i++){
  step(.05);
  if(i%4!==0)continue;
  const t=S.town,actors=[...t.cars,...t.trips.filter(a=>a.finished===null)].filter(a=>a.onRoad);
  // Check that junction reservations belong to active vehicles and that a moving vehicle crossing a node owns it.
  const owners=new Set();for(const [id,owner] of t.locks){check(!owners.has(owner),'second simultaneous junction reservation');owners.add(owner);check(actors.some(a=>a.id===owner&&a.permit===id),'dangling intersection lock');}
  for(const a of actors){
   check(Number.isFinite(a.pos+a.velocity)&&a.pos>=0&&a.pos<=a.route.length+.001,'bounded vehicle position');
   if(a.kind==='bus'&&a.pos>100&&a.velocity>0)busMotion.add(a.id);
   if(a.kind==='truck'){const old=prior.get(a.id)??0;check(a.pos>=old,'truck travelled backward');prior.set(a.id,a.pos);}
   for(const c of a.route.crossings)if(Math.abs(a.pos-c.d)<3.5)check(a.permit===c.id&&t.locks.get(c.id)===a.id,'unreserved junction crossing '+a.id+' '+c.id);
   if(a.waiting){waitSamples++;if(a.velocity===0)stoppedSamples++;}
  }
  maxLocks=Math.max(maxLocks,t.locks.size);
  for(let k=0;k<actors.length;k++)for(let l=k+1;l<actors.length;l++){const a=roadPose(actors[k]),b=roadPose(actors[l]);minDistance=Math.min(minDistance,Math.hypot(a.x-b.x,a.y-b.y));}
  if(i%200===0){check(inventoryCheck(true).ok&&townSummary().ok&&checkLoads().ok,'inventory or load invariant');}
 }
 const t=townSummary();check(t.ok&&t.inTransit===0&&t.delivered===3&&t.exited===3&&t.volumes===36,'all six loads reached destinations');
 check(busMotion.size===2&&S.town.cars.filter(a=>a.kind==='bus').every(a=>a.stopEvents>0),'both urban buses navigated and stopped on the graph');check(maxLocks>0&&waitSamples>0&&stoppedSamples>0,'traffic never actually waited');check(minDistance>5.5,'severe vehicle center overlap');
 const before=JSON.stringify({time:S.t,inventory:inventoryCheck(true),town:townSummary()});
 const lights=['morning','sunset','night'].map(mode=>sceneLight(S.t,mode));check(lights[0].dark<lights[2].dark&&lights[1].warm>lights[0].warm,'lighting palettes');
 for(const mode of ['auto','morning','sunset','night']){setLightMode(mode);openTown();draw();streetSelect(1);draw();}
 check(before===JSON.stringify({time:S.t,inventory:inventoryCheck(true),town:townSummary()}),'visual mode affected logistics');
 return {maxLocks,waitSamples,stoppedSamples,minDistance,trafficSteps:S.town.trafficSteps,town:t};
 })()`)
assert(result.town.ok)
console.log('PASS: intersection reservation, signal waits, lane motion, two urban buses, pedestrian paths, six deliveries, lighting independence',result)
