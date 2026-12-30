import { Trash2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import type { ItemDraft } from '../../state/reducer'
import type { ListItem } from '../../types'
import { Dialog } from '../ui/Dialog'
import { ItemFields } from './ItemFields'

interface EditItemDialogProps {
  item: ListItem
  onSave: (draft: ItemDraft) => void
  onDelete: () => void
  onClose: () => void
}

export function EditItemDialog({ item, onSave, onDelete, onClose }: EditItemDialogProps) {
  // The dialog mounts fresh for each item, so initial state from props is enough (no syncing effect).
  const [draft, setDraft] = useState<ItemDraft>({
    name: item.name,
    quantity: item.quantity,
    estimateCents: item.estimateCents,
    taxable: item.taxable,
    category: item.category,
    note: item.note ?? '',
  })

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!draft.name.trim()) return
    onSave(draft)
  }

  return (
    <Dialog title="Edit item" onClose={onClose}>
      <form onSubmit={handleSubmit} className="dialog-form">
        <ItemFields draft={draft} onChange={setDraft} />
        <div className="dialog-actions">
          <button type="button" className="button-ghost button-danger" onClick={onDelete}>
            <Trash2 size={16} aria-hidden="true" /> Delete
          </button>
          <span className="spacer" />
          <button type="button" className="button-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="button-primary" disabled={!draft.name.trim()}>
            Save
          </button>
        </div>
      </form>
    </Dialog>
  )
}
