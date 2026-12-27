import { useId, useState, type KeyboardEvent } from 'react'
import { formatCents } from '../../lib/money'
import { suggestNames } from '../../lib/suggest'
import { useApp } from '../../state/context'
import type { ItemMemory } from '../../types'

interface NameInputProps {
  id: string
  value: string
  onChange: (name: string) => void
  /** Called when a remembered item is picked, so the caller can prefill its price. */
  onPick: (memory: ItemMemory) => void
  autoFocus?: boolean
  placeholder?: string
}

/** Text input with suggestions from past trips (ARIA combobox pattern). */
export function NameInput({ id, value, onChange, onPick, autoFocus, placeholder }: NameInputProps) {
  const { state } = useApp()
  const listId = useId()
  const [open, setOpen] = useState(false)
  const [highlighted, setHighlighted] = useState(-1)
  const suggestions = open ? suggestNames(state.memory, value) : []
  const expanded = suggestions.length > 0

  function pick(memory: ItemMemory) {
    onPick(memory)
    setOpen(false)
    setHighlighted(-1)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (!expanded) return
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const step = event.key === 'ArrowDown' ? 1 : -1
      setHighlighted((index) => (index + step + suggestions.length) % suggestions.length)
    } else if (event.key === 'Enter' && highlighted >= 0) {
      event.preventDefault()
      pick(suggestions[highlighted])
    } else if (event.key === 'Escape') {
      // Close the list without also closing a surrounding dialog.
      event.preventDefault()
      event.stopPropagation()
      setOpen(false)
    }
  }

  return (
    <div className="combobox">
      <input
        id={id}
        className="input"
        role="combobox"
        aria-expanded={expanded}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={expanded && highlighted >= 0 ? `${listId}-${highlighted}` : undefined}
        value={value}
        onChange={(event) => {
          onChange(event.target.value)
          setOpen(true)
          setHighlighted(-1)
        }}
        onFocus={() => setOpen(true)}
        // Delay so a tap on a suggestion lands before the list disappears.
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={handleKeyDown}
        autoComplete="off"
        autoFocus={autoFocus}
        placeholder={placeholder}
        required
      />
      {expanded && (
        <ul id={listId} role="listbox" className="suggestions" aria-label="Past items">
          {suggestions.map((memory, index) => (
            <li
              key={memory.name}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === highlighted}
              className="suggestion"
              onPointerDown={(event) => event.preventDefault()}
              onClick={() => pick(memory)}
            >
              <span>{memory.name}</span>
              <span className="muted">{formatCents(memory.lastPriceCents)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
