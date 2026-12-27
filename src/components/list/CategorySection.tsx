import { ChevronDown, ChevronUp } from 'lucide-react'
import type { ReactNode } from 'react'
import { categoryLabel, type Category } from '../../lib/categories'
import { formatCents } from '../../lib/money'
import { CATEGORY_ICONS } from '../categoryIcons'

interface CategorySectionProps {
  category: Category
  count: number
  subtotalCents?: number
  /** When set, shows arrows to move the whole section (store layout). */
  move?: { onMove: (offset: -1 | 1) => void; isFirst: boolean; isLast: boolean }
  /** Use cards for each row (shop mode) instead of one grouped card. */
  variant?: 'grouped' | 'cards'
  children: ReactNode
}

export function CategorySection({ category, count, subtotalCents, move, variant = 'grouped', children }: CategorySectionProps) {
  const Icon = CATEGORY_ICONS[category]
  const label = categoryLabel(category)

  return (
    <section className="category-section" aria-label={`${label}, ${count} ${count === 1 ? 'item' : 'items'}`}>
      <header className="category-header">
        <span className="icon-tile" aria-hidden="true">
          <Icon size={16} />
        </span>
        <h3 className="category-title">{label}</h3>
        <span className="category-count">{count}</span>
        <span className="spacer" />
        {move ? (
          <span className="reorder-buttons">
            <button type="button" className="icon-button" onClick={() => move.onMove(-1)} disabled={move.isFirst} aria-label={`Move ${label} section up`}>
              <ChevronUp size={18} />
            </button>
            <button type="button" className="icon-button" onClick={() => move.onMove(1)} disabled={move.isLast} aria-label={`Move ${label} section down`}>
              <ChevronDown size={18} />
            </button>
          </span>
        ) : (
          subtotalCents !== undefined && subtotalCents > 0 && <span className="category-subtotal">{formatCents(subtotalCents)}</span>
        )}
      </header>
      <ul className={variant === 'grouped' ? 'group-card' : 'item-list'}>{children}</ul>
    </section>
  )
}
