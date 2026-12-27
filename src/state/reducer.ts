import { newId } from '../lib/id'
import type { AppData, ListItem } from '../types'

export interface ItemDraft {
  name: string
  quantity: number
  estimateCents: number | null
  taxable: boolean
}

export const EMPTY_DRAFT: ItemDraft = { name: '', quantity: 1, estimateCents: null, taxable: false }

export type Action =
  | { type: 'addItem'; draft: ItemDraft }
  | { type: 'updateItem'; id: string; draft: ItemDraft }
  | { type: 'deleteItem'; id: string }
  | { type: 'moveItem'; id: string; offset: -1 | 1 }

export function makeItem(draft: ItemDraft, offList = false): ListItem {
  return { id: newId(), ...draft, name: draft.name.trim(), offList, purchase: null }
}

/** Pure: same state + action always gives the same result, so it's easy to test. */
export function reducer(state: AppData, action: Action): AppData {
  switch (action.type) {
    case 'addItem':
      return { ...state, list: [...state.list, makeItem(action.draft)] }

    case 'updateItem':
      return {
        ...state,
        list: state.list.map((item) =>
          item.id === action.id ? { ...item, ...action.draft, name: action.draft.name.trim() } : item,
        ),
      }

    case 'deleteItem':
      return { ...state, list: state.list.filter((item) => item.id !== action.id) }

    case 'moveItem': {
      const from = state.list.findIndex((item) => item.id === action.id)
      const to = from + action.offset
      if (from < 0 || to < 0 || to >= state.list.length) return state
      const list = [...state.list]
      ;[list[from], list[to]] = [list[to], list[from]]
      return { ...state, list }
    }
  }
}
