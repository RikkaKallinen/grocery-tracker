import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useApp } from '../../state/context'
import { Dialog } from '../ui/Dialog'

function count(n: number, one: string, many = `${one}s`) {
  return `${n} ${n === 1 ? one : many}`
}

/** Wipes everything on this device to start fresh (e.g. after testing with made-up data). */
export function EraseData() {
  const { state, dispatch } = useApp()
  const [confirming, setConfirming] = useState(false)
  const [done, setDone] = useState(false)

  const what = [
    count(state.list.length, 'item on your list', 'items on your list'),
    count(state.history.length, 'past trip'),
    count(state.stores.length, 'store'),
    count(state.pantry.length, 'thing in the kitchen', 'things in the kitchen'),
    count(Object.keys(state.memory).length, 'remembered price'),
  ]

  return (
    <>
      <p className="field-hint">
        Erases your list, trips, stores and their paths, kitchen, room checklists and remembered prices on this device, so you can
        start over. Your theme and accent stay. This can't be undone.
      </p>
      {done && (
        <p className="erase-done" role="status">
          All cleared. You're starting fresh.
        </p>
      )}
      <button type="button" className="button-primary button-destructive erase-button" onClick={() => setConfirming(true)}>
        <Trash2 size={16} aria-hidden="true" /> Erase all data
      </button>

      {confirming && (
        <Dialog title="Erase all data?" onClose={() => setConfirming(false)}>
          <p>This permanently deletes, from this device:</p>
          <ul className="erase-list">
            {what.map((line) => (
              <li key={line}>{line}</li>
            ))}
            <li>your budget and tax settings, and room checklists</li>
          </ul>
          <p className="muted">There's no undo. Your theme and accent are kept.</p>
          <div className="dialog-actions">
            <span className="spacer" />
            <button type="button" className="button-ghost" onClick={() => setConfirming(false)} autoFocus>
              Cancel
            </button>
            <button
              type="button"
              className="button-primary button-destructive"
              onClick={() => {
                dispatch({ type: 'eraseAll' })
                setConfirming(false)
                setDone(true)
              }}
            >
              <Trash2 size={16} aria-hidden="true" /> Erase everything
            </button>
          </div>
        </Dialog>
      )}
    </>
  )
}
