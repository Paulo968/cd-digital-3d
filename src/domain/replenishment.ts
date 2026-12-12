import type { WarehouseLocation } from './warehouse'

export interface PickingPolicy {
  sku: string
  minimum: number
  maximum: number
}

export function validPickingPolicy(
  location: WarehouseLocation,
  policy: PickingPolicy,
) {
  return (
    location.zone === 'picking' &&
    Boolean(policy.sku.trim()) &&
    (location.quantity === 0 || location.sku === policy.sku) &&
    Number.isSafeInteger(policy.minimum) &&
    policy.minimum > 0 &&
    Number.isSafeInteger(policy.maximum) &&
    policy.maximum >= policy.minimum &&
    policy.maximum <= location.capacity
  )
}

export function sameStockIdentity(
  left: WarehouseLocation,
  right: WarehouseLocation,
) {
  return (
    left.sku === right.sku &&
    (left.lot ?? '') === (right.lot ?? '') &&
    (left.expirationDate ?? '') === (right.expirationDate ?? '')
  )
}

export interface ReplenishmentNeed {
  destination: WarehouseLocation
  policy: PickingPolicy
  source?: WarehouseLocation
  quantity: number
}

export function replenishmentDate(demo: boolean, now = new Date()) {
  if (demo) return '2026-07-27'
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

export function planReplenishment(
  locations: WarehouseLocation[],
  referenceDate: string,
): ReplenishmentNeed[] {
  const reserves = new Map<string, WarehouseLocation[]>()
  const available = new Map<string, number>()
  const needs: ReplenishmentNeed[] = []

  for (const location of locations) {
    if (
      location.status === 'blocked' ||
      location.status === 'divergent' ||
      location.confirmation === 'pending-check' ||
      (location.expirationDate && location.expirationDate < referenceDate) ||
      !Number.isSafeInteger(location.quantity)
    )
      continue
    if (location.zone === 'reserve' && location.sku && location.quantity > 0) {
      const group = reserves.get(location.sku) ?? []
      group.push(location)
      reserves.set(location.sku, group)
      available.set(location.address, location.quantity)
    }
    const policy = location.pickingPolicy
    if (
      policy &&
      validPickingPolicy(location, policy) &&
      location.quantity < policy.minimum
    ) {
      needs.push({ destination: location, policy, quantity: 0 })
    }
  }

  // Atende primeiro os endereços com menor cobertura do mínimo.
  needs.sort(
    (a, b) =>
      a.destination.quantity / a.policy.minimum -
        b.destination.quantity / b.policy.minimum ||
      a.destination.address.localeCompare(b.destination.address),
  )
  for (const group of reserves.values()) {
    group.sort(
      (a, b) =>
        (a.expirationDate ?? '9999').localeCompare(
          b.expirationDate ?? '9999',
        ) || a.address.localeCompare(b.address),
    )
  }
  for (const need of needs) {
    const { destination, policy } = need
    const source = reserves
      .get(policy.sku)
      ?.find(
        (candidate) =>
          (available.get(candidate.address) ?? 0) > 0 &&
          (destination.quantity === 0 ||
            sameStockIdentity(candidate, destination)),
      )
    if (!source) continue
    const remaining = available.get(source.address)!
    need.source = source
    need.quantity = Math.min(policy.maximum - destination.quantity, remaining)
    available.set(source.address, remaining - need.quantity)
  }
  return needs
}
