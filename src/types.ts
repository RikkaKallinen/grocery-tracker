import type { Category } from './lib/categories'
import type { Cents } from './lib/money'

export const ACCENTS = ['purple', 'teal', 'green', 'orange', 'pink', 'red'] as const
export type Accent = (typeof ACCENTS)[number]

export const THEMES = ['system', 'dark', 'light'] as const
export type ThemePref = (typeof THEMES)[number]

/** Set on a list item once it has been checked off during a trip. */
export interface Purchase {
  unitPriceCents: Cents
  quantity: number
}

export interface ListItem {
  id: string
  name: string
  quantity: number
  /** Per-unit estimate; null when the user didn't enter one. */
  estimateCents: Cents | null
  taxable: boolean
  category: Category
  /** Optional detail like a brand or size. Missing on items saved before notes existed. */
  note?: string
  /** Added during a trip with "Add item not on list". */
  offList: boolean
  purchase: Purchase | null
}

/** Enough to put an item back exactly how it was before the last check-off. */
export interface UndoEntry {
  itemId: string
  /** null means the item didn't exist before (an off-list add), so undo removes it. */
  previous: ListItem | null
}

export interface Store {
  id: string
  name: string
  /** This store's aisle order; shopping mode sorts sections by it. */
  categoryOrder: Category[]
}

export interface ActiveTrip {
  id: string
  startedAt: string
  budgetCents: Cents
  /** null only for trips started before stores existed. */
  storeId: string | null
  undo: UndoEntry | null
}

export interface TripRecordItem {
  name: string
  quantity: number
  unitPriceCents: Cents
  taxable: boolean
  offList: boolean
}

export interface TripRecord {
  id: string
  startedAt: string
  endedAt: string
  budgetCents: Cents
  subtotalCents: Cents
  taxCents: Cents
  spentCents: Cents
  storeId: string | null
  /** Copied at the end of the trip so history still reads right if the store is renamed or deleted. */
  storeName: string | null
  items: TripRecordItem[]
}

/** What we remember about an item name across trips, for autocomplete and last price. */
export interface ItemMemory {
  name: string
  lastPriceCents: Cents
  lastBoughtAt: string
  timesBought: number
  taxable: boolean
}

/** Food at home: bought on a trip or added by hand. One entry per purchase, so each keeps its own date. */
export interface PantryItem {
  id: string
  name: string
  quantity: number
  category: Category
  addedAt: string
  /** What this entry cost in total, when known (bought on a trip). */
  costCents: Cents | null
}

/** One unit of food used or thrown out, for the waste tally. */
export interface PantryEvent {
  name: string
  category: Category
  outcome: 'used' | 'tossed'
  /** Cost of the one unit, when known. */
  costCents: Cents | null
  at: string
}

/** A place to check before a trip, with the things you usually keep there. */
export interface Room {
  id: string
  name: string
  items: string[]
  lastCheckedAt: string | null
  /** Normalized names you removed by hand, so a later trip doesn't put them back. */
  removed?: string[]
}

export interface Settings {
  defaultBudgetCents: Cents
  warningThresholdCents: Cents
  taxEnabled: boolean
  /** Percent, e.g. 6.875. Only used when taxEnabled. */
  taxRatePercent: number
  accent: Accent
  theme: ThemePref
  /** Default aisle order: used before any store is set up, and as the start for a new store. */
  categoryOrder: Category[]
}

export interface AppData {
  version: 5
  list: ListItem[]
  activeTrip: ActiveTrip | null
  history: TripRecord[]
  /** Keyed by normalized name (see lib/names.ts). */
  memory: Record<string, ItemMemory>
  lastBudgetCents: Cents | null
  /** Categories the user picked that differ from the guess, keyed by normalized name. */
  categoryOverrides: Record<string, Category>
  stores: Store[]
  /** The store of the most recent trip: preselected next time, and the list sorts by its layout. */
  lastStoreId: string | null
  pantry: PantryItem[]
  pantryLog: PantryEvent[]
  rooms: Room[]
  /** Refill suggestions hidden until a date, keyed by normalized name. */
  refillSnoozes: Record<string, string>
  settings: Settings
}
