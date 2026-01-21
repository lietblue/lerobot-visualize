import { Panel } from 'react-resizable-panels'

import { Button, Card } from '@/components/foundation'

export function RightPanel() {
  return (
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
  )
}
