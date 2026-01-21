import { useState } from 'react';
import { useRobotStore } from '@/stores/robotStore';
import { useWebSocket } from '@/hooks/useWebSocket';
import { JOINT_CONFIGS } from '@/constants/robot';
import type { JointName } from '@/types/robot';
import { ProfileManager } from './ProfileManager';
import { MotorMappingPanel } from './MotorMappingPanel';

export function CalibrationPanel() {
  const [expandedJoint, setExpandedJoint] = useState<JointName | null>(null);
  const [globalDeadZone, setGlobalDeadZone] = useState(10);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set(['zero', 'limits'])
  );

  const rawPositions = useRobotStore((state) => state.rawPositions);

  const getActiveProfile = useRobotStore((state) => state.getActiveProfile);
  const setZeroPosition = useRobotStore((state) => state.setZeroPosition);
  const setAllZeroPositions = useRobotStore((state) => state.setAllZeroPositions);
  const setJointDirection = useRobotStore((state) => state.setJointDirection);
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

  const { isConnected } = useWebSocket();

  const activeProfile = getActiveProfile();

  const toggleJoint = (joint: JointName) => {
    setExpandedJoint(expandedJoint === joint ? null : joint);
  };

  const toggleSection = (section: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(section)) {
      newExpanded.delete(section);
    } else {
      newExpanded.add(section);
    }
    setExpandedSections(newExpanded);
  };

  const handleGlobalDeadZoneChange = (value: number) => {
    setGlobalDeadZone(value);
    setAllDeadZones(value);
  };

  const SectionHeader = ({ title, section }: { title: string; section: string }) => (
    <button
      onClick={() => toggleSection(section)}
      className="w-full flex items-center justify-between text-sm font-medium text-white hover:text-neutral-300 transition-colors"
    >
      <span>{title}</span>
      <svg
        className={`w-4 h-4 transition-transform ${expandedSections.has(section) ? 'rotate-180' : ''}`}
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
      </svg>
    </button>
  );

  return (
    <div className="bg-neutral-800 rounded-lg p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-white">Calibration</h2>
        <button
          onClick={saveCalibration}
          className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white text-xs rounded transition-colors"
        >
          Save
        </button>
      </div>

      {/* Profile Manager */}
      <ProfileManager />

      {/* Motor Mapping */}
      <div className="bg-neutral-700 rounded-lg p-3 space-y-2">
        <SectionHeader title="Motor Mapping" section="mapping" />
        {expandedSections.has('mapping') && <MotorMappingPanel />}
      </div>

      {/* Global Zero Setting */}
      <div className="bg-neutral-700 rounded-lg p-3 space-y-2">
        <SectionHeader title="Zero Position" section="zero" />
        {expandedSections.has('zero') && (
          <button
            onClick={setAllZeroPositions}
            disabled={!isConnected}
            className="w-full py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded
                       disabled:opacity-50 disabled:cursor-not-allowed transition-colors mt-2"
          >
            Set All Current Positions as Zero
          </button>
        )}
      </div>

      {/* Global Limit Recording */}
      <div className="bg-neutral-700 rounded-lg p-3 space-y-2">
        <SectionHeader title="Record Limits" section="limits" />
        {expandedSections.has('limits') && (
          <>
            <p className="text-xs text-neutral-400 pt-2">Move robot to limit position, then click Record</p>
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
          </>
        )}
      </div>

      {/* Global Dead Zone */}
      <div className="bg-neutral-700 rounded-lg p-3 space-y-2">
        <SectionHeader title="Dead Zone (All Joints)" section="deadzone" />
        {expandedSections.has('deadzone') && (
          <>
            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-neutral-400">Raw units</span>
              <span className="text-xs text-neutral-400">{globalDeadZone}</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={globalDeadZone}
              onChange={(e) => handleGlobalDeadZoneChange(parseInt(e.target.value))}
              className="w-full h-2 bg-neutral-600 rounded-lg appearance-none cursor-pointer
                         [&::-webkit-slider-thumb]:appearance-none
                         [&::-webkit-slider-thumb]:w-4
                         [&::-webkit-slider-thumb]:h-4
                         [&::-webkit-slider-thumb]:rounded-full
                         [&::-webkit-slider-thumb]:bg-purple-500"
            />
          </>
        )}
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
        <SectionHeader title="Joint Details" section="joints" />
        {expandedSections.has('joints') && activeProfile && (
          <div className="space-y-1 pt-2">
            {JOINT_CONFIGS.map((config) => {
              const jointCal = activeProfile.joints[config.name];
              if (!jointCal) return null;

              // Find motor ID for this joint
              const motorId = Object.entries(activeProfile.motorMapping).find(
                ([, j]) => j === config.name
              )?.[0];
              const rawPos = motorId ? rawPositions[parseInt(motorId)] : undefined;
              const calibratedPos = rawPos !== undefined
                ? getCalibratedPosition(config.name, rawPos)
                : 0;
              const isExpanded = expandedJoint === config.name;

              return (
                <div key={config.name} className="bg-neutral-700 rounded overflow-hidden">
                  {/* Joint header */}
                  <button
                    onClick={() => toggleJoint(config.name)}
                    className="w-full p-2 flex items-center justify-between hover:bg-neutral-600 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${jointCal.isCalibrated ? 'bg-green-500' : 'bg-neutral-500'}`} />
                      <span className="text-xs font-medium text-white">{config.displayName}</span>
                      {motorId && (
                        <span className="text-[10px] text-neutral-500">M{motorId}</span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-neutral-400">
                        {rawPos !== undefined ? rawPos : '---'}
                      </span>
                      <span className="text-xs text-neutral-500">
                        [{jointCal.minLimit}, {jointCal.maxLimit}]
                      </span>
                      <span className={`text-[10px] px-1 rounded ${jointCal.direction === 1 ? 'bg-blue-600' : 'bg-purple-600'}`}>
                        {jointCal.direction === 1 ? '+' : '-'}
                      </span>
                      <svg
                        className={`w-3 h-3 text-neutral-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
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
                    <div className="p-2 pt-0 space-y-2 border-t border-neutral-600">
                      {/* Position info */}
                      <div className="grid grid-cols-3 gap-1 text-xs">
                        <div className="bg-neutral-800 p-1.5 rounded">
                          <span className="text-neutral-400">Raw: </span>
                          <span className="text-white font-mono">{rawPos ?? '---'}</span>
                        </div>
                        <div className="bg-neutral-800 p-1.5 rounded">
                          <span className="text-neutral-400">Zero: </span>
                          <span className="text-blue-400 font-mono">{jointCal.zeroOffset}</span>
                        </div>
                        <div className="bg-neutral-800 p-1.5 rounded">
                          <span className="text-neutral-400">Cal: </span>
                          <span className="text-green-400 font-mono">{Math.round(calibratedPos)}</span>
                        </div>
                      </div>

                      {/* Direction toggle */}
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-neutral-400">Direction:</span>
                        <button
                          onClick={() => setJointDirection(config.name, jointCal.direction === 1 ? -1 : 1)}
                          className={`px-2 py-1 text-xs rounded transition-colors ${
                            jointCal.direction === 1
                              ? 'bg-blue-600 hover:bg-blue-700'
                              : 'bg-purple-600 hover:bg-purple-700'
                          } text-white`}
                        >
                          {jointCal.direction === 1 ? 'Normal (+1)' : 'Inverted (-1)'}
                        </button>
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
                          <span className="text-neutral-400">Dead Zone</span>
                          <span className="text-neutral-400 font-mono">{jointCal.deadZone}</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          step={1}
                          value={jointCal.deadZone}
                          onChange={(e) => setDeadZone(config.name, parseInt(e.target.value))}
                          className="w-full h-1.5 bg-neutral-600 rounded-lg appearance-none cursor-pointer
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
        )}
      </div>
    </div>
  );
}
