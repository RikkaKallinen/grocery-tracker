import { describe, expect, it } from 'vitest'
import { priceStats } from './priceStats'
import type { TripRecord } from '../types'

function trip(endedAt: string, storeId: string, prices: Record<string, number>): TripRecord {
  return {
    id: endedAt,
    startedAt: endedAt,
    endedAt,
    budgetCents: 10000,
    subtotalCents: 0,
    taxCents: 0,
    spentCents: 0,
    storeId,
    storeName: storeId === 'tj' ? "Trader Joe's" : 'Target',
    items: Object.entries(prices).map(([name, unitPriceCents]) => ({ name, quantity: 1, unitPriceCents, taxable: false, offList: false })),
  }
}

// Newest first, like state.history
const history = [
  trip('2026-12-20', 'target', { 'Oat milk': 449 }),
  trip('2026-12-13', 'tj', { 'Oat Milk': 399, Bananas: 23 }),
  trip('2026-12-06', 'tj', { 'oat milk': 349 }),
]

describe('priceStats', () => {
  it('summarizes every price paid, matching names loosely', () => {
    expect(priceStats(history, 'OAT MILK')).toMatchObject({
      count: 3,
      last: { cents: 449, storeName: 'Target' },
      averageCents: 399,
      lowCents: 349,
      highCents: 449,
    })
  })

  it('finds the last price at a given store', () => {
    expect(priceStats(history, 'Oat milk', 'tj')?.lastAtStore).toMatchObject({ cents: 399, at: '2026-12-13' })
    expect(priceStats(history, 'Bananas', 'target')?.lastAtStore).toBeNull()
  })

  it('is null for something never bought', () => {
    expect(priceStats(history, 'Kombucha')).toBeNull()
  })
})
