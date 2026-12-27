import { Plus } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { EMPTY_DRAFT, type ItemDraft } from '../../state/reducer'
import { ItemFields } from './ItemFields'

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
      <ItemFields draft={draft} onChange={setDraft} />
      <button type="submit" className="button-primary" disabled={!draft.name.trim()}>
        <Plus size={16} aria-hidden="true" /> Add to list
      </button>
    </form>
  )
}
