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
 check(!streetMode&&townMode,"city is default, not aisle camera");check(TOWN_BOUNDS.w*TOWN_BOUNDS.h>=4*840*640,"region size");check(houses.length>=120&&halls.length>=8&&civicSites.length===5&&commercialRow.length===5&&WALKERS.length===20,"urban content");for(const [id] of Object.entries(TN))check(townRoad("gate",id).length>=1,"connected road");resetState();S.loads=[];S.loadSerial=0;S.nextLoadWave=1e9;
 const local=addLoad({destination:'Mercado Aurora',volumes:6,sector:0,deadline:480});
 const local2=addLoad({destination:'Comércio Central',volumes:12,sector:1,deadline:480});
 const local3=addLoad({destination:'Terminal Horizonte',volumes:18,sector:2,deadline:480});
 const regional=addLoad({destination:'Rio Verde',volumes:24,sector:3,deadline:600});
 const pharmacy=addLoad({destination:'Farmácia São Lucas',volumes:6,sector:4,deadline:600});
 const supermarket=addLoad({destination:'Supermercado das Flores',volumes:12,sector:5,deadline:600});
 check(townPath(pharmacy.destination).p.at(-1)===TN.clinic&&townPath(supermarket.destination).p.at(-1)===TN.flowers,'new store access routes');
 check([local,local2,local3,regional,pharmacy,supermarket].every(Boolean),'valid destinations');
 const seen=new Set();
 for(let i=0;i<42000;i++){step(.05);for(const t of S.town.trips){const l=S.loads.find(l=>l.id===t.id);check(l?.departed&&l.loaded===l.volumes&&t.volumes===l.volumes,'trip originates after departure');const v=townAlong(t.route,t.pos);check(Number.isFinite(v.x+v.y+v.a)&&v.x>=20&&v.x<=TOWN_BOUNDS.w-20&&v.y>=20&&v.y<=TOWN_BOUNDS.h-20,'bounded route');if(t.finished!==null)check(t.finished>=t.arrives,'no premature delivery');seen.add(t.id);}
 if(i%200===0){check(inventoryCheck(true).ok&&townSummary().ok&&checkLoads().ok,'conservation across town');}}
 check(seen.size===6&&S.town.delivered===5&&S.town.exited===1&&S.town.deliveredVolumes===54&&S.town.exitedVolumes===24,'local delivery vs regional exit');
 const before=JSON.stringify({t:S.t,inv:inventoryCheck(true),town:townSummary()});
 openTown();draw();townFocus(369,201,5.8);draw();townFocus(1175,920,4.1);draw();townZoom(2);townPan(-30,10);draw();night=true;draw();night=false;streetSelect(1);draw();
 check(before===JSON.stringify({t:S.t,inv:inventoryCheck(true),town:townSummary()}),'camera cannot alter operation');
 return townSummary()
})()`)
assert(result.ok)
for(const size of [[1120,690],[390,470]]){[width,height]=size;for(const mode of ['light','balanced','cinematic']){for(const art of ['illustrated','classic','pixel'])call('artMode="'+art+'";openTown();setGraphics("'+mode+'");draw();streetSelect(1);draw();equipmentCamera("front");draw();equipmentCamera("trans");draw()')}}
console.log('PASS: real departure integration, local deliveries, regional exits, 78 tracked volumes including two new retail destinations, town/camera rendering across visual and graphics profiles',result)
