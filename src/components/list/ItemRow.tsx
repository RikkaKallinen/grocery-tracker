import { estimateFor } from '../../lib/budget'
import { formatCents } from '../../lib/money'
import type { ListItem } from '../../types'

interface ItemRowProps {
  item: ListItem
  onEdit: () => void
}

/** One row inside a category's grouped card. */
export function ItemRow({ item, onEdit }: ItemRowProps) {
  const estimate = estimateFor(item)

  return (
    <li className="group-row">
      <button type="button" className="item-main" onClick={onEdit} aria-label={`Edit ${item.name}`}>
        <span className="item-name">
          {item.name}
          {item.offList && <span className="badge">Off-list</span>}
          {item.note && <span className="item-note">{item.note}</span>}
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
    </li>
  )
}
