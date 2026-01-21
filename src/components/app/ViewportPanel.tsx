import type { RefObject } from 'react'

import { Panel } from 'react-resizable-panels'

interface ViewportPanelProps {
  viewportRef: RefObject<HTMLDivElement | null>
}

export function ViewportPanel({ viewportRef }: ViewportPanelProps) {
  return (
    <Panel id="viewport" defaultSize={56} minSize={40}>
      <div ref={viewportRef} className="h-full w-full" />
    </Panel>
  )
}
