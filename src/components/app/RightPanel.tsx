import { Panel } from 'react-resizable-panels'

import { CalibrationPanel } from '@/components/calibration/CalibrationPanel'
import { JointControlPanel } from '@/components/controls/JointControlPanel'
import { Button, SelectTab } from '@/components/foundation'
import { JoyConMotionPanel } from '@/components/motion/JoyConMotionPanel'
import { DEFAULT_ARM_ENTITY_ID, findEntityById } from '@/constants/robotEntities'
import { RobotArmPanel } from '@/features/panels/RobotArmPanel'
import { useRobotStore } from '@/stores/robotStore'

interface RightPanelProps {
  activeTab: AppTab
  onTabChange: (value: AppTab) => void
}

export type AppTab = 'control' | 'calibration'

export function RightPanel({ activeTab, onTabChange }: RightPanelProps) {
  const selectedEntityId = useRobotStore(state => state.selectedEntityId)
  const selectedEntityKind = useRobotStore(state => state.selectedEntityKind)
  const robotEntities = useRobotStore(state => state.robotEntities)
  const selectedEntity = selectedEntityId ? findEntityById(robotEntities, selectedEntityId) : undefined

  return (
    <Panel defaultSize={16} minSize={16}>
      <div className="h-full w-full rounded-xl bg-neutral-50/80 text-neutral-900 shadow-2xl backdrop-blur-md dark:bg-neutral-950/80 dark:text-neutral-50">
        <div className="h-full flex flex-col gap-4 p-4">
          <div className="min-h-0 flex-1 overflow-y-auto pr-1 space-y-4">
            {selectedEntity
              ? (
                  <>
                    <div className="divide-y divide-neutral-800/60">
                      <div className="py-4 first:pt-0">
                        {selectedEntityId === DEFAULT_ARM_ENTITY_ID
                          ? (
                              <RobotArmPanel name={selectedEntity.name}>
                                <SelectTab
                                  value={activeTab}
                                  onValueChange={value => onTabChange(value as AppTab)}
                                  options={[
                                    { label: 'Control', value: 'control' },
                                    { label: 'Calibration', value: 'calibration' },
                                  ]}
                                />
                                {activeTab === 'control'
                                  ? <JointControlPanel />
                                  : <CalibrationPanel />}
                              </RobotArmPanel>
                            )
                          : selectedEntityKind === 'motion-input'
                            ? (
                                <JoyConMotionPanel name={selectedEntity.name} entityId={selectedEntity.id} />
                              )
                          : (
                              <div className="p-2 text-sm text-neutral-500 space-y-3 dark:text-neutral-400">
                                <div className="text-base text-neutral-900 font-semibold dark:text-neutral-50">
                                  {selectedEntity.name}
                                </div>
                                <div>
                                  Properties, configuration, and connections for this item will appear here.
                                </div>
                                <Button variant="secondary-muted" block>Open configuration</Button>
                              </div>
                            )}
                      </div>

                      {selectedEntityKind === 'robot' && (
                        <div className="py-4 space-y-2">
                          <div className="text-sm font-semibold">Robot Status</div>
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
                        </div>
                      )}
                    </div>
                  </>
                )
              : (
                  <div className="text-sm text-neutral-500 dark:text-neutral-400">
                    Select a robot, part, sensor, or input to view properties and controls.
                  </div>
                )}
          </div>
        </div>
      </div>
    </Panel>
  )
}
