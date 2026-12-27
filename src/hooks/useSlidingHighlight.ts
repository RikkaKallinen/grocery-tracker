import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'

/**
 * Positions one absolutely-positioned highlight over whichever child has
 * data-active="true", so CSS can animate it sliding between items.
 * The container needs position: relative.
 */
export function useSlidingHighlight<T extends HTMLElement>(activeKey: string | null) {
  const containerRef = useRef<T>(null)
  const hasPositioned = useRef(false)
  const [style, setStyle] = useState<CSSProperties>({ opacity: 0 })

  useLayoutEffect(() => {
    const container = containerRef.current
    if (!container) return

    function update() {
      const active = container?.querySelector<HTMLElement>('[data-active="true"]')
      if (!active) {
        setStyle({ opacity: 0 })
        return
      }
      setStyle({
        opacity: 1,
        left: active.offsetLeft,
        top: active.offsetTop,
        width: active.offsetWidth,
        height: active.offsetHeight,
        // Don't slide in from the corner on first paint.
        transition: hasPositioned.current ? undefined : 'none',
      })
      hasPositioned.current = true
    }

    update()
    const observer = new ResizeObserver(update)
    observer.observe(container)
    for (const child of container.children) observer.observe(child)
    return () => observer.disconnect()
  }, [activeKey])

  return { containerRef, style }
}
