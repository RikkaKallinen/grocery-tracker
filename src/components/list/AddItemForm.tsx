import { Plus } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { normalizeName } from '../../lib/names'
import { parseQuickAdd } from '../../lib/quickAdd'
import { useApp } from '../../state/context'
import { EMPTY_DRAFT, type ItemDraft } from '../../state/reducer'
import { lastPriceFor, listStoreId } from '../../state/selectors'
import { ItemFields } from './ItemFields'

/**
 * Quick add: type a name and hit return. Quantity, estimate and category
 * appear underneath once there is a name to set them for. Type several at once ("milk, eggs x2, 3 avocados") to add them
 * all, each with its last price filled in.
 */
export function AddItemForm({ onAdd }: { onAdd: (draft: ItemDraft) => void }) {
  const { state } = useApp()
  const [draft, setDraft] = useState(EMPTY_DRAFT)
  const several = parseQuickAdd(draft.name)
  const multiple = several.length > 1

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!draft.name.trim()) return
    if (multiple) {
      for (const { name, quantity } of several) {
        const known = state.memory[normalizeName(name)]
        onAdd({
          ...EMPTY_DRAFT,
          name,
          quantity,
          estimateCents: known ? lastPriceFor(state, name, listStoreId(state)) : null,
          taxable: known?.taxable ?? false,
        })
      }
    } else {
      onAdd(draft)
    }
    setDraft(EMPTY_DRAFT)
  }

  return (
    <form className="add-form list-add" onSubmit={handleSubmit} aria-label="Add item">
      <ItemFields
        draft={draft}
        onChange={setDraft}
        compact
        multiple={multiple}
        nameAction={
          <button
            type="submit"
            className="button-special add-button"
            disabled={!draft.name.trim()}
            aria-label={multiple ? `Add ${several.length} items to list` : 'Add to list'}
          >
            <Plus size={20} aria-hidden="true" />
          </button>
        }
      />
      {multiple && (
        <p className="field-hint quick-add-hint" aria-live="polite">
          Adds {several.length} items: {several.map((item) => (item.quantity > 1 ? `${item.name} ×${item.quantity}` : item.name)).join(', ')}
        </p>
      )}
    </form>
  )
}
