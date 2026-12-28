import assert from 'node:assert/strict'
import vm from 'node:vm'
import { distritoHTML } from './distrito-source.mjs'
const html=distritoHTML(),code=html.split('<script>')[1].split('</script>')[0]
const nodes=new Map(),gradient={addColorStop(){}},calls={gradients:0,draws:0}
const painter=new Proxy({measureText:s=>({width:String(s).length*6}),createLinearGradient:()=>{calls.gradients++;return gradient},createRadialGradient:()=>{calls.gradients++;return gradient}},{get:(o,k)=>k in o?o[k]:(()=>{calls.draws++})})
let serial=0
function node(id){if(nodes.has(id))return nodes.get(id);const handlers=new Map(),n={id,style:{},dataset:{},innerHTML:'',textContent:'',value:'',classList:{toggle(){},add(){},remove(){}},addEventListener(type,fn){handlers.set(type,fn)},fire(type,event={}){handlers.get(type)?.({...event,type})},setAttribute(){},appendChild(c){nodes.set(c.id,c)},querySelector(q){return node(id+q)},getBoundingClientRect(){return{width:390,height:580,left:0,top:0}}};if(id==='map')n.getContext=()=>painter;nodes.set(id,n);return n}
const cx=vm.createContext({window:{devicePixelRatio:2,innerWidth:390},document:{getElementById:node,querySelectorAll:()=>[],createElement:()=>{const el=node('n'+serial++);el.getContext=()=>painter;el.toDataURL=()=>'';return el}},performance:{now:()=>0},requestAnimationFrame(){},ResizeObserver:class{observe(){}}})
vm.runInContext(code,cx)
const call=s=>vm.runInContext(s,cx),map=node('map')
call('resize();openTown();draw()')
assert(call('townCam.zoom>=8&&townMode&&townScale>.35'))
const before=call('JSON.stringify({t:S.t,inventory:inventoryCheck(true),loads:checkLoads(),town:townSummary()})'),zoom=call('townCam.zoom')
map.fire('pointerdown',{pointerId:1,clientX:120,clientY:300})
map.fire('pointerdown',{pointerId:2,clientX:200,clientY:300})
map.fire('pointermove',{pointerId:2,clientX:245,clientY:300})
map.fire('pointerup',{pointerId:1,clientX:120,clientY:300})
map.fire('pointerup',{pointerId:2,clientX:245,clientY:300})
assert(call('townCam.zoom')>zoom)
assert(call('townMode&&touches.size===0&&!pinch&&!pointer'))
node('weather').fire('click')
assert.equal(call('weatherMode'),'rain')
call('setGraphics("ultra");setLightMode("night");draw();resetCam();draw();setWeather("dry");setLightMode("morning");draw()')
assert(calls.gradients>10&&calls.draws>100)
assert.equal(before,call('JSON.stringify({t:S.t,inventory:inventoryCheck(true),loads:checkLoads(),town:townSummary()})'))
assert(html.includes('id="weather"')&&html.includes('id="townGoiania"'))
// Static details and the secondary light pass must not mutate the model.
assert(call('houses.length>=700 && infillCount>0 && townLamps.length>500 && vergeTrees.length>300'))
call('openTown();townFocus(357,235,15);setGraphics("cinematic");setLightMode("night");draw()')
assert(call('Boolean(townCache.emission)'))
const key=call('townCacheKey'),lightLayer=call('townCache.emission')
call('draw()')
assert.equal(call('townCacheKey'),key)
assert.equal(call('townCache.emission'),lightLayer)
call('setLightMode("morning");draw()')
assert.equal(call('townCache.emission'),false)
assert.equal(before,call('JSON.stringify({t:S.t,inventory:inventoryCheck(true),loads:checkLoads(),town:townSummary()})'))

console.log('PASS: touch pinch, direct city focus, weather toggle, daytime/nighttime rendering, CD and city, simulation unchanged.')
