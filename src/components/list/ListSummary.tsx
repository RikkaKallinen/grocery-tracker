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

/** One calm row: how many items, what they should cost, and the way into the store. */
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
    <section className="accent-panel list-summary" aria-label="List summary">
      <div className="stats">
        <div className="stat">
          <span className="label">Items</span>
          <span className="big-number">{items.length}</span>
        </div>
        <div className="stat">
          <span className="label">Estimated</span>
          <span className="big-number">{estimated > 0 ? formatCents(estimated) : '—'}</span>
          {unpriced > 0 && items.length > 0 && <span className="stat-note">{unpriced} without a price</span>}
        </div>
      </div>
      {showBudget && (
        <div className={`budget-check is-${totals.state}`}>
          <div className="budget-meter" aria-hidden="true">
            <span style={{ width: `${fill}%` }} />
          </div>
          <p className="budget-check-text">
            {left >= 0 ? (
              <>
                <strong>{formatCents(left)}</strong> left of your {formatCents(budgetCents)} budget
              </>
            ) : (
              <>
                <strong>{formatCents(-left)}</strong> over your {formatCents(budgetCents)} budget
              </>
            )}
            {state.settings.taxEnabled && ' (with tax)'}
          </p>
        </div>
      )}
      {tripActive ? (
        <Link to="/shop" className="button-primary list-summary-action">
          <ShoppingCart size={16} aria-hidden="true" /> Continue shopping
        </Link>
      ) : (
        <button type="button" className="button-primary list-summary-action" onClick={onStart}>
          <ShoppingCart size={16} aria-hidden="true" /> Start shopping
        </button>
      )}
    </section>
  )
}
