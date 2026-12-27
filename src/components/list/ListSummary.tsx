import { ShoppingCart } from 'lucide-react'
import { estimateFor } from '../../lib/budget'
import { categoryLabel, type Category } from '../../lib/categories'
import { formatCents } from '../../lib/money'
import type { ListItem } from '../../types'
import { CATEGORY_ICONS } from '../categoryIcons'
import { Link } from '../Link'

interface ListSummaryProps {
  items: ListItem[]
  groups: { category: Category; items: ListItem[] }[]
  tripActive: boolean
  onStart: () => void
}

/** The panel at the top of the list: what's on it, what it should cost, and the way into the store. */
export function ListSummary({ items, groups, tripActive, onStart }: ListSummaryProps) {
  const estimated = items.reduce((sum, item) => sum + estimateFor(item), 0)
  const unpriced = items.filter((item) => item.estimateCents === null).length
  const count = items.length

  return (
    <section className="accent-panel list-hero" aria-label="List summary">
      <div className="list-hero-figures">
        <div className="stat">
          <span className="label">On the list</span>
          <span className="hero-value">
            <span className="big-number">{count}</span>
            <span className="hero-unit">{count === 1 ? 'item' : 'items'}</span>
          </span>
        </div>
        <div className="stat">
          <span className="label">Estimated</span>
          {estimated > 0 ? (
            <span className="hero-value">
              <span className="big-number">{formatCents(estimated)}</span>
              {unpriced > 0 && <span className="hero-unit">+ {unpriced} unpriced</span>}
            </span>
          ) : (
            <span className="hero-empty">{count > 0 ? 'Add prices to see a total' : '—'}</span>
          )}
        </div>
      </div>

      {groups.length > 0 && (
        <ul className="hero-categories" aria-label="Items per category">
          {groups.map(({ category, items: groupItems }) => {
            const Icon = CATEGORY_ICONS[category]
            return (
              <li key={category} className="hero-category" title={categoryLabel(category)}>
                <Icon size={14} aria-hidden="true" />
                <span className="visually-hidden">{categoryLabel(category)}:</span>
                {groupItems.length}
              </li>
            )
          })}
        </ul>
      )}

      {tripActive ? (
        <Link to="/shop" className="button-primary hero-cta">
          <ShoppingCart size={18} aria-hidden="true" /> Continue shopping
        </Link>
      ) : (
        <button type="button" className="button-primary hero-cta" onClick={onStart}>
          <ShoppingCart size={18} aria-hidden="true" /> Start shopping
        </button>
      )}
    </section>
  )
}
