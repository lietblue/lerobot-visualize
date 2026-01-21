import type { RefObject } from 'react'

import { useLayoutEffect, useState } from 'react'

interface ViewportBounds {
  left: number
  top: number
  width: number
  height: number
}

export function useViewportBounds(
  containerRef: RefObject<HTMLElement | null>,
  viewportRef: RefObject<HTMLElement | null>,
) {
  const [bounds, setBounds] = useState<ViewportBounds | null>(null)

  useLayoutEffect(() => {
    const viewport = viewportRef.current
    const container = containerRef.current
    if (!viewport || !container)
      return

    let frame = 0
    const updateBounds = () => {
      const viewportRect = viewport.getBoundingClientRect()
      const containerRect = container.getBoundingClientRect()

      setBounds({
        left: viewportRect.left - containerRect.left,
        top: viewportRect.top - containerRect.top,
        width: viewportRect.width,
        height: viewportRect.height,
      })
    }

    const scheduleUpdate = () => {
      if (frame)
        cancelAnimationFrame(frame)
      frame = requestAnimationFrame(updateBounds)
    }

    updateBounds()

    const observer = new ResizeObserver(scheduleUpdate)
    observer.observe(viewport)
    window.addEventListener('resize', scheduleUpdate)

    return () => {
      if (frame)
        cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('resize', scheduleUpdate)
    }
  }, [containerRef, viewportRef])

  return bounds
}
