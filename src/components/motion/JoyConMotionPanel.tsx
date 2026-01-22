import type { JointConfig, JointName, RobotEntityNode, TargetPositions } from '@/types/robot'

import { useEffect, useMemo, useRef, useState } from 'react'

import { Button, Select, Slider, Switch } from '@/components/foundation'
import { JOINT_CONFIGS } from '@/constants/robot'
import { useJoyCon } from '@/hooks/useJoyCon'
import { useWebSocket } from '@/hooks/useWebSocket'
import { useRobotStore } from '@/stores/robotStore'
import { cn } from '@/utils/cn'

import { JoyConPreview } from './JoyConPreview'

const AXIS_MAPPING: Array<{ axis: 'alpha' | 'beta' | 'gamma', joint: JointName, label: string }> = [
  { axis: 'alpha', joint: 'shoulder_pan', label: 'Yaw → Shoulder Pan' },
  { axis: 'beta', joint: 'shoulder_lift', label: 'Pitch → Shoulder Lift' },
  { axis: 'gamma', joint: 'wrist_roll', label: 'Roll → Wrist Roll' },
]

const DEADZONE_DEG = 2
const UPDATE_INTERVAL_MS = 60

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function toJointPosition(valueDeg: number, config: JointConfig, sensitivity: number) {
  const normalized = clamp(valueDeg / 45, -1, 1) * sensitivity
  const mid = (config.lowerLimit + config.upperLimit) / 2
  const range = (config.upperLimit - config.lowerLimit) / 2
  return clamp(mid + normalized * range, config.lowerLimit, config.upperLimit)
}

interface JoyConMotionPanelProps {
  name: string
  entityId: string
}

function collectArms(nodes: RobotEntityNode[]): Array<{ id: string, name: string }> {
  const results: Array<{ id: string, name: string }> = []
  nodes.forEach((node) => {
    if (node.kind === 'part' && node.subtype === 'arm') {
      results.push({ id: node.id, name: node.name })
    }
    if (node.children) {
      results.push(...collectArms(node.children))
    }
  })
  return results
}

export function JoyConMotionPanel({ name, entityId }: JoyConMotionPanelProps) {
  const { orientation, connect, isConnected, label, status } = useJoyCon()
  const [enabled, setEnabled] = useState(false)
  const [sensitivity, setSensitivity] = useState(0.7)
  const setAllTargetPositions = useRobotStore(state => state.setAllTargetPositions)
  const mode = useRobotStore(state => state.mode)
  const connectionStatus = useRobotStore(state => state.connectionStatus)
  const targetPositions = useRobotStore(state => state.targetPositions)
  const robotEntities = useRobotStore(state => state.robotEntities)
  const motionBinding = useRobotStore(state => state.motionBindings[entityId] ?? '')
  const setMotionInputBinding = useRobotStore(state => state.setMotionInputBinding)
  const { setAllPositions } = useWebSocket()
  const lastUpdateRef = useRef(0)

  const configs = useMemo(() => {
    const map = new Map<JointName, JointConfig>()
    JOINT_CONFIGS.forEach((config) => {
      map.set(config.name, config)
    })
    return map
  }, [])

  const armOptions = useMemo(() => {
    return collectArms(robotEntities).map(arm => ({ label: arm.name, value: arm.id }))
  }, [robotEntities])

  const hasTarget = Boolean(motionBinding)
  const canEnable = status.supported && hasTarget

  useEffect(() => {
    if (!hasTarget || !status.supported) {
      setEnabled(false)
    }
  }, [hasTarget, status.supported])

  useEffect(() => {
    if (!enabled)
      return
    if (!hasTarget)
      return
    if (!status.supported)
      return

    const now = performance.now()
    if (now - lastUpdateRef.current < UPDATE_INTERVAL_MS)
      return
    lastUpdateRef.current = now

    const next: TargetPositions = { ...targetPositions }
    AXIS_MAPPING.forEach(({ axis, joint }) => {
      const rawValue = orientation[axis]
      const valueDeg = Math.abs(rawValue) < DEADZONE_DEG ? 0 : rawValue
      const config = configs.get(joint)
      if (!config)
        return
      next[joint] = toJointPosition(valueDeg, config, sensitivity)
    })

    setAllTargetPositions(next)

    if (mode === 'control' && connectionStatus === 'connected') {
      setAllPositions(next)
    }
  }, [
    enabled,
    hasTarget,
    status.supported,
    orientation.alpha,
    orientation.beta,
    orientation.gamma,
    sensitivity,
    setAllTargetPositions,
    setAllPositions,
    targetPositions,
    configs,
    mode,
    connectionStatus,
  ])

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-neutral-200/70 bg-neutral-50/80 p-4 text-neutral-900 shadow-xl dark:border-neutral-800/70 dark:bg-neutral-950/70 dark:text-neutral-50">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-base font-semibold">{name}</div>
            <div className="text-xs text-neutral-500 dark:text-neutral-400">{label}</div>
          </div>
          <Button
            onClick={connect}
            disabled={!status.supported}
            variant="secondary-muted"
          >
            Connect Joy-Con
          </Button>
        </div>

        <div className="mt-4 space-y-2">
          <div className="text-xs font-semibold text-neutral-700 dark:text-neutral-200">
            Target Arm
          </div>
          <Select
            options={armOptions}
            placeholder="Select an arm"
            value={motionBinding}
            onValueChange={(value) => {
              setMotionInputBinding(entityId, value || null)
            }}
          />
          {!armOptions.length && (
            <div className="text-[11px] text-neutral-500 dark:text-neutral-400">
              No arm parts found in the environment.
            </div>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between rounded-lg border border-neutral-200/70 bg-white/60 px-3 py-2 text-xs dark:border-neutral-800/70 dark:bg-neutral-900/60">
          <div className="font-semibold text-neutral-700 dark:text-neutral-200">Enable Motion Control</div>
          <Switch checked={enabled} onCheckedChange={setEnabled} disabled={!canEnable} />
        </div>
        {!hasTarget && (
          <div className="text-[11px] text-neutral-500 dark:text-neutral-400">
            Assign a target arm before enabling motion control.
          </div>
        )}

        <div className="mt-4 space-y-2">
          <div className="flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400">
            <span>Sensitivity</span>
            <span className="font-semibold text-neutral-900 dark:text-neutral-100">{sensitivity.toFixed(2)}</span>
          </div>
          <Slider
            min={0.2}
            max={1.5}
            step={0.05}
            value={sensitivity}
            onValueChange={setSensitivity}
            ariaLabel="Joy-Con sensitivity"
            size="sm"
          />
          <div className="text-[11px] text-neutral-500 dark:text-neutral-400">
            Higher sensitivity maps smaller motions to larger joint movements.
          </div>
        </div>
      </div>

      <JoyConPreview orientation={orientation} />

      <div className="rounded-xl border border-neutral-200/70 bg-neutral-50/80 p-4 text-xs text-neutral-600 shadow-xl dark:border-neutral-800/70 dark:bg-neutral-950/70 dark:text-neutral-300">
        <div className="text-[11px] font-semibold uppercase tracking-[0.3em] text-neutral-400">
          Motion Mapping
        </div>
        <div className="mt-3 space-y-2">
          {AXIS_MAPPING.map(({ axis, joint, label }) => (
            <div key={axis} className="flex items-center justify-between rounded-lg border border-neutral-200/70 bg-white/70 px-3 py-2 dark:border-neutral-800/70 dark:bg-neutral-900/60">
              <div className="text-[11px] text-neutral-500 dark:text-neutral-400">{label}</div>
              <div className="text-[11px] font-semibold text-neutral-900 dark:text-neutral-100">
                {axis.toUpperCase()} → {joint}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 text-center text-[11px]">
          {(['alpha', 'beta', 'gamma'] as const).map(key => (
            <div
              key={key}
              className={cn(
                'rounded-lg border border-neutral-200/70 bg-white/70 px-2 py-2 text-neutral-600 dark:border-neutral-800/70 dark:bg-neutral-900/60 dark:text-neutral-300',
                enabled && isConnected ? 'text-emerald-400' : '',
              )}
            >
              <div className="text-[10px] uppercase tracking-[0.2em] text-neutral-400">{key}</div>
              <div className="mt-1 text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                {orientation[key].toFixed(1)}°
              </div>
            </div>
          ))}
        </div>
        <div className="mt-3 text-[11px] text-neutral-500 dark:text-neutral-400">
          {mode === 'control' ? 'Control mode active.' : 'Switch to control mode to send motion commands.'}
        </div>
      </div>
    </div>
  )
}
