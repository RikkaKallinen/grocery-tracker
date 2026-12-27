import { useSlidingHighlight } from '../../hooks/useSlidingHighlight'

interface ChipOption<T extends string> {
  value: T
  label: string
}

interface ChipGroupProps<T extends string> {
  label: string
  options: readonly ChipOption<T>[]
  value: T
  onChange: (value: T) => void
  /** chips: separate pills · segmented: one track, like a two-way switch */
  variant?: 'chips' | 'segmented'
}

/** A single-choice set of pills. Generic, so `value` keeps its exact string union type. */
export function ChipGroup<T extends string>({ label, options, value, onChange, variant = 'chips' }: ChipGroupProps<T>) {
  const { containerRef, style } = useSlidingHighlight<HTMLDivElement>(value)

  return (
    <div className={variant === 'segmented' ? 'chip-group is-segmented' : 'chip-group'} role="radiogroup" aria-label={label} ref={containerRef}>
      <span className="chip-highlight" style={style} aria-hidden="true" />
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          data-active={option.value === value}
          className="chip"
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
