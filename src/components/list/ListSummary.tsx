import { ShoppingCart } from 'lucide-react'
import { estimateFor } from '../../lib/budget'
import { formatCents } from '../../lib/money'
import type { ListItem } from '../../types'
import { Link } from '../Link'

interface ListSummaryProps {
  items: ListItem[]
  tripActive: boolean
  onStart: () => void
}

/** One calm row: how many items, what they should cost, and the way into the store. */
export function ListSummary({ items, tripActive, onStart }: ListSummaryProps) {
  const estimated = items.reduce((sum, item) => sum + estimateFor(item), 0)
  const unpriced = items.filter((item) => item.estimateCents === null).length

  return (
    <section className="accent-panel stats" aria-label="List summary">
      <div className="stat">
        <span className="label">Items</span>
        <span className="big-number">{items.length}</span>
      </div>
      <div className="stat">
        <span className="label">Estimated</span>
        <span className="big-number">{estimated > 0 ? formatCents(estimated) : '—'}</span>
        {unpriced > 0 && items.length > 0 && <span className="stat-note">{unpriced} without a price</span>}
      </div>
      {tripActive ? (
        <Link to="/shop" className="button-primary">
          <ShoppingCart size={16} aria-hidden="true" /> Continue shopping
        </Link>
      ) : (
        <button type="button" className="button-primary" onClick={onStart}>
          <ShoppingCart size={16} aria-hidden="true" /> Start shopping
        </button>
      )}
    </section>
  )
}
