import { JOINT_CONFIGS } from '@/constants/robot'
import { useCalibrationWizardStore } from '@/stores/calibrationWizardStore'
import { useRobotStore } from '@/stores/robotStore'
import { SPECIAL_JOINTS } from '@/types/calibrationWizard'

export function SpecialJointsStep() {
  const rawPositions = useRobotStore(state => state.rawPositions)
  const connectionStatus = useRobotStore(state => state.connectionStatus)
  const getActiveProfile = useRobotStore(state => state.getActiveProfile)

  const pendingCalibration = useCalibrationWizardStore(state => state.pendingCalibration)
  const setSpecialJointZero = useCalibrationWizardStore(state => state.setSpecialJointZero)
  const setSpecialJointMin = useCalibrationWizardStore(state => state.setSpecialJointMin)
  const setSpecialJointMax = useCalibrationWizardStore(state => state.setSpecialJointMax)
  const setWrapAroundEnabled = useCalibrationWizardStore(state => state.setWrapAroundEnabled)

  const profile = getActiveProfile()
  const isConnected = connectionStatus === 'connected'

  // Filter to only special joints
  const specialJointConfigs = JOINT_CONFIGS.filter(c => SPECIAL_JOINTS.includes(c.name))

  return (
    <div className="space-y-4">
      {/* Instructions */}
      <div className="rounded-lg bg-neutral-800/50 p-3">
        <p className="text-sm text-neutral-300">
          Configure
          {' '}
          <span className="text-amber-400">Wrist Roll</span>
          {' '}
          and
          {' '}
          <span className="text-amber-400">Gripper</span>
          {' '}
          manually.
        </p>
      </div>

      {/* Special joints */}
      <div className="space-y-4">
        {specialJointConfigs.map((config) => {
          const motorId = profile
            ? Object.entries(profile.motorMapping).find(([, j]) => j === config.name)?.[0]
            : undefined
          const rawPosition = motorId ? rawPositions[Number.parseInt(motorId)] : undefined
          const cal = pendingCalibration[config.name]

          return (
            <div
              key={config.name}
              className="rounded-lg border border-neutral-700 bg-neutral-800/50 p-4"
            >
              {/* Header */}
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-medium text-white">{config.displayName}</h3>
                <div className="text-xs text-neutral-400">
                  Current:
                  {' '}
                  <span className="font-mono text-white">{rawPosition ?? '---'}</span>
                </div>
              </div>

              {/* Zero, Min, Max settings */}
              <div className="space-y-2">
                {/* Zero */}
                <div className="flex items-center justify-between rounded-lg bg-neutral-900/50 p-2">
                  <div className="text-xs text-neutral-400">
                    Zero:
                    {' '}
                    <span className={`font-mono ${cal?.zeroOffset !== undefined ? 'text-green-400' : 'text-neutral-500'}`}>
                      {cal?.zeroOffset ?? '---'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSpecialJointZero(config.name)}
                    disabled={!isConnected || rawPosition === undefined}
                    className="rounded px-2 py-1 text-[10px] font-medium text-neutral-300 transition-colors hover:bg-neutral-700 disabled:cursor-not-allowed disabled:text-neutral-600"
                  >
                    Set Current
                  </button>
                </div>

                {/* Min */}
                <div className="flex items-center justify-between rounded-lg bg-neutral-900/50 p-2">
                  <div className="text-xs text-neutral-400">
                    Min:
                    {' '}
                    <span className={`font-mono ${cal?.minLimit !== undefined ? 'text-green-400' : 'text-neutral-500'}`}>
                      {cal?.minLimit ?? '---'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSpecialJointMin(config.name)}
                    disabled={!isConnected || rawPosition === undefined}
                    className="rounded px-2 py-1 text-[10px] font-medium text-neutral-300 transition-colors hover:bg-neutral-700 disabled:cursor-not-allowed disabled:text-neutral-600"
                  >
                    Set Current
                  </button>
                </div>

                {/* Max */}
                <div className="flex items-center justify-between rounded-lg bg-neutral-900/50 p-2">
                  <div className="text-xs text-neutral-400">
                    Max:
                    {' '}
                    <span className={`font-mono ${cal?.maxLimit !== undefined ? 'text-green-400' : 'text-neutral-500'}`}>
                      {cal?.maxLimit ?? '---'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSpecialJointMax(config.name)}
                    disabled={!isConnected || rawPosition === undefined}
                    className="rounded px-2 py-1 text-[10px] font-medium text-neutral-300 transition-colors hover:bg-neutral-700 disabled:cursor-not-allowed disabled:text-neutral-600"
                  >
                    Set Current
                  </button>
                </div>
              </div>

              {/* Wrap-around toggle (only for wrist_roll) */}
              {config.name === 'wrist_roll' && (
                <div className="mt-3 flex items-center justify-between border-t border-neutral-700 pt-3">
                  <div>
                    <div className="text-xs font-medium text-neutral-300">Wrap-Around Mode</div>
                    <div className="text-[10px] text-neutral-500">Enable for continuous rotation</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setWrapAroundEnabled(config.name, !cal?.wrapAround?.enabled)}
                    className={`relative h-5 w-9 rounded-full transition-colors ${
                      cal?.wrapAround?.enabled
                        ? 'bg-green-600'
                        : 'bg-neutral-600'
                    }`}
                  >
                    <span
                      className={`absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white transition-transform ${
                        cal?.wrapAround?.enabled ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              )}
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

      {/* Help */}
      <div className="rounded-lg border border-neutral-700 bg-neutral-800/30 p-3">
        <p className="text-xs text-neutral-400">
          <span className="font-medium text-neutral-300">Tip:</span>
          {' '}
          Move each joint to its desired position and click &quot;Set Current&quot; to record the value.
        </p>
      </div>
    </div>
  )
}
