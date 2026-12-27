import { ShoppingBasket } from 'lucide-react'

export function Brand() {
  return (
    <div className="brand">
      <span className="logo-mark" aria-hidden="true">
        <ShoppingBasket size={18} />
      </span>
      <span className="brand-name">Grocery Tracker</span>
    </div>
  )
}
