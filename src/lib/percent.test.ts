import { describe, expect, it } from 'vitest'
import { parseRate } from './percent'

describe('parseRate', () => {
  it('accepts decimals and a trailing %', () => {
    expect(parseRate('6.875')).toBe(6.875)
    expect(parseRate('7%')).toBe(7)
    expect(parseRate('0')).toBe(0)
  })

  it('rejects junk and silly rates', () => {
    expect(parseRate('')).toBeNull()
    expect(parseRate('abc')).toBeNull()
    expect(parseRate('30')).toBeNull()
    expect(parseRate('6.8755')).toBeNull()
  })
})
