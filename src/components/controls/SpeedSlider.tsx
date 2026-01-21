import { useRobotStore } from '@/stores/robotStore';

export function SpeedSlider() {
  const servoSpeed = useRobotStore((state) => state.servoSpeed);
  const setServoSpeed = useRobotStore((state) => state.setServoSpeed);
  const mode = useRobotStore((state) => state.mode);

  const isControlMode = mode === 'control';

  return (
    <div className="bg-neutral-800 rounded-lg p-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-neutral-200">Servo Speed</span>
        <span className="text-sm text-neutral-400">{servoSpeed}%</span>
      </div>
      <input
        type="range"
        min={1}
        max={100}
        value={servoSpeed}
        onChange={(e) => setServoSpeed(parseInt(e.target.value))}
        disabled={!isControlMode}
        className={`w-full h-2 rounded-lg appearance-none cursor-pointer
                   ${!isControlMode ? 'bg-neutral-700 cursor-not-allowed' : 'bg-neutral-600'}
                   [&::-webkit-slider-thumb]:appearance-none
                   [&::-webkit-slider-thumb]:w-4
                   [&::-webkit-slider-thumb]:h-4
                   [&::-webkit-slider-thumb]:rounded-full
                   [&::-webkit-slider-thumb]:bg-green-500
                   [&::-webkit-slider-thumb]:cursor-pointer
                   [&::-webkit-slider-thumb]:transition-colors
                   [&::-webkit-slider-thumb]:hover:bg-green-400
                   disabled:[&::-webkit-slider-thumb]:bg-neutral-500
                   disabled:[&::-webkit-slider-thumb]:cursor-not-allowed`}
      />
      <div className="flex justify-between text-xs text-neutral-500 mt-1">
        <span>Slow</span>
        <span>Fast</span>
      </div>
    </div>
  );
}
