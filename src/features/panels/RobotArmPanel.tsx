import type { ReactNode } from 'react'

import { ConnectionPanel } from '@/components/connection/ConnectionPanel'
import { Button, Card } from '@/components/foundation'

interface RobotArmPanelProps {
  name: string
  children?: ReactNode
}

export function RobotArmPanel({ name, children }: RobotArmPanelProps) {
  return (
    <Card
      variant="subtle"
      className="p-3 space-y-4"
    >
      <div className="flex items-center justify-between">
        <div>
          <div className="text-xs text-neutral-400 tracking-[0.2em] uppercase dark:text-neutral-500">
            Robot Arm
          </div>
          <div className="text-sm text-neutral-900 font-semibold dark:text-neutral-50">{name}</div>
        </div>
        <span className="rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] text-amber-600 tracking-wide uppercase dark:text-amber-300">
          Selected in scene
        </span>
      </div>

      <ConnectionPanel />

      <Card variant="subtle" className="p-3 space-y-2">
        <div className="text-xs text-neutral-500 dark:text-neutral-400">Transport</div>
        <div className="flex gap-2">
          <Button variant="secondary-muted" toggled block>WebSocket</Button>
          <Button variant="secondary-muted" block>Web Serial (soon)</Button>
        </div>
      </Card>

      {children}
    </Card>
  )
}
