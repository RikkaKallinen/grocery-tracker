import { useId } from 'react'
import type { ItemDraft } from '../../state/reducer'
import { CentsInput } from '../ui/CentsInput'
import { QuantityStepper } from '../ui/QuantityStepper'

interface ItemFieldsProps {
  draft: ItemDraft
  onChange: (draft: ItemDraft) => void
  autoFocusName?: boolean
}

/** Name, quantity and estimate fields, shared by the add form and the edit dialog. */
export function ItemFields({ draft, onChange, autoFocusName }: ItemFieldsProps) {
  const id = useId()
  // Partial<ItemDraft> means "any subset of the fields", handy for one-field updates.
  const set = (patch: Partial<ItemDraft>) => onChange({ ...draft, ...patch })

  return (
    <div className="item-fields">
      <div className="field field-name">
        <label htmlFor={`${id}-name`}>Item</label>
        <input
          id={`${id}-name`}
          className="input"
          value={draft.name}
          onChange={(event) => set({ name: event.target.value })}
          placeholder="e.g. Mandarin orange chicken"
          autoComplete="off"
          autoFocus={autoFocusName}
          required
        />
      </div>
      <div className="field">
        <label htmlFor={`${id}-qty`}>Qty</label>
        <QuantityStepper id={`${id}-qty`} value={draft.quantity} onChange={(quantity) => set({ quantity })} />
      </div>
      <div className="field">
        <label htmlFor={`${id}-est`}>Est. price (each)</label>
        <CentsInput
          id={`${id}-est`}
          value={draft.estimateCents}
          onChange={(estimateCents) => set({ estimateCents })}
          allowEmpty
          placeholder="Optional"
        />
      </div>
    </div>
  )
}
