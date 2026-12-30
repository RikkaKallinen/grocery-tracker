import { useNow } from '../../hooks/useNow'
import { formatCents } from '../../lib/money'
import { monthlySpending, spendingSummary } from '../../lib/spending'
import type { TripRecord } from '../../types'

function wholeDollars(cents: number): string {
  return `$${Math.round(cents / 100).toLocaleString('en-US')}`
}

/** This month's spending, the average trip and a six-month bar chart. */
export function SpendingPanel({ history }: { history: TripRecord[] }) {
  const now = useNow()
  const months = monthlySpending(history, now, 6)
  const summary = spendingSummary(history, now)
  const peak = Math.max(...months.map((month) => month.spentCents), 1)
  const change = summary.thisMonthCents - summary.lastMonthCents

  return (
    <section className="accent-panel spending" aria-label="Spending">
      <div className="stats spending-stats">
        <div className="stat">
          <span className="label">This month</span>
          <span className="big-number">{formatCents(summary.thisMonthCents)}</span>
          {summary.lastMonthCents > 0 && (
            <span className="stat-note">
              {change === 0 ? 'same as last month' : `${formatCents(Math.abs(change))} ${change > 0 ? 'more' : 'less'} than last month`}
            </span>
          )}
        </div>
        {summary.averageTripCents !== null && (
          <div className="stat">
            <span className="label">Average trip</span>
            <span className="big-number">{formatCents(summary.averageTripCents)}</span>
            <span className="stat-note">
              {summary.underBudget} of {summary.trips} on budget
            </span>
          </div>
        )}
      </div>

      <ol className="spending-chart" aria-label="Spent per month">
        {months.map((month, index) => {
          const current = index === months.length - 1
          const height = month.spentCents === 0 ? 0 : Math.max(4, Math.round((month.spentCents / peak) * 100))
          return (
            <li key={month.key} className={current ? 'is-current' : undefined}>
              <span className="spending-amount">{month.spentCents > 0 ? wholeDollars(month.spentCents) : ''}</span>
              <span className="spending-track" aria-hidden="true">
                <span className="spending-bar" style={{ height: `${height}%` }} />
              </span>
              <span className="spending-month">
                {month.label}
                <span className="visually-hidden">
                  : {formatCents(month.spentCents)}, {month.trips} {month.trips === 1 ? 'trip' : 'trips'}
                </span>
              </span>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
