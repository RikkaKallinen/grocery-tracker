import { DEFAULT_CATEGORY_ORDER, guessCategory, isCategory, normalizeCategoryOrder } from './lib/categories'
import { normalizeName } from './lib/names'
import { defaultRooms, stockRooms } from './lib/rooms'
import type { AppData, ListItem, Settings, Store, TripRecord } from './types'

/**
 * The only module that touches localStorage, so a backend can replace it later.
 * Bump STORAGE_VERSION and add a step to migrate() when the shape of AppData changes.
 *
 * v1 → v2: list items gained `category`, data gained `categoryOverrides`,
 * settings gained `categoryOrder`.
 * v2 → v3: data gained `stores` and `lastStoreId`; trips gained `storeId`
 * (and saved trips `storeName`).
 * v3 → v4: data gained `pantry`, `pantryLog`, `rooms` and `refillSnoozes` (the Home tab).
 * v4 → v5: rooms gained `removed`, and things bought on earlier trips join their room once.
 */
export const STORAGE_VERSION = 5
export const STORAGE_KEY = 'grocery-tracker'

export const DEFAULT_SETTINGS: Settings = {
  defaultBudgetCents: 10000,
  warningThresholdCents: 2000,
  taxEnabled: false,
  taxRatePercent: 0,
  accent: 'green',
  theme: 'dark',
  categoryOrder: DEFAULT_CATEGORY_ORDER,
}

export function emptyData(): AppData {
  return {
    version: STORAGE_VERSION,
    list: [],
    activeTrip: null,
    history: [],
    memory: {},
    lastBudgetCents: null,
    categoryOverrides: {},
    stores: [],
    lastStoreId: null,
    pantry: [],
    pantryLog: [],
    rooms: defaultRooms(),
    refillSnoozes: {},
    settings: { ...DEFAULT_SETTINGS },
  }
}

type StoredItem = Omit<ListItem, 'category'> & { category?: unknown }

function withCategory(item: StoredItem): ListItem {
  return { ...item, category: isCategory(item.category) ? item.category : guessCategory(item.name) }
}

/** Rooms learned what you buy only from v5 on: place everything bought before then, once. */
function backfillRooms(rooms: AppData['rooms'], stored: Pick<Partial<AppData>, 'memory' | 'categoryOverrides'>) {
  const overrides = stored.categoryOverrides ?? {}
  const bought = Object.values(stored.memory ?? {}).map((entry) => ({
    name: entry.name,
    category: overrides[normalizeName(entry.name)] ?? guessCategory(entry.name),
  }))
  return stockRooms(rooms, bought)
}

/** Turns whatever was stored (possibly an older version) into the current shape. */
export function migrate(raw: unknown): AppData {
  if (typeof raw !== 'object' || raw === null || !('version' in raw)) return emptyData()
  const stored = raw as Partial<Omit<AppData, 'version' | 'list'>> & { version: number; list?: StoredItem[] }
  if (![1, 2, 3, 4, STORAGE_VERSION].includes(stored.version)) return emptyData()

  const base = emptyData()
  const settings = { ...base.settings, ...stored.settings }
  const storedTrip = stored.activeTrip ?? null
  const activeTrip = storedTrip && { ...storedTrip, storeId: storedTrip.storeId ?? null }
  const history: TripRecord[] = (stored.history ?? []).map((trip) => ({
    ...trip,
    storeId: trip.storeId ?? null,
    storeName: trip.storeName ?? null,
  }))
  const stores: Store[] = (stored.stores ?? []).map((store) => ({
    ...store,
    categoryOrder: normalizeCategoryOrder(store.categoryOrder),
  }))
  return {
    ...base,
    ...stored,
    version: STORAGE_VERSION,
    list: (stored.list ?? []).map(withCategory),
    // The undo snapshot is a list item too, so it needs a category as well.
    activeTrip: activeTrip?.undo?.previous
      ? { ...activeTrip, undo: { ...activeTrip.undo, previous: withCategory(activeTrip.undo.previous) } }
      : activeTrip,
    history,
    stores,
    lastStoreId: stores.some((store) => store.id === stored.lastStoreId) ? (stored.lastStoreId ?? null) : null,
    categoryOverrides: stored.categoryOverrides ?? {},
    pantry: (stored.pantry ?? []).map((item) => ({ ...item, category: isCategory(item.category) ? item.category : guessCategory(item.name) })),
    pantryLog: stored.pantryLog ?? [],
    rooms: stored.version < 5 ? backfillRooms(stored.rooms ?? base.rooms, stored) : (stored.rooms ?? base.rooms),
    refillSnoozes: stored.refillSnoozes ?? {},
    settings: { ...settings, categoryOrder: normalizeCategoryOrder(settings.categoryOrder) },
  }
}

export function loadData(): AppData {
  try {
    const json = localStorage.getItem(STORAGE_KEY)
    return json ? migrate(JSON.parse(json)) : emptyData()
  } catch {
    return emptyData()
  }
}

export function saveData(data: AppData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {
    // Storage full or blocked (e.g. private mode). The app keeps working in memory.
  }
}

/** Which app version this device last opened, for the "What's new" pop-up. Kept apart from AppData. */
const SEEN_VERSION_KEY = 'grocery-tracker-seen-version'

export function loadSeenVersion(): string | null {
  try {
    return localStorage.getItem(SEEN_VERSION_KEY)
  } catch {
    return null
  }
}

export function saveSeenVersion(version: string): void {
  try {
    localStorage.setItem(SEEN_VERSION_KEY, version)
  } catch {
    // Not saved: the pop-up may show again next time, which is harmless.
  }
}

/** Whether this device already had saved data, i.e. it isn't a first visit. */
export function hasSavedData(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== null
  } catch {
    return false
  }
}
