import type { PointerEvent as ReactPointerEvent, RefObject } from 'react'

import { useRef, useState } from 'react'

import { useViewportBounds } from '@/hooks/useViewportBounds'

interface FloatingWidget {
  id: string
  title: string
  x: number
  y: number
  w: number
  h: number
}

interface FloatingWidgetsLayerProps {
  containerRef: RefObject<HTMLElement | null>
  viewportRef: RefObject<HTMLElement | null>
}

const initialWidgets: FloatingWidget[] = [
  { id: 'cam-1', title: 'Wrist Cam', x: 24, y: 24, w: 220, h: 140 },
  { id: 'cam-2', title: 'Overhead Cam', x: 280, y: 24, w: 240, h: 160 },
  { id: 'input-1', title: 'Joycon/VR', x: 24, y: 190, w: 220, h: 120 },
]

export function FloatingWidgetsLayer({ containerRef, viewportRef }: FloatingWidgetsLayerProps) {
  const [widgets, setWidgets] = useState<FloatingWidget[]>(initialWidgets)
  const viewportBounds = useViewportBounds(containerRef, viewportRef)
  const dragState = useRef<{ id: string | null, offsetX: number, offsetY: number }>({
    id: null,
    offsetX: 0,
    offsetY: 0,
  })

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>, id: string) => {
    const target = event.currentTarget
    const rect = target.getBoundingClientRect()
    dragState.current = {
      id,
      offsetX: event.clientX - rect.left,
      offsetY: event.clientY - rect.top,
    }
    target.setPointerCapture(event.pointerId)
  }

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>, id: string) => {
    if (dragState.current.id !== id)
      return

    const container = containerRef.current
    if (!container || !viewportBounds)
      return

    const containerRect = container.getBoundingClientRect()
    const viewportLeft = containerRect.left + viewportBounds.left
    const viewportTop = containerRect.top + viewportBounds.top
    const nextX = event.clientX - viewportLeft - dragState.current.offsetX
    const nextY = event.clientY - viewportTop - dragState.current.offsetY

    setWidgets(prev => prev.map((widget) => {
      if (widget.id !== id)
        return widget

      const maxX = Math.max(0, viewportBounds.width - widget.w)
      const maxY = Math.max(0, viewportBounds.height - widget.h)
      return {
        ...widget,
        x: Math.min(Math.max(0, nextX), maxX),
        y: Math.min(Math.max(0, nextY), maxY),
      }
    }))
  }

  const handlePointerUp = (event: ReactPointerEvent<HTMLDivElement>, id: string) => {
    if (dragState.current.id !== id)
      return

    dragState.current.id = null
    event.currentTarget.releasePointerCapture(event.pointerId)
  }

  if (!viewportBounds)
    return null

  return (
    <div
      className="pointer-events-none absolute"
      style={{
        left: viewportBounds.left,
        top: viewportBounds.top,
        width: viewportBounds.width,
        height: viewportBounds.height,
      }}
    >
      {widgets.map(widget => (
        <div
          key={widget.id}
          className="pointer-events-auto absolute border border-neutral-200/70 rounded-lg bg-neutral-50/90 text-neutral-900 shadow-xl backdrop-blur-md dark:border-neutral-800/70 dark:bg-neutral-900/85 dark:text-neutral-50"
          style={{ left: widget.x, top: widget.y, width: widget.w, height: widget.h }}
          onPointerDown={event => handlePointerDown(event, widget.id)}
          onPointerMove={event => handlePointerMove(event, widget.id)}
          onPointerUp={event => handlePointerUp(event, widget.id)}
        >
          <div className="flex items-center justify-between border-b border-neutral-200/70 px-3 py-2 text-xs font-semibold tracking-[0.2em] uppercase dark:border-neutral-800/70">
            {widget.title}
            <div className="flex gap-1 text-xs text-neutral-400">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span className="h-2 w-2 rounded-full bg-amber-400" />
            </div>
          </div>
          <div className="h-[calc(100%-36px)] flex items-center justify-center text-xs text-neutral-500 dark:text-neutral-400">
            Stream slot ready
          </div>
        </div>
      ))}
    </div>
  )
}
