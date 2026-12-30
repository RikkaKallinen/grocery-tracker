import { formatCents } from '../../lib/money'
import type { TripRecord } from '../../types'
import { CountUp } from '../ui/CountUp'

/**
 * Summary numbers for one trip. Shown right after ending a trip and in history.
 * A finished trip is either under (good) or over; the in-store warning band doesn't apply.
 */
export function TripSummary({ trip }: { trip: TripRecord }) {
  const difference = trip.budgetCents - trip.spentCents
  const offList = trip.items.filter((item) => item.offList)
  const offListTotal = offList.reduce((sum, item) => sum + item.unitPriceCents * item.quantity, 0)
  const itemCount = trip.items.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <section className="accent-panel summary" data-state={difference < 0 ? 'over' : 'ok'} aria-label="Trip summary">
      <div className="summary-hero">
        <span className="label">{difference < 0 ? 'Over budget by' : 'Under budget by'}</span>
        <CountUp className="summary-difference" value={Math.abs(difference)} format={formatCents} />
      </div>
      <dl className="summary-grid">
        <div>
          <dt className="label">Spent</dt>
          <dd>{formatCents(trip.spentCents)}</dd>
        </div>
        <div>
          <dt className="label">Budget</dt>
          <dd>{formatCents(trip.budgetCents)}</dd>
        </div>
        <div>
          <dt className="label">Items</dt>
          <dd>{itemCount}</dd>
        </div>
        <div>
          <dt className="label">Off-list</dt>
          {offList.length === 0 ? (
            <dd>None</dd>
          ) : (
            <dd>
              {formatCents(offListTotal)}
              <span className="muted summary-sub">
                {' '}
                · {offList.length} {offList.length === 1 ? 'item' : 'items'}
              </span>
            </dd>
          )}
        </div>
        {trip.taxCents > 0 && (
          <div>
            <dt className="label">Tax</dt>
            <dd>{formatCents(trip.taxCents)}</dd>
          </div>
        )}
      </dl>
    </section>
  )
}
