import type { BudgetRules } from '../lib/budget'
import { guessCategory, type Category } from '../lib/categories'
import { priceStats } from '../lib/priceStats'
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

/**
 * The price to suggest for an item: what you paid last time at this store,
 * else last time anywhere, else null if you've never bought it.
 */
export function lastPriceFor(state: AppData, name: string, storeId: string | null = null): Cents | null {
  const stats = priceStats(state.history, name, storeId)
  return stats?.lastAtStore?.cents ?? stats?.last.cents ?? state.memory[normalizeName(name)]?.lastPriceCents ?? null
}

/** The store whose aisle order the list uses: the current trip's, else the last one shopped at. */
export function listStoreId(state: AppData): string | null {
  return state.activeTrip?.storeId ?? state.lastStoreId
}

/** A saved store with this name, ignoring case and spacing, so typing it again doesn't make a duplicate. */
export function findStoreByName(state: AppData, name: string) {
  const wanted = name.trim().toLowerCase()
  return state.stores.find((store) => store.name.toLowerCase() === wanted) ?? null
}

export function storeById(state: AppData, storeId: string | null) {
  return storeId ? (state.stores.find((store) => store.id === storeId) ?? null) : null
}

/** Aisle order for a store, falling back to the default layout. */
export function layoutFor(state: AppData, storeId: string | null): Category[] {
  return storeById(state, storeId)?.categoryOrder ?? state.settings.categoryOrder
}

/** The category a name goes in: what the user picked for it before, else the guess. */
export function categoryFor(state: AppData, name: string): Category {
  return state.categoryOverrides[normalizeName(name)] ?? guessCategory(name)
}
