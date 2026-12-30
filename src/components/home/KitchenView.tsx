import { Check, Plus, Refrigerator, Trash2 } from 'lucide-react'
import { useId, useState, type FormEvent } from 'react'
import { formatDaysAgo } from '../../lib/dates'
import { formatCents } from '../../lib/money'
import { pantryStatus, sortPantry, wasteSummary, type PantryStatus } from '../../lib/pantry'
import { newId } from '../../lib/id'
import { EMPTY_DRAFT } from '../../state/reducer'
import { useApp } from '../../state/context'
import { categoryFor, lastPriceFor, listStoreId, onList } from '../../state/selectors'
import { EmptyState } from '../ui/EmptyState'
import { NameInput } from '../ui/NameInput'
import { QuantityStepper } from '../ui/QuantityStepper'

function statusText(status: PantryStatus) {
  const bought = `Got it ${formatDaysAgo(status.ageDays)}`
  // The badge already says "Check it" or "Use soon", so the line only adds the numbers.
  if (status.freshness === 'soon') {
    return `${bought} · ${status.daysLeft <= 0 ? 'use today' : `${status.daysLeft} ${status.daysLeft === 1 ? 'day' : 'days'} left`}`
  }
  return bought
}

/** What's in the kitchen, oldest-to-use first, with used/tossed buttons that feed the waste tally. */
export function KitchenView({ now }: { now: Date }) {
  const { state, dispatch } = useApp()
  const id = useId()
  const [name, setName] = useState('')
  const [quantity, setQuantity] = useState(1)
  /** The last thing you used up, so you can put it straight back on the list. */
  const [ranOut, setRanOut] = useState<string | null>(null)
  const items = sortPantry(state.pantry, now)
  const waste = wasteSummary(state.pantryLog, now)

  function add(event: FormEvent) {
    event.preventDefault()
    if (!name.trim()) return
    dispatch({
      type: 'addPantryItem',
      item: { id: newId(), name, quantity, category: categoryFor(state, name), addedAt: new Date().toISOString(), costCents: null },
    })
    setName('')
    setQuantity(1)
  }

  function use(itemId: string, itemName: string, outcome: 'used' | 'tossed', lastOne: boolean) {
    dispatch({ type: 'usePantryItem', id: itemId, outcome, at: new Date().toISOString() })
    const stillHave = state.pantry.some((entry) => entry.id !== itemId && entry.name.toLowerCase() === itemName.toLowerCase())
    setRanOut(lastOne && !stillHave ? itemName : null)
  }

  return (
    <div className="home-view">
      <form className="card add-form" onSubmit={add} aria-label="Add to kitchen">
        <div className="name-row">
          <NameInput
            id={`${id}-name`}
            value={name}
            onChange={setName}
            onPick={(known) => setName(known.name)}
            placeholder="Add something you have…"
          />
          <button type="submit" className="button-special add-button" disabled={!name.trim()} aria-label="Add to kitchen">
            <Plus size={20} aria-hidden="true" />
          </button>
        </div>
        {name.trim() && (
          <div className="details-row">
            <QuantityStepper id={`${id}-qty`} value={quantity} onChange={setQuantity} />
          </div>
        )}
      </form>

      {ranOut && (
        <div className="ran-out" role="status">
          <span>
            Out of <strong>{ranOut}</strong>.
          </span>
          {onList(state, ranOut) ? (
            <span className="muted">It's on your list.</span>
          ) : (
            <button
              type="button"
              className="button-ghost"
              onClick={() => {
                dispatch({
                  type: 'addItem',
                  draft: { ...EMPTY_DRAFT, name: ranOut, estimateCents: lastPriceFor(state, ranOut, listStoreId(state)) },
                })
                setRanOut(null)
              }}
            >
              <Plus size={16} aria-hidden="true" /> Add to list
            </button>
          )}
        </div>
      )}

      {items.length === 0 ? (
        <EmptyState icon={Refrigerator} title="Nothing in the kitchen yet">
          Food you buy on a trip lands here when you end it, so the app can nudge you to use the oldest things first. You can also
          add what you already have.
        </EmptyState>
      ) : (
        <ul className="group-card kitchen-list" aria-label="In the kitchen">
          {items.map((item) => {
            const status = pantryStatus(item, now)
            return (
              <li key={item.id} className={`kitchen-row is-${status.freshness}`}>
                <span className="kitchen-main">
                  <span className="item-name">
                    {item.name}
                    {item.quantity > 1 && <span className="qty-pill">×{item.quantity}</span>}
                    {status.freshness === 'soon' && <span className="badge">Use soon</span>}
                    {status.freshness === 'check' && <span className="badge is-strong">Check it</span>}
                  </span>
                  <span className="kitchen-meta">{statusText(status)}</span>
                </span>
                <span className="kitchen-actions">
                  <button
                    type="button"
                    className="icon-button"
                    onClick={() => use(item.id, item.name, 'used', item.quantity === 1)}
                    aria-label={`Used ${item.quantity > 1 ? 'one ' : ''}${item.name}`}
                    title="Used"
                  >
                    <Check size={18} />
                  </button>
                  <button
                    type="button"
                    className="icon-button"
                    onClick={() => use(item.id, item.name, 'tossed', item.quantity === 1)}
                    aria-label={`Tossed ${item.quantity > 1 ? 'one ' : ''}${item.name}`}
                    title="Tossed"
                  >
                    <Trash2 size={18} />
                  </button>
                </span>
              </li>
            )
          })}
        </ul>
      )}
      {items.length > 0 && (
        <p className="field-hint">
          <Check size={14} aria-hidden="true" /> used it · <Trash2 size={14} aria-hidden="true" /> threw it out. Each tap counts one.
        </p>
      )}

      <section className="card waste-card" aria-labelledby={`${id}-waste`}>
        <h3 id={`${id}-waste`} className="label">
          Food waste this month
        </h3>
        {waste.usedPercent === null ? (
          <p className="muted">Tap used or tossed as things run out, and you'll see how much gets eaten versus thrown away.</p>
        ) : (
          <>
            <div className="stats">
              <div className="stat">
                <span className="big-number">{waste.usedPercent}%</span>
                <span className="stat-note">used, not tossed</span>
              </div>
              <div className="stat">
                <span className="big-number">{waste.used}</span>
                <span className="stat-note">used</span>
              </div>
              <div className="stat">
                <span className="big-number">{waste.tossed}</span>
                <span className="stat-note">tossed{waste.tossedCents > 0 ? ` · ${formatCents(waste.tossedCents)}` : ''}</span>
              </div>
            </div>
            {waste.lastMonthTossedCents > 0 && (
              <p className="field-hint">
                {waste.tossedCents < waste.lastMonthTossedCents
                  ? `${formatCents(waste.lastMonthTossedCents - waste.tossedCents)} less thrown out than last month so far.`
                  : `Last month you threw out ${formatCents(waste.lastMonthTossedCents)}.`}
              </p>
            )}
          </>
        )}
      </section>
    </div>
  )
}
