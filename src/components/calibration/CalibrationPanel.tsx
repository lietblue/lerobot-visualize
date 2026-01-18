import { useState } from 'react';
import { useRobotStore } from '@/stores/robotStore';
import { useWebSocket } from '@/hooks/useWebSocket';
import { JOINT_CONFIGS } from '@/constants/robot';
import type { JointName } from '@/types/robot';
import { formatRadians, radToDeg } from '@/utils/conversion';

export function CalibrationPanel() {
  const [expandedJoint, setExpandedJoint] = useState<JointName | null>(null);
  const [globalDeadZone, setGlobalDeadZone] = useState(0.01);

  const joints = useRobotStore((state) => state.joints);
  const calibration = useRobotStore((state) => state.calibration);
  const connectionStatus = useRobotStore((state) => state.connectionStatus);
  const torqueEnabled = useRobotStore((state) => state.torqueEnabled);

  const setZeroPosition = useRobotStore((state) => state.setZeroPosition);
  const setAllZeroPositions = useRobotStore((state) => state.setAllZeroPositions);
  const recordMinLimit = useRobotStore((state) => state.recordMinLimit);
  const recordMaxLimit = useRobotStore((state) => state.recordMaxLimit);
  const recordAllMinLimits = useRobotStore((state) => state.recordAllMinLimits);
  const recordAllMaxLimits = useRobotStore((state) => state.recordAllMaxLimits);
  const setDeadZone = useRobotStore((state) => state.setDeadZone);
  const setAllDeadZones = useRobotStore((state) => state.setAllDeadZones);
  const resetCalibration = useRobotStore((state) => state.resetCalibration);
  const resetAllCalibration = useRobotStore((state) => state.resetAllCalibration);
  const saveCalibration = useRobotStore((state) => state.saveCalibration);
  const getCalibratedPosition = useRobotStore((state) => state.getCalibratedPosition);

  const { freeupAll, lockAll, isConnected } = useWebSocket();

  // Check if all motors are free
  const allFree = Object.values(torqueEnabled).every((v) => !v);
  const allLocked = Object.values(torqueEnabled).every((v) => v);

  const toggleJoint = (joint: JointName) => {
    setExpandedJoint(expandedJoint === joint ? null : joint);
  };

  const handleGlobalDeadZoneChange = (value: number) => {
    setGlobalDeadZone(value);
    setAllDeadZones(value);
  };

  return (
    <div className="bg-gray-800 rounded-lg p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-white">Calibration</h2>
        <button
          onClick={saveCalibration}
          className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white text-xs rounded transition-colors"
        >
          Save
        </button>
      </div>

      {/* Torque Control */}
      <div className="bg-gray-700 rounded-lg p-3 space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium text-white">Torque Control</h3>
          <span className={`text-xs px-2 py-0.5 rounded ${allFree ? 'bg-yellow-600 text-yellow-100' : allLocked ? 'bg-green-600 text-green-100' : 'bg-gray-600 text-gray-300'}`}>
            {allFree ? 'All Free' : allLocked ? 'All Locked' : 'Mixed'}
          </span>
        </div>
        <p className="text-xs text-gray-400">Release torque to manually move the robot arm</p>
        <div className="flex gap-2">
          <button
            onClick={freeupAll}
            disabled={!isConnected}
            className="flex-1 py-2 px-3 bg-yellow-600 hover:bg-yellow-700 text-white text-sm rounded
                       disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Freeup All
          </button>
          <button
            onClick={lockAll}
            disabled={!isConnected}
            className="flex-1 py-2 px-3 bg-green-600 hover:bg-green-700 text-white text-sm rounded
                       disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Lock All
          </button>
        </div>
      </div>

      {/* Global Zero Setting */}
      <div className="bg-gray-700 rounded-lg p-3 space-y-2">
        <h3 className="text-sm font-medium text-white">Zero Position</h3>
        <button
          onClick={setAllZeroPositions}
          disabled={!isConnected}
          className="w-full py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded
                     disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Set All Current Positions as Zero
        </button>
      </div>

      {/* Global Limit Recording */}
      <div className="bg-gray-700 rounded-lg p-3 space-y-2">
        <h3 className="text-sm font-medium text-white">Record Limits</h3>
        <p className="text-xs text-gray-400">Move robot to limit position, then click Record</p>
        <div className="flex gap-2">
          <button
            onClick={recordAllMinLimits}
            disabled={!isConnected}
            className="flex-1 py-2 px-3 bg-orange-600 hover:bg-orange-700 text-white text-sm rounded
                       disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Record All Min
          </button>
          <button
            onClick={recordAllMaxLimits}
            disabled={!isConnected}
            className="flex-1 py-2 px-3 bg-orange-600 hover:bg-orange-700 text-white text-sm rounded
                       disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Record All Max
          </button>
        </div>
      </div>

      {/* Global Dead Zone */}
      <div className="bg-gray-700 rounded-lg p-3 space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium text-white">Dead Zone (All Joints)</h3>
          <span className="text-xs text-gray-400">
            {formatRadians(globalDeadZone)} ({radToDeg(globalDeadZone).toFixed(2)}°)
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={0.1}
          step={0.001}
          value={globalDeadZone}
          onChange={(e) => handleGlobalDeadZoneChange(parseFloat(e.target.value))}
          className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer
                     [&::-webkit-slider-thumb]:appearance-none
                     [&::-webkit-slider-thumb]:w-4
                     [&::-webkit-slider-thumb]:h-4
                     [&::-webkit-slider-thumb]:rounded-full
                     [&::-webkit-slider-thumb]:bg-purple-500"
        />
      </div>

      {/* Reset */}
      <button
        onClick={resetAllCalibration}
        className="w-full py-2 px-3 bg-red-600/50 hover:bg-red-600 text-white text-sm rounded
                   transition-colors"
      >
        Reset All Calibration
      </button>

      {/* Joint Details (collapsible) */}
      <div className="space-y-1">
        <h3 className="text-sm font-medium text-gray-400">Joint Details</h3>
        {JOINT_CONFIGS.map((config) => {
          const jointCal = calibration[config.name];
          const rawPos = joints[config.name]?.position ?? 0;
          const calibratedPos = getCalibratedPosition(config.name, rawPos);
          const isExpanded = expandedJoint === config.name;

          return (
            <div key={config.name} className="bg-gray-700 rounded overflow-hidden">
              {/* Joint header */}
              <button
                onClick={() => toggleJoint(config.name)}
                className="w-full p-2 flex items-center justify-between hover:bg-gray-600 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${jointCal.isCalibrated ? 'bg-green-500' : 'bg-gray-500'}`} />
                  <span className="text-xs font-medium text-white">{config.displayName}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-400">
                    {formatRadians(calibratedPos)}
                  </span>
                  <span className="text-xs text-gray-500">
                    [{formatRadians(jointCal.minLimit)}, {formatRadians(jointCal.maxLimit)}]
                  </span>
                  <svg
                    className={`w-3 h-3 text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </button>

              {/* Expanded content */}
              {isExpanded && (
                <div className="p-2 pt-0 space-y-2 border-t border-gray-600">
                  {/* Position info */}
                  <div className="grid grid-cols-2 gap-1 text-xs">
                    <div className="bg-gray-800 p-1.5 rounded">
                      <span className="text-gray-400">Raw: </span>
                      <span className="text-white">{formatRadians(rawPos)}</span>
                    </div>
                    <div className="bg-gray-800 p-1.5 rounded">
                      <span className="text-gray-400">Cal: </span>
                      <span className="text-green-400">{formatRadians(calibratedPos)}</span>
                    </div>
                  </div>

                  {/* Individual controls */}
                  <div className="flex gap-1">
                    <button
                      onClick={() => setZeroPosition(config.name)}
                      disabled={!isConnected}
                      className="flex-1 py-1 px-2 bg-blue-600 hover:bg-blue-700 text-white text-xs rounded
                                 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      Set Zero
                    </button>
                    <button
                      onClick={() => recordMinLimit(config.name)}
                      disabled={!isConnected}
                      className="flex-1 py-1 px-2 bg-orange-600 hover:bg-orange-700 text-white text-xs rounded
                                 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      Min
                    </button>
                    <button
                      onClick={() => recordMaxLimit(config.name)}
                      disabled={!isConnected}
                      className="flex-1 py-1 px-2 bg-orange-600 hover:bg-orange-700 text-white text-xs rounded
                                 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      Max
                    </button>
                    <button
                      onClick={() => resetCalibration(config.name)}
                      className="py-1 px-2 bg-red-600/50 hover:bg-red-600 text-white text-xs rounded
                                 transition-colors"
                    >
                      Reset
                    </button>
                  </div>

                  {/* Dead zone */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-400">Dead Zone</span>
                      <span className="text-gray-400">{formatRadians(jointCal.deadZone)}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={0.1}
                      step={0.001}
                      value={jointCal.deadZone}
                      onChange={(e) => setDeadZone(config.name, parseFloat(e.target.value))}
                      className="w-full h-1.5 bg-gray-600 rounded-lg appearance-none cursor-pointer
                                 [&::-webkit-slider-thumb]:appearance-none
                                 [&::-webkit-slider-thumb]:w-3
                                 [&::-webkit-slider-thumb]:h-3
                                 [&::-webkit-slider-thumb]:rounded-full
                                 [&::-webkit-slider-thumb]:bg-purple-500"
                    />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
