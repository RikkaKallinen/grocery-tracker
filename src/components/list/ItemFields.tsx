import { Tag } from 'lucide-react'
import { useId, type ReactNode } from 'react'
import { normalizeName } from '../../lib/names'
import { useApp } from '../../state/context'
import type { ItemDraft } from '../../state/reducer'
import { categoryFor } from '../../state/selectors'
import { CategoryPicker } from '../ui/CategoryPicker'
import { CentsInput } from '../ui/CentsInput'
import { NameInput } from '../ui/NameInput'
import { QuantityStepper } from '../ui/QuantityStepper'

interface ItemFieldsProps {
  draft: ItemDraft
  onChange: (draft: ItemDraft) => void
  autoFocusName?: boolean
  /** The quick-add form's button: beside the name on phones, at the end of the row on wide screens. */
  nameAction?: ReactNode
  /** Visually hide labels where placeholders make the fields obvious. */
  compact?: boolean
}

/** Name, quantity, estimate and category, shared by the add form and the edit dialog. */
export function ItemFields({ draft, onChange, autoFocusName, nameAction, compact = false }: ItemFieldsProps) {
  const id = useId()
  const { state } = useApp()
  // Partial<ItemDraft> means "any subset of the fields", handy for one-field updates.
  const set = (patch: Partial<ItemDraft>) => onChange({ ...draft, ...patch })
  const labelClass = compact ? 'visually-hidden' : undefined
  const hasName = draft.name.trim() !== ''

  return (
    <div className={compact ? 'item-fields is-compact' : 'item-fields'}>
      <div className="field field-name">
        <label htmlFor={`${id}-name`} className={labelClass}>
          Item
        </label>
        <NameInput
          id={`${id}-name`}
          value={draft.name}
          onChange={(name) => {
            // Typing a name we've bought before fills in its last price, if there's no estimate yet.
            const known = state.memory[normalizeName(name)]
            set(known && draft.estimateCents === null ? { name, estimateCents: known.lastPriceCents, taxable: known.taxable } : { name })
          }}
          onPick={(known) => set({ name: known.name, estimateCents: known.lastPriceCents, taxable: known.taxable })}
          placeholder={compact ? 'Add an item…' : 'e.g. Mandarin orange chicken'}
          autoFocus={autoFocusName}
        />
      </div>

      {nameAction && <div className="field-action">{nameAction}</div>}

      <div className="details-row">
        <div className="field">
          <label htmlFor={`${id}-qty`} className={labelClass}>
            Qty
          </label>
          <QuantityStepper id={`${id}-qty`} value={draft.quantity} onChange={(quantity) => set({ quantity })} />
        </div>
        <div className="field field-estimate">
          <label htmlFor={`${id}-est`} className={labelClass}>
            Est. price (each)
          </label>
          <CentsInput
            id={`${id}-est`}
            value={draft.estimateCents}
            onChange={(estimateCents) => set({ estimateCents })}
            allowEmpty
            placeholder={compact ? 'Est. $' : 'Optional'}
          />
        </div>
        {compact && !hasName ? (
          // Holds the pill's place so the row doesn't jump when the guess appears.
          <span className="category-pill is-placeholder" aria-hidden="true">
            <Tag size={16} /> Category
          </span>
        ) : (
          <div className="field field-category">
            <label htmlFor={`${id}-cat`} className={labelClass}>
              Category
            </label>
            <CategoryPicker
              id={`${id}-cat`}
              value={draft.category ?? categoryFor(state, draft.name)}
              auto={draft.category === null && hasName}
              onChange={(category) => set({ category })}
            />
          </div>
        )}
      </div>

      {state.settings.taxEnabled && (
        <label className="check-row">
          <input type="checkbox" checked={draft.taxable} onChange={(event) => set({ taxable: event.target.checked })} />
          Taxable
        </label>
      )}
    </div>
  )
}
