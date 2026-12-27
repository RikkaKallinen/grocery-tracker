import { describe, expect, it } from 'vitest'
import { formatCents } from './money'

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
