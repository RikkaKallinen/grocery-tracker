import { describe, expect, it } from 'vitest'
import { DEFAULT_CATEGORY_ORDER } from './lib/categories'
import { emptyData, migrate, STORAGE_VERSION } from './storage'

const v1 = {
  version: 1,
  list: [
    { id: 'a', name: 'Bananas', quantity: 6, estimateCents: 25, taxable: false, offList: false, purchase: null },
    { id: 'b', name: 'Mandarin orange chicken', quantity: 1, estimateCents: 549, taxable: false, offList: false, purchase: null },
  ],
  activeTrip: null,
  history: [],
  memory: {},
  lastBudgetCents: 8000,
  settings: { defaultBudgetCents: 10000, warningThresholdCents: 2000, taxEnabled: false, taxRatePercent: 0, accent: 'teal', theme: 'dark' },
}

describe('migrate', () => {
  it('upgrades v1 data: guesses categories and keeps everything else', () => {
    const data = migrate(v1)
    expect(data.version).toBe(STORAGE_VERSION)
    expect(data.list.map((item) => item.category)).toEqual(['produce', 'frozen'])
    expect(data.lastBudgetCents).toBe(8000)
    expect(data.settings.accent).toBe('teal')
    expect(data.settings.categoryOrder).toEqual(DEFAULT_CATEGORY_ORDER)
    expect(data.categoryOverrides).toEqual({})
  })

  it('keeps categories already stored in v2', () => {
    const v2 = migrate({ ...v1, version: 2, list: [{ ...v1.list[0], category: 'snacks' }] })
    expect(v2.list[0].category).toBe('snacks')
  })

  it('starts fresh on junk or unknown versions', () => {
    expect(migrate(null)).toEqual(emptyData())
    expect(migrate({ version: 99 })).toEqual(emptyData())
  })
})

describe('migrate to v3', () => {
  it('adds stores and store fields to v2 data', () => {
    const v2 = {
      ...v1,
      version: 2,
      activeTrip: { id: 't', startedAt: '2026-12-01', budgetCents: 5000, undo: null },
      history: [{ id: 'h', startedAt: '2026-11-01', endedAt: '2026-11-01', budgetCents: 5000, subtotalCents: 0, taxCents: 0, spentCents: 0, items: [] }],
    }
    const data = migrate(v2)
    expect(data.stores).toEqual([])
    expect(data.lastStoreId).toBeNull()
    expect(data.activeTrip?.storeId).toBeNull()
    expect(data.history[0]).toMatchObject({ storeId: null, storeName: null })
  })

  it('drops a lastStoreId that points at no store', () => {
    expect(migrate({ ...v1, version: 3, stores: [], lastStoreId: 'gone' }).lastStoreId).toBeNull()
  })
})

describe('migrate to v5', () => {
  it('puts things bought on earlier trips into their rooms, once', () => {
    const memory = {
      'oat milk': { name: 'Oat milk', lastPriceCents: 449, lastBoughtAt: '2026-12-20T10:00:00Z', timesBought: 3, taxable: false },
      floss: { name: 'Floss', lastPriceCents: 299, lastBoughtAt: '2026-12-20T10:00:00Z', timesBought: 1, taxable: false },
    }
    const data = migrate({ ...v1, version: 4, memory, stores: [], lastStoreId: null })
    expect(data.rooms.find((room) => room.id === 'fridge')!.items).toContain('Oat milk')
    expect(data.rooms.find((room) => room.id === 'bathroom')!.items).toContain('Floss')
    // Already v5: rooms are left exactly as saved.
    const again = migrate({ ...data, rooms: data.rooms.map((room) => ({ ...room, items: [] })) })
    expect(again.rooms.every((room) => room.items.length === 0)).toBe(true)
  })
})

describe('migrate to v4', () => {
  it('adds the Home tab data to v3 data', () => {
    const data = migrate({ ...v1, version: 3, stores: [], lastStoreId: null })
    expect(data.version).toBe(STORAGE_VERSION)
    expect(data.pantry).toEqual([])
    expect(data.pantryLog).toEqual([])
    expect(data.rooms.map((room) => room.name)).toContain('Bathroom')
    expect(data.refillSnoozes).toEqual({})
  })
})
