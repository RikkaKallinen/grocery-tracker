import { useId, useState } from 'react'
import { parseRate } from '../../lib/percent'

interface TaxSettingsProps {
  enabled: boolean
  ratePercent: number
  onChange: (patch: { taxEnabled?: boolean; taxRatePercent?: number }) => void
}

export function TaxSettings({ enabled, ratePercent, onChange }: TaxSettingsProps) {
  const id = useId()
  // Keep the raw text locally so half-typed values like "6." aren't rejected mid-keystroke.
  const [text, setText] = useState(ratePercent ? String(ratePercent) : '')
  const parsed = parseRate(text)
  const invalid = text !== '' && parsed === null

  return (
    <div className="settings-group">
      <label className="check-row">
        <input type="checkbox" checked={enabled} onChange={(event) => onChange({ taxEnabled: event.target.checked })} />
        Add sales tax to taxable items
      </label>
      <p className="field-hint">
        Off by default: in Minnesota most groceries aren't taxed. When it's on, mark individual items as taxable on the
        list or at check-off.
      </p>
      {enabled && (
        <div className="field field-narrow">
          <label htmlFor={`${id}-rate`}>Tax rate (%)</label>
          <input
            id={`${id}-rate`}
            className="input"
            inputMode="decimal"
            value={text}
            placeholder="e.g. 6.875"
            aria-invalid={invalid}
            aria-describedby={invalid ? `${id}-error` : undefined}
            onChange={(event) => {
              setText(event.target.value)
              const rate = parseRate(event.target.value)
              if (rate !== null) onChange({ taxRatePercent: rate })
            }}
          />
          {invalid && (
            <span id={`${id}-error`} className="field-error">
              Enter a rate between 0 and 25, like 6.875.
            </span>
          )}
          {!invalid && ratePercent === 0 && <span className="field-hint">Enter your rate; tax is $0 until you do.</span>}
        </div>
      )}
    </div>
  )
}
