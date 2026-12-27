import { History } from 'lucide-react'
import { formatShortDay } from '../../lib/dates'
import { formatCents } from '../../lib/money'
import type { PriceStats } from '../../lib/priceStats'

/** "Last $3.99 at Trader Joe's, Dec 13 · avg $3.85 · $3.49–$4.49 over 3 trips" */
export function PriceStatsLine({ stats, preferStore = false }: { stats: PriceStats; preferStore?: boolean }) {
  const shown = (preferStore && stats.lastAtStore) || stats.last
  const where = shown.storeName ? ` at ${shown.storeName}` : ''

  return (
    <p className="price-stats">
      <History size={14} aria-hidden="true" />
      <span>
        Last <strong>{formatCents(shown.cents)}</strong>
        {where}, {formatShortDay(shown.at)}
        {stats.count > 1 && (
          <>
            {' · '}avg {formatCents(stats.averageCents)}
            {stats.lowCents !== stats.highCents && (
              <>
                {' · '}
                {formatCents(stats.lowCents)}–{formatCents(stats.highCents)}
              </>
            )}
            {' '}over {stats.count} trips
          </>
        )}
      </span>
    </p>
  )
}
