import { useEffect } from 'react'

import { JOINT_CONFIGS } from '@/constants/robot'
import { useCalibrationWizardStore } from '@/stores/calibrationWizardStore'
import { useRobotStore } from '@/stores/robotStore'
import { NORMAL_JOINTS } from '@/types/calibrationWizard'

export function MinMaxTrackingStep() {
  const rawPositions = useRobotStore(state => state.rawPositions)
  const connectionStatus = useRobotStore(state => state.connectionStatus)
  const getActiveProfile = useRobotStore(state => state.getActiveProfile)

  const isTrackingMinMax = useCalibrationWizardStore(state => state.isTrackingMinMax)
  const trackingData = useCalibrationWizardStore(state => state.trackingData)
  const startMinMaxTracking = useCalibrationWizardStore(state => state.startMinMaxTracking)
  const stopMinMaxTracking = useCalibrationWizardStore(state => state.stopMinMaxTracking)
  const updateMinMaxFromPosition = useCalibrationWizardStore(state => state.updateMinMaxFromPosition)
  const resetMinMax = useCalibrationWizardStore(state => state.resetMinMax)
  const resetAllMinMax = useCalibrationWizardStore(state => state.resetAllMinMax)
  const confirmMinMax = useCalibrationWizardStore(state => state.confirmMinMax)

  const profile = getActiveProfile()
  const isConnected = connectionStatus === 'connected'

  // Filter to only normal joints
  const normalJointConfigs = JOINT_CONFIGS.filter(c => NORMAL_JOINTS.includes(c.name))

  // Update min/max tracking in real-time
  useEffect(() => {
    if (!isTrackingMinMax || !profile)
      return

    normalJointConfigs.forEach((config) => {
      const motorId = Object.entries(profile.motorMapping).find(
        ([, j]) => j === config.name,
      )?.[0]
      if (!motorId)
        return

      const rawPosition = rawPositions[Number.parseInt(motorId)]
      if (rawPosition !== undefined) {
        updateMinMaxFromPosition(config.name, rawPosition)
      }
    })
  }, [rawPositions, isTrackingMinMax, profile, normalJointConfigs, updateMinMaxFromPosition])

  // Check if all joints have tracking data
  const allJointsTracked = normalJointConfigs.every((config) => {
    const data = trackingData[config.name]
    return data && data.min !== null && data.max !== null
  })

  return (
    <div className="space-y-4">
      {/* Instructions */}
      <div className="rounded-lg bg-neutral-800/50 p-3">
        <p className="text-sm text-neutral-300">
          {isTrackingMinMax
            ? (
                <>
                  <span className="text-green-400">Recording active.</span>
                  {' '}
                  Move the arm freely to record limits.
                </>
              )
            : 'Press Start to begin recording min/max positions.'}
        </p>
      </div>

      {/* Tracking toggle */}
      <div className="flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={isTrackingMinMax ? stopMinMaxTracking : startMinMaxTracking}
          disabled={!isConnected}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
            isTrackingMinMax
              ? 'bg-red-600/80 text-white hover:bg-red-500'
              : 'bg-green-600 text-white hover:bg-green-500'
          } disabled:cursor-not-allowed disabled:bg-neutral-700 disabled:text-neutral-500`}
        >
          {isTrackingMinMax
            ? (
                <>
                  <span className="h-2 w-2 animate-pulse rounded-full bg-red-300" />
                  Pause
                </>
              )
            : (
                <>
                  <span className="h-2 w-2 rounded-full bg-green-300" />
                  Start Recording
                </>
              )}
        </button>
      </div>

      {/* Joint tracking list */}
      <div className="space-y-3">
        {normalJointConfigs.map((config) => {
          const motorId = profile
            ? Object.entries(profile.motorMapping).find(([, j]) => j === config.name)?.[0]
            : undefined
          const rawPosition = motorId ? rawPositions[Number.parseInt(motorId)] : undefined
          const data = trackingData[config.name]
          const hasData = data && data.min !== null && data.max !== null

          // Calculate progress bar positions (assuming 0-4095 range)
          const range = 4095
          const minPercent = data?.min !== null ? (data.min / range) * 100 : 0
          const maxPercent = data?.max !== null ? (data.max / range) * 100 : 100
          const currentPercent = rawPosition !== undefined ? (rawPosition / range) * 100 : 50

          return (
            <div
              key={config.name}
              className="rounded-lg bg-neutral-800 p-3"
            >
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`h-2 w-2 rounded-full ${hasData ? 'bg-green-500' : 'bg-neutral-500'}`} />
                  <span className="text-sm font-medium text-white">{config.displayName}</span>
                </div>
                <button
                  type="button"
                  onClick={() => resetMinMax(config.name)}
                  className="rounded px-2 py-0.5 text-[10px] text-neutral-400 transition-colors hover:bg-neutral-700 hover:text-white"
                >
                  Reset
                </button>
              </div>

              {/* Visual range bar */}
              <div className="relative mb-2 h-2 overflow-hidden rounded-full bg-neutral-700">
                {/* Tracked range highlight */}
                {hasData && (
                  <div
                    className="absolute h-full bg-green-600/50"
                    style={{
                      left: `${minPercent}%`,
                      width: `${maxPercent - minPercent}%`,
                    }}
                  />
                )}
                {/* Current position indicator */}
                {rawPosition !== undefined && (
                  <div
                    className="absolute top-0 h-full w-1 -translate-x-1/2 bg-white shadow-sm"
                    style={{ left: `${currentPercent}%` }}
                  />
                )}
              </div>

              {/* Values */}
              <div className="flex justify-between text-xs">
                <div className="text-neutral-400">
                  Min:
                  {' '}
                  <span className={`font-mono ${data?.min !== null ? 'text-green-400' : 'text-neutral-500'}`}>
                    {data?.min ?? '---'}
                  </span>
                </div>
                <div className="text-neutral-400">
                  Current:
                  {' '}
                  <span className="font-mono text-white">
                    {rawPosition ?? '---'}
                  </span>
                </div>
                <div className="text-neutral-400">
                  Max:
                  {' '}
                  <span className={`font-mono ${data?.max !== null ? 'text-green-400' : 'text-neutral-500'}`}>
                    {data?.max ?? '---'}
                  </span>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between border-t border-neutral-700 pt-3">
        <button
          type="button"
          onClick={resetAllMinMax}
          className="rounded-lg px-3 py-1.5 text-xs text-neutral-400 transition-colors hover:bg-neutral-800 hover:text-white"
        >
          Reset All
        </button>

        <button
          type="button"
          onClick={confirmMinMax}
          disabled={!allJointsTracked}
          className="rounded-lg bg-green-600 px-4 py-1.5 text-xs font-medium text-white transition-colors hover:bg-green-500 disabled:cursor-not-allowed disabled:bg-neutral-700 disabled:text-neutral-500"
        >
          Confirm Limits
        </button>
      </div>

      {/* Status */}
      {!isConnected && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3">
          <p className="text-xs text-red-400">Robot not connected</p>
        </div>
      )}

      {/* Summary */}
      <div className="text-center text-xs text-neutral-500">
        {normalJointConfigs.filter(c => trackingData[c.name]?.min !== null && trackingData[c.name]?.max !== null).length}
        {' '}
        /
        {' '}
        {normalJointConfigs.length}
        {' '}
        joints tracked
      </div>
    </div>
  )
}
