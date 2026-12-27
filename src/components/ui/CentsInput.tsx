import { digitsToCents, formatCents, type Cents } from '../../lib/money'

interface CentsInputProps {
  id: string
  value: Cents | null
  onChange: (value: Cents | null) => void
  /** Clearing the field gives null instead of $0.00. */
  allowEmpty?: boolean
  large?: boolean
  autoFocus?: boolean
  placeholder?: string
  'aria-describedby'?: string
}

/**
 * Cash-register money input: digits fill in from the right, so typing 3-4-9
 * gives $3.49. Opens the numeric keypad on phones. Focus selects everything,
 * so typing replaces a prefilled price.
 */
export function CentsInput({ value, onChange, allowEmpty = false, large = false, ...rest }: CentsInputProps) {
  return (
    <input
      {...rest}
      className={large ? 'input input-money input-large' : 'input input-money'}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      value={value === null ? '' : formatCents(value)}
      onFocus={(event) => event.currentTarget.select()}
      onChange={(event) => {
        const hasDigits = /[1-9]/.test(event.target.value)
        onChange(!hasDigits && allowEmpty ? null : digitsToCents(event.target.value))
      }}
    />
  )
}
