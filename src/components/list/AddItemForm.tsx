import { Plus } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { EMPTY_DRAFT, type ItemDraft } from '../../state/reducer'
import { ItemFields } from './ItemFields'

/** Quick add: type a name and hit return. Quantity, estimate and category sit underneath. */
export function AddItemForm({ onAdd }: { onAdd: (draft: ItemDraft) => void }) {
  const [draft, setDraft] = useState(EMPTY_DRAFT)

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!draft.name.trim()) return
    onAdd(draft)
    setDraft(EMPTY_DRAFT)
  }

  return (
    <form className="card add-form" onSubmit={handleSubmit} aria-label="Add item">
      <ItemFields
        draft={draft}
        onChange={setDraft}
        compact
        nameAction={
          <button type="submit" className="button-special add-button" disabled={!draft.name.trim()} aria-label="Add to list">
            <Plus size={20} aria-hidden="true" />
          </button>
        }
      />
    </form>
  )
}
