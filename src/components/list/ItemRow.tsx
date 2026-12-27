import { ChevronDown, ChevronUp } from 'lucide-react'
import { estimateFor } from '../../lib/budget'
import { formatCents } from '../../lib/money'
import type { ListItem } from '../../types'

interface ItemRowProps {
  item: ListItem
  reordering: boolean
  isFirst: boolean
  isLast: boolean
  onEdit: () => void
  onMove: (offset: -1 | 1) => void
}

/** One row inside a category's grouped card. */
export function ItemRow({ item, reordering, isFirst, isLast, onEdit, onMove }: ItemRowProps) {
  const estimate = estimateFor(item)

  return (
    <li className="group-row">
      <button type="button" className="item-main" onClick={onEdit} disabled={reordering} aria-label={`Edit ${item.name}`}>
        <span className="item-name">
          {item.name}
          {item.offList && <span className="badge">Off-list</span>}
        </span>
        <span className="item-meta">
          {item.quantity > 1 && <span className="qty-pill">×{item.quantity}</span>}
          {item.purchase ? (
            <span className="item-price">In cart</span>
          ) : (
            estimate > 0 && <span>{formatCents(estimate)}</span>
          )}
        </span>
      </button>
      {reordering && (
        <div className="reorder-buttons">
          <button type="button" className="icon-button" onClick={() => onMove(-1)} disabled={isFirst} aria-label={`Move ${item.name} up`}>
            <ChevronUp size={18} />
          </button>
          <button type="button" className="icon-button" onClick={() => onMove(1)} disabled={isLast} aria-label={`Move ${item.name} down`}>
            <ChevronDown size={18} />
          </button>
        </div>
      )}
    </li>
  )
}
