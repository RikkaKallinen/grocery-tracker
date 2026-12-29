import type { TripRecord } from '../types'
import type { Cents } from './money'
import { normalizeName } from './names'
import { daysBetween } from './pantry'

const DAY_MS = 24 * 60 * 60 * 1000

export interface Regular {
  key: string
  name: string
  /** How many trips it was bought on. */
  trips: number
  /** Typical days between buying it (the median gap). */
  everyDays: number
  daysSince: number
  lastPriceCents: Cents
  /** Bought about as long ago as it usually lasts. */
  due: boolean
}

function median(values: number[]) {
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2
}

/**
 * Things you buy again and again, worked out from history: anything bought on
 * two or more trips. It's due once the time since you last bought it reaches
 * about its usual gap (85%, so it shows up the trip before you run out).
 */
export function findRegulars(history: TripRecord[], now: Date): Regular[] {
  const byName = new Map<string, { name: string; dates: string[]; lastPriceCents: Cents }>()
  // History is newest first, so the first sighting is the latest name and price.
  for (const trip of history) {
    for (const item of trip.items) {
      const key = normalizeName(item.name)
      const entry = byName.get(key)
      if (!entry) byName.set(key, { name: item.name, dates: [trip.endedAt], lastPriceCents: item.unitPriceCents })
      else if (!entry.dates.includes(trip.endedAt)) entry.dates.push(trip.endedAt)
    }
  }

  const regulars: Regular[] = []
  for (const [key, { name, dates, lastPriceCents }] of byName) {
    if (dates.length < 2) continue
    const times = dates.map((iso) => new Date(iso).getTime()).sort((a, b) => a - b)
    const gaps = times.slice(1).map((time, index) => (time - times[index]) / DAY_MS)
    const everyDays = Math.max(1, Math.round(median(gaps)))
    const daysSince = daysBetween(new Date(times[times.length - 1]).toISOString(), now)
    regulars.push({ key, name, trips: dates.length, everyDays, daysSince, lastPriceCents, due: daysSince >= everyDays * 0.85 })
  }
  // Most overdue first.
  return regulars.sort((a, b) => b.daysSince / b.everyDays - a.daysSince / a.everyDays)
}
