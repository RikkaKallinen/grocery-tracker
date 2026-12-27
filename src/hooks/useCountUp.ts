import { useEffect, useRef, useState, type RefObject } from 'react'
import { useInView } from './useInView'
import { useReducedMotion } from './useReducedMotion'

const DURATION_MS = 700

/**
 * Animates from the last shown value to `target` once the element is in view.
 * With reduced motion it jumps straight to the target.
 */
export function useCountUp(target: number, ref: RefObject<Element | null>): number {
  const inView = useInView(ref)
  const reducedMotion = useReducedMotion()
  const [shown, setShown] = useState(0)
  const shownRef = useRef(0)

  useEffect(() => {
    if (!inView) return
    if (reducedMotion) {
      // The hook returns `target` directly in this case; just remember where we are.
      shownRef.current = target
      return
    }
    const from = shownRef.current
    const start = performance.now()
    let frame = 0

    function tick(now: number) {
      const t = Math.min(1, (now - start) / DURATION_MS)
      const eased = 1 - (1 - t) ** 3
      const value = Math.round(from + (target - from) * eased)
      shownRef.current = value
      setShown(value)
      if (t < 1) frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [target, inView, reducedMotion])

  return reducedMotion ? target : shown
}
