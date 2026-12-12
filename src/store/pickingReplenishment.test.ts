import { beforeEach, describe, expect, it, vi } from 'vitest'
import { planReplenishment } from '../domain/replenishment'
import { useDigitalTwinStore } from './digitalTwinStore'

vi.hoisted(() => {
  vi.stubGlobal('localStorage', {
    getItem: () => null,
    setItem: () => {},
    removeItem: () => {},
  })
})
const state = useDigitalTwinStore.getState

describe('confirmação de reabastecimento', () => {
  beforeEach(() => state().restoreDemo())

  it('planeja sem mover, confirma uma vez e conserva estoque e histórico', () => {
    const original = state()
    const review = planReplenishment(original.locations, '2026-07-27').find(
      (need) => need.destination.address === 'A-01-01',
    )!
    expect(state().locations).toBe(original.locations)
    expect(state().confirmReplenishment(review, 'Ana').ok).toBe(true)
    expect(state().confirmReplenishment(review, 'Ana').ok).toBe(false)
    const updated = state()
    expect(
      updated.locations.find((bin) => bin.address === 'A-01-01')?.quantity,
    ).toBe(40)
    expect(
      updated.locations.find((bin) => bin.address === 'A-01-02')?.quantity,
    ).toBe(16)
    expect(updated.traceEvents).toHaveLength(original.traceEvents.length + 1)
    expect(updated.traceEvents.at(-1)).toMatchObject({
      type: 'replenishment',
      quantity: 32,
      actor: { name: 'Ana' },
      fromAddress: 'A-01-02',
      toAddress: 'A-01-01',
      confirmation: 'system-only',
    })
  })

  it('revalida uma sugestão após alteração de quantidade na reserva', () => {
    const [review] = planReplenishment(state().locations, '2026-07-27')
    expect(
      state().recordPhysicalCount(review.source!.address, 5, 'Teste').ok,
    ).toBe(true)
    expect(state().confirmReplenishment(review, 'Ana').ok).toBe(false)
    const [updated] = planReplenishment(state().locations, '2026-07-27')
    expect(updated.quantity).toBe(5)
    expect(state().confirmReplenishment(updated, 'Ana').ok).toBe(true)
  })

  it('protege o SKU dedicado mesmo quando o picking está vazio', () => {
    expect(
      state().registerMovement({
        type: 'transfer',
        source: 'A-01-02',
        destination: 'B-01-01',
        quantity: 1,
        actorName: 'Teste',
        physicalConfirmation: false,
      }).ok,
    ).toBe(false)
    expect(
      state().setPickingPolicy('A-01-01', {
        sku: 'OUTRO',
        minimum: 5,
        maximum: 10,
      }).ok,
    ).toBe(false)
  })
})
