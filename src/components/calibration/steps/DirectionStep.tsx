import { JOINT_CONFIGS } from '@/constants/robot'
import { useCalibrationWizardStore } from '@/stores/calibrationWizardStore'

export function DirectionStep() {
  const pendingCalibration = useCalibrationWizardStore(state => state.pendingCalibration)
  const setJointDirection = useCalibrationWizardStore(state => state.setJointDirection)

  return (
    <div className="space-y-4">
      {/* Instructions */}
      <div className="rounded-lg bg-neutral-800/50 p-3">
        <p className="text-sm text-neutral-300">
          Set motor direction for each joint. Use
          {' '}
          <span className="text-green-400">+1</span>
          {' '}
          for normal or
          {' '}
          <span className="text-red-400">-1</span>
          {' '}
          to reverse.
        </p>
      </div>

      {/* Joint direction list */}
      <div className="space-y-2">
        {JOINT_CONFIGS.map((config) => {
          const direction = pendingCalibration[config.name]?.direction ?? 1

          return (
            <div
              key={config.name}
              className="flex items-center justify-between rounded-lg bg-neutral-800 p-3"
            >
              <div className="text-sm font-medium text-white">
                {config.displayName}
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setJointDirection(config.name, 1)}
                  className={`rounded-l-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    direction === 1
                      ? 'bg-green-600 text-white'
                      : 'bg-neutral-700 text-neutral-400 hover:bg-neutral-600 hover:text-white'
                  }`}
                >
                  +1
                </button>
                <button
                  type="button"
                  onClick={() => setJointDirection(config.name, -1)}
                  className={`rounded-r-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    direction === -1
                      ? 'bg-red-600 text-white'
                      : 'bg-neutral-700 text-neutral-400 hover:bg-neutral-600 hover:text-white'
                  }`}
                >
                  -1
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {/* Help text */}
      <div className="rounded-lg border border-neutral-700 bg-neutral-800/30 p-3">
        <p className="text-xs text-neutral-400">
          <span className="font-medium text-neutral-300">Tip:</span>
          {' '}
          If a joint moves opposite to expected, change its direction to -1.
        </p>
      </div>
    </div>
  )
}
