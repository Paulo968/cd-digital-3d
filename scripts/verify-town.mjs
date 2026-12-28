import { distritoHTML } from './distrito-source.mjs'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
const html=distritoHTML(),code=html.split('<script>')[1].split('</script>')[0]
const nodes=new Map(),gradient={addColorStop(){}},painter=new Proxy({measureText:s=>({width:String(s).length*6}),createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},{get:(o,k)=>k in o?o[k]:(()=>{})})
let width=1120,height=690,serial=0
function node(id){if(nodes.has(id))return nodes.get(id);const n={id,style:{},dataset:{},innerHTML:'',textContent:'',value:'',classList:{toggle(){},add(){},remove(){}},addEventListener(){},setAttribute(){},appendChild(c){nodes.set(c.id,c)},querySelector(q){return node(id+q)},getBoundingClientRect(){return{width,height}}};if(id==='map')n.getContext=()=>painter;nodes.set(id,n);return n}
const cx=vm.createContext({window:{devicePixelRatio:3},document:{getElementById:node,querySelectorAll:()=>[],createElement:()=>{const el=node('n'+serial++);el.getContext=()=>painter;el.toDataURL=()=>'';return el}},performance:{now:()=>0},requestAnimationFrame(){},ResizeObserver:class{observe(){}}})
vm.runInContext(code,cx)
const call=s=>vm.runInContext(s,cx)
const result=call(`(()=>{
 const check=(v,m)=>{if(!v)throw Error(m)};
 check(!streetMode&&!townMode&&flowMode,"didactic CD maquette is default, city optional");check(TOWN_BOUNDS.w*TOWN_BOUNDS.h>=5*1800*1350,"region size");check(houses.length>=450&&halls.length>=15&&DISTRICTS.length>=5&&TE.length>=280&&civicSites.length===5&&commercialRow.length===5&&WALKERS.length===20,"urban content");for(const [id] of Object.entries(TN))check(townRoad("gate",id).length>=1,"connected road");// Every drawn road crossing must be represented by a graph node (no invisible junctions).
 for(let i=0;i<TE.length;i++)for(let j=i+1;j<TE.length;j++){const a=TE[i],b=TE[j];if([a.a,a.b].some(id=>id===b.a||id===b.b))continue;const [p,q,r,s]=[TN[a.a],TN[a.b],TN[b.a],TN[b.b]],x=q[0]-p[0],y=q[1]-p[1],u=s[0]-r[0],v=s[1]-r[1],det=x*v-y*u;if(Math.abs(det)<.00001)continue;const t=((r[0]-p[0])*v-(r[1]-p[1])*u)/det,k=((r[0]-p[0])*y-(r[1]-p[1])*x)/det;check(!(t>0&&t<1&&k>0&&k<1),'road crosses without junction');}
 check(DISTRICTS.length===10&&metroTowers.length>=24,'neighboring metropolitan districts');check(TE.length>=340&&houses.length>=620,'expanded urban network and residential density');check(S.town.cars.length===42,'new district traffic');
 const g=townPath('Goiânia');check(!g.local&&g.p.includes(TN.hwyE)&&g.p.at(-1)===TN.goianiaTerminal,'Goiânia uses shared regional highway and terminal');
 check(ambientRoutes.every(r=>r.crossings[0]?.d>12),'traffic must spawn away from junction');
 resetState();S.loads=[];S.loadSerial=0;S.nextLoadWave=1e9;
 const local=addLoad({destination:'Mercado Aurora',volumes:6,sector:0,deadline:480});
 const local2=addLoad({destination:'Comércio Central',volumes:12,sector:1,deadline:480});
 const local3=addLoad({destination:'Terminal Horizonte',volumes:18,sector:2,deadline:480});
 const regional=addLoad({destination:'Rio Verde',volumes:24,sector:3,deadline:600});
 const pharmacy=addLoad({destination:'Farmácia São Lucas',volumes:6,sector:4,deadline:600});
 const supermarket=addLoad({destination:'Supermercado das Flores',volumes:12,sector:5,deadline:600});
 check(townPath(pharmacy.destination).p.at(-1)===TN.clinic&&townPath(supermarket.destination).p.at(-1)===TN.flowers,'new store access routes');
 check([local,local2,local3,regional,pharmacy,supermarket].every(Boolean),'valid destinations');
 const seen=new Set();
 for(let i=0;i<42000;i++){step(.05);for(const t of S.town.trips){const l=S.loads.find(l=>l.id===t.id);check(l?.departed&&l.loaded===l.volumes&&t.volumes===l.volumes,'trip originates after departure');const v=townAlong(t.route,t.pos);check(Number.isFinite(v.x+v.y+v.a)&&v.x>=TOWN_BOUNDS.minX&&v.x<=TOWN_BOUNDS.maxX&&v.y>=TOWN_BOUNDS.minY&&v.y<=TOWN_BOUNDS.maxY,'bounded route');if(t.finished!==null)check(t.finished>=t.arrives,'no premature delivery');seen.add(t.id);}
 if(i%200===0){check(inventoryCheck(true).ok&&townSummary().ok&&checkLoads().ok,'conservation across town');}}
 check(seen.size===6&&S.town.delivered===5&&S.town.exited===1&&S.town.deliveredVolumes===54&&S.town.exitedVolumes===24,'local delivery vs regional exit');
 const before=JSON.stringify({t:S.t,inv:inventoryCheck(true),town:townSummary()});
 openTown();draw();check(townCam.zoom>=4.8,'city opens closer than the region');setWeather('rain');setLightMode('night');draw();resetCam();draw();setWeather('dry');setLightMode('auto');openTown();draw();townFocus(369,201,5.8);draw();townFocus(1175,920,4.1);draw();townZoom(2);townPan(-30,10);draw();night=true;draw();night=false;streetSelect(1);draw();
 check(before===JSON.stringify({t:S.t,inv:inventoryCheck(true),town:townSummary()}),'camera cannot alter operation');
 return townSummary()
})()`)
assert(result.ok)
for(const size of [[1120,690],[390,470]]){[width,height]=size;for(const mode of ['light','balanced','cinematic']){for(const art of ['illustrated','classic','pixel'])call('artMode="'+art+'";openTown();setGraphics("'+mode+'");draw();streetSelect(1);draw();equipmentCamera("front");draw();equipmentCamera("trans");draw()')}}
console.log('PASS: real departure integration, local deliveries, regional exits, 78 tracked volumes including two new retail destinations, town/camera rendering across visual and graphics profiles',result)
