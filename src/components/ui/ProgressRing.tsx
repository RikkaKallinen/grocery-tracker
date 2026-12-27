import { useRef, type CSSProperties, type ReactNode } from 'react'
import { useInView } from '../../hooks/useInView'

interface ProgressRingProps {
  /** 0–100; values above 100 are drawn as a full ring. */
  percent: number
  label: string
  children?: ReactNode
}

/**
 * The ring is a conic-gradient driven by --ring-progress. Because that property
 * is registered with @property (tokens.css), CSS can transition it smoothly.
 */
export function ProgressRing({ percent, label, children }: ProgressRingProps) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref)
  const clamped = Math.max(0, Math.min(100, percent))
  // Custom properties aren't in React's CSSProperties type, hence the cast.
  const style = { '--ring-progress': inView ? clamped : 0 } as CSSProperties

  return (
    <div
      ref={ref}
      className="ring"
      style={style}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped)}
    >
      <div className="ring-inner">{children}</div>
    </div>
  )
}
