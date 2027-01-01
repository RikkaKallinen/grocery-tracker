import { describe, expect, it } from 'vitest'
import { emptyData } from '../storage'
import { makeItem, reducer, type ItemDraft } from './reducer'
import { lastPriceFor, storesByRecent } from './selectors'

const milk: ItemDraft = { name: ' Milk ', quantity: 1, estimateCents: 399, taxable: false, category: null }
const eggs: ItemDraft = { name: 'Eggs', quantity: 2, estimateCents: 299, taxable: false, category: null }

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
  const start = { type: 'startTrip', id: 't1', startedAt: '2026-12-27T10:00:00Z', budgetCents: 8000, storeId: 'tj' } as const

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
    const item = { ...makeItem({ ...milk, name: 'Flowers', category: 'produce' }), purchase: { unitPriceCents: 599, quantity: 1 } }
    state = reducer(state, { type: 'addOffList', item })
    expect(state.list.at(-1)).toMatchObject({ name: 'Flowers', offList: true })
    state = reducer(state, { type: 'undo' })
    expect(state.list.map((entry) => entry.name)).toEqual(['Milk', 'Eggs'])
  })

  it('unchecking an off-list item removes it; unchecking a list item keeps it', () => {
    let state = shopping()
    const item = { ...makeItem({ ...milk, name: 'Flowers', category: 'produce' }), purchase: { unitPriceCents: 599, quantity: 1 } }
    state = reducer(state, { type: 'addOffList', item })
    state = reducer(state, { type: 'uncheck', id: item.id })
    expect(state.list).toHaveLength(2)

    const id = state.list[0].id
    state = reducer(state, { type: 'checkOff', id, purchase: { unitPriceCents: 429, quantity: 1 } })
    state = reducer(state, { type: 'uncheck', id })
    expect(state.list[0].purchase).toBeNull()
  })
})

describe('ending a trip', () => {
  function tripWithMilkBought() {
    let state = reducer(withItems(milk, eggs), { type: 'startTrip', id: 't1', startedAt: '2026-12-27T10:00:00Z', budgetCents: 8000, storeId: 'tj' })
    state = reducer(state, { type: 'checkOff', id: state.list[0].id, purchase: { unitPriceCents: 429, quantity: 2 } })
    const flowers = { ...makeItem({ ...milk, name: 'Flowers', category: 'produce' }), purchase: { unitPriceCents: 599, quantity: 1 } }
    return reducer(state, { type: 'addOffList', item: flowers })
  }

  it('saves the trip with totals and its items', () => {
    const state = reducer(tripWithMilkBought(), { type: 'endTrip', endedAt: '2026-12-27T11:00:00Z' })
    expect(state.activeTrip).toBeNull()
    expect(state.history).toHaveLength(1)
    expect(state.history[0]).toMatchObject({ id: 't1', budgetCents: 8000, spentCents: 1457 })
    expect(state.history[0].items.map((item) => [item.name, item.offList])).toEqual([
      ['Milk', false],
      ['Flowers', true],
    ])
  })

  it('keeps unchecked items on the list and clears bought ones', () => {
    const state = reducer(tripWithMilkBought(), { type: 'endTrip', endedAt: '2026-12-27T11:00:00Z' })
    expect(state.list.map((item) => item.name)).toEqual(['Eggs'])
  })

  it('remembers the last price paid for autocomplete', () => {
    const state = reducer(tripWithMilkBought(), { type: 'endTrip', endedAt: '2026-12-27T11:00:00Z' })
    expect(state.memory['milk']).toMatchObject({ name: 'Milk', lastPriceCents: 429, timesBought: 1 })
    expect(state.memory['flowers'].lastPriceCents).toBe(599)
  })

  it('closes a trip with nothing bought without saving it', () => {
    let state = reducer(withItems(milk), { type: 'startTrip', id: 't1', startedAt: '2026-12-27T10:00:00Z', budgetCents: 8000, storeId: 'tj' })
    state = reducer(state, { type: 'endTrip', endedAt: '2026-12-27T11:00:00Z' })
    expect(state.activeTrip).toBeNull()
    expect(state.history).toHaveLength(0)
    expect(state.list).toHaveLength(1)
  })

  it('discarding a trip unchecks everything and drops off-list items', () => {
    const state = reducer(tripWithMilkBought(), { type: 'discardTrip' })
    expect(state.activeTrip).toBeNull()
    expect(state.history).toHaveLength(0)
    expect(state.list.map((item) => [item.name, item.purchase])).toEqual([
      ['Milk', null],
      ['Eggs', null],
    ])
  })
})

describe('settings', () => {
  it('merges a partial update', () => {
    const state = reducer(emptyData(), { type: 'updateSettings', patch: { taxEnabled: true, taxRatePercent: 7.375 } })
    expect(state.settings).toMatchObject({ taxEnabled: true, taxRatePercent: 7.375, defaultBudgetCents: 10000 })
  })
})

describe('categories', () => {
  const apples: ItemDraft = { name: 'Apples', quantity: 1, estimateCents: null, taxable: false, category: null }
  const butter: ItemDraft = { name: 'Cookie butter', quantity: 1, estimateCents: null, taxable: false, category: null }

  it('guesses a category when none is picked', () => {
    const state = withItems(milk, apples)
    expect(state.list.map((item) => item.category)).toEqual(['dairy', 'produce'])
  })

  it('remembers a corrected category for the next time that name is added', () => {
    let state = withItems(butter)
    const id = state.list[0].id
    state = reducer(state, { type: 'updateItem', id, draft: { ...butter, category: 'snacks' } })
    expect(state.list[0].category).toBe('snacks')
    expect(state.categoryOverrides['cookie butter']).toBe('snacks')

    state = reducer(state, { type: 'deleteItem', id })
    state = reducer(state, { type: 'addItem', draft: { ...butter, name: 'cookie butter' } })
    expect(state.list[0].category).toBe('snacks')
  })

  it('forgets the override when you pick the guessed category again', () => {
    let state = withItems({ ...butter, category: 'snacks' })
    state = reducer(state, { type: 'updateItem', id: state.list[0].id, draft: { ...butter, category: 'pantry' } })
    expect(state.categoryOverrides).toEqual({})
  })

  it('moves an item past the previous item in its own category', () => {
    let state = withItems(milk, apples, eggs)
    const eggsId = state.list[2].id
    state = reducer(state, { type: 'moveItem', id: eggsId, offset: -1 })
    expect(state.list.map((item) => item.name)).toEqual(['Eggs', 'Apples', 'Milk'])
  })

  it('reorders sections in the store layout', () => {
    const state = reducer(withItems(milk, apples), { type: 'moveCategory', storeId: null, category: 'dairy', offset: -1, visible: ['produce', 'dairy'] })
    const order = state.settings.categoryOrder
    expect(order.indexOf('dairy')).toBeLessThan(order.indexOf('produce'))
  })
})

describe('stores', () => {
  function withStore() {
    return reducer(withItems(milk), { type: 'addStore', id: 'tj', name: " Trader Joe's " })
  }

  it('adds a store with a copy of the default layout', () => {
    const state = withStore()
    expect(state.stores).toEqual([{ id: 'tj', name: "Trader Joe's", categoryOrder: state.settings.categoryOrder }])
    expect(state.stores[0].categoryOrder).not.toBe(state.settings.categoryOrder)
  })

  it('remembers the store of the last trip and saves its name in history', () => {
    let state = reducer(withStore(), { type: 'startTrip', id: 't1', startedAt: '2026-12-27T10:00:00Z', budgetCents: 5000, storeId: 'tj' })
    expect(state.lastStoreId).toBe('tj')
    state = reducer(state, { type: 'checkOff', id: state.list[0].id, purchase: { unitPriceCents: 399, quantity: 1 } })
    state = reducer(state, { type: 'endTrip', endedAt: '2026-12-27T11:00:00Z' })
    expect(state.history[0]).toMatchObject({ storeId: 'tj', storeName: "Trader Joe's" })
  })

  it("arranges a store's sections without touching the default layout", () => {
    const state = reducer(withStore(), { type: 'moveCategory', storeId: 'tj', category: 'dairy', offset: -1, visible: ['produce', 'dairy'] })
    expect(state.stores[0].categoryOrder.indexOf('dairy')).toBeLessThan(state.stores[0].categoryOrder.indexOf('produce'))
    expect(state.settings.categoryOrder.indexOf('produce')).toBe(0)
  })

  it('will not delete the store of the trip in progress', () => {
    const shopping = reducer(withStore(), { type: 'startTrip', id: 't1', startedAt: '2026-12-27T10:00:00Z', budgetCents: 5000, storeId: 'tj' })
    expect(reducer(shopping, { type: 'deleteStore', storeId: 'tj' })).toBe(shopping)
    expect(reducer(withStore(), { type: 'deleteStore', storeId: 'tj' }).stores).toEqual([])
  })
})

describe('chooseStore', () => {
  it('sets the store the list is planned for, but not during a trip', () => {
    let state = reducer(emptyData(), { type: 'addStore', id: 'tj', name: "Trader Joe's" })
    state = reducer(state, { type: 'addStore', id: 'tg', name: 'Target' })
    state = reducer(state, { type: 'chooseStore', storeId: 'tg' })
    expect(state.lastStoreId).toBe('tg')
    expect(reducer(state, { type: 'chooseStore', storeId: 'nope' }).lastStoreId).toBe('tg')
    state = reducer(state, { type: 'startTrip', id: 't', startedAt: '2026-12-28T10:00:00Z', budgetCents: 5000, storeId: 'tj' })
    expect(reducer(state, { type: 'chooseStore', storeId: 'tg' }).lastStoreId).toBe('tj')
  })
})

describe('home: kitchen, rooms and refills', () => {
  it('adds new things bought on a trip to their room, but not ones you removed', () => {
    let state = withItems({ ...milk, name: 'Limes', category: 'produce' }, { ...eggs, name: 'Floss', category: 'personal' })
    const fridge = () => state.rooms.find((room) => room.id === 'fridge')!
    state = reducer(state, { type: 'startTrip', id: 't', startedAt: '2026-12-27T10:00:00Z', budgetCents: 8000, storeId: 'tj' })
    for (const item of state.list) state = reducer(state, { type: 'checkOff', id: item.id, purchase: { unitPriceCents: 100, quantity: 1 } })
    state = reducer(state, { type: 'endTrip', endedAt: '2026-12-27T11:00:00Z' })
    expect(fridge().items).toContain('Limes')
    expect(state.rooms.find((room) => room.id === 'bathroom')!.items).toContain('Floss')

    state = reducer(state, { type: 'removeRoomItem', roomId: 'fridge', name: 'Limes' })
    state = reducer(state, { type: 'addItem', draft: { ...milk, name: 'limes', category: 'produce' } })
    state = reducer(state, { type: 'startTrip', id: 't2', startedAt: '2026-12-28T10:00:00Z', budgetCents: 8000, storeId: 'tj' })
    state = reducer(state, { type: 'checkOff', id: state.list[0].id, purchase: { unitPriceCents: 100, quantity: 1 } })
    state = reducer(state, { type: 'endTrip', endedAt: '2026-12-28T11:00:00Z' })
    expect(fridge().items).not.toContain('limes')

    // Adding it back by hand clears the "removed" note.
    state = reducer(state, { type: 'addRoomItem', roomId: 'fridge', name: 'Limes' })
    expect(fridge().items).toContain('Limes')
    expect(fridge().removed).toEqual([])
  })

  it('stocks the kitchen with food bought on a trip, not household things', () => {
    let state = withItems(milk, { ...eggs, name: 'Paper towels', category: 'household' })
    state = reducer(state, { type: 'startTrip', id: 't', startedAt: '2026-12-27T10:00:00Z', budgetCents: 8000, storeId: 'tj' })
    for (const item of state.list) state = reducer(state, { type: 'checkOff', id: item.id, purchase: { unitPriceCents: 300, quantity: 2 } })
    state = reducer(state, { type: 'endTrip', endedAt: '2026-12-27T11:00:00Z' })
    expect(state.pantry).toHaveLength(1)
    expect(state.pantry[0]).toMatchObject({ name: 'Milk', quantity: 2, category: 'dairy', costCents: 600, addedAt: '2026-12-27T11:00:00Z' })
  })

  it('uses or tosses one unit at a time and logs its cost', () => {
    let state = reducer(emptyData(), {
      type: 'addPantryItem',
      item: { id: 'b', name: 'Bananas', quantity: 2, category: 'produce', addedAt: '2026-12-20T00:00:00Z', costCents: 50 },
    })
    state = reducer(state, { type: 'usePantryItem', id: 'b', outcome: 'tossed', at: '2026-12-28T00:00:00Z' })
    expect(state.pantry[0]).toMatchObject({ quantity: 1, costCents: 25 })
    state = reducer(state, { type: 'usePantryItem', id: 'b', outcome: 'used', at: '2026-12-28T00:00:00Z' })
    expect(state.pantry).toEqual([])
    expect(state.pantryLog.map((event) => [event.outcome, event.costCents])).toEqual([
      ['tossed', 25],
      ['used', 25],
    ])
  })

  it('edits room checklists without duplicates', () => {
    let state = reducer(emptyData(), { type: 'addRoomItem', roomId: 'bathroom', name: 'Floss' })
    state = reducer(state, { type: 'addRoomItem', roomId: 'bathroom', name: ' floss' })
    const bathroom = () => state.rooms.find((room) => room.id === 'bathroom')!
    expect(bathroom().items.filter((name) => name === 'Floss')).toHaveLength(1)
    state = reducer(state, { type: 'removeRoomItem', roomId: 'bathroom', name: 'Floss' })
    expect(bathroom().items).not.toContain('Floss')
    state = reducer(state, { type: 'markRoomChecked', roomId: 'bathroom', at: '2026-12-28T00:00:00Z' })
    expect(bathroom().lastCheckedAt).toBe('2026-12-28T00:00:00Z')
  })

  it('snoozes a refill by its normalized name', () => {
    const state = reducer(emptyData(), { type: 'snoozeRefill', name: ' Oat Milk', until: '2027-01-02T00:00:00Z' })
    expect(state.refillSnoozes).toEqual({ 'oat milk': '2027-01-02T00:00:00Z' })
  })
})

describe('storesByRecent', () => {
  it('orders stores by the last trip there, unvisited ones last', () => {
    let state = emptyData()
    for (const [id, name] of [['a', 'Aldi'], ['b', 'Costco'], ['c', 'Target']]) state = reducer(state, { type: 'addStore', id, name })
    const trip = (storeId: string, endedAt: string) => ({ id: endedAt, startedAt: endedAt, endedAt, budgetCents: 0, subtotalCents: 0, taxCents: 0, spentCents: 0, storeId, storeName: null, items: [] })
    state = { ...state, history: [trip('b', '2026-12-20T00:00:00Z'), trip('c', '2026-12-25T00:00:00Z'), trip('b', '2026-12-01T00:00:00Z')] }
    expect(storesByRecent(state).map((store) => store.name)).toEqual(['Target', 'Costco', 'Aldi'])
  })
})

describe('notes and undoing a delete', () => {
  it('stores a trimmed note and drops a blank one', () => {
    let state = withItems({ ...milk, note: '  2%, the big one ' }, { ...eggs, note: '   ' })
    expect(state.list[0].note).toBe('2%, the big one')
    expect(state.list[1].note).toBeUndefined()
    state = reducer(state, { type: 'updateItem', id: state.list[0].id, draft: { ...milk, note: '' } })
    expect(state.list[0].note).toBeUndefined()
  })

  it('puts a deleted item back where it was, once', () => {
    let state = withItems(milk, eggs, { ...eggs, name: 'Bread' })
    const eggsItem = state.list[1]
    state = reducer(state, { type: 'deleteItem', id: eggsItem.id })
    state = reducer(state, { type: 'restoreItem', item: eggsItem, index: 1 })
    state = reducer(state, { type: 'restoreItem', item: eggsItem, index: 1 })
    expect(state.list.map((item) => item.name)).toEqual(['Milk', 'Eggs', 'Bread'])
  })
})

describe('deleting trips and erasing data', () => {
  function oneTrip() {
    let state = reducer(withItems(milk), { type: 'startTrip', id: 't1', startedAt: '2026-12-27T10:00:00Z', budgetCents: 8000, storeId: 'tj' })
    state = reducer(state, { type: 'checkOff', id: state.list[0].id, purchase: { unitPriceCents: 429, quantity: 1 } })
    return reducer(state, { type: 'endTrip', endedAt: '2026-12-27T11:00:00Z' })
  }

  it('deletes a trip but keeps the price it remembered', () => {
    const state = reducer(oneTrip(), { type: 'deleteTrip', id: 't1' })
    expect(state.history).toEqual([])
    expect(state.memory.milk.lastPriceCents).toBe(429)
    expect(lastPriceFor(state, 'Milk', 'tj')).toBe(429)
  })

  it('erases everything but the look', () => {
    let state = reducer(oneTrip(), { type: 'updateSettings', patch: { accent: 'purple', theme: 'light', defaultBudgetCents: 1234 } })
    state = reducer(state, { type: 'eraseAll' })
    expect(state).toEqual({ ...emptyData(), settings: { ...emptyData().settings, accent: 'purple', theme: 'light' } })
  })
})

describe('adding something already on the list', () => {
  it('adds to its quantity instead of a second row', () => {
    let state = withItems({ ...milk, estimateCents: null })
    state = reducer(state, { type: 'addItem', draft: { ...milk, name: 'MILK', quantity: 2, note: 'oat' } })
    expect(state.list).toHaveLength(1)
    expect(state.list[0]).toMatchObject({ name: 'Milk', quantity: 3, estimateCents: 399, note: 'oat' })
  })

  it('makes a new row once the first one is in the cart', () => {
    let state = reducer(withItems(milk), { type: 'startTrip', id: 't', startedAt: '2026-12-29T10:00:00Z', budgetCents: 5000, storeId: 'tj' })
    state = reducer(state, { type: 'checkOff', id: state.list[0].id, purchase: { unitPriceCents: 399, quantity: 1 } })
    state = reducer(state, { type: 'addItem', draft: milk })
    expect(state.list).toHaveLength(2)
  })

  it('renames a store', () => {
    let state = reducer(emptyData(), { type: 'addStore', id: 'tj', name: "Trader Joes" })
    state = reducer(state, { type: 'renameStore', storeId: 'tj', name: " Trader Joe's " })
    state = reducer(state, { type: 'renameStore', storeId: 'tj', name: '  ' })
    expect(state.stores[0].name).toBe("Trader Joe's")
  })
})
