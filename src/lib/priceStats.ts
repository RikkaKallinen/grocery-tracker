import type { Cents } from './money'
import { normalizeName } from './names'
import type { TripRecord } from '../types'

export interface PricePoint {
  /** Per-unit price paid. */
  cents: Cents
  at: string
  storeId: string | null
  storeName: string | null
}

export interface PriceStats {
  /** How many trips this item was bought on. */
  count: number
  last: PricePoint
  /** The most recent price at the given store, if it's been bought there. */
  lastAtStore: PricePoint | null
  averageCents: Cents
  lowCents: Cents
  highCents: Cents
}

/** Every price paid for an item, newest first. History is the source of truth, so nothing extra is stored. */
export function pricePoints(history: readonly TripRecord[], name: string): PricePoint[] {
  const key = normalizeName(name)
  const points: PricePoint[] = []
  for (const trip of history) {
    const item = trip.items.find((entry) => normalizeName(entry.name) === key)
    if (item) points.push({ cents: item.unitPriceCents, at: trip.endedAt, storeId: trip.storeId, storeName: trip.storeName })
  }
  return points.sort((a, b) => b.at.localeCompare(a.at))
}

export function priceStats(history: readonly TripRecord[], name: string, storeId: string | null = null): PriceStats | null {
  const points = pricePoints(history, name)
  if (points.length === 0) return null
  const cents = points.map((point) => point.cents)
  return {
    count: points.length,
    last: points[0],
    lastAtStore: storeId ? (points.find((point) => point.storeId === storeId) ?? null) : null,
    averageCents: Math.round(cents.reduce((sum, value) => sum + value, 0) / cents.length),
    lowCents: Math.min(...cents),
    highCents: Math.max(...cents),
  }
}
