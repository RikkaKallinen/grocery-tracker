import { useId } from 'react'
import { normalizeName } from '../../lib/names'
import { useApp } from '../../state/context'
import type { ItemDraft } from '../../state/reducer'
import { CentsInput } from '../ui/CentsInput'
import { NameInput } from '../ui/NameInput'
import { QuantityStepper } from '../ui/QuantityStepper'

interface ItemFieldsProps {
  draft: ItemDraft
  onChange: (draft: ItemDraft) => void
  autoFocusName?: boolean
}

/** Name, quantity and estimate fields, shared by the add form and the edit dialog. */
export function ItemFields({ draft, onChange, autoFocusName }: ItemFieldsProps) {
  const id = useId()
  const { state } = useApp()
  // Partial<ItemDraft> means "any subset of the fields", handy for one-field updates.
  const set = (patch: Partial<ItemDraft>) => onChange({ ...draft, ...patch })

  return (
    <div className="item-fields">
      <div className="field field-name">
        <label htmlFor={`${id}-name`}>Item</label>
        <NameInput
          id={`${id}-name`}
          value={draft.name}
          onChange={(name) => {
            // Typing a name we've bought before fills in its last price, if there's no estimate yet.
            const known = state.memory[normalizeName(name)]
            set(known && draft.estimateCents === null ? { name, estimateCents: known.lastPriceCents, taxable: known.taxable } : { name })
          }}
          onPick={(known) => set({ name: known.name, estimateCents: known.lastPriceCents, taxable: known.taxable })}
          placeholder="e.g. Mandarin orange chicken"
          autoFocus={autoFocusName}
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
      {state.settings.taxEnabled && (
        <label className="check-row field-name">
          <input type="checkbox" checked={draft.taxable} onChange={(event) => set({ taxable: event.target.checked })} />
          Taxable
        </label>
      )}
    </div>
  )
}
