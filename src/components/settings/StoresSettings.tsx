import { Store as StoreIcon } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { categoryLabel, DEFAULT_CATEGORY_ORDER } from '../../lib/categories'
import { formatShortDay } from '../../lib/dates'
import { useApp } from '../../state/context'
import { storesByRecent } from '../../state/selectors'
import type { Store } from '../../types'

/** Saved stores, one tidy row each; open one to rename it, see its path, reset it or delete it. */
export function StoresSettings() {
  const { state } = useApp()
  const defaultChanged = state.settings.categoryOrder.join() !== DEFAULT_CATEGORY_ORDER.join()
  const stores = storesByRecent(state)

  return (
    <div className="settings-group stores-settings">
      {stores.length === 0 ? (
        <p className="field-hint">Stores you shop at show up here after you start a trip.</p>
      ) : (
        <ul className="store-list">
          {stores.map((store) => (
            <StoreRow key={store.id} store={store} />
          ))}
        </ul>
      )}
      <p className="field-hint">
        Plan a store's path with Store path on the List or Shop tab. New stores start from the default order
        {defaultChanged ? ' you set' : ''}. Past trips keep their store name if you delete a store.
      </p>
    </div>
  )
}

function StoreRow({ store }: { store: Store }) {
  const { state, dispatch } = useApp()
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [renaming, setRenaming] = useState(false)
  const [name, setName] = useState(store.name)
  const inUse = state.activeTrip?.storeId === store.id
  const trips = state.history.filter((trip) => trip.storeId === store.id)
  const lastVisit = trips.reduce<string | null>((latest, trip) => (latest && latest > trip.endedAt ? latest : trip.endedAt), null)
  const summary = trips.length === 0 ? 'No trips yet' : `${trips.length} ${trips.length === 1 ? 'trip' : 'trips'} · last ${formatShortDay(lastVisit!)}`

  function rename(event: FormEvent) {
    event.preventDefault()
    if (!name.trim()) return
    dispatch({ type: 'renameStore', storeId: store.id, name })
    setRenaming(false)
  }

  return (
    <li>
      <details className="store-row">
        <summary className="store-row-head">
          <span className="icon-tile" aria-hidden="true">
            <StoreIcon size={16} />
          </span>
          <span className="store-row-text">
            <span className="store-row-name">{store.name}</span>
            <span className="muted store-row-meta">{inUse ? 'Shopping here now' : summary}</span>
          </span>
        </summary>

        <div className="store-row-body">
          {renaming ? (
            <form className="name-row" onSubmit={rename}>
              <input
                className="input"
                value={name}
                onChange={(event) => setName(event.target.value)}
                aria-label={`New name for ${store.name}`}
                autoComplete="off"
                autoFocus
              />
              <button type="submit" className="button-primary" disabled={!name.trim()}>
                Save
              </button>
            </form>
          ) : null}

          <span className="field-label">Path through the store</span>
          <ol className="layout-order" aria-label={`${store.name} path`}>
            {store.categoryOrder.map((category) => (
              <li key={category}>{categoryLabel(category)}</li>
            ))}
          </ol>

          <div className="dialog-actions">
            <button
              type="button"
              className="button-ghost"
              onClick={() => {
                setName(store.name)
                setRenaming((value) => !value)
              }}
            >
              {renaming ? 'Cancel rename' : 'Rename'}
            </button>
            <button type="button" className="button-ghost" onClick={() => dispatch({ type: 'resetStoreLayout', storeId: store.id })}>
              Reset path
            </button>
            {confirmDelete ? (
              <>
                <button
                  type="button"
                  className="button-ghost button-danger"
                  onClick={() => {
                    dispatch({ type: 'deleteStore', storeId: store.id })
                    setConfirmDelete(false)
                  }}
                >
                  Yes, delete {store.name}
                </button>
                <button type="button" className="button-ghost" onClick={() => setConfirmDelete(false)}>
                  Keep
                </button>
              </>
            ) : (
              <button
                type="button"
                className="button-ghost button-danger"
                disabled={inUse}
                title={inUse ? 'You are shopping here right now' : undefined}
                onClick={() => setConfirmDelete(true)}
              >
                Delete
              </button>
            )}
          </div>
        </div>
      </details>
    </li>
  )
}
