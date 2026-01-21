import { Panel } from 'react-resizable-panels'

import { Card, SelectTab } from '@/components/foundation'
import { ROBOT_LIST } from '@/constants/robots'
import { useRobotStore } from '@/stores/robotStore'
import { cn } from '@/utils/cn'

export type AppTab = 'control' | 'calibration'

interface LeftPanelProps {
  activeTab: AppTab
  onTabChange: (value: AppTab) => void
}

export function LeftPanel({ activeTab, onTabChange }: LeftPanelProps) {
  const selectedRobotId = useRobotStore(state => state.selectedRobotId)
  const selectedFromScene = useRobotStore(state => state.selectedFromScene)

  return (
    <Panel defaultSize={16} minSize={16}>
      <div className="h-full w-full rounded-xl bg-neutral-50/80 text-neutral-900 shadow-2xl backdrop-blur-md dark:bg-neutral-950/80 dark:text-neutral-50">
        <div className="h-full flex flex-col gap-4 overflow-hidden p-4">
          <div className="border-b border-neutral-200/70 pb-3 dark:border-neutral-800/80">
            <h1 className="text-xl font-semibold">SO-ARM101</h1>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">Robot Arm Control</p>
          </div>

          <Card variant="subtle" className="p-3 space-y-3">
            <div className="text-xs text-neutral-400 tracking-[0.2em] uppercase dark:text-neutral-500">
              Robots
            </div>
            <div className="space-y-2">
              {ROBOT_LIST.map((robot) => {
                const isSelected = selectedFromScene && selectedRobotId === robot.id
                return (
                  <div
                    key={robot.id}
                    className={cn(
                      'flex items-center justify-between rounded-lg border border-neutral-200/70 bg-white/70 px-3 py-2 text-sm shadow-sm dark:border-neutral-800/70 dark:bg-neutral-900/60',
                      isSelected ? 'ring-2 ring-amber-400/40' : '',
                    )}
                  >
                    <div>
                      <div className="text-neutral-900 font-medium dark:text-neutral-100">{robot.name}</div>
                      <div className="text-xs text-neutral-500 dark:text-neutral-400">
                        {isSelected ? 'Selected in scene' : 'Select in scene'}
                      </div>
                    </div>
                    <span
                      className={cn(
                        'rounded-full px-2 py-0.5 text-[10px] uppercase tracking-wide',
                        robot.status === 'online'
                          ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-300'
                          : 'bg-neutral-400/20 text-neutral-500 dark:text-neutral-400',
                      )}
                    >
                      {robot.status}
                    </span>
                  </div>
                )
              })}
            </div>
          </Card>

          <SelectTab
            value={activeTab}
            onValueChange={value => onTabChange(value as AppTab)}
            options={[
              { label: 'Control', value: 'control' },
              { label: 'Calibration', value: 'calibration' },
            ]}
          />

          <div className="min-h-0 flex-1 overflow-y-auto pr-1">
            <Card variant="subtle" className="p-4 text-sm text-neutral-500 dark:text-neutral-400">
              Select a robot in the scene to view connection, joint, and calibration controls.
            </Card>
          </div>
        </div>
      </div>
    </Panel>
  )
}
