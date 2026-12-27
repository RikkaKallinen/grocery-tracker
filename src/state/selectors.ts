import type { BudgetRules } from '../lib/budget'
import { guessCategory, type Category } from '../lib/categories'
import type { Cents } from '../lib/money'
import { normalizeName } from '../lib/names'
import type { AppData } from '../types'

export function budgetRules(state: AppData, budgetCents: Cents): BudgetRules {
  const { warningThresholdCents, taxEnabled, taxRatePercent } = state.settings
  return { budgetCents, warningThresholdCents, tax: { enabled: taxEnabled, ratePercent: taxRatePercent } }
}

/** Budget to prefill when starting a trip: the last one used, else the default. */
export function suggestedBudget(state: AppData): Cents {
  return state.lastBudgetCents ?? state.settings.defaultBudgetCents
}

/** The last price paid for an item with this name, if we've bought it before. */
export function lastPriceFor(state: AppData, name: string): Cents | null {
  return state.memory[normalizeName(name)]?.lastPriceCents ?? null
}

/** The category a name goes in: what the user picked for it before, else the guess. */
export function categoryFor(state: AppData, name: string): Category {
  return state.categoryOverrides[normalizeName(name)] ?? guessCategory(name)
}
