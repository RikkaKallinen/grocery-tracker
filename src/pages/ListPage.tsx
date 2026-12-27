import { ListChecks } from 'lucide-react'
import { useState } from 'react'
import { AddItemForm } from '../components/list/AddItemForm'
import { EditItemDialog } from '../components/list/EditItemDialog'
import { ItemRow } from '../components/list/ItemRow'
import { ChipGroup } from '../components/ui/ChipGroup'
import { EmptyState } from '../components/ui/EmptyState'
import { estimateFor } from '../lib/budget'
import { formatCents } from '../lib/money'
import { useApp } from '../state/context'

const MODES = [
  { value: 'edit', label: 'Edit' },
  { value: 'reorder', label: 'Reorder' },
] as const

type Mode = (typeof MODES)[number]['value']

export function ListPage() {
  const { state, dispatch } = useApp()
  const [mode, setMode] = useState<Mode>('edit')
  const [editingId, setEditingId] = useState<string | null>(null)
  const editing = state.list.find((item) => item.id === editingId)
  const estimatedTotal = state.list.reduce((sum, item) => sum + estimateFor(item), 0)

  return (
    <>
      <header className="page-header">
        <p className="label">Before the trip</p>
        <h1>Your list</h1>
      </header>

      <section className="accent-panel stats" aria-label="List summary">
        <div className="stat">
          <span className="label">Items</span>
          <span className="big-number">{state.list.length}</span>
        </div>
        <div className="stat">
          <span className="label">Estimated</span>
          <span className="big-number">{formatCents(estimatedTotal)}</span>
        </div>
      </section>

      <AddItemForm onAdd={(draft) => dispatch({ type: 'addItem', draft })} />

      {state.list.length === 0 ? (
        <EmptyState icon={ListChecks} title="Your list is empty">
          Add what you need this week. Estimated prices are optional, but they power the projected total.
        </EmptyState>
      ) : (
        <section aria-label="Items">
          <div className="section-bar">
            <h2>Items</h2>
            {state.list.length > 1 && <ChipGroup label="List mode" options={MODES} value={mode} onChange={setMode} />}
          </div>
          <ul className="item-list">
            {state.list.map((item, index) => (
              <ItemRow
                key={item.id}
                item={item}
                reordering={mode === 'reorder'}
                isFirst={index === 0}
                isLast={index === state.list.length - 1}
                onEdit={() => setEditingId(item.id)}
                onMove={(offset) => dispatch({ type: 'moveItem', id: item.id, offset })}
              />
            ))}
          </ul>
        </section>
      )}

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
