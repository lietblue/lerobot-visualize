import type { CalibrationProfile, CalibrationStore, JointCalibration, JointConfig, JointName, JointsState, MotorId, TargetPositions, TorqueState } from '@/types/robot'

import { JOINT_NAMES } from '@/types/robot'

// ========== Servo Unit Constants ==========
// Raw servo units: 0-4095 (12-bit)
export const SERVO_CENTER = 2048
export const SERVO_RANGE = 4096
export const SERVO_MIN = 0
export const SERVO_MAX = 4095

// Joint configurations based on the official URDF
export const JOINT_CONFIGS: JointConfig[] = [
  {
    motorId: 1,
    name: 'shoulder_pan',
    displayName: 'Shoulder Pan',
    lowerLimit: -1.91986,
    upperLimit: 1.91986,
    defaultPosition: 0,
  },
  {
    motorId: 2,
    name: 'shoulder_lift',
    displayName: 'Shoulder Lift',
    lowerLimit: -1.74533,
    upperLimit: 1.74533,
    defaultPosition: 0,
  },
  {
    motorId: 3,
    name: 'elbow_flex',
    displayName: 'Elbow Flex',
    lowerLimit: -1.69,
    upperLimit: 1.69,
    defaultPosition: 0,
  },
  {
    motorId: 4,
    name: 'wrist_flex',
    displayName: 'Wrist Flex',
    lowerLimit: -1.65806,
    upperLimit: 1.65806,
    defaultPosition: 0,
  },
  {
    motorId: 5,
    name: 'wrist_roll',
    displayName: 'Wrist Roll',
    lowerLimit: -2.74385,
    upperLimit: 2.84121,
    defaultPosition: 0,
  },
  {
    motorId: 6,
    name: 'gripper',
    displayName: 'Gripper',
    lowerLimit: -0.174533,
    upperLimit: 1.74533,
    defaultPosition: 0,
  },
]

// Motor ID to Joint Name mapping
export const MOTOR_TO_JOINT: Record<MotorId, JointName> = {
  1: 'shoulder_pan',
  2: 'shoulder_lift',
  3: 'elbow_flex',
  4: 'wrist_flex',
  5: 'wrist_roll',
  6: 'gripper',
}

// Joint Name to Motor ID mapping
export const JOINT_TO_MOTOR: Record<JointName, MotorId> = {
  shoulder_pan: 1,
  shoulder_lift: 2,
  elbow_flex: 3,
  wrist_flex: 4,
  wrist_roll: 5,
  gripper: 6,
}

// Get joint config by name
export function getJointConfig(name: JointName): JointConfig | undefined {
  return JOINT_CONFIGS.find(config => config.name === name)
}

// Get joint config by motor ID
export function getJointConfigByMotorId(motorId: MotorId): JointConfig | undefined {
  return JOINT_CONFIGS.find(config => config.motorId === motorId)
}

// Default joints state
export const DEFAULT_JOINTS_STATE: JointsState = {
  shoulder_pan: { position: 0, velocity: 0, load: 0 },
  shoulder_lift: { position: 0, velocity: 0, load: 0 },
  elbow_flex: { position: 0, velocity: 0, load: 0 },
  wrist_flex: { position: 0, velocity: 0, load: 0 },
  wrist_roll: { position: 0, velocity: 0, load: 0 },
  gripper: { position: 0, velocity: 0, load: 0 },
}

// Default target positions
export const DEFAULT_TARGET_POSITIONS: TargetPositions = {
  shoulder_pan: 0,
  shoulder_lift: 0,
  elbow_flex: 0,
  wrist_flex: 0,
  wrist_roll: 0,
  gripper: 0,
}

// Default WebSocket URL
export const DEFAULT_WS_URL = 'ws://localhost:8080'

// Update interval for subscription (ms)
export const DEFAULT_UPDATE_INTERVAL = 50

// Default calibration for a single joint (now includes direction)
export const DEFAULT_JOINT_CALIBRATION: JointCalibration = {
  zeroOffset: SERVO_CENTER, // Center position (2048)
  minLimit: SERVO_MIN,
  maxLimit: SERVO_MAX,
  deadZone: 10, // ~0.6 degrees in raw units
  direction: 1,
  isCalibrated: false,
}

// Default motor mapping (standard SO-ARM101 configuration)
export const DEFAULT_MOTOR_MAPPING: Record<number, JointName> = {
  1: 'shoulder_pan',
  2: 'shoulder_lift',
  3: 'elbow_flex',
  4: 'wrist_flex',
  5: 'wrist_roll',
  6: 'gripper',
}

// Create default joint calibration for all joints
function createDefaultJointsCalibration(): Record<JointName, JointCalibration> {
  const joints: Record<string, JointCalibration> = {}
  for (const name of JOINT_NAMES) {
    joints[name] = { ...DEFAULT_JOINT_CALIBRATION }
  }
  return joints as Record<JointName, JointCalibration>
}

// Create a default calibration profile
export function createDefaultProfile(name: string = 'default'): CalibrationProfile {
  const now = Date.now()
  return {
    name,
    createdAt: now,
    updatedAt: now,
    motorMapping: { ...DEFAULT_MOTOR_MAPPING },
    joints: createDefaultJointsCalibration(),
  }
}

// Default calibration store with one default profile
export const DEFAULT_CALIBRATION_STORE: CalibrationStore = {
  profiles: [createDefaultProfile('default')],
  activeProfileName: 'default',
}

// LocalStorage key for calibration profiles
export const CALIBRATION_STORAGE_KEY = 'so_arm101_calibration_profiles'

// LocalStorage key for WebSocket URL history
export const WS_URL_HISTORY_KEY = 'so_arm101_ws_url_history'

// Maximum number of URLs to keep in history
export const MAX_WS_URL_HISTORY = 10

// Default torque state (all locked)
export const DEFAULT_TORQUE_STATE: TorqueState = {
  shoulder_pan: true,
  shoulder_lift: true,
  elbow_flex: true,
  wrist_flex: true,
  wrist_roll: true,
  gripper: true,
}
