import { Plus, Search, Store as StoreIcon } from 'lucide-react'
import type { Store } from '../../types'

/** Either one of your saved stores, or a new one being typed. */
export type StoreChoice = { kind: 'existing'; storeId: string } | { kind: 'new'; name: string }

/** How many stores get a quick chip; the rest are a search away. */
const QUICK = 3
const MAX_MATCHES = 6

interface StorePickerProps {
  id: string
  /** Most recently visited first (see storesByRecent). */
  stores: Store[]
  value: StoreChoice
  onChange: (choice: StoreChoice) => void
  label?: string
}

/**
 * Your last few stores as chips, and everything else behind one search box
 * that also adds a new store. Stays the same size however many stores you have.
 */
export function StorePicker({ id, stores, value, onChange, label = 'Store' }: StorePickerProps) {
  const searching = value.kind === 'new'
  const selectedId = value.kind === 'existing' ? value.storeId : null
  // Keep the selected store visible even when it isn't one of the most recent.
  let quick = stores.slice(0, QUICK)
  const selected = stores.find((store) => store.id === selectedId)
  if (selected && !quick.includes(selected)) quick = [...quick.slice(0, QUICK - 1), selected]
  const hasMore = stores.length > quick.length

  const query = searching ? value.name.trim().toLowerCase() : ''
  const matches = searching ? stores.filter((store) => store.name.toLowerCase().includes(query)).slice(0, MAX_MATCHES) : []
  const exact = stores.some((store) => store.name.toLowerCase() === query)

  return (
    <div className="store-picker">
      {stores.length > 0 && (
        <div className="store-options" role="radiogroup" aria-label={label}>
          {quick.map((store) => (
            <button
              key={store.id}
              type="button"
              role="radio"
              aria-checked={store.id === selectedId}
              className="store-option"
              onClick={() => onChange({ kind: 'existing', storeId: store.id })}
            >
              <StoreIcon size={16} aria-hidden="true" />
              {store.name}
            </button>
          ))}
          <button type="button" role="radio" aria-checked={searching} className="store-option" onClick={() => onChange({ kind: 'new', name: '' })}>
            {hasMore ? <Search size={16} aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}
            {hasMore ? `Other (${stores.length - quick.length})` : 'New store'}
          </button>
        </div>
      )}
      {searching && (
        <>
          <input
            id={`${id}-new`}
            className="input"
            value={value.name}
            onChange={(event) => onChange({ kind: 'new', name: event.target.value })}
            placeholder={hasMore ? 'Search your stores or add one' : "e.g. Trader Joe's"}
            aria-label={hasMore ? 'Search or add a store' : 'Store name'}
            autoComplete="off"
            autoFocus={stores.length > 0}
          />
          {hasMore && matches.length > 0 && (
            <ul className="store-matches" aria-label="Matching stores">
              {matches.map((store) => (
                <li key={store.id}>
                  <button type="button" className="store-match" onClick={() => onChange({ kind: 'existing', storeId: store.id })}>
                    <StoreIcon size={16} aria-hidden="true" />
                    {store.name}
                  </button>
                </li>
              ))}
            </ul>
          )}
          {query && !exact && (
            <p className="field-hint">
              <Plus size={14} aria-hidden="true" /> Adds “{value.name.trim()}” as a new store.
            </p>
          )}
        </>
      )}
    </div>
  )
}
