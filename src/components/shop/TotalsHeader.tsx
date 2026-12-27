import type { Totals } from '../../lib/budget'
import { formatCents } from '../../lib/money'
import { CountUp } from '../ui/CountUp'
import { ProgressRing } from '../ui/ProgressRing'

const STATE_LABEL = { ok: 'On budget', warning: 'Getting close', over: 'Over budget' } as const

/** Sticky spent / remaining / budget bar. Its colour follows data-state. */
export function TotalsHeader({ totals }: { totals: Totals }) {
  const { spentCents, remainingCents, budgetCents, projectedCents, state, unestimatedCount } = totals
  const percent = budgetCents > 0 ? (spentCents / budgetCents) * 100 : 0
  const projectedOver = projectedCents > budgetCents

  return (
    <section className="totals" data-state={state} aria-label="Trip totals">
      <ProgressRing percent={percent} label={`${Math.round(percent)}% of budget spent`}>
        <span className="ring-percent">{Math.round(percent)}%</span>
      </ProgressRing>

      <div className="totals-stats">
        <div className="stat">
          <span className="label">Spent</span>
          <CountUp className="big-number totals-spent" value={spentCents} format={formatCents} />
        </div>
        <div className="stat">
          <span className="label">{remainingCents < 0 ? 'Over by' : 'Remaining'}</span>
          {/* aria-live announces budget changes after each check-off. */}
          <span className="totals-remaining" aria-live="polite">
            {formatCents(Math.abs(remainingCents))}
          </span>
        </div>
        <div className="stat">
          <span className="label">Budget</span>
          <span className="totals-budget">{formatCents(budgetCents)}</span>
        </div>
      </div>

      <p className="totals-footer">
        <span className="totals-status">{STATE_LABEL[state]}</span>
        <span className={projectedOver ? 'totals-projected is-over' : 'totals-projected'}>
          Projected {formatCents(projectedCents)}
          {unestimatedCount > 0 && <span className="muted"> + {unestimatedCount} unpriced</span>}
        </span>
      </p>
    </section>
  )
}
