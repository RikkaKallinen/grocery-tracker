import { Check } from 'lucide-react'
import { ACCENTS, type Accent } from '../../types'

const LABELS: Record<Accent, string> = {
  purple: 'Purple',
  teal: 'Teal',
  green: 'Green',
  orange: 'Orange',
  pink: 'Pink',
  red: 'Red',
}

export function AccentPicker({ value, onChange }: { value: Accent; onChange: (accent: Accent) => void }) {
  return (
    <div className="swatches" role="radiogroup" aria-label="Accent colour">
      {ACCENTS.map((accent) => (
        <button
          key={accent}
          type="button"
          role="radio"
          aria-checked={accent === value}
          aria-label={LABELS[accent]}
          // Each swatch previews its own accent by scoping data-accent to the button.
          data-accent={accent}
          className="swatch"
          onClick={() => onChange(accent)}
        >
          {accent === value && <Check size={18} strokeWidth={3} aria-hidden="true" />}
        </button>
      ))}
    </div>
  )
}
