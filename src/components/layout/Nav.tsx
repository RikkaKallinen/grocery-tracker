import { History, House, ListChecks, Settings, ShoppingCart, type LucideIcon } from 'lucide-react'
import { useSlidingHighlight } from '../../hooks/useSlidingHighlight'
import { Link } from '../Link'

interface NavItem {
  to: string
  label: string
  icon: LucideIcon
}

const ITEMS: NavItem[] = [
  { to: '/', label: 'List', icon: ListChecks },
  { to: '/home', label: 'Home', icon: House },
  { to: '/shop', label: 'Shop', icon: ShoppingCart },
  { to: '/history', label: 'History', icon: History },
  { to: '/settings', label: 'Settings', icon: Settings },
]

function isActive(to: string, path: string) {
  return to === '/' ? path === '/' : path === to || path.startsWith(`${to}/`)
}

interface NavProps {
  path: string
  /** Shows a dot on Shop while a trip is running. */
  tripActive: boolean
}

/** One nav: a sidebar on desktop, a bottom tab bar on phones (CSS decides). */
export function Nav({ path, tripActive }: NavProps) {
  const active = ITEMS.find((item) => isActive(item.to, path))?.to ?? null
  const { containerRef, style } = useSlidingHighlight<HTMLUListElement>(active)

  return (
    <nav className="nav" aria-label="Main">
      <ul className="nav-list" ref={containerRef}>
        <li className="nav-highlight" style={style} aria-hidden="true" />
        {ITEMS.map(({ to, label, icon: Icon }) => (
          <li key={to} data-active={to === active}>
            <Link to={to} className="nav-link" aria-current={to === active ? 'page' : undefined}>
              <Icon size={18} aria-hidden="true" />
              <span>{label}</span>
              {to === '/shop' && tripActive && <span className="nav-dot" aria-label="(trip in progress)" />}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
