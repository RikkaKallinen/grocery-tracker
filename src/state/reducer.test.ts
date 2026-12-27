import { describe, expect, it } from 'vitest'
import { emptyData } from '../storage'
import { makeItem, reducer, type ItemDraft } from './reducer'

const milk: ItemDraft = { name: ' Milk ', quantity: 1, estimateCents: 399, taxable: false }
const eggs: ItemDraft = { name: 'Eggs', quantity: 2, estimateCents: 299, taxable: false }

function withItems(...drafts: ItemDraft[]) {
  return drafts.reduce((state, draft) => reducer(state, { type: 'addItem', draft }), emptyData())
}

describe('list actions', () => {
  it('adds an item with a trimmed name', () => {
    const state = withItems(milk)
    expect(state.list).toHaveLength(1)
    expect(state.list[0]).toMatchObject({ name: 'Milk', quantity: 1, offList: false, purchase: null })
  })

  it('updates and deletes items', () => {
    let state = withItems(milk)
    const id = state.list[0].id
    state = reducer(state, { type: 'updateItem', id, draft: { ...milk, quantity: 3 } })
    expect(state.list[0].quantity).toBe(3)
    state = reducer(state, { type: 'deleteItem', id })
    expect(state.list).toHaveLength(0)
  })

  it('moves items and ignores moves past the ends', () => {
    let state = withItems(milk, eggs)
    const eggsId = state.list[1].id
    state = reducer(state, { type: 'moveItem', id: eggsId, offset: -1 })
    expect(state.list.map((item) => item.name)).toEqual(['Eggs', 'Milk'])
    expect(reducer(state, { type: 'moveItem', id: eggsId, offset: -1 })).toBe(state)
  })
})

describe('trip actions', () => {
  const start = { type: 'startTrip', id: 't1', startedAt: '2026-12-27T10:00:00Z', budgetCents: 8000 } as const

  function shopping() {
    return reducer(withItems(milk, eggs), start)
  }

  it('starts a trip and remembers the budget', () => {
    const state = shopping()
    expect(state.activeTrip).toMatchObject({ id: 't1', budgetCents: 8000, undo: null })
    expect(state.lastBudgetCents).toBe(8000)
  })

  it('checks off an item and undoes it', () => {
    let state = shopping()
    const id = state.list[0].id
    state = reducer(state, { type: 'checkOff', id, purchase: { unitPriceCents: 429, quantity: 1 } })
    expect(state.list[0].purchase).toEqual({ unitPriceCents: 429, quantity: 1 })
    state = reducer(state, { type: 'undo' })
    expect(state.list[0].purchase).toBeNull()
    expect(state.activeTrip?.undo).toBeNull()
  })

  it('ignores check-offs when no trip is running', () => {
    const state = withItems(milk)
    const next = reducer(state, { type: 'checkOff', id: state.list[0].id, purchase: { unitPriceCents: 1, quantity: 1 } })
    expect(next).toBe(state)
  })

  it('adds an off-list item, and undo removes it', () => {
    let state = shopping()
    const item = { ...makeItem({ ...milk, name: 'Flowers' }), purchase: { unitPriceCents: 599, quantity: 1 } }
    state = reducer(state, { type: 'addOffList', item })
    expect(state.list.at(-1)).toMatchObject({ name: 'Flowers', offList: true })
    state = reducer(state, { type: 'undo' })
    expect(state.list.map((entry) => entry.name)).toEqual(['Milk', 'Eggs'])
  })

  it('unchecking an off-list item removes it; unchecking a list item keeps it', () => {
    let state = shopping()
    const item = { ...makeItem({ ...milk, name: 'Flowers' }), purchase: { unitPriceCents: 599, quantity: 1 } }
    state = reducer(state, { type: 'addOffList', item })
    state = reducer(state, { type: 'uncheck', id: item.id })
    expect(state.list).toHaveLength(2)

    const id = state.list[0].id
    state = reducer(state, { type: 'checkOff', id, purchase: { unitPriceCents: 429, quantity: 1 } })
    state = reducer(state, { type: 'uncheck', id })
    expect(state.list[0].purchase).toBeNull()
  })
})
