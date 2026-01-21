import type { ControlMode, JointName } from '@/types/robot'

import { Button, Card } from '@/components/foundation'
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
    <div className="flex items-center gap-2">
      <span className="text-xs text-neutral-400">Mode:</span>
      <Card variant="subtle" className="flex gap-1 p-1">
        <Button
          onClick={() => handleModeChange('readonly')}
          disabled={!isConnected}
          size="sm"
          variant="secondary-muted"
          toggled={mode === 'readonly'}
        >
          Read-only
        </Button>
        <Button
          onClick={() => handleModeChange('control')}
          disabled={!isConnected}
          size="sm"
          variant="secondary-muted"
          toggled={mode === 'control'}
        >
          Control
        </Button>
      </Card>
    </div>
  )
}
