import type { JointName } from '@/types/robot'

import { Select } from '@/components/foundation'
import { useRobotStore } from '@/stores/robotStore'
import { JOINT_NAMES, MOTOR_IDS } from '@/types/robot'

const JOINT_DISPLAY_NAMES: Record<JointName, string> = {
  shoulder_pan: 'Shoulder Pan',
  shoulder_lift: 'Shoulder Lift',
  elbow_flex: 'Elbow Flex',
  wrist_flex: 'Wrist Flex',
  wrist_roll: 'Wrist Roll',
  gripper: 'Gripper',
}

export function MotorMappingPanel() {
  const rawPositions = useRobotStore(state => state.rawPositions)
  const getActiveProfile = useRobotStore(state => state.getActiveProfile)
  const setMotorMapping = useRobotStore(state => state.setMotorMapping)

  const activeProfile = getActiveProfile()
  if (!activeProfile)
    return null

  const { motorMapping } = activeProfile

  return (
    <div className="space-y-3">
      <h3 className="text-sm text-neutral-100 font-medium">Motor ID Mapping</h3>
      <p className="text-xs text-neutral-400">
        Assign each motor ID to its corresponding joint
      </p>

      <div className="space-y-2">
        {MOTOR_IDS.map((motorId) => {
          const currentJoint = motorMapping[motorId]
          const rawPos = rawPositions[motorId]

          return (
            <div
              key={motorId}
              className="flex items-center gap-2 rounded bg-neutral-900/70 p-2"
            >
              <div className="min-w-[80px] flex items-center gap-2">
                <span className="text-xs text-neutral-400 font-mono">
                  Motor
                  {' '}
                  {motorId}
                </span>
              </div>

              <svg
                className="h-4 w-4 flex-shrink-0 text-neutral-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M14 5l7 7m0 0l-7 7m7-7H3"
                />
              </svg>

              <Select
                value={currentJoint || JOINT_NAMES[0]}
                onValueChange={(value) => {
                  setMotorMapping(motorId, value as JointName)
                }}
                className="flex-1"
                options={JOINT_NAMES.map(joint => ({
                  value: joint,
                  label: JOINT_DISPLAY_NAMES[joint],
                }))}
              />

              <div className="min-w-[60px] text-right">
                <span className="text-xs text-neutral-500 font-mono">
                  {rawPos !== undefined ? rawPos : '---'}
                </span>
              </div>
            </div>
          )
        })}
      </div>

      <p className="text-xs text-neutral-500 italic">
        Tip: Move a joint to see which motor ID changes position
      </p>
    </div>
  )
}
