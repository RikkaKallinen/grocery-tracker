import { describe, expect, it } from 'vitest'
import { CHANGELOG, compareVersions, entriesSince } from './changelog'

const log = [
  { version: '1.10', date: '2026-12-30', notes: ['ten'] },
  { version: '1.9', date: '2026-12-29', notes: ['nine'] },
  { version: '1.8', date: '2026-12-28', notes: ['eight'] },
  { version: '1.7', date: '2026-12-27', notes: ['seven'] },
]

describe('changelog', () => {
  it('compares versions as numbers', () => {
    expect(compareVersions('1.10', '1.9')).toBeGreaterThan(0)
    expect(compareVersions('1.2', '1.2.0')).toBe(0)
    expect(compareVersions('1.2', '2.0')).toBeLessThan(0)
  })

  it('shows what is new since the version you last ran, up to three', () => {
    expect(entriesSince('1.8', true, log).map((entry) => entry.version)).toEqual(['1.10', '1.9'])
    expect(entriesSince('1.10', true, log)).toEqual([])
    expect(entriesSince('1.0', true, log)).toHaveLength(3)
  })

  it('stays quiet for a new user and shows the latest for someone updating from before', () => {
    expect(entriesSince(null, false, log)).toEqual([])
    expect(entriesSince(null, true, log).map((entry) => entry.version)).toEqual(['1.10'])
  })

  it('is written newest first', () => {
    const versions = CHANGELOG.map((entry) => entry.version)
    expect([...versions].sort((a, b) => compareVersions(b, a))).toEqual(versions)
  })
})
