import { Plus, Store as StoreIcon } from 'lucide-react'
import type { Store } from '../../types'

/** Either one of your saved stores, or a new one being typed. */
export type StoreChoice = { kind: 'existing'; storeId: string } | { kind: 'new'; name: string }

interface StorePickerProps {
  id: string
  stores: Store[]
  value: StoreChoice
  onChange: (choice: StoreChoice) => void
}

export function StorePicker({ id, stores, value, onChange }: StorePickerProps) {
  const adding = value.kind === 'new'

  return (
    <div className="store-picker">
      {stores.length > 0 && (
        <div className="store-options" role="radiogroup" aria-labelledby={`${id}-label`}>
          {stores.map((store) => {
            const selected = value.kind === 'existing' && value.storeId === store.id
            return (
              <button
                key={store.id}
                type="button"
                role="radio"
                aria-checked={selected}
                className="store-option"
                onClick={() => onChange({ kind: 'existing', storeId: store.id })}
              >
                <StoreIcon size={16} aria-hidden="true" />
                {store.name}
              </button>
            )
          })}
          <button
            type="button"
            role="radio"
            aria-checked={adding}
            className="store-option"
            onClick={() => onChange({ kind: 'new', name: '' })}
          >
            <Plus size={16} aria-hidden="true" /> New store
          </button>
        </div>
      )}
      {adding && (
        <input
          id={`${id}-new`}
          className="input"
          value={value.name}
          onChange={(event) => onChange({ kind: 'new', name: event.target.value })}
          placeholder="e.g. Trader Joe's"
          aria-label="Store name"
          autoComplete="off"
          autoFocus={stores.length > 0}
        />
      )}
    </div>
  )
}
