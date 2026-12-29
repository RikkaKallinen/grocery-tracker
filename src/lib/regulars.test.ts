import { describe, expect, it } from 'vitest'
import type { TripRecord } from '../types'
import { findRegulars } from './regulars'

function trip(endedAt: string, names: string[]): TripRecord {
  return {
    id: endedAt,
    startedAt: endedAt,
    endedAt,
    budgetCents: 5000,
    subtotalCents: 0,
    taxCents: 0,
    spentCents: 0,
    storeId: null,
    storeName: null,
    items: names.map((name) => ({ name, quantity: 1, unitPriceCents: 399, taxable: false, offList: false })),
  }
}

// Newest first, as history is stored.
const history = [
  trip('2026-12-21T12:00:00Z', ['Oat milk', 'Bananas']),
  trip('2026-12-14T12:00:00Z', ['oat milk ']),
  trip('2026-12-07T12:00:00Z', ['Oat milk', 'Bananas', 'Candles']),
]

describe('findRegulars', () => {
  it('needs two or more trips, and matches names loosely', () => {
    const regulars = findRegulars(history, new Date('2026-12-22T12:00:00Z'))
    expect(regulars.map((regular) => regular.name).sort()).toEqual(['Bananas', 'Oat milk'])
    expect(regulars.find((regular) => regular.name === 'Oat milk')).toMatchObject({ trips: 3, everyDays: 7, daysSince: 1, due: false })
  })

  it('is due once about its usual gap has passed', () => {
    const regulars = findRegulars(history, new Date('2026-12-27T12:00:00Z'))
    const oat = regulars.find((regular) => regular.name === 'Oat milk')
    expect(oat).toMatchObject({ daysSince: 6, due: true })
    // Bananas every ~14 days, 6 days in: not yet.
    expect(regulars.find((regular) => regular.name === 'Bananas')?.due).toBe(false)
    expect(regulars[0].name).toBe('Oat milk')
  })
})
