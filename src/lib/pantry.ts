import type { PantryEvent, PantryItem } from '../types'
import type { Category } from './categories'
import type { Cents } from './money'

const DAY_MS = 24 * 60 * 60 * 1000

/**
 * Rough days a typical item in each section stays good once home. A nudge to
 * use things up, not a food-safety rule. null: not food, so not kept in the kitchen.
 */
export const SHELF_DAYS: Record<Category, number | null> = {
  produce: 5,
  bakery: 4,
  meat: 3,
  dairy: 7,
  deli: 5,
  frozen: 90,
  canned: 365,
  pantry: 120,
  snacks: 30,
  drinks: 30,
  other: 14,
  household: null,
  personal: null,
}

/** Bought items in these sections go into the kitchen after a trip. */
export function isFood(category: Category): boolean {
  return SHELF_DAYS[category] !== null
}

export function daysBetween(fromIso: string, to: Date): number {
  return Math.max(0, Math.floor((to.getTime() - new Date(fromIso).getTime()) / DAY_MS))
}

export type Freshness = 'fresh' | 'soon' | 'check'

export interface PantryStatus {
  ageDays: number
  /** Days of the rough shelf life left; negative once it's past. */
  daysLeft: number
  freshness: Freshness
}

/** "soon" in the last ~30% of its shelf life (at least the last day); "check" once past it. */
export function pantryStatus(item: PantryItem, now: Date): PantryStatus {
  const shelf = SHELF_DAYS[item.category] ?? SHELF_DAYS.other!
  const ageDays = daysBetween(item.addedAt, now)
  const daysLeft = shelf - ageDays
  const warnAt = Math.max(1, Math.round(shelf * 0.3))
  const freshness: Freshness = daysLeft < 0 ? 'check' : daysLeft <= warnAt ? 'soon' : 'fresh'
  return { ageDays, daysLeft, freshness }
}

/** Whatever needs using first goes first. */
export function sortPantry(items: PantryItem[], now: Date): PantryItem[] {
  return [...items].sort((a, b) => pantryStatus(a, now).daysLeft - pantryStatus(b, now).daysLeft)
}

/** Cost of one unit of an entry, when its cost is known. */
export function unitCost(item: PantryItem): Cents | null {
  return item.costCents === null ? null : Math.round(item.costCents / Math.max(1, item.quantity))
}

export interface WasteSummary {
  used: number
  tossed: number
  tossedCents: Cents
  /** Share of things used rather than tossed, 0–100; null with nothing logged. */
  usedPercent: number | null
  lastMonthTossedCents: Cents
}

function sameMonth(iso: string, year: number, month: number) {
  const date = new Date(iso)
  return date.getFullYear() === year && date.getMonth() === month
}

/** This calendar month's used vs tossed, and last month's tossed spend to compare. */
export function wasteSummary(log: PantryEvent[], now: Date): WasteSummary {
  const year = now.getFullYear()
  const month = now.getMonth()
  const last = new Date(year, month - 1, 1)
  const thisMonth = log.filter((event) => sameMonth(event.at, year, month))
  const tossedNow = thisMonth.filter((event) => event.outcome === 'tossed')
  const used = thisMonth.length - tossedNow.length
  const cost = (events: PantryEvent[]) => events.reduce((sum, event) => sum + (event.costCents ?? 0), 0)
  return {
    used,
    tossed: tossedNow.length,
    tossedCents: cost(tossedNow),
    usedPercent: thisMonth.length === 0 ? null : Math.round((used / thisMonth.length) * 100),
    lastMonthTossedCents: cost(
      log.filter((event) => event.outcome === 'tossed' && sameMonth(event.at, last.getFullYear(), last.getMonth())),
    ),
  }
}
