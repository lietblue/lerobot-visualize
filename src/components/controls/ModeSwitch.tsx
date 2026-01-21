import type { ControlMode, JointName } from '@/types/robot'

import { SelectTab } from '@/components/foundation/SelectTab'
import { useRobotStore } from '@/stores/robotStore'
import { JOINT_NAMES } from '@/types/robot'

export function ModeSwitch() {
  const mode = useRobotStore(state => state.mode)
  const setMode = useRobotStore(state => state.setMode)
  const connectionStatus = useRobotStore(state => state.connectionStatus)
  const setAllTargetPositions = useRobotStore(state => state.setAllTargetPositions)

  const isConnected = connectionStatus === 'connected'

  const handleModeChange = (newMode: ControlMode) => {
    if (!isConnected)
      return

    // When switching to control mode, sync target positions with current joint positions
    // Use getState() to ensure we get the absolute latest joint values
    if (newMode === 'control' && mode === 'readonly') {
      const latestJoints = useRobotStore.getState().joints
      console.log('[ModeSwitch] Switching to control mode')
      console.log('[ModeSwitch] latestJoints:', latestJoints)

      const currentPositions: Record<JointName, number> = {} as Record<JointName, number>
      for (const jointName of JOINT_NAMES) {
        currentPositions[jointName] = latestJoints[jointName]?.position ?? 0
      }
      console.log('[ModeSwitch] Setting targetPositions to:', currentPositions)
      setAllTargetPositions(currentPositions)
    }

    setMode(newMode)
  }

  return (
    <SelectTab
      value={mode}
      onValueChange={value => handleModeChange(value as ControlMode)}
      disabled={!isConnected}
      size="sm"
      options={[
        { label: 'Read-only', value: 'readonly' },
        { label: 'Control', value: 'control' },
      ]}
    />
  )
}
