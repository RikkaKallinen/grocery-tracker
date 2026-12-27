import { AlertTriangle } from 'lucide-react'
import { useId, useState, type FormEvent } from 'react'
import { computeTotals } from '../../lib/budget'
import { newId } from '../../lib/id'
import { formatCents } from '../../lib/money'
import { navigate } from '../../router'
import { useApp } from '../../state/context'
import { budgetRules, suggestedBudget } from '../../state/selectors'
import { CentsInput } from '../ui/CentsInput'
import { Dialog } from '../ui/Dialog'
import { StorePicker, type StoreChoice } from './StorePicker'

export function StartTripDialog({ onClose }: { onClose: () => void }) {
  const { state, dispatch } = useApp()
  const id = useId()
  const [budgetCents, setBudgetCents] = useState<number>(suggestedBudget(state))
  // Preselect the store from last time; with no stores yet, start by typing one.
  const lastStore = state.stores.find((store) => store.id === state.lastStoreId) ?? state.stores[0]
  const [store, setStore] = useState<StoreChoice>(
    lastStore ? { kind: 'existing', storeId: lastStore.id } : { kind: 'new', name: '' },
  )
  const storeReady = store.kind === 'existing' || store.name.trim() !== ''

  // Before the trip nothing is checked off, so the projection is just the estimates.
  const unchecked = state.list.map((item) => ({ ...item, purchase: null }))
  const totals = computeTotals(unchecked, budgetRules(state, budgetCents))
  const overBy = totals.projectedCents - budgetCents

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (budgetCents <= 0 || !storeReady) return
    let storeId: string
    if (store.kind === 'existing') {
      storeId = store.storeId
    } else {
      // Typing a name you already have reuses that store instead of making a duplicate.
      const match = state.stores.find((entry) => entry.name.toLowerCase() === store.name.trim().toLowerCase())
      storeId = match?.id ?? newId()
      if (!match) dispatch({ type: 'addStore', id: storeId, name: store.name })
    }
    dispatch({ type: 'startTrip', id: newId(), startedAt: new Date().toISOString(), budgetCents, storeId })
    onClose()
    navigate('/shop')
  }

  return (
    <Dialog title="Start shopping" onClose={onClose}>
      <form className="dialog-form" onSubmit={handleSubmit}>
        <div className="field">
          <span id={`${id}-label`} className="field-label">
            Where are you shopping?
          </span>
          <StorePicker id={id} stores={state.stores} value={store} onChange={setStore} />
        </div>

        <div className="field">
          <label htmlFor={`${id}-budget`}>This trip's budget</label>
          <CentsInput id={`${id}-budget`} value={budgetCents} onChange={(value) => setBudgetCents(value ?? 0)} large />
        </div>

        <div className="projection">
          <span className="label">Projected from your list</span>
          <span className="projection-value">{formatCents(totals.projectedCents)}</span>
          {totals.unestimatedCount > 0 && (
            <span className="field-hint">
              {totals.unestimatedCount} {totals.unestimatedCount === 1 ? 'item has' : 'items have'} no estimate, so the real
              total may be higher.
            </span>
          )}
        </div>

        {overBy > 0 && (
          <p className="notice notice-over" role="alert">
            <AlertTriangle size={18} aria-hidden="true" />
            <span>
              Your list is already projected {formatCents(overBy)} over this budget. Check you have that in another
              pocket, or trim the list.
            </span>
          </p>
        )}

        <div className="dialog-actions">
          <span className="spacer" />
          <button type="button" className="button-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="button-primary" disabled={budgetCents <= 0 || !storeReady}>
            {overBy > 0 ? 'Start anyway' : 'Start trip'}
          </button>
        </div>
      </form>
    </Dialog>
  )
}
