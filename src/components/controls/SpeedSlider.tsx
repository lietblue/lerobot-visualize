import { useRobotStore } from '@/stores/robotStore'

export function SpeedSlider() {
  const servoSpeed = useRobotStore(state => state.servoSpeed)
  const setServoSpeed = useRobotStore(state => state.setServoSpeed)
  const mode = useRobotStore(state => state.mode)

  const isControlMode = mode === 'control'

  return (
    <div className="rounded-lg bg-neutral-800 p-4">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm text-neutral-200 font-medium">Servo Speed</span>
        <span className="text-sm text-neutral-400">
          {servoSpeed}
          %
        </span>
      </div>
      <input
        type="range"
        min={1}
        max={100}
        value={servoSpeed}
        onChange={e => setServoSpeed(Number.parseInt(e.target.value))}
        disabled={!isControlMode}
        className={`h-2 w-full cursor-pointer appearance-none rounded-lg ${!isControlMode ? 'bg-neutral-700 cursor-not-allowed' : 'bg-neutral-600'} [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-green-500 [&::-webkit-slider-thumb]:transition-colors disabled:[&::-webkit-slider-thumb]:cursor-not-allowed [&::-webkit-slider-thumb]:hover:bg-green-400 disabled:[&::-webkit-slider-thumb]:bg-neutral-500`}
      />
      <div className="mt-1 flex justify-between text-xs text-neutral-500">
        <span>Slow</span>
        <span>Fast</span>
      </div>
    </div>
  )
}
