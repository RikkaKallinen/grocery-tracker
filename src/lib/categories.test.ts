import { describe, expect, it } from 'vitest'
import { DEFAULT_CATEGORY_ORDER, groupByCategory, guessCategory, moveCategory, normalizeCategoryOrder } from './categories'

describe('guessCategory', () => {
  it.each([
    ['Bananas', 'produce'],
    ['Honeycrisp apples', 'produce'],
    ['Baby spinach', 'produce'],
    ['Sourdough bread', 'bakery'],
    ['Banana bread', 'bakery'],
    ['Chicken thighs', 'meat'],
    ['Eggs', 'dairy'],
    ['Chocolate milk', 'dairy'],
    ['Oat milk', 'dairy'],
    ['Hummus', 'deli'],
    ['Mandarin orange chicken', 'frozen'],
    ['Frozen blueberries', 'frozen'],
    ['Cheese pizza', 'frozen'],
    ['Canned peaches', 'canned'],
    ['Black beans', 'canned'],
    ['Marinara sauce', 'canned'],
    ['Everything but the bagel seasoning', 'pantry'],
    ['Peanut butter', 'pantry'],
    ['Cookie butter', 'pantry'],
    ['Dark chocolate peanut butter cups', 'snacks'],
    ['Plantain chips', 'snacks'],
    ['Orange juice', 'drinks'],
    ['Sparkling water', 'drinks'],
    ['Paper towels', 'household'],
    ['Toothpaste', 'personal'],
    ['Sunflowers', 'produce'],
  ])('%s → %s', (name, expected) => {
    expect(guessCategory(name)).toBe(expected)
  })

  it('falls back to other', () => {
    expect(guessCategory('Gift card')).toBe('other')
    expect(guessCategory('')).toBe('other')
  })
})

describe('groupByCategory', () => {
  it('orders groups by store walk and keeps order inside a group', () => {
    const items = [
      { name: 'Milk', category: 'dairy' as const },
      { name: 'Apples', category: 'produce' as const },
      { name: 'Eggs', category: 'dairy' as const },
    ]
    expect(groupByCategory(items).map((g) => [g.category, g.items.map((i) => i.name)])).toEqual([
      ['produce', ['Apples']],
      ['dairy', ['Milk', 'Eggs']],
    ])
  })
})

describe('custom aisle order', () => {
  const items = [
    { name: 'Milk', category: 'dairy' as const },
    { name: 'Apples', category: 'produce' as const },
  ]

  it('groups using the store layout you set', () => {
    const order = normalizeCategoryOrder(['dairy', 'produce'])
    expect(groupByCategory(items, order).map((g) => g.category)).toEqual(['dairy', 'produce'])
  })

  it('normalizes a stored order: drops junk and duplicates, adds missing', () => {
    const order = normalizeCategoryOrder(['frozen', 'nope', 'frozen', 'produce'])
    expect(order.slice(0, 2)).toEqual(['frozen', 'produce'])
    expect(order).toHaveLength(DEFAULT_CATEGORY_ORDER.length)
    expect(new Set(order).size).toBe(order.length)
  })

  it('moves a section past the next visible one, skipping empty categories', () => {
    // produce, bakery, meat, dairy ... with only produce and dairy on screen
    const moved = moveCategory(DEFAULT_CATEGORY_ORDER, 'dairy', -1, ['produce', 'dairy'])
    expect(moved.indexOf('dairy')).toBeLessThan(moved.indexOf('produce'))
    expect(moved).toHaveLength(DEFAULT_CATEGORY_ORDER.length)
  })

  it('does nothing at the ends', () => {
    expect(moveCategory(DEFAULT_CATEGORY_ORDER, 'produce', -1, ['produce', 'dairy'])).toEqual(DEFAULT_CATEGORY_ORDER)
  })
})
