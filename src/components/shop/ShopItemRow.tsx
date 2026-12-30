import { Check } from 'lucide-react'
import { estimateFor, paidFor } from '../../lib/budget'
import { formatCents } from '../../lib/money'
import type { ListItem } from '../../types'

export function ShopItemRow({ item, onTap }: { item: ListItem; onTap: () => void }) {
  const checked = item.purchase !== null
  const quantity = item.purchase?.quantity ?? item.quantity
  const estimate = estimateFor(item)

  return (
    <li className={checked ? 'card shop-row is-checked' : 'card shop-row'}>
      <button
        type="button"
        className="shop-row-button"
        onClick={onTap}
        aria-label={checked ? `${item.name}, in cart for ${formatCents(paidFor(item))}. Edit` : `Check off ${item.name}`}
      >
        <span className="check-circle" aria-hidden="true">
          {checked && <Check size={18} strokeWidth={3} />}
        </span>
        <span className="item-name">
          {item.name}
          {item.offList && <span className="badge">Off-list</span>}
          {item.note && <span className="item-note">{item.note}</span>}
        </span>
        <span className="item-meta">
          {quantity > 1 && <span>× {quantity}</span>}
          {checked ? (
            <span className="item-price">{formatCents(paidFor(item))}</span>
          ) : (
            <span>{estimate > 0 ? `~${formatCents(estimate)}` : '—'}</span>
          )}
        </span>
      </button>
    </li>
  )
}
