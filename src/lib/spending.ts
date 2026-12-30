import type { Cents } from './money'
import type { TripRecord } from '../types'

export interface MonthSpending {
  /** "2026-12" in local time. */
  key: string
  /** "Dec" */
  label: string
  spentCents: Cents
  trips: number
}

const monthLabel = new Intl.DateTimeFormat('en-US', { month: 'short' })

function monthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

/** Spending per calendar month for the last `count` months, oldest first, ending with the month of `now`. */
export function monthlySpending(history: TripRecord[], now: Date, count = 6): MonthSpending[] {
  const months: MonthSpending[] = []
  for (let back = count - 1; back >= 0; back--) {
    const date = new Date(now.getFullYear(), now.getMonth() - back, 1)
    months.push({ key: monthKey(date), label: monthLabel.format(date), spentCents: 0, trips: 0 })
  }
  const byKey = new Map(months.map((month) => [month.key, month]))
  for (const trip of history) {
    const month = byKey.get(monthKey(new Date(trip.endedAt)))
    if (!month) continue
    month.spentCents += trip.spentCents
    month.trips += 1
  }
  return months
}

export interface SpendingSummary {
  thisMonthCents: Cents
  lastMonthCents: Cents
  /** Average spent per trip across all of history, or null with no trips. */
  averageTripCents: Cents | null
  /** Trips that came in at or under their budget. */
  underBudget: number
  trips: number
}

export function spendingSummary(history: TripRecord[], now: Date): SpendingSummary {
  const [last, current] = monthlySpending(history, now, 2)
  const total = history.reduce((sum, trip) => sum + trip.spentCents, 0)
  return {
    thisMonthCents: current.spentCents,
    lastMonthCents: last.spentCents,
    averageTripCents: history.length > 0 ? Math.round(total / history.length) : null,
    underBudget: history.filter((trip) => trip.spentCents <= trip.budgetCents).length,
    trips: history.length,
  }
}
