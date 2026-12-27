import { normalizeName } from './names'
import type { ItemMemory } from '../types'

/**
 * Autocomplete matches for what's been typed: names that start with the query
 * come first, then names containing it; ties go to the most-bought item.
 */
export function suggestNames(memory: Record<string, ItemMemory>, query: string, limit = 5): ItemMemory[] {
  const q = normalizeName(query)
  if (!q) return []
  return Object.entries(memory)
    .filter(([key]) => key.includes(q) && key !== q)
    .map(([key, entry]) => ({ entry, starts: key.startsWith(q) }))
    .sort((a, b) => Number(b.starts) - Number(a.starts) || b.entry.timesBought - a.entry.timesBought)
    .slice(0, limit)
    .map(({ entry }) => entry)
}
