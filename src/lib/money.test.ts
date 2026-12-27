import { describe, expect, it } from 'vitest'
import { digitsToCents, formatCents } from './money'

describe('formatCents', () => {
  it('formats whole dollars', () => {
    expect(formatCents(10000)).toBe('$100.00')
  })

  it('formats cents', () => {
    expect(formatCents(1999)).toBe('$19.99')
  })

  it('formats negative amounts', () => {
    expect(formatCents(-250)).toBe('-$2.50')
  })
})

describe('digitsToCents', () => {
  it('treats typed digits as cents', () => {
    expect(digitsToCents('349')).toBe(349)
  })

  it('reads a formatted value back', () => {
    expect(digitsToCents('$3.49')).toBe(349)
    expect(digitsToCents('$1,234.50')).toBe(123450)
  })

  it('returns 0 for empty input', () => {
    expect(digitsToCents('')).toBe(0)
    expect(digitsToCents('$0.00')).toBe(0)
  })
})
