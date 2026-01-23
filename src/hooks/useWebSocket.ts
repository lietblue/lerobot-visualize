import type { ServerMessage } from '@/services/websocketService'
import type { JointName, JointsState, MotorId, TargetPositions } from '@/types/robot'
import type { ErrorData, TelemetryServosData, TorqueAckData } from '@/types/websocket'

import { useCallback, useEffect } from 'react'

import { MOTOR_TO_JOINT, SERVO_CENTER } from '@/constants/robot'
import { wsService } from '@/services/websocketService'
import { useCalibrationWizardStore } from '@/stores/calibrationWizardStore'
import { useRobotStore } from '@/stores/robotStore'
import { calibratedServoUnitsToRadians } from '@/utils/conversion'

export function useWebSocket() {
  const {
    connectionStatus,
    wsUrl,
    setConnectionStatus,
    setErrorMessage,
    updateJoints,
    updateRawPositions,
    setTorqueEnabled,
    setAllTorqueEnabled,
  } = useRobotStore()

  // Handle incoming messages
  useEffect(() => {
    const handleMessage = (message: ServerMessage) => {
      const { type, data } = message

      // Handle telemetry:servos - position updates
      if (type === 'telemetry:servos') {
        const telemetry = data as TelemetryServosData
        console.log('[useWebSocket] Received telemetry:servos:', telemetry)

        // Get the active calibration profile
        const profile = useRobotStore.getState().getActiveProfile()

        // Get pending calibration from wizard (if active)
        const wizardState = useCalibrationWizardStore.getState()
        const pendingCalibration = wizardState.isActive ? wizardState.pendingCalibration : null

        const joints: JointsState = {} as JointsState
        const rawPositions: Record<number, number> = {}

        telemetry.joints.forEach((joint) => {
          const jointName = MOTOR_TO_JOINT[joint.id as MotorId]
          if (jointName) {
            // Priority: pendingCalibration (wizard) > saved profile > default
            const pendingJoint = pendingCalibration?.[jointName]
            const savedJoint = profile?.joints[jointName]

            // Use pending zeroOffset if set, otherwise fall back to saved, then default
            const zeroOffset = pendingJoint?.zeroOffset ?? savedJoint?.zeroOffset ?? SERVO_CENTER
            const direction = pendingJoint?.direction ?? savedJoint?.direction ?? 1
            const wrapEnabled = pendingJoint?.wrapAround?.enabled ?? savedJoint?.wrapAround?.enabled ?? false

            const radians = calibratedServoUnitsToRadians(joint.pos, zeroOffset, direction, wrapEnabled)
            console.log(`[useWebSocket] Motor ${joint.id} (${jointName}): raw=${joint.pos}, zero=${zeroOffset}, dir=${direction}, wrap=${wrapEnabled} -> radians=${radians.toFixed(4)}`)
            joints[jointName] = {
              position: radians,
              velocity: joint.speed,
              load: joint.load,
            }
          }
          // Store raw positions for calibration
          rawPositions[joint.id] = joint.pos
        })

        console.log('[useWebSocket] Updating joints state:', joints)
        updateJoints(joints)
        updateRawPositions(rawPositions)
        return
      }

      // Handle torque acks
      if (type.startsWith('servo:torque:') && type.endsWith(':ack')) {
        const torqueData = data as TorqueAckData
        if (torqueData.id !== undefined) {
          const jointName = MOTOR_TO_JOINT[torqueData.id as MotorId]
          if (jointName) {
            setTorqueEnabled(jointName, torqueData.enabled)
          }
        }
        return
      }

      if (type.startsWith('servos:torque:') && type.endsWith(':ack')) {
        const torqueData = data as TorqueAckData
        if (torqueData.ids) {
          torqueData.ids.forEach((id) => {
            const jointName = MOTOR_TO_JOINT[id as MotorId]
            if (jointName) {
              setTorqueEnabled(jointName, torqueData.enabled)
            }
          })
        }
        else {
          setAllTorqueEnabled(torqueData.enabled)
        }
        return
      }

      // Handle servo:move:ack - position command acknowledgment
      if (type === 'servo:move:ack') {
        // Acknowledgment received, no action needed
        return
      }

      // Handle error
      if (type === 'error') {
        const errorData = data as ErrorData
        setErrorMessage(errorData.message)
      }
    }

    wsService.addMessageHandler(handleMessage)

    return () => {
      wsService.removeMessageHandler(handleMessage)
    }
  }, [updateJoints, updateRawPositions, setErrorMessage, setTorqueEnabled, setAllTorqueEnabled])

  // Set up connection callbacks
  useEffect(() => {
    wsService.onConnectionChange = (status) => {
      setConnectionStatus(status)

      // When connected, telemetry auto-broadcasts - no need to subscribe
      if (status === 'connected') {
        // Telemetry auto-broadcasts in Rust protocol
        wsService.subscribe() // No-op but kept for compatibility
      }
    }

    wsService.onError = (message) => {
      setErrorMessage(message)
    }

    return () => {
      wsService.onConnectionChange = undefined
      wsService.onError = undefined
    }
  }, [setConnectionStatus, setErrorMessage])

  // Connect function
  const connect = useCallback(() => {
    wsService.connect(wsUrl)
  }, [wsUrl])

  // Disconnect function
  const disconnect = useCallback(() => {
    wsService.unsubscribe()
    wsService.disconnect()
  }, [])

  // Set joint position
  const setJointPosition = useCallback((joint: JointName, position: number) => {
    // Access mode and speed directly from store to avoid stale closure
    const { mode: currentMode, servoSpeed } = useRobotStore.getState()
    console.log(`[useWebSocket] setJointPosition called: joint=${joint}, position=${position}, mode=${currentMode}, speed=${servoSpeed}`)
    if (currentMode === 'control') {
      wsService.setJointPosition(joint, position, servoSpeed)
    }
  }, [])

  // Set all positions
  const setAllPositions = useCallback((positions: TargetPositions) => {
    // Access mode and speed directly from store to avoid stale closure
    const { mode: currentMode, servoSpeed } = useRobotStore.getState()
    if (currentMode === 'control') {
      wsService.setAllPositions(positions, servoSpeed)
    }
  }, [])

  // Freeup motor(s) - disable torque for manual movement
  const freeup = useCallback((motorId?: MotorId) => {
    wsService.freeup(motorId)
  }, [])

  // Lock motor(s) - enable torque
  const lock = useCallback((motorId?: MotorId) => {
    wsService.lock(motorId)
  }, [])

  // Freeup all motors
  const freeupAll = useCallback(() => {
    wsService.freeup()
  }, [])

  // Lock all motors
  const lockAll = useCallback(() => {
    wsService.lock()
  }, [])

  return {
    connectionStatus,
    connect,
    disconnect,
    setJointPosition,
    setAllPositions,
    freeup,
    lock,
    freeupAll,
    lockAll,
    isConnected: connectionStatus === 'connected',
  }
}
