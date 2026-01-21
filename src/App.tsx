import type { PointerEvent as ReactPointerEvent, RefObject } from 'react'

import { useEffect, useRef, useState } from 'react'
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels'

import { CalibrationPanel } from '@/components/calibration/CalibrationPanel'
import { ConnectionPanel } from '@/components/connection/ConnectionPanel'
import { JointControlPanel } from '@/components/controls/JointControlPanel'
import { Button, Card, SelectTab } from '@/components/foundation'
import { RobotViewer } from '@/components/viewer/RobotViewer'

type Tab = 'control' | 'calibration'
interface FloatingWidget {
  id: string
  title: string
  x: number
  y: number
  w: number
  h: number
}

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('control')
  const [widgets, setWidgets] = useState<FloatingWidget[]>([
    { id: 'cam-1', title: 'Wrist Cam', x: 24, y: 24, w: 220, h: 140 },
    { id: 'cam-2', title: 'Overhead Cam', x: 280, y: 24, w: 240, h: 160 },
    { id: 'input-1', title: 'Joycon/VR', x: 24, y: 190, w: 220, h: 120 },
  ])
  const [viewportBounds, setViewportBounds] = useState<null | { left: number, top: number, width: number, height: number }>(null)
  const dragState = useRef<{ id: string | null, offsetX: number, offsetY: number }>({
    id: null,
    offsetX: 0,
    offsetY: 0,
  })
  const uiLayerRef = useRef<HTMLDivElement>(null)
  const viewportRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const viewport = viewportRef.current
    const container = uiLayerRef.current
    if (!viewport || !container)
      return

    const updateBounds = () => {
      const viewportRect = viewport.getBoundingClientRect()
      const containerRect = container.getBoundingClientRect()

      // TODO: wrap re-render helper provider to avoid this eslint disable
      // eslint-disable-next-line react-hooks-extra/no-direct-set-state-in-use-effect
      setViewportBounds({
        left: viewportRect.left - containerRect.left,
        top: viewportRect.top - containerRect.top,
        width: viewportRect.width,
        height: viewportRect.height,
      })
    }

    updateBounds()

    const observer = new ResizeObserver(updateBounds)
    observer.observe(viewport)
    window.addEventListener('resize', updateBounds)

    return () => {
      observer.disconnect()
      window.removeEventListener('resize', updateBounds)
    }
  }, [])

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

    const container = uiLayerRef.current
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

  return (
    <div className="relative h-full w-full overflow-hidden text-neutral-900 dark:text-neutral-50">
      <div className="absolute inset-0">
        <RobotViewer eventSource={viewportRef as RefObject<HTMLElement>} />
      </div>

      <div ref={uiLayerRef} className="relative h-full w-full p-3">
        <PanelGroup direction="horizontal" className="h-full w-full gap-3">
          <Panel defaultSize={22} minSize={16}>
            <div className="h-full w-full rounded-xl bg-neutral-50/85 text-neutral-900 shadow-2xl backdrop-blur-md dark:bg-neutral-900/85 dark:text-neutral-50">
              <div className="h-full flex flex-col gap-4 overflow-hidden p-4">
                <div className="border-b border-neutral-200/70 pb-3 dark:border-neutral-800/80">
                  <h1 className="text-xl font-semibold">SO-ARM101</h1>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">Robot Arm Control</p>
                </div>

                <div className="space-y-3">
                  <div className="text-xs text-neutral-400 tracking-[0.2em] uppercase dark:text-neutral-500">
                    Connections
                  </div>
                  <ConnectionPanel />
                  <Card variant="subtle" className="p-3 space-y-2">
                    <div className="text-xs text-neutral-500 dark:text-neutral-400">Transport</div>
                    <div className="flex gap-2">
                      <Button variant="secondary-muted" toggled block>WebSocket</Button>
                      <Button variant="secondary-muted" block>Web Serial (soon)</Button>
                    </div>
                  </Card>
                </div>

                <SelectTab
                  value={activeTab}
                  onValueChange={value => setActiveTab(value as Tab)}
                  options={[
                    { label: 'Control', value: 'control' },
                    { label: 'Calibration', value: 'calibration' },
                  ]}
                />

                <div className="min-h-0 flex-1 overflow-y-auto pr-1">
                  {activeTab === 'control'
                    ? (
                        <JointControlPanel />
                      )
                    : (
                        <CalibrationPanel />
                      )}
                </div>
              </div>
            </div>
          </Panel>

          <PanelResizeHandle className="w-2 rounded-full bg-neutral-200/60 dark:bg-neutral-800/70 hover:bg-neutral-300/80 dark:hover:bg-neutral-700/80" />

          <Panel id="viewport" defaultSize={56} minSize={40}>
            <div ref={viewportRef} className="h-full w-full" />
          </Panel>

          <PanelResizeHandle className="w-2 rounded-full bg-neutral-200/60 dark:bg-neutral-800/70 hover:bg-neutral-300/80 dark:hover:bg-neutral-700/80" />

          <Panel defaultSize={22} minSize={16}>
            <div className="h-full w-full rounded-xl bg-neutral-50/85 text-neutral-900 shadow-2xl backdrop-blur-md dark:bg-neutral-900/85 dark:text-neutral-50">
              <div className="h-full flex flex-col gap-4 overflow-hidden p-4">
                <div className="text-xs text-neutral-400 tracking-[0.2em] uppercase dark:text-neutral-500">
                  Robot State
                </div>
                <Card variant="subtle" className="p-3 space-y-2">
                  <div className="text-sm font-semibold">Arm Status</div>
                  <div className="flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400">
                    <span>Connection</span>
                    <span className="text-emerald-500">Active</span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400">
                    <span>Mode</span>
                    <span>Control</span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400">
                    <span>Torque</span>
                    <span>Locked</span>
                  </div>
                </Card>

                <Card variant="subtle" className="p-3 space-y-2">
                  <div className="text-sm font-semibold">Sensors & Cameras</div>
                  <div className="text-xs text-neutral-500 dark:text-neutral-400">4 feeds available</div>
                  <Button variant="secondary-muted" block>Manage feeds</Button>
                </Card>

                <Card variant="subtle" className="p-3 space-y-2">
                  <div className="text-sm font-semibold">Control Inputs</div>
                  <div className="text-xs text-neutral-500 dark:text-neutral-400">Joycon, phone, VR, and MPC</div>
                  <Button variant="secondary-muted" block>Map inputs</Button>
                </Card>
              </div>
            </div>
          </Panel>
        </PanelGroup>

        {viewportBounds && (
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
        )}

        <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center">
          <div className="pointer-events-auto flex items-center gap-2 border border-neutral-200/70 rounded-full bg-neutral-50/90 px-4 py-2 shadow-xl backdrop-blur-md dark:border-neutral-800/70 dark:bg-neutral-900/85">
            <div className="i-ph:plus-bold text-lg" aria-hidden />
            <div className="text-xs text-neutral-500 tracking-[0.2em] uppercase dark:text-neutral-400">Add Panel</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
