import type { JointConfig, JointName, JointState } from '@/types/robot'

import { useCallback } from 'react'

import { Slider } from '@/components/foundation'
import { formatRadians, radToDeg } from '@/utils/conversion'

interface JointSliderProps {
  config: JointConfig
  currentState: JointState
  targetPosition: number
  isControlMode: boolean
  disabled: boolean
  onPositionChange: (joint: JointName, position: number) => void
}

export function JointSlider({
  config,
  currentState,
  targetPosition,
  isControlMode,
  disabled,
  onPositionChange,
}: JointSliderProps) {
  const { name, displayName, lowerLimit, upperLimit } = config

  const handleChange = useCallback(
    (value: number) => {
      onPositionChange(name, value)
    },
    [name, onPositionChange],
  )
  const targetPercentage = ((targetPosition - lowerLimit) / (upperLimit - lowerLimit)) * 100

  // Display value depends on mode
  const displayValue = isControlMode ? targetPosition : currentState.position

  return (
    <div className="space-y-1">
      {/* Header */}
      <div className="flex items-center justify-between">
        <span className="text-sm text-neutral-200 font-medium">{displayName}</span>
        <div className="flex items-center gap-2 text-xs text-neutral-400">
          <span>
            {formatRadians(displayValue)}
            {' '}
            rad
          </span>
          <span className="text-neutral-600">|</span>
          <span>
            {radToDeg(displayValue).toFixed(1)}
            °
          </span>
        </div>
      </div>

      {/* Slider */}
      <div className="relative">
        <Slider
          min={lowerLimit}
          max={upperLimit}
          step={0.01}
          value={displayValue}
          onValueChange={handleChange}
          disabled={disabled || !isControlMode}
          ariaLabel={displayName}
          size="sm"
        />

        {/* Target indicator in readonly mode */}
        {!isControlMode && isControlMode !== undefined && (
          <div
            className="pointer-events-none absolute top-1/2 h-5 w-1 rounded bg-amber-400 -translate-y-1/2"
            style={{ left: `calc(${targetPercentage}% - 2px)` }}
          />
        )}
      </div>

      {/* Range labels */}
      <div className="flex justify-between text-xs text-neutral-500">
        <span>{lowerLimit.toFixed(2)}</span>
        <span>{upperLimit.toFixed(2)}</span>
      </div>

      {/* Velocity and load indicators */}
      <div className="flex items-center gap-4 text-xs text-neutral-500">
        <span>
          Vel:
          {' '}
          <span className={currentState.velocity !== 0 ? 'text-yellow-400' : ''}>
            {currentState.velocity.toFixed(2)}
            {' '}
            rad/s
          </span>
        </span>
        <span>
          Load:
          {' '}
          <span className={currentState.load > 50 ? 'text-red-400' : ''}>
            {currentState.load.toFixed(1)}
            %
          </span>
        </span>
      </div>
    </div>
  )
}
