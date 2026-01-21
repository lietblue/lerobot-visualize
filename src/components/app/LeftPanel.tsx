import { Panel } from 'react-resizable-panels'

import { CalibrationPanel } from '@/components/calibration/CalibrationPanel'
import { ConnectionPanel } from '@/components/connection/ConnectionPanel'
import { JointControlPanel } from '@/components/controls/JointControlPanel'
import { Button, Card, SelectTab } from '@/components/foundation'

export type AppTab = 'control' | 'calibration'

interface LeftPanelProps {
  activeTab: AppTab
  onTabChange: (value: AppTab) => void
}

export function LeftPanel({ activeTab, onTabChange }: LeftPanelProps) {
  return (
    <Panel defaultSize={16} minSize={16}>
      <div className="h-full w-full rounded-xl bg-neutral-50/80 text-neutral-900 shadow-2xl backdrop-blur-md dark:bg-neutral-950/80 dark:text-neutral-50">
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
            onValueChange={value => onTabChange(value as AppTab)}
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
  )
}
