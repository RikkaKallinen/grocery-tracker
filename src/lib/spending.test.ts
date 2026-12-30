import { describe, expect, it } from 'vitest'
import type { TripRecord } from '../types'
import { monthlySpending, spendingSummary } from './spending'

function trip(id: string, end: Date, spentCents: number, budgetCents = 10000): TripRecord {
  return {
    id,
    startedAt: end.toISOString(),
    endedAt: end.toISOString(),
    budgetCents,
    subtotalCents: spentCents,
    taxCents: 0,
    spentCents,
    storeId: null,
    storeName: null,
    items: [],
  }
}

const now = new Date(2026, 11, 29, 12)

describe('monthlySpending', () => {
  it('returns the last N months oldest first, ending this month', () => {
    const months = monthlySpending([], now, 3)
    expect(months.map((month) => month.key)).toEqual(['2026-10', '2026-11', '2026-12'])
    expect(months.map((month) => month.label)).toEqual(['Oct', 'Nov', 'Dec'])
  })

  it('crosses the year boundary', () => {
    const months = monthlySpending([], new Date(2027, 0, 5), 3)
    expect(months.map((month) => month.key)).toEqual(['2026-11', '2026-12', '2027-01'])
  })

  it('adds up trips per month and ignores older ones', () => {
    const history = [
      trip('a', new Date(2026, 11, 20), 4500),
      trip('b', new Date(2026, 11, 3), 3000),
      trip('c', new Date(2026, 10, 15), 6000),
      trip('d', new Date(2025, 5, 1), 9999),
    ]
    const months = monthlySpending(history, now, 2)
    expect(months).toEqual([
      { key: '2026-11', label: 'Nov', spentCents: 6000, trips: 1 },
      { key: '2026-12', label: 'Dec', spentCents: 7500, trips: 2 },
    ])
  })
})

describe('spendingSummary', () => {
  it('handles no trips', () => {
    expect(spendingSummary([], now)).toEqual({
      thisMonthCents: 0,
      lastMonthCents: 0,
      averageTripCents: null,
      underBudget: 0,
      trips: 0,
    })
  })

  it('summarizes this month, last month, average and budget record', () => {
    const history = [
      trip('a', new Date(2026, 11, 20), 4500, 5000),
      trip('b', new Date(2026, 11, 3), 3000, 2500),
      trip('c', new Date(2026, 10, 15), 6000, 6000),
    ]
    expect(spendingSummary(history, now)).toEqual({
      thisMonthCents: 7500,
      lastMonthCents: 6000,
      averageTripCents: 4500,
      underBudget: 2,
      trips: 3,
    })
  })
})
