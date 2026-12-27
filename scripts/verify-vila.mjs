// Headless test for the standalone fictional simulation, with no browser or dependencies.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

const html = readFileSync(new URL('../public/vila/index.html', import.meta.url), 'utf8')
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
  for (let tick = 0; tick < 30000; tick++) {
    step(.04);
    if (!inventoryCheck().ok) throw Error('Inventory not conserved');
    for (const machine of S.fleet) {
      if (!Number.isFinite(machine.x + machine.y + machine.a + machine.lift)) throw Error('Non-finite machine transform');
      maxLift = Math.max(maxLift, machine.lift);
    }
    for (let i=0; i<S.fleet.length; i++) for (let j=i+1; j<S.fleet.length; j++) minSeparation = Math.min(minSeparation, dist(S.fleet[i], S.fleet[j]));
    const pallets = [...S.bays.flatMap(b => b.slots), ...S.fleet.map(e => e.load), S.stage, S.hand, S.ship, ...S.truckIn.cargo.map(q => q.p), ...S.truckOut.cargo.map(q => q.p)].filter(Boolean);
    if (new Set(pallets.map(p => p.id)).size !== pallets.length) throw Error('Duplicated pallet identity');
    if (pallets.some(p => p.units <= 0)) throw Error('Invalid pallet balance');
  }
  return { seconds: S.t, received: S.received, stored: S.stored, picked: S.picked, replenished: S.replen, shipped: S.shipped, maxLift, minSeparation, inventory: inventoryCheck() };
})()`, context)
assert(snapshot.received > 0 && snapshot.stored > 0 && snapshot.picked > 0)
assert(snapshot.replenished > 0 && snapshot.shipped > 0)
assert(snapshot.maxLift >= 5)
assert(snapshot.minSeparation > 2.5, 'Machine centers crossed lane separation')
assert(snapshot.inventory.ok)
console.log('PASS: 30,000 fixed steps (20 simulated minutes)', snapshot)
