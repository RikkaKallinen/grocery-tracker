import { ArrowLeft, SearchX, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { TripSummary } from '../components/history/TripSummary'
import { Link } from '../components/Link'
import { Dialog } from '../components/ui/Dialog'
import { EmptyState } from '../components/ui/EmptyState'
import { formatDay, formatTime } from '../lib/dates'
import { formatCents } from '../lib/money'
import { navigate } from '../router'
import { useApp } from '../state/context'

export function TripPage({ tripId }: { tripId: string }) {
  const { state, dispatch } = useApp()
  const [confirming, setConfirming] = useState(false)
  const trip = state.history.find((entry) => entry.id === tripId)

  if (!trip) {
    return (
      <EmptyState icon={SearchX} title="Trip not found">
        <Link to="/history">Back to history</Link>
      </EmptyState>
    )
  }

  return (
    <>
      <Link to="/history" className="back-link">
        <ArrowLeft size={16} aria-hidden="true" /> History
      </Link>
      <header className="page-header">
        <p className="label">
          {trip.storeName && `${trip.storeName} · `}
          {formatDay(trip.endedAt)} · {formatTime(trip.startedAt)}–{formatTime(trip.endedAt)}
        </p>
        <h1>Trip summary</h1>
      </header>

      <TripSummary trip={trip} />

      <section aria-labelledby="trip-items">
        <div className="section-bar">
          <h2 id="trip-items">Items · {trip.items.length}</h2>
        </div>
        <ul className="item-list">
          {trip.items.map((item, index) => (
            <li key={index} className="card item-row static-row">
              <span className="item-name">
                {item.name}
                {item.offList && <span className="badge">Off-list</span>}
              </span>
              <span className="item-meta">
                {item.quantity > 1 && (
                  <span>
                    {item.quantity} × {formatCents(item.unitPriceCents)}
                  </span>
                )}
                <span className="item-price">{formatCents(item.unitPriceCents * item.quantity)}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <button type="button" className="button-ghost button-danger delete-trip" onClick={() => setConfirming(true)}>
        <Trash2 size={16} aria-hidden="true" /> Delete this trip
      </button>

      {confirming && (
        <Dialog title="Delete this trip?" onClose={() => setConfirming(false)}>
          <p>
            It comes out of your history and spending totals. The prices you paid stay remembered, so they still fill in next
            time you add these items.
          </p>
          <div className="dialog-actions">
            <span className="spacer" />
            <button type="button" className="button-ghost" onClick={() => setConfirming(false)}>
              Cancel
            </button>
            <button
              type="button"
              className="button-primary button-destructive"
              onClick={() => {
                dispatch({ type: 'deleteTrip', id: trip.id })
                navigate('/history')
              }}
            >
              <Trash2 size={16} aria-hidden="true" /> Delete trip
            </button>
          </div>
        </Dialog>
      )}
    </>
  )
}
