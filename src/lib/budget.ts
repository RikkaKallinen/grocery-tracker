import type { Cents } from './money'
import type { ListItem } from '../types'

export type BudgetState = 'ok' | 'warning' | 'over'

export interface TaxConfig {
  enabled: boolean
  /** Percent, e.g. 6.875 */
  ratePercent: number
}

export const NO_TAX: TaxConfig = { enabled: false, ratePercent: 0 }

type Costed = Pick<ListItem, 'estimateCents' | 'quantity' | 'purchase' | 'taxable'>

/** Estimated cost of an item: per-unit estimate × quantity (0 if no estimate). */
export function estimateFor(item: Pick<ListItem, 'estimateCents' | 'quantity'>): Cents {
  return (item.estimateCents ?? 0) * item.quantity
}

/** What a checked-off item actually cost before tax (0 if not checked off). */
export function paidFor(item: Pick<ListItem, 'purchase'>): Cents {
  return item.purchase ? item.purchase.unitPriceCents * item.purchase.quantity : 0
}

/** Tax on a pre-tax amount, rounded to the nearest cent. */
export function taxOn(cents: Cents, tax: TaxConfig): Cents {
  return tax.enabled ? Math.round((cents * tax.ratePercent) / 100) : 0
}

/** ok → warning at `warningThresholdCents` or less remaining → over once remaining goes negative. */
export function budgetState(remainingCents: Cents, warningThresholdCents: Cents): BudgetState {
  if (remainingCents < 0) return 'over'
  if (remainingCents <= warningThresholdCents) return 'warning'
  return 'ok'
}

export interface Totals {
  budgetCents: Cents
  subtotalCents: Cents
  taxCents: Cents
  /** Subtotal + tax of everything checked off. */
  spentCents: Cents
  remainingCents: Cents
  /** Spent plus estimates (and their tax) for everything not checked off yet. */
  projectedCents: Cents
  state: BudgetState
  checkedCount: number
  uncheckedCount: number
  /** Unchecked items with no estimate, so the projection is missing them. */
  unestimatedCount: number
}

export interface BudgetRules {
  budgetCents: Cents
  warningThresholdCents: Cents
  tax: TaxConfig
}

export function computeTotals(items: readonly Costed[], rules: BudgetRules): Totals {
  let subtotalCents = 0
  let taxablePaid = 0
  let estimatedCents = 0
  let taxableEstimated = 0
  let checkedCount = 0
  let unestimatedCount = 0

  for (const item of items) {
    if (item.purchase) {
      const paid = paidFor(item)
      subtotalCents += paid
      if (item.taxable) taxablePaid += paid
      checkedCount++
    } else {
      const estimate = estimateFor(item)
      estimatedCents += estimate
      if (item.taxable) taxableEstimated += estimate
      if (item.estimateCents === null) unestimatedCount++
    }
  }

  const taxCents = taxOn(taxablePaid, rules.tax)
  const spentCents = subtotalCents + taxCents
  const remainingCents = rules.budgetCents - spentCents
  const projectedCents = subtotalCents + estimatedCents + taxOn(taxablePaid + taxableEstimated, rules.tax)

  return {
    budgetCents: rules.budgetCents,
    subtotalCents,
    taxCents,
    spentCents,
    remainingCents,
    projectedCents,
    state: budgetState(remainingCents, rules.warningThresholdCents),
    checkedCount,
    uncheckedCount: items.length - checkedCount,
    unestimatedCount,
  }
}

export type OverBudgetCheck =
  | { kind: 'fits'; remainingAfterCents: Cents }
  | { kind: 'pushes-over'; overByCents: Cents }
  | { kind: 'already-over'; overByCents: Cents }

/**
 * What checking off `candidate` would do to the budget. `candidate` replaces the
 * item with the same id (an edit or check-off) or is added (an off-list item).
 */
export function checkOverBudget<T extends Costed & { id: string }>(
  items: readonly T[],
  candidate: T,
  rules: BudgetRules,
): OverBudgetCheck {
  const before = computeTotals(items, rules)
  const exists = items.some((item) => item.id === candidate.id)
  const nextItems = exists ? items.map((item) => (item.id === candidate.id ? candidate : item)) : [...items, candidate]
  const after = computeTotals(nextItems, rules)

  if (after.remainingCents >= 0) return { kind: 'fits', remainingAfterCents: after.remainingCents }
  if (before.remainingCents < 0) return { kind: 'already-over', overByCents: -after.remainingCents }
  return { kind: 'pushes-over', overByCents: -after.remainingCents }
}
