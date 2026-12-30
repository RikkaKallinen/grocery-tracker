import { describe, expect, it } from 'vitest'
import { parseQuickAdd } from './quickAdd'

describe('parseQuickAdd', () => {
  it('keeps a single item as typed', () => {
    expect(parseQuickAdd('  7 Up ')).toEqual([{ name: '7 Up', quantity: 1 }])
    expect(parseQuickAdd('')).toEqual([])
  })

  it('splits on commas, semicolons and new lines', () => {
    expect(parseQuickAdd('milk, eggs;bread\n bananas ,')).toEqual([
      { name: 'milk', quantity: 1 },
      { name: 'eggs', quantity: 1 },
      { name: 'bread', quantity: 1 },
      { name: 'bananas', quantity: 1 },
    ])
  })

  it('reads quantities in a multi-item entry', () => {
    expect(parseQuickAdd('3 avocados, eggs x2, limes ×4, 0 cake')).toEqual([
      { name: 'avocados', quantity: 3 },
      { name: 'eggs', quantity: 2 },
      { name: 'limes', quantity: 4 },
      { name: '0 cake', quantity: 1 },
    ])
  })
})
