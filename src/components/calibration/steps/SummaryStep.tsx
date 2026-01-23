import type { JointName } from '@/types/robot'

import { JOINT_CONFIGS } from '@/constants/robot'
import { useCalibrationWizardStore } from '@/stores/calibrationWizardStore'

interface SummaryStepProps {
  onComplete: () => void
}

export function SummaryStep({ onComplete }: SummaryStepProps) {
  const pendingCalibration = useCalibrationWizardStore(state => state.pendingCalibration)

  // Count completed joints
  const completedJoints = JOINT_CONFIGS.filter((config) => {
    const cal = pendingCalibration[config.name]
    return cal?.zeroOffset !== undefined
  }).length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-500/20">
          <svg className="h-8 w-8 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-xl font-semibold text-white">Review & Save</h2>
        <p className="mt-2 text-sm text-neutral-400">
          Review your calibration settings before saving.
        </p>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-lg bg-neutral-800 p-4 text-center">
          <div className="text-2xl font-bold text-green-400">{completedJoints}</div>
          <div className="text-xs text-neutral-400">Joints Calibrated</div>
        </div>
        <div className="rounded-lg bg-neutral-800 p-4 text-center">
          <div className="text-2xl font-bold text-white">{JOINT_CONFIGS.length}</div>
          <div className="text-xs text-neutral-400">Total Joints</div>
        </div>
      </div>

      {/* Calibration details */}
      <div className="rounded-lg bg-neutral-800 p-4">
        <div className="mb-3 text-sm font-medium text-white">Calibration Summary</div>
        <div className="space-y-3">
          {JOINT_CONFIGS.map((config) => {
            const cal = pendingCalibration[config.name as JointName]
            const hasZero = cal?.zeroOffset !== undefined
            const hasMin = cal?.minLimit !== undefined
            const hasMax = cal?.maxLimit !== undefined

            return (
              <div key={config.name} className="rounded-lg bg-neutral-700/50 p-3">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-white">{config.displayName}</span>
                  {hasZero ? (
                    <span className="flex items-center gap-1 text-xs text-green-400">
                      <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      Calibrated
                    </span>
                  ) : (
                    <span className="text-xs text-neutral-500">Not calibrated</span>
                  )}
                </div>
                {hasZero && (
                  <div className="mt-2 grid grid-cols-4 gap-2 text-xs">
                    <div>
                      <span className="text-neutral-500">Zero:</span>
                      <span className="ml-1 font-mono text-white">{cal.zeroOffset}</span>
                    </div>
                    <div>
                      <span className="text-neutral-500">Min:</span>
                      <span className={`ml-1 font-mono ${hasMin ? 'text-blue-400' : 'text-neutral-500'}`}>
                        {hasMin ? cal.minLimit : '---'}
                      </span>
                    </div>
                    <div>
                      <span className="text-neutral-500">Max:</span>
                      <span className={`ml-1 font-mono ${hasMax ? 'text-orange-400' : 'text-neutral-500'}`}>
                        {hasMax ? cal.maxLimit : '---'}
                      </span>
                    </div>
                    <div>
                      <span className="text-neutral-500">Dir:</span>
                      <span className={`ml-1 ${cal.direction === -1 ? 'text-purple-400' : 'text-green-400'}`}>
                        {cal.direction === -1 ? '-1' : '+1'}
                      </span>
                      {cal.wrapAround?.enabled && (
                        <span className="ml-1 text-cyan-400">↻</span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Warning if not all joints calibrated */}
      {completedJoints < JOINT_CONFIGS.length && (
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-4">
          <div className="flex gap-3">
            <svg className="h-5 w-5 shrink-0 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <div className="text-sm">
              <p className="font-medium text-amber-400">Incomplete Calibration</p>
              <p className="mt-1 text-amber-200/80">
                {JOINT_CONFIGS.length - completedJoints}
                {' '}
                joint(s) have not been calibrated. You can still save, but uncalibrated joints will use default values.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Save button */}
      <button
        type="button"
        onClick={onComplete}
        className="w-full rounded-lg bg-green-600 px-4 py-3 font-medium text-white transition-colors hover:bg-green-500"
      >
        Save Calibration
      </button>
    </div>
  )
}
