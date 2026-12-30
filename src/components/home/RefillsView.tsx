import { Plus, Repeat } from 'lucide-react'
import { formatDaysAgo } from '../../lib/dates'
import { formatCents } from '../../lib/money'
import { EMPTY_DRAFT } from '../../state/reducer'
import { useApp } from '../../state/context'
import { isDueRefill, lastPriceFor, listStoreId, refillSuggestions } from '../../state/selectors'
import { EmptyState } from '../ui/EmptyState'

const DAY_MS = 24 * 60 * 60 * 1000

type Suggestion = ReturnType<typeof refillSuggestions>[number]

function statusFor(regular: Suggestion) {
  if (regular.onList) return 'On your list'
  if (regular.snoozed) return 'Hidden for now'
  if (regular.due && regular.atHome) return 'Due, but you still have some at home'
  if (regular.due) return 'Due for a refill'
  const left = regular.everyDays - regular.daysSince
  return `Due in about ${left} ${left === 1 ? 'day' : 'days'}`
}

/** Things you buy again and again, suggested when it's about time. */
export function RefillsView({ now }: { now: Date }) {
  const { state, dispatch } = useApp()
  const regulars = refillSuggestions(state, now)
  const due = regulars.filter(isDueRefill)
  // Items that are due are already shown above, so the list below holds the rest.
  const rest = regulars.filter((regular) => !isDueRefill(regular))

  function add(regular: Suggestion) {
    dispatch({
      type: 'addItem',
      draft: { ...EMPTY_DRAFT, name: regular.name, estimateCents: lastPriceFor(state, regular.name, listStoreId(state)) ?? regular.lastPriceCents },
    })
  }

  if (regulars.length === 0) {
    return (
      <EmptyState icon={Repeat} title="No regulars yet">
        Anything you buy on two or more trips becomes a regular. The app learns how often you buy it and suggests it here when
        it's about time.
      </EmptyState>
    )
  }

  return (
    <div className="home-view">
      {due.length > 0 ? (
        <section className="card refill-due" aria-label="Due for a refill">
          <div className="section-bar">
            <h3 className="label">Due for a refill · {due.length}</h3>
            {due.length > 1 && (
              <button type="button" className="button-special" onClick={() => due.forEach(add)}>
                <Plus size={16} aria-hidden="true" /> Add all
              </button>
            )}
          </div>
          <ul className="refill-list">
            {due.map((regular) => (
              <li key={regular.key} className="refill-row">
                <span className="kitchen-main">
                  <span className="item-name">{regular.name}</span>
                  <span className="kitchen-meta">
                    Every ~{regular.everyDays} days · last {formatDaysAgo(regular.daysSince)} · {formatCents(regular.lastPriceCents)}
                  </span>
                </span>
                <span className="kitchen-actions">
                  <button
                    type="button"
                    className="button-ghost"
                    onClick={() =>
                      dispatch({
                        type: 'snoozeRefill',
                        name: regular.name,
                        until: new Date(now.getTime() + Math.max(2, Math.round(regular.everyDays / 2)) * DAY_MS).toISOString(),
                      })
                    }
                    aria-label={`Not now: hide ${regular.name} for a few days`}
                  >
                    Not now
                  </button>
                  <button type="button" className="button-primary" onClick={() => add(regular)} aria-label={`Add ${regular.name} to list`}>
                    <Plus size={16} aria-hidden="true" /> Add
                  </button>
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <p className="muted">Nothing due right now. Your regulars are below.</p>
      )}

      {rest.length > 0 && (
        <section aria-label="Other regulars">
          <h3 className="label regulars-title">{due.length > 0 ? 'Your other regulars' : 'Your regulars'}</h3>
          <ul className="group-card">
            {rest.map((regular) => (
              <li key={regular.key} className="kitchen-row">
                <span className="kitchen-main">
                  <span className="item-name">{regular.name}</span>
                  <span className="kitchen-meta">
                    {statusFor(regular)} · every ~{regular.everyDays} days
                  </span>
                </span>
                {!regular.onList && (
                  <span className="kitchen-actions">
                    <button type="button" className="icon-button" onClick={() => add(regular)} aria-label={`Add ${regular.name} to list`}>
                      <Plus size={18} />
                    </button>
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
