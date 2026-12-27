import { ListChecks } from 'lucide-react'
import { useState } from 'react'
import { AddItemForm } from '../components/list/AddItemForm'
import { CategorySection } from '../components/list/CategorySection'
import { EditItemDialog } from '../components/list/EditItemDialog'
import { ItemRow } from '../components/list/ItemRow'
import { ListSummary } from '../components/list/ListSummary'
import { StartTripDialog } from '../components/shop/StartTripDialog'
import { ChipGroup } from '../components/ui/ChipGroup'
import { EmptyState } from '../components/ui/EmptyState'
import { estimateFor } from '../lib/budget'
import { groupByCategory } from '../lib/categories'
import { useApp } from '../state/context'
import { layoutFor, listStoreId, storeById } from '../state/selectors'

const MODES = [
  { value: 'edit', label: 'Edit' },
  { value: 'reorder', label: 'Arrange' },
] as const

type Mode = (typeof MODES)[number]['value']

export function ListPage() {
  const { state, dispatch } = useApp()
  const [mode, setMode] = useState<Mode>('edit')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [starting, setStarting] = useState(false)
  const editing = state.list.find((item) => item.id === editingId)
  const storeId = listStoreId(state)
  const store = storeById(state, storeId)
  const groups = groupByCategory(state.list, layoutFor(state, storeId))
  const visible = groups.map((group) => group.category)
  const reordering = mode === 'reorder'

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
            {state.list.length > 1 && <ChipGroup label="List mode" options={MODES} value={mode} onChange={setMode} variant="segmented" />}
          </div>
          {reordering && (
            <p className="field-hint arrange-hint">
              {store
                ? `Sections follow ${store.name}'s aisles. Move them to match the store, and move items within a section.`
                : "Move sections to match your store's aisles, and items within a section. Shopping mode follows this order."}
            </p>
          )}
          <div className="category-stack">
            {groups.map((group, groupIndex) => (
              <CategorySection
                key={group.category}
                category={group.category}
                count={group.items.length}
                subtotalCents={group.items.reduce((sum, item) => sum + estimateFor(item), 0)}
                move={
                  reordering
                    ? {
                        onMove: (offset) => dispatch({ type: 'moveCategory', storeId, category: group.category, offset, visible }),
                        isFirst: groupIndex === 0,
                        isLast: groupIndex === groups.length - 1,
                      }
                    : undefined
                }
              >
                {group.items.map((item, index) => (
                  <ItemRow
                    key={item.id}
                    item={item}
                    reordering={reordering}
                    isFirst={index === 0}
                    isLast={index === group.items.length - 1}
                    onEdit={() => setEditingId(item.id)}
                    onMove={(offset) => dispatch({ type: 'moveItem', id: item.id, offset })}
                  />
                ))}
              </CategorySection>
            ))}
          </div>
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
            dispatch({ type: 'deleteItem', id: editing.id })
            setEditingId(null)
          }}
        />
      )}
    </>
  )
}
