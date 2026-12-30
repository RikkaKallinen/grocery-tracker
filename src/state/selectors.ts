import type { BudgetRules } from '../lib/budget'
import { guessCategory, type Category } from '../lib/categories'
import { priceStats } from '../lib/priceStats'
import type { Cents } from '../lib/money'
import { normalizeName } from '../lib/names'
import { pantryStatus } from '../lib/pantry'
import { findRegulars } from '../lib/regulars'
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

/** At-home kitchen entries with this name, oldest first. */
export function pantryMatches(state: AppData, name: string) {
  const key = normalizeName(name)
  if (!key) return []
  return state.pantry.filter((item) => normalizeName(item.name) === key).sort((a, b) => a.addedAt.localeCompare(b.addedAt))
}

/** Whether something with this name is on the list and not yet bought. */
export function onList(state: AppData, name: string) {
  const key = normalizeName(name)
  return state.list.some((item) => !item.purchase && normalizeName(item.name) === key)
}

/**
 * Regulars worth suggesting now: due, not already on the list, not snoozed,
 * and not still sitting fresh in the kitchen.
 */
export function refillSuggestions(state: AppData, now: Date) {
  return findRegulars(state.history, now).map((regular) => {
    const snoozed = (state.refillSnoozes[regular.key] ?? '') > now.toISOString()
    const atHome = pantryMatches(state, regular.name).some((item) => pantryStatus(item, now).freshness !== 'check')
    return { ...regular, onList: onList(state, regular.name), snoozed, atHome }
  })
}

/** A refill worth showing as due: not on the list, not snoozed, none left at home. */
export function isDueRefill(regular: ReturnType<typeof refillSuggestions>[number]) {
  return regular.due && !regular.onList && !regular.snoozed && !regular.atHome
}

/**
 * Stores, most recently visited first (by the last finished trip there). Stores
 * you haven't shopped at yet keep their added order. Picking a store doesn't
 * reorder them, so the chips don't jump around under your finger.
 */
export function storesByRecent(state: AppData) {
  const lastVisit = new Map<string, string>()
  for (const trip of state.history) {
    if (trip.storeId && (lastVisit.get(trip.storeId) ?? '') < trip.endedAt) lastVisit.set(trip.storeId, trip.endedAt)
  }
  return state.stores
    .map((store, index) => ({ store, index }))
    .sort((a, b) => {
      const byVisit = (lastVisit.get(b.store.id) ?? '').localeCompare(lastVisit.get(a.store.id) ?? '')
      return byVisit || a.index - b.index
    })
    .map(({ store }) => store)
}

/** The not-yet-bought list item with this name, if any (adding it again adds to its quantity). */
export function listMatch(state: AppData, name: string) {
  const key = normalizeName(name)
  if (!key) return null
  return state.list.find((item) => !item.purchase && normalizeName(item.name) === key) ?? null
}
