import { Undo2 } from 'lucide-react'

interface UndoBarProps {
  itemName: string
  onUndo: () => void
  /** What happened to the item. */
  action?: string
}

export function UndoBar({ itemName, onUndo, action = 'checked off' }: UndoBarProps) {
  return (
    <div className="undo-bar" role="status">
      <span className="undo-text">
        {itemName} <span className="muted">{action}</span>
      </span>
      <button type="button" className="button-special" onClick={onUndo}>
        <Undo2 size={16} aria-hidden="true" /> Undo
      </button>
    </div>
  )
}
