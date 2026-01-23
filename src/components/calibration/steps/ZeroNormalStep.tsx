import { JOINT_CONFIGS } from '@/constants/robot'
import { useCalibrationWizardStore } from '@/stores/calibrationWizardStore'
import { useRobotStore } from '@/stores/robotStore'
import { NORMAL_JOINTS } from '@/types/calibrationWizard'

export function ZeroNormalStep() {
  const rawPositions = useRobotStore(state => state.rawPositions)
  const connectionStatus = useRobotStore(state => state.connectionStatus)
  const getActiveProfile = useRobotStore(state => state.getActiveProfile)

  const setJointZero = useCalibrationWizardStore(state => state.setJointZero)
  const pendingCalibration = useCalibrationWizardStore(state => state.pendingCalibration)

  const profile = getActiveProfile()
  const isConnected = connectionStatus === 'connected'

  // Filter to only normal joints
  const normalJointConfigs = JOINT_CONFIGS.filter(c => NORMAL_JOINTS.includes(c.name))

  return (
    <div className="space-y-4">
      {/* Instructions */}
      <div className="rounded-lg bg-neutral-800/50 p-3">
        <p className="text-sm text-neutral-300">
          Move each joint to match the
          {' '}
          <span className="text-green-400">green ghost</span>
          {' '}
          position, then click confirm.
        </p>
      </div>

      {/* Joint list */}
      <div className="space-y-2">
        {normalJointConfigs.map((config) => {
          const motorId = profile
            ? Object.entries(profile.motorMapping).find(([, j]) => j === config.name)?.[0]
            : undefined
          const rawPosition = motorId ? rawPositions[Number.parseInt(motorId)] : undefined
          const hasZero = pendingCalibration[config.name]?.zeroOffset !== undefined
          const zeroValue = pendingCalibration[config.name]?.zeroOffset

          return (
            <div
              key={config.name}
              className="flex items-center justify-between rounded-lg bg-neutral-800 p-3"
            >
              <div className="flex items-center gap-3">
                <div className={`h-2 w-2 rounded-full ${hasZero ? 'bg-green-500' : 'bg-neutral-500'}`} />
                <div>
                  <div className="text-sm font-medium text-white">{config.displayName}</div>
                  <div className="text-xs text-neutral-400">
                    Raw:
                    {' '}
                    <span className="font-mono">{rawPosition ?? '---'}</span>
                    {hasZero && (
                      <>
                        {' · Zero: '}
                        <span className="font-mono text-green-400">{zeroValue}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setJointZero(config.name)}
                disabled={!isConnected || rawPosition === undefined}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  hasZero
                    ? 'bg-green-600/30 text-green-400 hover:bg-green-600/50'
                    : 'bg-neutral-700 text-white hover:bg-neutral-600'
                } disabled:cursor-not-allowed disabled:bg-neutral-800 disabled:text-neutral-600`}
              >
                {hasZero ? '✓ Update' : 'Confirm'}
              </button>
            </div>
          )
        })}
      </div>

      {/* Status */}
      {!isConnected && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3">
          <p className="text-xs text-red-400">Robot not connected</p>
        </div>
      )}

      {/* Summary */}
      <div className="text-center text-xs text-neutral-500">
        {normalJointConfigs.filter(c => pendingCalibration[c.name]?.zeroOffset !== undefined).length}
        {' '}
        /
        {' '}
        {normalJointConfigs.length}
        {' '}
        joints configured
      </div>
    </div>
  )
}
