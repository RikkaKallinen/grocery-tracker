import { computeTotals } from '../lib/budget'
import { newId } from '../lib/id'
import { normalizeName } from '../lib/names'
import type { AppData, ItemMemory, ListItem, Purchase, Settings, TripRecord } from '../types'
import { budgetRules } from './selectors'

export interface ItemDraft {
  name: string
  quantity: number
  estimateCents: number | null
  taxable: boolean
}

export const EMPTY_DRAFT: ItemDraft = { name: '', quantity: 1, estimateCents: null, taxable: false }

/**
 * A discriminated union: TypeScript narrows `action` by its `type`, so each
 * case below only sees the fields that action actually has.
 */
export type Action =
  | { type: 'addItem'; draft: ItemDraft }
  | { type: 'updateItem'; id: string; draft: ItemDraft }
  | { type: 'deleteItem'; id: string }
  | { type: 'moveItem'; id: string; offset: -1 | 1 }
  | { type: 'startTrip'; id: string; startedAt: string; budgetCents: number }
  | { type: 'checkOff'; id: string; purchase: Purchase }
  | { type: 'updatePurchase'; id: string; purchase: Purchase }
  | { type: 'uncheck'; id: string }
  | { type: 'addOffList'; item: ListItem }
  | { type: 'undo' }
  | { type: 'endTrip'; endedAt: string }
  | { type: 'discardTrip' }
  | { type: 'updateSettings'; patch: Partial<Settings> }

export function makeItem(draft: ItemDraft, offList = false): ListItem {
  return { id: newId(), ...draft, name: draft.name.trim(), offList, purchase: null }
}

function updateItem(state: AppData, id: string, update: (item: ListItem) => ListItem): AppData {
  return { ...state, list: state.list.map((item) => (item.id === id ? update(item) : item)) }
}

/** Pure apart from makeItem's id: same state + action gives the same result. */
export function reducer(state: AppData, action: Action): AppData {
  switch (action.type) {
    case 'addItem':
      return { ...state, list: [...state.list, makeItem(action.draft)] }

    case 'updateItem':
      return updateItem(state, action.id, (item) => ({ ...item, ...action.draft, name: action.draft.name.trim() }))

    case 'deleteItem':
      return {
        ...state,
        list: state.list.filter((item) => item.id !== action.id),
        activeTrip: state.activeTrip?.undo?.itemId === action.id ? { ...state.activeTrip, undo: null } : state.activeTrip,
      }

    case 'moveItem': {
      const from = state.list.findIndex((item) => item.id === action.id)
      const to = from + action.offset
      if (from < 0 || to < 0 || to >= state.list.length) return state
      const list = [...state.list]
      ;[list[from], list[to]] = [list[to], list[from]]
      return { ...state, list }
    }

    case 'startTrip':
      if (state.activeTrip) return state
      return {
        ...state,
        activeTrip: { id: action.id, startedAt: action.startedAt, budgetCents: action.budgetCents, undo: null },
        lastBudgetCents: action.budgetCents,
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
        list: [...state.list, { ...action.item, offList: true }],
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

  return { ...state, activeTrip: null, list, history: [record, ...state.history], memory }
}
