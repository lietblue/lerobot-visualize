import type { ReactNode } from 'react'

import { ConnectionPanel } from '@/components/connection/ConnectionPanel'

interface RobotArmPanelProps {
  name: string
  children?: ReactNode
}

export function RobotArmPanel({ name, children }: RobotArmPanelProps) {
  return (
    <div
      className="space-y-4"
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

      {children}
    </div>
  )
}
