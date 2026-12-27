import { describe, expect, it } from 'vitest'
import { suggestNames } from './suggest'
import type { ItemMemory } from '../types'

function remember(name: string, timesBought = 1): [string, ItemMemory] {
  return [name.toLowerCase(), { name, lastPriceCents: 100, lastBoughtAt: '2026-12-01', timesBought, taxable: false }]
}

const memory = Object.fromEntries([
  remember('Oat milk', 2),
  remember('Milk', 5),
  remember('Milk chocolate', 1),
  remember('Bananas', 9),
])

describe('suggestNames', () => {
  it('puts prefix matches first, then by how often bought', () => {
    expect(suggestNames(memory, 'mil').map((m) => m.name)).toEqual(['Milk', 'Milk chocolate', 'Oat milk'])
  })

  it('ignores case and extra spaces', () => {
    expect(suggestNames(memory, '  BAN ').map((m) => m.name)).toEqual(['Bananas'])
  })

  it('hides an exact match, since there is nothing left to complete', () => {
    expect(suggestNames(memory, 'milk').map((m) => m.name)).toEqual(['Milk chocolate', 'Oat milk'])
  })

  it('returns nothing for an empty query', () => {
    expect(suggestNames(memory, '')).toEqual([])
  })
})
