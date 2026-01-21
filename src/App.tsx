import type { RefObject } from 'react'

import type { AppTab } from '@/components/app/LeftPanel'

import { useRef, useState } from 'react'
import { PanelGroup, PanelResizeHandle } from 'react-resizable-panels'

import { AddPanelButton } from '@/components/app/AddPanelButton'
import { FloatingWidgetsLayer } from '@/components/app/FloatingWidgetsLayer'
import { LeftPanel } from '@/components/app/LeftPanel'
import { RightPanel } from '@/components/app/RightPanel'
import { ViewportPanel } from '@/components/app/ViewportPanel'
import { RobotViewer } from '@/components/viewer/RobotViewer'

function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('control')
  const uiLayerRef = useRef<HTMLDivElement | null>(null)
  const viewportRef = useRef<HTMLDivElement | null>(null)

  return (
    <div className="relative h-full w-full overflow-hidden text-neutral-900 dark:text-neutral-50">
      <div className="absolute inset-0">
        <RobotViewer eventSource={viewportRef as RefObject<HTMLElement | null>} />
      </div>

      <div ref={uiLayerRef} className="relative h-full w-full p-3">
        <PanelGroup direction="horizontal" className="h-full w-full gap-3">
          <LeftPanel activeTab={activeTab} onTabChange={setActiveTab} />

          <PanelResizeHandle className="w-2 rounded-full bg-neutral-200/60 dark:bg-neutral-800/70 hover:bg-neutral-300/80 dark:hover:bg-neutral-700/80" />

          <ViewportPanel viewportRef={viewportRef} />

          <PanelResizeHandle className="w-2 rounded-full bg-neutral-200/60 dark:bg-neutral-800/70 hover:bg-neutral-300/80 dark:hover:bg-neutral-700/80" />

          <RightPanel />
        </PanelGroup>

        <FloatingWidgetsLayer containerRef={uiLayerRef} viewportRef={viewportRef} />
        <AddPanelButton />
      </div>
    </div>
  )
}

export default App
