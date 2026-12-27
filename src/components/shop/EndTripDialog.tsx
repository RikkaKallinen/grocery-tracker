import { useState } from 'react'
import { formatCents } from '../../lib/money'
import type { Totals } from '../../lib/budget'
import { Dialog } from '../ui/Dialog'

interface EndTripDialogProps {
  totals: Totals
  onEnd: () => void
  onDiscard: () => void
  onClose: () => void
}

export function EndTripDialog({ totals, onEnd, onDiscard, onClose }: EndTripDialogProps) {
  const [confirmDiscard, setConfirmDiscard] = useState(false)
  const { checkedCount, uncheckedCount, spentCents } = totals

  if (confirmDiscard) {
    return (
      <Dialog title="Discard this trip?" onClose={onClose}>
        <p>
          Nothing is saved to history, check-offs are cleared and off-list items are removed. Your list stays as it
          was before the trip. This can't be undone.
        </p>
        <div className="dialog-actions">
          <span className="spacer" />
          <button type="button" className="button-ghost" onClick={() => setConfirmDiscard(false)}>
            Keep trip
          </button>
          <button type="button" className="button-primary button-destructive" onClick={onDiscard}>
            Discard trip
          </button>
        </div>
      </Dialog>
    )
  }

  return (
    <Dialog title="End trip?" onClose={onClose}>
      <div className="end-preview">
        <p>
          <strong>{checkedCount}</strong> {checkedCount === 1 ? 'item' : 'items'} in the cart for{' '}
          <strong>{formatCents(spentCents)}</strong>.
        </p>
        {uncheckedCount > 0 && (
          <p className="muted">
            {uncheckedCount} unchecked {uncheckedCount === 1 ? 'item stays' : 'items stay'} on your list for next time.
          </p>
        )}
        {checkedCount === 0 && <p className="muted">Nothing was checked off, so this trip won't be saved to history.</p>}
      </div>
      <div className="dialog-actions">
        <button type="button" className="button-ghost button-danger" onClick={() => setConfirmDiscard(true)}>
          Discard
        </button>
        <span className="spacer" />
        <button type="button" className="button-ghost" onClick={onClose}>
          Keep shopping
        </button>
        <button type="button" className="button-primary" onClick={onEnd}>
          End trip
        </button>
      </div>
    </Dialog>
  )
}
