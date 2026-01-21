import { useCallback } from 'react';
import { useRobotStore } from '@/stores/robotStore';
import { useWebSocket } from '@/hooks/useWebSocket';
import { JOINT_CONFIGS } from '@/constants/robot';
import { ModeSwitch } from './ModeSwitch';
import { JointSlider } from './JointSlider';
import { SpeedSlider } from './SpeedSlider';
import type { JointName } from '@/types/robot';

export function JointControlPanel() {
  const joints = useRobotStore((state) => state.joints);
  const targetPositions = useRobotStore((state) => state.targetPositions);
  const mode = useRobotStore((state) => state.mode);
  const connectionStatus = useRobotStore((state) => state.connectionStatus);
  const setTargetPosition = useRobotStore((state) => state.setTargetPosition);

  const { setJointPosition } = useWebSocket();

  const isConnected = connectionStatus === 'connected';
  const isControlMode = mode === 'control';

  const handlePositionChange = useCallback(
    (joint: JointName, position: number) => {
      setTargetPosition(joint, position);
      setJointPosition(joint, position);
    },
    [setTargetPosition, setJointPosition]
  );

  return (
    <div className="bg-neutral-800 rounded-lg p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-white">Joint Control</h2>
        <ModeSwitch />
      </div>

      {/* Mode description */}
      <div className="text-xs text-neutral-500">
        {isControlMode ? (
          <span className="text-orange-400">
            Control mode: Drag sliders to move the robot
          </span>
        ) : (
          <span className="text-blue-400">
            Read-only mode: Displaying live robot positions
          </span>
        )}
      </div>

      {/* Speed slider */}
      <SpeedSlider />

      {/* Joint sliders */}
      <div className="space-y-4">
        {JOINT_CONFIGS.map((config) => (
          <JointSlider
            key={config.name}
            config={config}
            currentState={joints[config.name]}
            targetPosition={targetPositions[config.name]}
            isControlMode={isControlMode}
            disabled={!isConnected}
            onPositionChange={handlePositionChange}
          />
        ))}
      </div>

      {/* Reset button */}
      {isControlMode && (
        <button
          onClick={() => {
            JOINT_CONFIGS.forEach((config) => {
              handlePositionChange(config.name, 0);
            });
          }}
          disabled={!isConnected}
          className="w-full py-2 px-4 bg-neutral-700 hover:bg-neutral-600 text-white rounded-md
                     text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Reset All Joints to Zero
        </button>
      )}
    </div>
  );
}
