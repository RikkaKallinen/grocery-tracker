import { computeTotals } from '../lib/budget'
import { guessCategory, moveCategory, type Category } from '../lib/categories'
import { newId } from '../lib/id'
import { normalizeName } from '../lib/names'
import { isFood, unitCost } from '../lib/pantry'
import { stockRooms } from '../lib/rooms'
import { emptyData } from '../storage'
import type { AppData, ItemMemory, ListItem, PantryItem, Purchase, Settings, TripRecord } from '../types'
import { budgetRules, categoryFor } from './selectors'

export interface ItemDraft {
  name: string
  quantity: number
  estimateCents: number | null
  taxable: boolean
  /** null means "let the app pick" (your past choice for this name, else a guess). */
  category: Category | null
  /** Optional detail like a brand or size, shown under the name. */
  note?: string
}

export const EMPTY_DRAFT: ItemDraft = { name: '', quantity: 1, estimateCents: null, taxable: false, category: null }

/**
 * A discriminated union: TypeScript narrows `action` by its `type`, so each
 * case below only sees the fields that action actually has.
 */
export type Action =
  | { type: 'addItem'; draft: ItemDraft }
  | { type: 'updateItem'; id: string; draft: ItemDraft }
  | { type: 'deleteItem'; id: string }
  | { type: 'moveItem'; id: string; offset: -1 | 1 }
  | { type: 'moveCategory'; storeId: string | null; category: Category; offset: -1 | 1; visible: Category[] }
  | { type: 'addStore'; id: string; name: string }
  /** Puts a deleted list item back where it was. */
  | { type: 'restoreItem'; item: ListItem; index: number }
  | { type: 'chooseStore'; storeId: string }
  | { type: 'resetStoreLayout'; storeId: string }
  | { type: 'renameStore'; storeId: string; name: string }
  | { type: 'deleteStore'; storeId: string }
  | { type: 'startTrip'; id: string; startedAt: string; budgetCents: number; storeId: string }
  | { type: 'checkOff'; id: string; purchase: Purchase }
  | { type: 'updatePurchase'; id: string; purchase: Purchase }
  | { type: 'uncheck'; id: string }
  | { type: 'addOffList'; item: ListItem }
  | { type: 'undo' }
  | { type: 'endTrip'; endedAt: string }
  | { type: 'discardTrip' }
  | { type: 'updateSettings'; patch: Partial<Settings> }
  /** Removes a past trip. Remembered prices (memory) are kept, so they still fill in next time. */
  | { type: 'deleteTrip'; id: string }
  /** Starts fresh: everything goes except the look (theme and accent). */
  | { type: 'eraseAll' }
  | { type: 'addPantryItem'; item: PantryItem }
  /** One unit of a kitchen entry was eaten or thrown out. */
  | { type: 'usePantryItem'; id: string; outcome: 'used' | 'tossed'; at: string }
  | { type: 'addRoomItem'; roomId: string; name: string }
  | { type: 'removeRoomItem'; roomId: string; name: string }
  | { type: 'markRoomChecked'; roomId: string; at: string }
  | { type: 'snoozeRefill'; name: string; until: string }

/** Blank notes aren't stored. */
function cleanNote(note: string | undefined): string | undefined {
  return note?.trim() || undefined
}

export function makeItem(draft: ItemDraft & { category: Category }, offList = false): ListItem {
  return { id: newId(), ...draft, name: draft.name.trim(), note: cleanNote(draft.note), offList, purchase: null }
}

/**
 * Remembers a category the user chose, so the same name lands there next time.
 * Choosing what the guesser would pick anyway clears the override instead.
 */
function rememberCategory(state: AppData, name: string, category: Category): AppData {
  const key = normalizeName(name)
  const overrides = { ...state.categoryOverrides }
  if (category === guessCategory(name)) delete overrides[key]
  else overrides[key] = category
  return { ...state, categoryOverrides: overrides }
}

function resolveDraft(state: AppData, draft: ItemDraft): { state: AppData; category: Category } {
  if (draft.category === null) return { state, category: categoryFor(state, draft.name) }
  return { state: rememberCategory(state, draft.name, draft.category), category: draft.category }
}

function updateItem(state: AppData, id: string, update: (item: ListItem) => ListItem): AppData {
  return { ...state, list: state.list.map((item) => (item.id === id ? update(item) : item)) }
}

/** Pure apart from makeItem's id: same state + action gives the same result. */
export function reducer(state: AppData, action: Action): AppData {
  switch (action.type) {
    case 'addItem': {
      // Already on the list (and not bought yet)? Add to its quantity instead of a second row.
      const key = normalizeName(action.draft.name)
      const existing = state.list.find((item) => !item.purchase && normalizeName(item.name) === key)
      if (existing) {
        return updateItem(state, existing.id, (item) => ({
          ...item,
          quantity: item.quantity + Math.max(1, action.draft.quantity),
          estimateCents: item.estimateCents ?? action.draft.estimateCents,
          note: item.note ?? cleanNote(action.draft.note),
        }))
      }
      const resolved = resolveDraft(state, action.draft)
      const item = makeItem({ ...action.draft, category: resolved.category })
      return { ...resolved.state, list: [...resolved.state.list, item] }
    }

    case 'updateItem': {
      const resolved = resolveDraft(state, action.draft)
      return updateItem(resolved.state, action.id, (item) => ({
        ...item,
        ...action.draft,
        name: action.draft.name.trim(),
        note: cleanNote(action.draft.note),
        category: resolved.category,
      }))
    }

    case 'moveCategory': {
      const { storeId, category, offset, visible } = action
      const store = state.stores.find((entry) => entry.id === storeId)
      if (store) {
        const categoryOrder = moveCategory(store.categoryOrder, category, offset, visible)
        return { ...state, stores: state.stores.map((entry) => (entry === store ? { ...entry, categoryOrder } : entry)) }
      }
      const categoryOrder = moveCategory(state.settings.categoryOrder, category, offset, visible)
      return { ...state, settings: { ...state.settings, categoryOrder } }
    }

    case 'chooseStore': {
      // Only before a trip: during one, the trip's store decides the order.
      if (state.activeTrip || !state.stores.some((store) => store.id === action.storeId)) return state
      return { ...state, lastStoreId: action.storeId }
    }

    case 'addStore': {
      const name = action.name.trim()
      if (!name) return state
      // A new store starts from the default layout; arrange it during the first trip there.
      const store = { id: action.id, name, categoryOrder: [...state.settings.categoryOrder] }
      return { ...state, stores: [...state.stores, store] }
    }

    case 'renameStore': {
      const name = action.name.trim()
      if (!name) return state
      return { ...state, stores: state.stores.map((store) => (store.id === action.storeId ? { ...store, name } : store)) }
    }

    case 'resetStoreLayout':
      return {
        ...state,
        stores: state.stores.map((store) =>
          store.id === action.storeId ? { ...store, categoryOrder: [...state.settings.categoryOrder] } : store,
        ),
      }

    case 'deleteStore':
      if (state.activeTrip?.storeId === action.storeId) return state
      return {
        ...state,
        stores: state.stores.filter((store) => store.id !== action.storeId),
        lastStoreId: state.lastStoreId === action.storeId ? null : state.lastStoreId,
      }

    case 'deleteItem':
      return {
        ...state,
        list: state.list.filter((item) => item.id !== action.id),
        activeTrip: state.activeTrip?.undo?.itemId === action.id ? { ...state.activeTrip, undo: null } : state.activeTrip,
      }

    case 'restoreItem': {
      if (state.list.some((item) => item.id === action.item.id)) return state
      const list = [...state.list]
      list.splice(Math.min(action.index, list.length), 0, action.item)
      return { ...state, list }
    }

    case 'moveItem': {
      // The list is shown grouped by category, so "up" means past the previous item in the same group.
      const from = state.list.findIndex((item) => item.id === action.id)
      if (from < 0) return state
      const category = state.list[from].category
      let to = from + action.offset
      while (to >= 0 && to < state.list.length && state.list[to].category !== category) to += action.offset
      if (to < 0 || to >= state.list.length) return state
      const list = [...state.list]
      ;[list[from], list[to]] = [list[to], list[from]]
      return { ...state, list }
    }

    case 'startTrip':
      if (state.activeTrip) return state
      return {
        ...state,
        activeTrip: {
          id: action.id,
          startedAt: action.startedAt,
          budgetCents: action.budgetCents,
          storeId: action.storeId,
          undo: null,
        },
        lastBudgetCents: action.budgetCents,
        lastStoreId: action.storeId,
        list: state.list.map((item) => ({ ...item, purchase: null })),
      }

    case 'checkOff': {
      const trip = state.activeTrip
      const previous = state.list.find((item) => item.id === action.id)
      if (!trip || !previous) return state
      const next = updateItem(state, action.id, (item) => ({ ...item, purchase: action.purchase }))
      return { ...next, activeTrip: { ...trip, undo: { itemId: action.id, previous } } }
    }

    case 'updatePurchase':
      return updateItem(state, action.id, (item) => ({ ...item, purchase: action.purchase }))

    case 'uncheck': {
      const trip = state.activeTrip
      const item = state.list.find((entry) => entry.id === action.id)
      if (!trip || !item) return state
      const undo = trip.undo?.itemId === action.id ? null : trip.undo
      // An off-list item was never on the list, so unchecking it removes it.
      const list = item.offList
        ? state.list.filter((entry) => entry.id !== action.id)
        : state.list.map((entry) => (entry.id === action.id ? { ...entry, purchase: null } : entry))
      return { ...state, list, activeTrip: { ...trip, undo } }
    }

    case 'addOffList': {
      const trip = state.activeTrip
      if (!trip) return state
      return {
        ...state,
        list: [...state.list, { ...action.item, offList: true, category: categoryFor(state, action.item.name) }],
        activeTrip: { ...trip, undo: { itemId: action.item.id, previous: null } },
      }
    }

    case 'undo': {
      const trip = state.activeTrip
      if (!trip?.undo) return state
      const { itemId, previous } = trip.undo
      const list = previous
        ? state.list.map((item) => (item.id === itemId ? previous : item))
        : state.list.filter((item) => item.id !== itemId)
      return { ...state, list, activeTrip: { ...trip, undo: null } }
    }

    case 'endTrip':
      return endTrip(state, action.endedAt)

    case 'updateSettings':
      return { ...state, settings: { ...state.settings, ...action.patch } }

    case 'addPantryItem': {
      const name = action.item.name.trim()
      if (!name) return state
      return { ...state, pantry: [...state.pantry, { ...action.item, name, quantity: Math.max(1, action.item.quantity) }] }
    }

    case 'usePantryItem': {
      const item = state.pantry.find((entry) => entry.id === action.id)
      if (!item) return state
      const event = { name: item.name, category: item.category, outcome: action.outcome, costCents: unitCost(item), at: action.at }
      const left = item.quantity - 1
      const pantry =
        left > 0
          ? state.pantry.map((entry) =>
              entry === item
                ? { ...entry, quantity: left, costCents: entry.costCents === null ? null : entry.costCents - (event.costCents ?? 0) }
                : entry,
            )
          : state.pantry.filter((entry) => entry !== item)
      return { ...state, pantry, pantryLog: [...state.pantryLog, event] }
    }

    case 'addRoomItem': {
      const name = action.name.trim()
      if (!name) return state
      return {
        ...state,
        rooms: state.rooms.map((room) =>
          room.id === action.roomId && !room.items.some((entry) => normalizeName(entry) === normalizeName(name))
            ? { ...room, items: [...room.items, name], removed: room.removed?.filter((key) => key !== normalizeName(name)) }
            : // Adding it by hand anywhere means trips may suggest it again.
              { ...room, removed: room.removed?.filter((key) => key !== normalizeName(name)) },
        ),
      }
    }

    case 'removeRoomItem':
      return {
        ...state,
        rooms: state.rooms.map((room) =>
          room.id === action.roomId
            ? {
                ...room,
                items: room.items.filter((entry) => entry !== action.name),
                removed: [...new Set([...(room.removed ?? []), normalizeName(action.name)])],
              }
            : room,
        ),
      }

    case 'markRoomChecked':
      return { ...state, rooms: state.rooms.map((room) => (room.id === action.roomId ? { ...room, lastCheckedAt: action.at } : room)) }

    case 'snoozeRefill':
      return { ...state, refillSnoozes: { ...state.refillSnoozes, [normalizeName(action.name)]: action.until } }

    case 'deleteTrip':
      return { ...state, history: state.history.filter((trip) => trip.id !== action.id) }

    case 'eraseAll': {
      const fresh = emptyData()
      return { ...fresh, settings: { ...fresh.settings, accent: state.settings.accent, theme: state.settings.theme } }
    }

    case 'discardTrip':
      if (!state.activeTrip) return state
      return {
        ...state,
        activeTrip: null,
        list: state.list.filter((item) => !item.offList).map((item) => ({ ...item, purchase: null })),
      }
  }
}

/**
 * Saves the trip to history, remembers each bought item's price, clears bought
 * items from the list and keeps the rest for next time. A trip with nothing
 * bought isn't worth a history entry, so it's just closed.
 */
function endTrip(state: AppData, endedAt: string): AppData {
  const trip = state.activeTrip
  if (!trip) return state
  const bought = state.list.filter((item) => item.purchase)
  const list = state.list.filter((item) => !item.purchase && !item.offList)
  if (bought.length === 0) return { ...state, activeTrip: null, list }

  const totals = computeTotals(bought, budgetRules(state, trip.budgetCents))
  const record: TripRecord = {
    id: trip.id,
    startedAt: trip.startedAt,
    endedAt,
    budgetCents: trip.budgetCents,
    subtotalCents: totals.subtotalCents,
    taxCents: totals.taxCents,
    spentCents: totals.spentCents,
    storeId: trip.storeId,
    storeName: state.stores.find((store) => store.id === trip.storeId)?.name ?? null,
    items: bought.map((item) => ({
      name: item.name,
      quantity: item.purchase!.quantity,
      unitPriceCents: item.purchase!.unitPriceCents,
      taxable: item.taxable,
      offList: item.offList,
    })),
  }

  const memory = { ...state.memory }
  for (const item of record.items) {
    const key = normalizeName(item.name)
    const entry: ItemMemory = {
      name: item.name,
      lastPriceCents: item.unitPriceCents,
      lastBoughtAt: endedAt,
      timesBought: (memory[key]?.timesBought ?? 0) + 1,
      taxable: item.taxable,
    }
    memory[key] = entry
  }

  // Food you bought goes into the kitchen, so the Home tab can nudge you to use it up.
  const stocked: PantryItem[] = bought
    .filter((item) => isFood(item.category))
    .map((item) => ({
      id: newId(),
      name: item.name,
      quantity: item.purchase!.quantity,
      category: item.category,
      addedAt: endedAt,
      costCents: item.purchase!.unitPriceCents * item.purchase!.quantity,
    }))

  // New things you bought join their room's checklist, so the next walk-around covers them.
  const rooms = stockRooms(state.rooms, bought)

  return { ...state, activeTrip: null, list, history: [record, ...state.history], memory, pantry: [...state.pantry, ...stocked], rooms }
}
