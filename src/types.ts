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

export interface ActiveTrip {
  id: string
  startedAt: string
  budgetCents: Cents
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

export interface Settings {
  defaultBudgetCents: Cents
  warningThresholdCents: Cents
  taxEnabled: boolean
  /** Percent, e.g. 6.875. Only used when taxEnabled. */
  taxRatePercent: number
  accent: Accent
  theme: ThemePref
  /** Aisle order for your store; list and shop sections follow it. */
  categoryOrder: Category[]
}

export interface AppData {
  version: 2
  list: ListItem[]
  activeTrip: ActiveTrip | null
  history: TripRecord[]
  /** Keyed by normalized name (see lib/names.ts). */
  memory: Record<string, ItemMemory>
  lastBudgetCents: Cents | null
  /** Categories the user picked that differ from the guess, keyed by normalized name. */
  categoryOverrides: Record<string, Category>
  settings: Settings
}
