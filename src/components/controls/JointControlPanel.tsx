import type { HTMLAttributes } from 'react'

import type { JointName } from '@/types/robot'

import { useCallback } from 'react'

import { Button, Card } from '@/components/foundation'
import { JOINT_CONFIGS } from '@/constants/robot'
import { useWebSocket } from '@/hooks/useWebSocket'
import { useRobotStore } from '@/stores/robotStore'
import { cn } from '@/utils/cn'

import { JointSlider } from './JointSlider'
import { ModeSwitch } from './ModeSwitch'
import { SpeedSlider } from './SpeedSlider'

type JointControlPanelProps = HTMLAttributes<HTMLDivElement>

export function JointControlPanel({ className, ...props }: JointControlPanelProps) {
  const joints = useRobotStore(state => state.joints)
  const targetPositions = useRobotStore(state => state.targetPositions)
  const mode = useRobotStore(state => state.mode)
  const connectionStatus = useRobotStore(state => state.connectionStatus)
  const setTargetPosition = useRobotStore(state => state.setTargetPosition)

  const { setJointPosition } = useWebSocket()

  const isConnected = connectionStatus === 'connected'
  const isControlMode = mode === 'control'

  const handlePositionChange = useCallback(
    (joint: JointName, position: number) => {
      setTargetPosition(joint, position)
      setJointPosition(joint, position)
    },
    [setTargetPosition, setJointPosition],
  )

  return (
    <Card className={cn('p-4 space-y-4', className)} variant="panel" {...props}>
      <ModeSwitch />
      {/* Mode description */}
      <div className="text-xs text-neutral-500">
        {isControlMode
          ? (
              <span className="text-amber-300">
                Control mode: Drag sliders to move the robot
              </span>
            )
          : (
              <span className="text-primary-300">
                Read-only mode: Displaying live robot positions
              </span>
            )}
      </div>

      {/* Speed slider */}
      <SpeedSlider />

      {/* Joint sliders */}
      <div className="space-y-4">
        {JOINT_CONFIGS.map(config => (
          <JointSlider
            key={config.name}
            config={config}
            currentState={joints[config.name]}
            targetPosition={targetPositions[config.name]}
            isControlMode={isControlMode}
            disabled={!isConnected}
            onPositionChange={handlePositionChange}
          />
        ))}
      </div>

      {/* Reset button */}
      {isControlMode && (
        <Button
          onClick={() => {
            JOINT_CONFIGS.forEach((config) => {
              handlePositionChange(config.name, 0)
            })
          }}
          disabled={!isConnected}
          block
          variant="secondary"
        >
          Reset All Joints to Zero
        </Button>
      )}
    </Card>
  )
}
