import { describe, expect, it } from 'vitest'
import { generateDemoWarehouse, generateWarehouseSkeleton } from './warehouse'
import { importInventoryForLayout } from './inventoryImportV2'
import { planReplenishment as planAtDate } from './replenishment'

const planReplenishment = (locations: Parameters<typeof planAtDate>[0]) =>
  planAtDate(locations, '2026-07-27')
const demo = generateDemoWarehouse()
const pick = demo.find((item) => item.address === 'A-01-01')!
const reserve = demo.find((item) => item.address === 'A-01-02')!
const empty = { ...pick, quantity: 0, status: 'empty' as const, sku: undefined }

describe('reabastecimento por endereço fixo', () => {
  it('aciona somente abaixo do mínimo e calcula a diferença até o máximo', () => {
    expect(planReplenishment([pick, reserve])[0].quantity).toBe(32)
    expect(planReplenishment([{ ...pick, quantity: 16 }, reserve])).toEqual([])
  })

  it('prioriza ruptura, divide a reserva disponível e expõe falta de saldo', () => {
    const first = { ...empty, address: 'B-01-01' }
    const last = { ...pick, address: 'C-01-01', quantity: 12 }
    const needs = planReplenishment([pick, last, reserve, first])
    expect(
      needs.map((need) => [need.destination.address, need.quantity]),
    ).toEqual([
      ['B-01-01', 40],
      ['A-01-01', 8],
      ['C-01-01', 0],
    ])
    expect(needs[2].source).toBeUndefined()
  })

  it('exclui divergências, bloqueios, frações e lotes/validades incompatíveis', () => {
    for (const incompatible of [
      { ...reserve, lot: 'OUTRO' },
      { ...reserve, expirationDate: '2029-01-01' },
      { ...reserve, confirmation: 'pending-check' as const },
      { ...reserve, status: 'blocked' as const },
      { ...reserve, quantity: 1.5 },
      { ...reserve, sku: 'OUTRO' },
      { ...reserve, expirationDate: '2026-07-26' },
    ]) {
      expect(planReplenishment([pick, incompatible])[0].source).toBeUndefined()
    }
    expect(
      planReplenishment([{ ...pick, status: 'divergent' }, reserve]),
    ).toEqual([])
  })

  it('escolhe a validade mais próxima para picking vazio, com data conhecida primeiro', () => {
    const dated = {
      ...reserve,
      address: 'D-01-02',
      expirationDate: '2027-02-15',
    }
    const undated = {
      ...reserve,
      address: 'A-01-03',
      expirationDate: undefined,
    }
    expect(planReplenishment([empty, undated, reserve, dated])[0].source).toBe(
      dated,
    )
  })

  it('exclui saldo vencido e aceita um lote válido até a data do cenário', () => {
    const lastDay = { ...reserve, expirationDate: '2026-07-27' }
    expect(planReplenishment([empty, lastDay])[0].source).toBe(lastDay)
    expect(planAtDate([empty, lastDay], '2026-07-28')[0].source).toBeUndefined()
  })

  it('importa um endereço vazio dedicado e aceita arquivos antigos sem política', () => {
    const skeleton = generateWarehouseSkeleton()
    const csv =
      'endereco;material;saldo;unidade;minimo_picking;maximo_picking\nA-01-01;ABC;0;UN;12,000;40,000\nA-01-02;ABC;50;UN;;'
    const result = importInventoryForLayout(csv, skeleton)
    expect(result.issues).toEqual([])
    const [need] = planReplenishment(result.locations)
    expect(need.destination.sku).toBeUndefined()
    expect([need.policy.sku, need.quantity]).toEqual(['ABC', 40])
    const old = importInventoryForLayout(
      'endereco;sku;saldo\nA-01-01;XYZ;4',
      skeleton,
    )
    expect(old.importedRows).toBe(1)
    expect(planReplenishment(old.locations)).toEqual([])
  })

  it('rejeita unidades incompatíveis e parâmetros incompletos ou acima da capacidade', () => {
    const header = 'endereco;sku;saldo;unidade;minimo_picking;maximo_picking'
    for (const fields of [
      'CX;2;4',
      'UN;2;',
      'UN;3;2',
      'UN;2;999',
      'UN;3,5;8',
    ]) {
      expect(
        importInventoryForLayout(header + '\nA-01-01;ABC;3;' + fields, [pick])
          .importedRows,
      ).toBe(0)
    }
  })
})
