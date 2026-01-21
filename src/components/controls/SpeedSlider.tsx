import { Card, Slider } from '@/components/foundation'
import { useRobotStore } from '@/stores/robotStore'

export function SpeedSlider() {
  const servoSpeed = useRobotStore(state => state.servoSpeed)
  const setServoSpeed = useRobotStore(state => state.setServoSpeed)
  const mode = useRobotStore(state => state.mode)

  const isControlMode = mode === 'control'

  return (
    <Card className="p-4" variant="subtle">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm text-neutral-200 font-medium">Servo Speed</span>
        <span className="text-sm text-neutral-400">
          {servoSpeed}
          %
        </span>
      </div>
      <Slider
        min={1}
        max={100}
        step={1}
        value={servoSpeed}
        onValueChange={value => setServoSpeed(Math.round(value))}
        disabled={!isControlMode}
        ariaLabel="Servo speed"
        size="md"
      />
      <div className="mt-1 flex justify-between text-xs text-neutral-500">
        <span>Slow</span>
        <span>Fast</span>
      </div>
    </Card>
  )
}
