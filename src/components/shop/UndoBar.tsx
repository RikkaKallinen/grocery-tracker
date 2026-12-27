import { Undo2 } from 'lucide-react'

export function UndoBar({ itemName, onUndo }: { itemName: string; onUndo: () => void }) {
  return (
    <div className="undo-bar" role="status">
      <span className="undo-text">
        {itemName} <span className="muted">checked off</span>
      </span>
      <button type="button" className="button-special" onClick={onUndo}>
        <Undo2 size={16} aria-hidden="true" /> Undo
      </button>
    </div>
  )
}
