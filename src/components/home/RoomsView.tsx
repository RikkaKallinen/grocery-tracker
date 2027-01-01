import { Check, Plus, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { daysBetween } from '../../lib/pantry'
import { formatDaysAgo } from '../../lib/dates'
import { normalizeName } from '../../lib/names'
import { EMPTY_DRAFT } from '../../state/reducer'
import { useApp } from '../../state/context'
import { lastPriceFor, listStoreId, onList } from '../../state/selectors'
import type { Room } from '../../types'

/** A walk around the house: each room's usual things, one tap to put one on the list. */
export function RoomsView({ now }: { now: Date }) {
  const { state } = useApp()
  return (
    <div className="home-view">
      <p className="field-hint">
        Open a room, look around, and tap Need it for anything running low. Each item shows when you last bought it, and new things
        you buy on a trip join their room.
      </p>
      {state.rooms.map((room) => (
        <RoomCard key={room.id} room={room} now={now} />
      ))}
    </div>
  )
}

function RoomCard({ room, now }: { room: Room; now: Date }) {
  const { state, dispatch } = useApp()
  const [editing, setEditing] = useState(false)
  const [newItem, setNewItem] = useState('')
  const needed = room.items.filter((name) => onList(state, name)).length
  const checked = room.lastCheckedAt ? `Checked ${formatDaysAgo(daysBetween(room.lastCheckedAt, now))}` : 'Not checked yet'

  function add(event: FormEvent) {
    event.preventDefault()
    if (!newItem.trim()) return
    dispatch({ type: 'addRoomItem', roomId: room.id, name: newItem })
    setNewItem('')
  }

  return (
    <details className="card room-card">
      <summary className="room-summary">
        <span className="room-name">{room.name}</span>
        <span className="muted room-meta">
          {checked}
          {needed > 0 && ` · ${needed} on list`}
        </span>
      </summary>
      <ul className="room-items">
        {room.items.map((name) => {
          const listed = onList(state, name)
          const lastBought = state.memory[normalizeName(name)]?.lastBoughtAt
          return (
            <li key={name} className="room-item">
              <span className="room-item-main">
                <span className="item-name">{name}</span>
                {lastBought && <span className="room-item-bought">Bought {formatDaysAgo(daysBetween(lastBought, now))}</span>}
              </span>
              {editing ? (
                <button
                  type="button"
                  className="icon-button"
                  onClick={() => dispatch({ type: 'removeRoomItem', roomId: room.id, name })}
                  aria-label={`Remove ${name} from ${room.name}`}
                >
                  <X size={16} />
                </button>
              ) : listed ? (
                <span className="room-listed">
                  <Check size={16} aria-hidden="true" /> On list
                </span>
              ) : (
                <button
                  type="button"
                  className="button-ghost room-need"
                  onClick={() =>
                    dispatch({ type: 'addItem', draft: { ...EMPTY_DRAFT, name, estimateCents: lastPriceFor(state, name, listStoreId(state)) } })
                  }
                  aria-label={`Need ${name}: add to list`}
                >
                  <Plus size={16} aria-hidden="true" /> Need it
                </button>
              )}
            </li>
          )
        })}
      </ul>
      {editing && (
        <form className="name-row room-add" onSubmit={add}>
          <input
            className="input"
            value={newItem}
            onChange={(event) => setNewItem(event.target.value)}
            placeholder={`Something you keep in ${room.name.toLowerCase()}`}
            aria-label={`New item for ${room.name}`}
            autoComplete="off"
          />
          <button type="submit" className="button-primary" disabled={!newItem.trim()}>
            Add
          </button>
        </form>
      )}
      <div className="room-footer">
        <button type="button" className="button-ghost" onClick={() => setEditing((value) => !value)}>
          {editing ? 'Done editing' : 'Edit items'}
        </button>
        {!editing && (
          <button type="button" className="button-special" onClick={() => dispatch({ type: 'markRoomChecked', roomId: room.id, at: new Date().toISOString() })}>
            <Check size={16} aria-hidden="true" /> Checked
          </button>
        )}
      </div>
    </details>
  )
}
