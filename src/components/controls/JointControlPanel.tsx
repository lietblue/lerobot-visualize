import type { JointName } from '@/types/robot'

import { useCallback } from 'react'

import { JOINT_CONFIGS } from '@/constants/robot'
import { useWebSocket } from '@/hooks/useWebSocket'
import { useRobotStore } from '@/stores/robotStore'

import { JointSlider } from './JointSlider'
import { ModeSwitch } from './ModeSwitch'
import { SpeedSlider } from './SpeedSlider'

export function JointControlPanel() {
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
    <div className="rounded-lg bg-neutral-800 p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg text-white font-semibold">Joint Control</h2>
        <ModeSwitch />
      </div>

      {/* Mode description */}
      <div className="text-xs text-neutral-500">
        {isControlMode
          ? (
              <span className="text-orange-400">
                Control mode: Drag sliders to move the robot
              </span>
            )
          : (
              <span className="text-blue-400">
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
        <button
          onClick={() => {
            JOINT_CONFIGS.forEach((config) => {
              handlePositionChange(config.name, 0)
            })
          }}
          disabled={!isConnected}
          className="w-full rounded-md bg-neutral-700 px-4 py-2 text-sm text-white transition-colors disabled:cursor-not-allowed hover:bg-neutral-600 disabled:opacity-50"
        >
          Reset All Joints to Zero
        </button>
      )}
    </div>
  )
}
