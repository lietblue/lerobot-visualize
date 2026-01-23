import type { JointName } from '@/types/robot'

import { useState } from 'react'

import { Button, Slider } from '@/components/foundation'
import { JOINT_CONFIGS } from '@/constants/robot'
import { useWebSocket } from '@/hooks/useWebSocket'
import { useCalibrationWizardStore } from '@/stores/calibrationWizardStore'
import { useRobotStore } from '@/stores/robotStore'

import { MotorMappingPanel } from './MotorMappingPanel'
import { ProfileManager } from './ProfileManager'

export function CalibrationPanel() {
  const [expandedJoint, setExpandedJoint] = useState<JointName | null>(null)
  const [globalDeadZone, setGlobalDeadZone] = useState(10)
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set(['zero', 'limits']),
  )

  const rawPositions = useRobotStore(state => state.rawPositions)

  const getActiveProfile = useRobotStore(state => state.getActiveProfile)
  const setZeroPosition = useRobotStore(state => state.setZeroPosition)
  const setAllZeroPositions = useRobotStore(state => state.setAllZeroPositions)
  const setJointDirection = useRobotStore(state => state.setJointDirection)
  const recordMinLimit = useRobotStore(state => state.recordMinLimit)
  const recordMaxLimit = useRobotStore(state => state.recordMaxLimit)
  const recordAllMinLimits = useRobotStore(state => state.recordAllMinLimits)
  const recordAllMaxLimits = useRobotStore(state => state.recordAllMaxLimits)
  const setDeadZone = useRobotStore(state => state.setDeadZone)
  const setAllDeadZones = useRobotStore(state => state.setAllDeadZones)
  const resetCalibration = useRobotStore(state => state.resetCalibration)
  const resetAllCalibration = useRobotStore(state => state.resetAllCalibration)
  const saveCalibration = useRobotStore(state => state.saveCalibration)
  const getCalibratedPosition = useRobotStore(state => state.getCalibratedPosition)

  const startWizard = useCalibrationWizardStore(state => state.startWizard)

  const { isConnected } = useWebSocket()

  const activeProfile = getActiveProfile()

  const toggleJoint = (joint: JointName) => {
    setExpandedJoint(expandedJoint === joint ? null : joint)
  }

  const toggleSection = (section: string) => {
    const newExpanded = new Set(expandedSections)
    if (newExpanded.has(section)) {
      newExpanded.delete(section)
    }
    else {
      newExpanded.add(section)
    }
    setExpandedSections(newExpanded)
  }

  const handleGlobalDeadZoneChange = (value: number) => {
    setGlobalDeadZone(value)
    setAllDeadZones(value)
  }

  // eslint-disable-next-line react/no-nested-component-definitions
  const SectionHeader = ({ title, section }: { title: string, section: string }) => (
    <Button
      onClick={() => toggleSection(section)}
      variant="pure"
      className="w-full justify-between text-sm text-neutral-100 hover:text-neutral-200"
    >
      <span>{title}</span>
      <svg
        className={`h-4 w-4 transition-transform ${expandedSections.has(section) ? 'rotate-180' : ''}`}
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
      </svg>
    </Button>
  )

  return (
    <section className="my-2">
      <h2 className="text-lg text-neutral-100 font-semibold">Calibration</h2>

      {/* Wizard button */}
      <Button
        onClick={startWizard}
        block
        className="mt-2 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500"
      >
        <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
        Start Calibration Wizard
      </Button>

      <div className="flex items-center justify-between mt-4">
        <Button
          onClick={saveCalibration}
          size="sm"
          variant="secondary"
        >
          Save
        </Button>
      </div>

      <div className="mt-4 divide-y divide-neutral-800/60">
        {/* Profile Manager */}
        <div className="py-4 first:pt-0">
          <ProfileManager />
        </div>

        {/* Motor Mapping */}
        <div className="py-4 space-y-2">
          <SectionHeader title="Motor Mapping" section="mapping" />
          {expandedSections.has('mapping') && <MotorMappingPanel />}
        </div>

        {/* Global Zero Setting */}
        <div className="py-4 space-y-2">
          <SectionHeader title="Zero Position" section="zero" />
          {expandedSections.has('zero') && (
            <Button
              onClick={setAllZeroPositions}
              disabled={!isConnected}
              className="mt-2"
              block
            >
              Set All Current Positions as Zero
            </Button>
          )}
        </div>

        {/* Global Limit Recording */}
        <div className="py-4 space-y-2">
          <SectionHeader title="Record Limits" section="limits" />
          {expandedSections.has('limits') && (
            <>
              <p className="pt-2 text-xs text-neutral-400">Move robot to limit position, then click Record</p>
              <div className="flex gap-2">
                <Button
                  onClick={recordAllMinLimits}
                  disabled={!isConnected}
                  className="flex-1"
                  variant="caution"
                >
                  Record All Min
                </Button>
                <Button
                  onClick={recordAllMaxLimits}
                  disabled={!isConnected}
                  className="flex-1"
                  variant="caution"
                >
                  Record All Max
                </Button>
              </div>
            </>
          )}
        </div>

        {/* Global Dead Zone */}
        <div className="py-4 space-y-2">
          <SectionHeader title="Dead Zone (All Joints)" section="deadzone" />
          {expandedSections.has('deadzone') && (
            <>
              <div className="flex items-center justify-between pt-2">
                <span className="text-xs text-neutral-400">Raw units</span>
                <span className="text-xs text-neutral-400">{globalDeadZone}</span>
              </div>
              <Slider
                min={0}
                max={100}
                step={1}
                value={globalDeadZone}
                onValueChange={value => handleGlobalDeadZoneChange(Math.round(value))}
                ariaLabel="Global dead zone"
                size="sm"
              />
            </>
          )}
        </div>

        {/* Reset */}
        <div className="py-4">
          <Button
            onClick={resetAllCalibration}
            block
            variant="danger"
          >
            Reset All Calibration
          </Button>
        </div>

        {/* Joint Details (collapsible) */}
        <div className="py-4 space-y-1">
          <SectionHeader title="Joint Details" section="joints" />
          {expandedSections.has('joints') && activeProfile && (
            <div className="pt-2 divide-y divide-neutral-800/60">
              {JOINT_CONFIGS.map((config) => {
                const jointCal = activeProfile.joints[config.name]
                if (!jointCal)
                  return null

                // Find motor ID for this joint
                const motorId = Object.entries(activeProfile.motorMapping).find(
                  ([, j]) => j === config.name,
                )?.[0]
                const rawPos = motorId ? rawPositions[Number.parseInt(motorId)] : undefined
                const calibratedPos = rawPos !== undefined
                  ? getCalibratedPosition(config.name, rawPos)
                  : 0
                const isExpanded = expandedJoint === config.name

                return (
                  <div key={config.name} className="py-2">
                    {/* Joint header */}
                    <Button
                      onClick={() => toggleJoint(config.name)}
                      variant="pure"
                      className="w-full justify-between px-1 py-2 hover:bg-neutral-800/60"
                    >
                      <div className="flex items-center gap-2">
                        <span className={`h-2 w-2 rounded-full ${jointCal.isCalibrated ? 'bg-green-500' : 'bg-neutral-500'}`} />
                        <span className="text-xs text-white font-medium">{config.displayName}</span>
                        {motorId && (
                          <span className="text-[10px] text-neutral-500">
                            M
                            {motorId}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-neutral-400 font-mono">
                          {rawPos !== undefined ? rawPos : '---'}
                        </span>
                        <span className="text-xs text-neutral-500">
                          [
                          {jointCal.minLimit}
                          ,
                          {' '}
                          {jointCal.maxLimit}
                          ]
                        </span>
                        <span className={`rounded px-1 text-[10px] ${jointCal.direction === 1 ? 'bg-primary-500/70' : 'bg-neutral-600/70'}`}>
                          {jointCal.direction === 1 ? '+' : '-'}
                        </span>
                        <svg
                          className={`h-3 w-3 text-neutral-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </Button>

                    {/* Expanded content */}
                    {isExpanded && (
                      <div className="mt-2 border-t border-neutral-800/70 pt-2 space-y-2">
                        {/* Position info */}
                        <div className="grid grid-cols-3 gap-1 text-xs">
                          <div className="rounded bg-neutral-900/70 p-1.5">
                            <span className="text-neutral-400">Raw: </span>
                            <span className="text-white font-mono">{rawPos ?? '---'}</span>
                          </div>
                          <div className="rounded bg-neutral-900/70 p-1.5">
                            <span className="text-neutral-400">Zero: </span>
                            <span className="text-primary-300 font-mono">{jointCal.zeroOffset}</span>
                          </div>
                          <div className="rounded bg-neutral-900/70 p-1.5">
                            <span className="text-neutral-400">Cal: </span>
                            <span className="text-green-400 font-mono">{Math.round(calibratedPos)}</span>
                          </div>
                        </div>

                        {/* Direction toggle */}
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-neutral-400">Direction:</span>
                          <Button
                            onClick={() => setJointDirection(config.name, jointCal.direction === 1 ? -1 : 1)}
                            size="sm"
                            variant={jointCal.direction === 1 ? 'primary' : 'secondary'}
                          >
                            {jointCal.direction === 1 ? 'Normal (+1)' : 'Inverted (-1)'}
                          </Button>
                        </div>

                        {/* Individual controls */}
                        <div className="flex gap-1">
                          <Button
                            onClick={() => setZeroPosition(config.name)}
                            disabled={!isConnected}
                            className="flex-1"
                            size="sm"
                          >
                            Set Zero
                          </Button>
                          <Button
                            onClick={() => recordMinLimit(config.name)}
                            disabled={!isConnected}
                            className="flex-1"
                            size="sm"
                            variant="caution"
                          >
                            Min
                          </Button>
                          <Button
                            onClick={() => recordMaxLimit(config.name)}
                            disabled={!isConnected}
                            className="flex-1"
                            size="sm"
                            variant="caution"
                          >
                            Max
                          </Button>
                          <Button
                            onClick={() => resetCalibration(config.name)}
                            size="sm"
                            variant="danger"
                          >
                            Reset
                          </Button>
                        </div>

                        {/* Dead zone */}
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-neutral-400">Dead Zone</span>
                            <span className="text-neutral-400 font-mono">{jointCal.deadZone}</span>
                          </div>
                          <Slider
                            min={0}
                            max={100}
                            step={1}
                            value={jointCal.deadZone}
                            onValueChange={value => setDeadZone(config.name, Math.round(value))}
                            ariaLabel={`${config.displayName} dead zone`}
                            size="sm"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
