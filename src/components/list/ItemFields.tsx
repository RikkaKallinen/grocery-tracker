import { useId, type ReactNode } from 'react'
import { normalizeName } from '../../lib/names'
import { priceStats } from '../../lib/priceStats'
import { useApp } from '../../state/context'
import type { ItemDraft } from '../../state/reducer'
import { useNow } from '../../hooks/useNow'
import { formatDaysAgo } from '../../lib/dates'
import { daysBetween } from '../../lib/pantry'
import { categoryFor, lastPriceFor, listMatch, listStoreId, pantryMatches } from '../../state/selectors'
import { CategoryPicker } from '../ui/CategoryPicker'
import { CentsInput } from '../ui/CentsInput'
import { NameInput } from '../ui/NameInput'
import { PriceStatsLine } from '../ui/PriceStatsLine'
import { QuantityStepper } from '../ui/QuantityStepper'

interface ItemFieldsProps {
  draft: ItemDraft
  onChange: (draft: ItemDraft) => void
  autoFocusName?: boolean
  /** Shown beside the name field, e.g. the add button in the quick-add form. */
  nameAction?: ReactNode
  /** Visually hide labels where placeholders make the fields obvious. */
  compact?: boolean
  /** Several items typed at once: only the name box applies. */
  multiple?: boolean
}

/** Name, quantity, estimate and category, shared by the add form and the edit dialog. */
export function ItemFields({ draft, onChange, autoFocusName, nameAction, compact = false, multiple = false }: ItemFieldsProps) {
  const id = useId()
  const { state } = useApp()
  const now = useNow()
  // Partial<ItemDraft> means "any subset of the fields", handy for one-field updates.
  const set = (patch: Partial<ItemDraft>) => onChange({ ...draft, ...patch })
  const labelClass = compact ? 'visually-hidden' : undefined
  const hasName = draft.name.trim() !== '' && !multiple
  const storeId = listStoreId(state)
  const stats = hasName ? priceStats(state.history, draft.name, storeId) : null
  // Already got some at home? Say so before buying more, to cut waste.
  const atHome = hasName ? pantryMatches(state, draft.name) : []
  const haveCount = atHome.reduce((sum, item) => sum + item.quantity, 0)
  // Only in the add form: the edit dialog is editing that very item.
  const duplicate = compact && hasName ? listMatch(state, draft.name) : null

  return (
    <div className={compact ? 'item-fields is-compact' : 'item-fields'}>
      <div className="field field-name">
        <label htmlFor={`${id}-name`} className={labelClass}>
          Item
        </label>
        <div className="name-row">
          <NameInput
            id={`${id}-name`}
            value={draft.name}
            onChange={(name) => {
              // Typing a name we've bought before fills in its last price, if there's no estimate yet.
              // Prefers what you paid at the store your list is sorted for.
              const known = state.memory[normalizeName(name)]
              const lastPrice = known ? lastPriceFor(state, name, storeId) : null
              set(known && draft.estimateCents === null ? { name, estimateCents: lastPrice, taxable: known.taxable } : { name })
            }}
            onPick={(known) =>
              set({ name: known.name, estimateCents: lastPriceFor(state, known.name, storeId), taxable: known.taxable })
            }
            placeholder={compact ? 'Add items, e.g. milk, eggs' : 'e.g. Mandarin orange chicken'}
            autoFocus={autoFocusName}
          />
          {nameAction}
        </div>
      </div>

      {/* The quick-add bar stays one line until you type: the details only matter once there's an item. */}
      {!multiple && (hasName || !compact) && (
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
          {(hasName || !compact) && (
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
      )}

      {stats && <PriceStatsLine stats={stats} preferStore />}

      {duplicate && (
        <p className="field-hint duplicate-hint">
          Already on your list{duplicate.quantity > 1 ? ` (×${duplicate.quantity})` : ''}. Adding makes it ×
          {duplicate.quantity + draft.quantity}.
        </p>
      )}

      {haveCount > 0 && (
        <p className="field-hint at-home-hint">
          You have {haveCount} at home, the oldest from {formatDaysAgo(daysBetween(atHome[0].addedAt, now))}.
        </p>
      )}

      {!compact && (
        <div className="field">
          <label htmlFor={`${id}-note`}>Note</label>
          <input
            id={`${id}-note`}
            className="input"
            value={draft.note ?? ''}
            onChange={(event) => set({ note: event.target.value })}
            placeholder="Optional, e.g. the 2% one, or a brand"
            autoComplete="off"
            maxLength={80}
          />
        </div>
      )}

      {state.settings.taxEnabled && !multiple && (
        <label className="check-row">
          <input type="checkbox" checked={draft.taxable} onChange={(event) => set({ taxable: event.target.checked })} />
          Taxable
        </label>
      )}
    </div>
  )
}
