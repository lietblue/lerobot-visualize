import type { RefObject } from 'react'

import type { AppTab } from '@/components/app/RightPanel'

import { useEffect, useRef, useState } from 'react'
import { PanelGroup, PanelResizeHandle } from 'react-resizable-panels'

import { BottomToolbar } from '@/components/app/BottomToolbar'
import { FloatingWidgetsLayer } from '@/components/app/FloatingWidgetsLayer'
import { LeftPanel } from '@/components/app/LeftPanel'
import { RightPanel } from '@/components/app/RightPanel'
import { ViewportPanel } from '@/components/app/ViewportPanel'
import { CalibrationWizard } from '@/components/calibration/CalibrationWizard'
import { RobotViewer } from '@/components/viewer/RobotViewer'
import { useRobotStore } from '@/stores/robotStore'

function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('control')
  const uiLayerRef = useRef<HTMLDivElement | null>(null)
  const viewportRef = useRef<HTMLDivElement | null>(null)
  const theme = useRobotStore(state => state.theme)

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    root.style.colorScheme = theme
  }, [theme])

  return (
    <div className="relative h-full w-full overflow-hidden text-neutral-900 dark:text-neutral-50">
      <div className="absolute inset-0">
        <RobotViewer eventSource={viewportRef as RefObject<HTMLElement | null>} />
      </div>

      <div ref={uiLayerRef} className="relative h-full w-full p-4">
        <PanelGroup direction="horizontal" className="h-full w-full">
          <LeftPanel />
          <PanelResizeHandle className="w-2 rounded-full transition-all duration-250 ease-in-out" />
          <ViewportPanel viewportRef={viewportRef} />
          <PanelResizeHandle className="w-2 rounded-full transition-all duration-250 ease-in-out" />
          <RightPanel activeTab={activeTab} onTabChange={setActiveTab} />
        </PanelGroup>

        <FloatingWidgetsLayer containerRef={uiLayerRef} viewportRef={viewportRef} />
        <BottomToolbar />
      </div>

      {/* Calibration Wizard Overlay */}
      <CalibrationWizard />
    </div>
  )
}

export default App
