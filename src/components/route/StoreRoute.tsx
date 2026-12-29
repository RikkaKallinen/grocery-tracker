import { ChevronDown, ChevronUp, CreditCard, DoorOpen, Route, Store as StoreIcon } from 'lucide-react'
import { useState } from 'react'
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
  /** When given, shows chips to pick which store you're planning for. */
  picker?: { stores: Store[]; onPick: (storeId: string) => void }
}

/**
 * The trip drawn as a path through the store: in the door, a numbered stop per
 * section, out at the checkout. Moving a stop changes the order the list and
 * shopping mode are sorted in, for this store only.
 */
export function StoreRoute({ order, items, store, onMove, picker }: StoreRouteProps) {
  const [showAll, setShowAll] = useState(false)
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

      {picker && picker.stores.length > 0 && (
        <div className="store-options route-stores" role="radiogroup" aria-label="Store to plan for">
          {picker.stores.map((entry) => (
            <button
              key={entry.id}
              type="button"
              role="radio"
              aria-checked={store?.id === entry.id}
              className="store-option"
              onClick={() => picker.onPick(entry.id)}
            >
              <StoreIcon size={16} aria-hidden="true" />
              {entry.name}
            </button>
          ))}
        </div>
      )}
      {!store && (
        <p className="field-hint route-default">
          {picker && picker.stores.length > 0
            ? 'Pick a store above to plan its path.'
            : "You haven't shopped anywhere yet, so this is the default path. Each new store starts from it."}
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
