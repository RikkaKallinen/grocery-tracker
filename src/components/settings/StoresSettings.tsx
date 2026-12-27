import { Store as StoreIcon } from 'lucide-react'
import { useState } from 'react'
import { categoryLabel, DEFAULT_CATEGORY_ORDER } from '../../lib/categories'
import { useApp } from '../../state/context'

/** Saved stores, each with its own aisle order. */
export function StoresSettings() {
  const { state, dispatch } = useApp()
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)
  const defaultChanged = state.settings.categoryOrder.join() !== DEFAULT_CATEGORY_ORDER.join()

  return (
    <div className="settings-group stores-settings">
      {state.stores.length === 0 ? (
        <p className="field-hint">Stores you shop at show up here after you start a trip.</p>
      ) : (
        <ul className="store-list">
          {state.stores.map((store) => {
            const inUse = state.activeTrip?.storeId === store.id
            return (
              <li key={store.id} className="store-row">
                <div className="store-row-head">
                  <span className="icon-tile" aria-hidden="true">
                    <StoreIcon size={16} />
                  </span>
                  <span className="store-row-name">{store.name}</span>
                </div>
                <ol className="layout-order" aria-label={`${store.name} aisle order`}>
                  {store.categoryOrder.map((category) => (
                    <li key={category}>{categoryLabel(category)}</li>
                  ))}
                </ol>
                <div className="dialog-actions">
                  <button type="button" className="button-ghost" onClick={() => dispatch({ type: 'resetStoreLayout', storeId: store.id })}>
                    Reset aisles
                  </button>
                  {confirmDelete === store.id ? (
                    <>
                      <button
                        type="button"
                        className="button-ghost button-danger"
                        onClick={() => {
                          dispatch({ type: 'deleteStore', storeId: store.id })
                          setConfirmDelete(null)
                        }}
                      >
                        Yes, delete {store.name}
                      </button>
                      <button type="button" className="button-ghost" onClick={() => setConfirmDelete(null)}>
                        Keep
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="button-ghost button-danger"
                      disabled={inUse}
                      title={inUse ? 'You are shopping here right now' : undefined}
                      onClick={() => setConfirmDelete(store.id)}
                    >
                      Delete
                    </button>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      )}
      <p className="field-hint">
        Arrange a store's sections from the Shop tab while you're there, or from your list, which follows the store you
        shopped at last. New stores start from the default order
        {defaultChanged ? ' you set' : ''}. Past trips keep their store name if you delete a store.
      </p>
    </div>
  )
}
