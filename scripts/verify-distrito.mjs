// Headless test for the standalone fictional simulation, with no browser or dependencies.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

const html = readFileSync(new URL('../public/vila/distrito/index.html', import.meta.url), 'utf8')
const code = html.split('<script>')[1]?.split('</script>')[0]
assert(code, 'Script not found')
const nodes = new Map()
function element(id) {
  if (nodes.has(id)) return nodes.get(id)
  const el = {
    id, style: {}, dataset: {}, innerHTML: '', textContent: '',
    classList: { toggle() {}, add() {}, remove() {} },
    addEventListener() {}, setAttribute() {},
    getContext: id === 'map' ? () => ({}) : undefined,
    appendChild(child) { nodes.set(child.id, child) },
    querySelector(selector) { return element(`${id}${selector}`) },
  }
  nodes.set(id, el)
  return el
}
const context = vm.createContext({
  window: { devicePixelRatio: 1 },
  document: { getElementById: element, querySelectorAll: () => [], createElement: () => element(Symbol()) },
  performance: { now: () => 0 },
  requestAnimationFrame() {},
  ResizeObserver: class { observe() {} },
})
// Use string IDs for mock nodes created by the fleet controls.
let created = 0
context.document.createElement = () => element(`mock-${created++}`)
vm.runInContext(code, context)
const snapshot = vm.runInContext(`(() => {
  let maxLift = 0, minSeparation = Infinity;
  for (let tick = 0; tick < 24000; tick++) {
    step(.05);
    if (tick % 100 === 0 && !inventoryCheck(true).ok) throw Error('Inventory not conserved at ' + S.t);
    for (const e of S.fleet) {
      if (!Number.isFinite(e.x + e.y + e.a + e.lift)) throw Error('Non-finite machine transform');
      maxLift = Math.max(maxLift, e.lift);
    }
    if(tick % 4 === 0) for (let i=0;i<S.fleet.length;i++) for(let j=i+1;j<S.fleet.length;j++) {
      minSeparation = Math.min(minSeparation,dist(S.fleet[i],S.fleet[j]));
    }
  }
  return { ...window.campusDiagnostics.snapshot(), maxLift, minSeparation };
})()`,context)
assert.equal(snapshot.capacity,23040)
assert.equal(snapshot.area,32000)
assert.equal(snapshot.fleet,42)
for(const cell of snapshot.cells) {
  assert(cell.received > 0 && cell.stored > 0 && cell.picked > 0 && cell.replen > 0 && cell.shipped > 0, JSON.stringify(cell))
}
assert(snapshot.maxLift >= 5)
assert(snapshot.minSeparation > 2.5, 'Simulated machine centers approached too closely')
assert(snapshot.inventory.ok)
delete snapshot.fleetState
console.log('PASS: 24,000 fixed steps (20 simulated minutes)', snapshot)
