import { ListChecks } from 'lucide-react'
import { useEffect, useState } from 'react'
import { AddItemForm } from '../components/list/AddItemForm'
import { CategorySection } from '../components/list/CategorySection'
import { EditItemDialog } from '../components/list/EditItemDialog'
import { ItemRow } from '../components/list/ItemRow'
import { ListSummary } from '../components/list/ListSummary'
import { StoreRoute } from '../components/route/StoreRoute'
import { StartTripDialog } from '../components/shop/StartTripDialog'
import { UndoBar } from '../components/shop/UndoBar'
import { ChipGroup } from '../components/ui/ChipGroup'
import { EmptyState } from '../components/ui/EmptyState'
import type { ListItem } from '../types'
import { estimateFor } from '../lib/budget'
import { groupByCategory } from '../lib/categories'
import { newId } from '../lib/id'
import { useApp } from '../state/context'
import { findStoreByName, layoutFor, listStoreId, storeById, storesByRecent } from '../state/selectors'

const MODES = [
  { value: 'list', label: 'List' },
  { value: 'route', label: 'Store path' },
] as const

type Mode = (typeof MODES)[number]['value']

export function ListPage() {
  const { state, dispatch } = useApp()
  const [mode, setMode] = useState<Mode>('list')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [starting, setStarting] = useState(false)
  /** The last item deleted, kept for a few seconds so it can be put back. */
  const [deleted, setDeleted] = useState<{ item: ListItem; index: number } | null>(null)

  useEffect(() => {
    if (!deleted) return
    const timer = setTimeout(() => setDeleted(null), 6000)
    return () => clearTimeout(timer)
  }, [deleted])
  const editing = state.list.find((item) => item.id === editingId)
  const storeId = listStoreId(state)
  const store = storeById(state, storeId)
  const order = layoutFor(state, storeId)
  const groups = groupByCategory(state.list, order)
  const planning = mode === 'route'

  return (
    <>
      <header className="page-header">
        <p className="label">Before the trip</p>
        <h1>Your list</h1>
      </header>

      <ListSummary items={state.list} tripActive={state.activeTrip !== null} onStart={() => setStarting(true)} />

      <AddItemForm onAdd={(draft) => dispatch({ type: 'addItem', draft })} />

      {state.list.length === 0 ? (
        <EmptyState icon={ListChecks} title="Your list is empty">
          Add what you need this week. Estimated prices are optional, but they power the projected total.
        </EmptyState>
      ) : (
        <section aria-label="Items">
          <div className="section-bar">
            <h2>Items</h2>
            <ChipGroup label="List mode" options={MODES} value={mode} onChange={setMode} variant="segmented" />
          </div>
          {planning ? (
            <StoreRoute
              order={order}
              items={state.list}
              store={store}
              onMove={(category, offset, visible) => dispatch({ type: 'moveCategory', storeId, category, offset, visible })}
              picker={
                state.activeTrip
                  ? undefined
                  : {
                      stores: storesByRecent(state),
                      onPick: (id) => dispatch({ type: 'chooseStore', storeId: id }),
                      onAdd: (name) => {
                        // Reuse a store you already have under that name.
                        const match = findStoreByName(state, name)
                        const id = match?.id ?? newId()
                        if (!match) dispatch({ type: 'addStore', id, name })
                        dispatch({ type: 'chooseStore', storeId: id })
                      },
                    }
              }
            />
          ) : (
            <div className="category-stack">
              {groups.map((group) => (
                <CategorySection
                  key={group.category}
                  category={group.category}
                  count={group.items.length}
                  subtotalCents={group.items.reduce((sum, item) => sum + estimateFor(item), 0)}
                >
                  {group.items.map((item) => (
                    <ItemRow key={item.id} item={item} onEdit={() => setEditingId(item.id)} />
                  ))}
                </CategorySection>
              ))}
            </div>
          )}
        </section>
      )}

      {starting && <StartTripDialog onClose={() => setStarting(false)} />}

      {editing && (
        <EditItemDialog
          key={editing.id}
          item={editing}
          onClose={() => setEditingId(null)}
          onSave={(draft) => {
            dispatch({ type: 'updateItem', id: editing.id, draft })
            setEditingId(null)
          }}
          onDelete={() => {
            setDeleted({ item: editing, index: state.list.indexOf(editing) })
            dispatch({ type: 'deleteItem', id: editing.id })
            setEditingId(null)
          }}
        />
      )}

      {deleted && (
        <UndoBar
          itemName={deleted.item.name}
          action="deleted"
          onUndo={() => {
            dispatch({ type: 'restoreItem', item: deleted.item, index: deleted.index })
            setDeleted(null)
          }}
        />
      )}
    </>
  )
}
