import { ShoppingCart } from 'lucide-react'
import { computeTotals, estimateFor } from '../../lib/budget'
import { formatCents } from '../../lib/money'
import { useApp } from '../../state/context'
import { budgetRules, suggestedBudget } from '../../state/selectors'
import type { ListItem } from '../../types'
import { Link } from '../Link'

interface ListSummaryProps {
  items: ListItem[]
  tripActive: boolean
  onStart: () => void
}

/** What the list should cost against your usual budget, and the way into the store. */
export function ListSummary({ items, tripActive, onStart }: ListSummaryProps) {
  const estimated = items.reduce((sum, item) => sum + estimateFor(item), 0)
  const unpriced = items.filter((item) => item.estimateCents === null).length
  // Before a trip: will this list fit the budget you'll probably use? (Your last budget, plus tax if on.)
  const { state } = useApp()
  const budgetCents = suggestedBudget(state)
  const totals = computeTotals(
    items.map((item) => ({ ...item, purchase: null })),
    budgetRules(state, budgetCents),
  )
  const left = budgetCents - totals.projectedCents
  const fill = budgetCents > 0 ? Math.min(100, (totals.projectedCents / budgetCents) * 100) : 100
  const showBudget = !tripActive && estimated > 0

  return (
    <section className={`accent-panel list-summary is-${showBudget ? totals.state : 'ok'}`} aria-label="List summary">
      <div className="list-summary-top">
        <div className="list-summary-figure">
          <span className="label">Estimated</span>
          <span className="list-summary-amount">
            <span className="list-summary-total">{estimated > 0 ? formatCents(estimated) : '—'}</span>
            {showBudget && <span className="list-summary-of">of {formatCents(budgetCents)}</span>}
          </span>
        </div>
        <p className="list-summary-count">
          <span>
            <strong>{items.length}</strong> {items.length === 1 ? 'item' : 'items'}
          </span>
          {unpriced > 0 && items.length > 0 && <span>{unpriced} without a price</span>}
        </p>
      </div>

      {showBudget && (
        <div className="budget-check">
          <div className="budget-meter" aria-hidden="true">
            <span style={{ width: `${fill}%` }} />
          </div>
          <p className="budget-check-text">
            {left >= 0 ? (
              <>
                <strong>{formatCents(left)}</strong> left
              </>
            ) : (
              <>
                <strong>{formatCents(-left)}</strong> over budget
              </>
            )}
            {state.settings.taxEnabled && ' (with tax)'}
          </p>
        </div>
      )}

      {tripActive ? (
        <Link to="/shop" className="button-primary list-summary-action">
          <ShoppingCart size={18} aria-hidden="true" /> Continue shopping
        </Link>
      ) : (
        <button type="button" className="button-primary list-summary-action" onClick={onStart}>
          <ShoppingCart size={18} aria-hidden="true" /> Start shopping
        </button>
      )}
    </section>
  )
}
