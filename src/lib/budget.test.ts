import { describe, expect, it } from 'vitest'
import { budgetState, checkOverBudget, computeTotals, NO_TAX, taxOn, type BudgetRules } from './budget'
import type { ListItem } from '../types'

function item(overrides: Partial<ListItem> = {}): ListItem {
  return {
    id: overrides.name ?? 'item',
    name: 'item',
    quantity: 1,
    estimateCents: null,
    taxable: false,
    offList: false,
    purchase: null,
    category: 'other',
    ...overrides,
  }
}

const rules: BudgetRules = { budgetCents: 10000, warningThresholdCents: 2000, tax: NO_TAX }

describe('budgetState', () => {
  it('is ok with more than the threshold left', () => {
    expect(budgetState(2001, 2000)).toBe('ok')
  })

  it('warns at exactly the threshold and below', () => {
    expect(budgetState(2000, 2000)).toBe('warning')
    expect(budgetState(0, 2000)).toBe('warning')
  })

  it('is over only once remaining is negative', () => {
    expect(budgetState(-1, 2000)).toBe('over')
  })
})

describe('computeTotals', () => {
  it('is all zeros for an empty list', () => {
    expect(computeTotals([], rules)).toMatchObject({
      spentCents: 0,
      remainingCents: 10000,
      projectedCents: 0,
      state: 'ok',
    })
  })

  it('adds up spent from checked items using price × quantity', () => {
    const totals = computeTotals(
      [
        item({ name: 'a', purchase: { unitPriceCents: 299, quantity: 2 } }),
        item({ name: 'b', purchase: { unitPriceCents: 549, quantity: 1 } }),
      ],
      rules,
    )
    expect(totals.spentCents).toBe(1147)
    expect(totals.remainingCents).toBe(8853)
    expect(totals.checkedCount).toBe(2)
  })

  it('projects spent plus estimates for unchecked items', () => {
    const totals = computeTotals(
      [
        item({ name: 'a', estimateCents: 300, purchase: { unitPriceCents: 350, quantity: 1 } }),
        item({ name: 'b', estimateCents: 200, quantity: 3 }),
        item({ name: 'c' }),
      ],
      rules,
    )
    // Uses the real price for a (not its estimate), 3 × 200 for b, nothing for c.
    expect(totals.projectedCents).toBe(950)
    expect(totals.unestimatedCount).toBe(1)
    expect(totals.uncheckedCount).toBe(2)
  })

  it('goes yellow then red as spending rises', () => {
    const at = (price: number) =>
      computeTotals([item({ purchase: { unitPriceCents: price, quantity: 1 } })], rules).state
    expect(at(7999)).toBe('ok')
    expect(at(8000)).toBe('warning')
    expect(at(10000)).toBe('warning')
    expect(at(10001)).toBe('over')
  })

  it('adds tax only to taxable items, and only when tax is on', () => {
    const items = [
      item({ name: 'a', taxable: true, purchase: { unitPriceCents: 1000, quantity: 1 } }),
      item({ name: 'b', purchase: { unitPriceCents: 1000, quantity: 1 } }),
    ]
    expect(computeTotals(items, rules).spentCents).toBe(2000)
    const taxed = computeTotals(items, { ...rules, tax: { enabled: true, ratePercent: 6.875 } })
    expect(taxed.taxCents).toBe(69)
    expect(taxed.spentCents).toBe(2069)
  })
})

describe('taxOn', () => {
  it('rounds to the nearest cent', () => {
    expect(taxOn(999, { enabled: true, ratePercent: 7.5 })).toBe(75)
  })

  it('is 0 when off', () => {
    expect(taxOn(999, NO_TAX)).toBe(0)
  })
})

describe('checkOverBudget', () => {
  const spent90 = item({ name: 'a', purchase: { unitPriceCents: 9000, quantity: 1 } })

  it('reports what would be left when it fits', () => {
    const candidate = item({ name: 'b', purchase: { unitPriceCents: 500, quantity: 1 } })
    expect(checkOverBudget([spent90, item({ name: 'b' })], candidate, rules)).toEqual({
      kind: 'fits',
      remainingAfterCents: 500,
    })
  })

  it('flags an item that pushes the trip over', () => {
    const candidate = item({ name: 'b', purchase: { unitPriceCents: 600, quantity: 2 } })
    expect(checkOverBudget([spent90, item({ name: 'b' })], candidate, rules)).toEqual({
      kind: 'pushes-over',
      overByCents: 200,
    })
  })

  it('handles an off-list item that is not in the list yet', () => {
    const candidate = item({ name: 'new', offList: true, purchase: { unitPriceCents: 1001, quantity: 1 } })
    expect(checkOverBudget([spent90], candidate, rules).kind).toBe('pushes-over')
  })

  it('says already over when the trip was over before', () => {
    const over = item({ name: 'a', purchase: { unitPriceCents: 10500, quantity: 1 } })
    const candidate = item({ name: 'b', purchase: { unitPriceCents: 100, quantity: 1 } })
    expect(checkOverBudget([over, item({ name: 'b' })], candidate, rules)).toEqual({
      kind: 'already-over',
      overByCents: 600,
    })
  })

  it('treats a price edit as replacing the old price, not adding to it', () => {
    const edited = { ...spent90, purchase: { unitPriceCents: 9500, quantity: 1 } }
    expect(checkOverBudget([spent90], edited, rules)).toEqual({ kind: 'fits', remainingAfterCents: 500 })
  })
})
