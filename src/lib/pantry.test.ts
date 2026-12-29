import { describe, expect, it } from 'vitest'
import type { PantryEvent, PantryItem } from '../types'
import { isFood, pantryStatus, sortPantry, unitCost, wasteSummary } from './pantry'

const now = new Date('2026-12-28T12:00:00Z')
const item = (name: string, category: PantryItem['category'], addedAt: string, extra: Partial<PantryItem> = {}): PantryItem => ({
  id: name,
  name,
  quantity: 1,
  category,
  addedAt,
  costCents: null,
  ...extra,
})

describe('pantryStatus', () => {
  it('is fresh, then use soon, then check it', () => {
    expect(pantryStatus(item('Spinach', 'produce', '2026-12-27T12:00:00Z'), now).freshness).toBe('fresh')
    // Produce lasts ~5 days; the last 2 are "use soon".
    expect(pantryStatus(item('Spinach', 'produce', '2026-12-24T12:00:00Z'), now)).toEqual({ ageDays: 4, daysLeft: 1, freshness: 'soon' })
    expect(pantryStatus(item('Spinach', 'produce', '2026-12-20T12:00:00Z'), now).freshness).toBe('check')
  })

  it('puts what to use first at the top', () => {
    const sorted = sortPantry([item('Rice', 'pantry', '2026-12-01T00:00:00Z'), item('Milk', 'dairy', '2026-12-24T00:00:00Z')], now)
    expect(sorted.map((entry) => entry.name)).toEqual(['Milk', 'Rice'])
  })
})

describe('kitchen helpers', () => {
  it('keeps household and personal items out of the kitchen', () => {
    expect(isFood('dairy')).toBe(true)
    expect(isFood('household')).toBe(false)
    expect(isFood('personal')).toBe(false)
  })

  it('splits an entry cost per unit', () => {
    expect(unitCost(item('Bananas', 'produce', '2026-12-27', { quantity: 6, costCents: 150 }))).toBe(25)
    expect(unitCost(item('Bananas', 'produce', '2026-12-27'))).toBeNull()
  })
})

describe('wasteSummary', () => {
  const event = (outcome: PantryEvent['outcome'], at: string, costCents: number | null = 100): PantryEvent => ({
    name: 'x',
    category: 'produce',
    outcome,
    costCents,
    at,
  })

  it("counts this month and compares with last month's tossed spend", () => {
    const log = [
      event('used', '2026-12-05T12:00:00Z'),
      event('used', '2026-12-06T12:00:00Z'),
      event('used', '2026-12-07T12:00:00Z'),
      event('tossed', '2026-12-08T12:00:00Z', 250),
      event('tossed', '2026-11-20T12:00:00Z', 400),
    ]
    expect(wasteSummary(log, now)).toEqual({ used: 3, tossed: 1, tossedCents: 250, usedPercent: 75, lastMonthTossedCents: 400 })
  })

  it('has no percent with nothing logged', () => {
    expect(wasteSummary([], now).usedPercent).toBeNull()
  })
})
