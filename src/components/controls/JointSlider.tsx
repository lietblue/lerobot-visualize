import { useCallback } from 'react';
import type { JointConfig, JointName, JointState } from '@/types/robot';
import { formatRadians, radToDeg } from '@/utils/conversion';

interface JointSliderProps {
  config: JointConfig;
  currentState: JointState;
  targetPosition: number;
  isControlMode: boolean;
  disabled: boolean;
  onPositionChange: (joint: JointName, position: number) => void;
}

export function JointSlider({
  config,
  currentState,
  targetPosition,
  isControlMode,
  disabled,
  onPositionChange,
}: JointSliderProps) {
  const { name, displayName, lowerLimit, upperLimit } = config;

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = parseFloat(e.target.value);
      onPositionChange(name, value);
    },
    [name, onPositionChange]
  );

  // Calculate percentage for background gradient
  const percentage = ((currentState.position - lowerLimit) / (upperLimit - lowerLimit)) * 100;
  const targetPercentage = ((targetPosition - lowerLimit) / (upperLimit - lowerLimit)) * 100;

  // Display value depends on mode
  const displayValue = isControlMode ? targetPosition : currentState.position;

  return (
    <div className="space-y-1">
      {/* Header */}
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-neutral-200">{displayName}</span>
        <div className="flex items-center gap-2 text-xs text-neutral-400">
          <span>{formatRadians(displayValue)} rad</span>
          <span className="text-neutral-600">|</span>
          <span>{radToDeg(displayValue).toFixed(1)}°</span>
        </div>
      </div>

      {/* Slider */}
      <div className="relative">
        <input
          type="range"
          min={lowerLimit}
          max={upperLimit}
          step={0.01}
          value={isControlMode ? targetPosition : currentState.position}
          onChange={handleChange}
          disabled={disabled || !isControlMode}
          className={`w-full h-2 rounded-lg appearance-none cursor-pointer
                     ${disabled || !isControlMode
                       ? 'bg-neutral-700 cursor-not-allowed'
                       : 'bg-neutral-600'}
                     [&::-webkit-slider-thumb]:appearance-none
                     [&::-webkit-slider-thumb]:w-4
                     [&::-webkit-slider-thumb]:h-4
                     [&::-webkit-slider-thumb]:rounded-full
                     [&::-webkit-slider-thumb]:bg-blue-500
                     [&::-webkit-slider-thumb]:cursor-pointer
                     [&::-webkit-slider-thumb]:transition-colors
                     [&::-webkit-slider-thumb]:hover:bg-blue-400
                     disabled:[&::-webkit-slider-thumb]:bg-neutral-500
                     disabled:[&::-webkit-slider-thumb]:cursor-not-allowed`}
          style={{
            background: !disabled && !isControlMode
              ? `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${percentage}%, #374151 ${percentage}%, #374151 100%)`
              : undefined,
          }}
        />

        {/* Target indicator in readonly mode */}
        {!isControlMode && isControlMode !== undefined && (
          <div
            className="absolute top-1/2 -translate-y-1/2 w-1 h-4 bg-orange-500 rounded pointer-events-none"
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
          Vel: <span className={currentState.velocity !== 0 ? 'text-yellow-400' : ''}>
            {currentState.velocity.toFixed(2)} rad/s
          </span>
        </span>
        <span>
          Load: <span className={currentState.load > 50 ? 'text-red-400' : ''}>
            {currentState.load.toFixed(1)}%
          </span>
        </span>
      </div>
    </div>
  );
}
