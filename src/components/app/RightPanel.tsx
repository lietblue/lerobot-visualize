import type { AppTab } from '@/components/app/LeftPanel'

import { Panel } from 'react-resizable-panels'

import { CalibrationPanel } from '@/components/calibration/CalibrationPanel'
import { JointControlPanel } from '@/components/controls/JointControlPanel'
import { Button, Card } from '@/components/foundation'
import { ROBOT_LIST } from '@/constants/robots'
import { RobotArmPanel } from '@/features/panels/RobotArmPanel'
import { useRobotStore } from '@/stores/robotStore'

interface RightPanelProps {
  activeTab: AppTab
}

export function RightPanel({ activeTab }: RightPanelProps) {
  const selectedRobotId = useRobotStore(state => state.selectedRobotId)
  const selectedFromScene = useRobotStore(state => state.selectedFromScene)
  const selectedRobot = ROBOT_LIST.find(robot => robot.id === selectedRobotId)

  return (
    <Panel defaultSize={16} minSize={16}>
      <div className="h-full w-full rounded-xl bg-neutral-50 text-neutral-900 shadow-2xl backdrop-blur-md dark:bg-neutral-950 dark:text-neutral-50">
        <div className="h-full flex flex-col gap-4 p-4">
          <div className="min-h-0 flex-1 overflow-y-auto pr-1 space-y-4">
            {selectedFromScene && selectedRobot
              ? (
                  <RobotArmPanel
                    name={selectedRobot.name}
                  >
                    {activeTab === 'control'
                      ? <JointControlPanel />
                      : <CalibrationPanel />}
                  </RobotArmPanel>
                )
              : (
                  <Card variant="subtle" className="p-4 text-sm text-neutral-500 dark:text-neutral-400">
                    Select a robot in the scene to view connection, joint, and calibration controls.
                  </Card>
                )}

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
      </div>
    </Panel>
  )
}
