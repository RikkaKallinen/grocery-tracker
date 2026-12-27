import { useRef } from 'react'
import { useCountUp } from '../../hooks/useCountUp'

interface CountUpProps {
  value: number
  format: (value: number) => string
  className?: string
}

/** Screen readers get the real value; the animated digits are hidden from them. */
export function CountUp({ value, format, className }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const shown = useCountUp(value, ref)

  return (
    <span ref={ref} className={className}>
      <span aria-hidden="true">{format(shown)}</span>
      <span className="visually-hidden">{format(value)}</span>
    </span>
  )
}
