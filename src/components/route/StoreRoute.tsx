import { ChevronDown, ChevronUp, CreditCard, DoorOpen, Plus, Route, Store as StoreIcon } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { categoryLabel, type Category } from '../../lib/categories'
import type { ListItem, Store } from '../../types'
import { CATEGORY_ICONS } from '../categoryIcons'

interface StoreRouteProps {
  /** The full section order for this store, door first. */
  order: Category[]
  /** Items still to get; used to show what each stop is for. */
  items: ListItem[]
  /** The store whose route this is, or null for the default route. */
  store: Store | null
  onMove: (category: Category, offset: -1 | 1, visible: Category[]) => void
  /** When given, shows chips to pick which store you're planning for, or add one. */
  picker?: { stores: Store[]; onPick: (storeId: string) => void; onAdd: (name: string) => void }
}

/**
 * The trip drawn as a path through the store: in the door, a numbered stop per
 * section, out at the checkout. Moving a stop changes the order the list and
 * shopping mode are sorted in, for this store only.
 */
export function StoreRoute({ order, items, store, onMove, picker }: StoreRouteProps) {
  const [showAll, setShowAll] = useState(false)
  const [adding, setAdding] = useState(false)
  const [newName, setNewName] = useState('')

  function addStore(event: FormEvent) {
    event.preventDefault()
    if (!picker || !newName.trim()) return
    picker.onAdd(newName)
    setAdding(false)
    setNewName('')
  }
  const namesBySection = new Map<Category, string[]>()
  for (const item of items) {
    namesBySection.set(item.category, [...(namesBySection.get(item.category) ?? []), item.name])
  }
  const onList = order.filter((category) => namesBySection.has(category))
  const stops = showAll || onList.length === 0 ? order : onList
  const hidden = order.length - onList.length
  const where = store ? store.name : 'your store'

  return (
    <div className="route-card">
      <header className="route-head">
        <span className="icon-tile" aria-hidden="true">
          <Route size={18} />
        </span>
        <div>
          <h3 className="route-title">Your path through {where}</h3>
          <p className="field-hint">
            Put the stops in the order you walk them, from the door to the checkout. Your list and shopping mode follow this path
            {store ? `, and it's saved for ${store.name}.` : '.'}
          </p>
        </div>
      </header>

      {picker && (
        <div className="store-picker">
          <div className="store-options" role="radiogroup" aria-label="Store to plan for">
            {picker.stores.map((entry) => (
              <button
                key={entry.id}
                type="button"
                role="radio"
                aria-checked={!adding && store?.id === entry.id}
                className="store-option"
                onClick={() => {
                  setAdding(false)
                  picker.onPick(entry.id)
                }}
              >
                <StoreIcon size={16} aria-hidden="true" />
                {entry.name}
              </button>
            ))}
            <button type="button" role="radio" aria-checked={adding} className="store-option" onClick={() => setAdding(true)}>
              <Plus size={16} aria-hidden="true" /> New store
            </button>
          </div>
          {adding && (
            <form className="name-row" onSubmit={addStore}>
              <input
                className="input"
                value={newName}
                onChange={(event) => setNewName(event.target.value)}
                placeholder="e.g. Trader Joe's"
                aria-label="New store name"
                autoComplete="off"
                autoFocus
              />
              <button type="submit" className="button-primary" disabled={!newName.trim()}>
                Add
              </button>
            </form>
          )}
        </div>
      )}
      {!store && !adding && (
        <p className="field-hint route-default">
          {picker && picker.stores.length > 0
            ? 'Pick a store above to plan its path, or add a new one.'
            : picker
              ? "Add the store you're going to, then plan its path. Until then, this is the default path every new store starts from."
              : "This is the default path every new store starts from."}
        </p>
      )}

      <ol className="route" aria-label={`Path through ${where}`}>
        <li className="route-end">
          <span className="route-marker" aria-hidden="true">
            <DoorOpen size={16} />
          </span>
          <span className="route-end-label">Entrance</span>
        </li>
        {stops.map((category, index) => {
          const Icon = CATEGORY_ICONS[category]
          const label = categoryLabel(category)
          const names = namesBySection.get(category)
          return (
            <li key={category} className={names ? 'route-stop' : 'route-stop is-empty'}>
              <span className="route-marker route-number" aria-hidden="true">
                {index + 1}
              </span>
              <span className="route-stop-body">
                <span className="route-stop-name">
                  <Icon size={16} aria-hidden="true" />
                  <span>
                    <span className="visually-hidden">Stop {index + 1}: </span>
                    {label}
                  </span>
                </span>
                <span className="route-stop-items">{names ? names.join(', ') : 'Nothing on your list'}</span>
              </span>
              <span className="reorder-buttons">
                <button
                  type="button"
                  className="icon-button"
                  onClick={() => onMove(category, -1, stops)}
                  disabled={index === 0}
                  aria-label={`Visit ${label} earlier`}
                >
                  <ChevronUp size={18} />
                </button>
                <button
                  type="button"
                  className="icon-button"
                  onClick={() => onMove(category, 1, stops)}
                  disabled={index === stops.length - 1}
                  aria-label={`Visit ${label} later`}
                >
                  <ChevronDown size={18} />
                </button>
              </span>
            </li>
          )
        })}
        <li className="route-end">
          <span className="route-marker" aria-hidden="true">
            <CreditCard size={16} />
          </span>
          <span className="route-end-label">Checkout</span>
        </li>
      </ol>

      {hidden > 0 && onList.length > 0 && (
        <button type="button" className="button-ghost route-toggle" onClick={() => setShowAll((value) => !value)}>
          {showAll ? 'Only show stops for my list' : `Show every section (${hidden} more)`}
        </button>
      )}
    </div>
  )
}
