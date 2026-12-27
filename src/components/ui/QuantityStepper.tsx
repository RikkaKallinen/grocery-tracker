import { Minus, Plus } from 'lucide-react'

interface QuantityStepperProps {
  id: string
  value: number
  onChange: (value: number) => void
}

const MAX_QUANTITY = 99

export function QuantityStepper({ id, value, onChange }: QuantityStepperProps) {
  const set = (next: number) => onChange(Math.min(MAX_QUANTITY, Math.max(1, next)))

  return (
    <div className="stepper">
      <button type="button" className="icon-button" onClick={() => set(value - 1)} disabled={value <= 1} aria-label="Decrease quantity">
        <Minus size={16} />
      </button>
      <input
        id={id}
        className="input stepper-value"
        type="text"
        inputMode="numeric"
        value={value}
        onFocus={(event) => event.currentTarget.select()}
        onChange={(event) => set(Number(event.target.value.replace(/\D/g, '')) || 1)}
      />
      <button type="button" className="icon-button" onClick={() => set(value + 1)} disabled={value >= MAX_QUANTITY} aria-label="Increase quantity">
        <Plus size={16} />
      </button>
    </div>
  )
}
