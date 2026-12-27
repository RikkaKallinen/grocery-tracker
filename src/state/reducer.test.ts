import { describe, expect, it } from 'vitest'
import { emptyData } from '../storage'
import { reducer, type ItemDraft } from './reducer'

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
