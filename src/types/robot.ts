// Joint names as defined in the URDF
export type JointName
  = | 'shoulder_pan'
    | 'shoulder_lift'
    | 'elbow_flex'
    | 'wrist_flex'
    | 'wrist_roll'
    | 'gripper'

// All joint names as array for iteration
export const JOINT_NAMES: JointName[] = [
  'shoulder_pan',
  'shoulder_lift',
  'elbow_flex',
  'wrist_flex',
  'wrist_roll',
  'gripper',
]

// Motor ID mapping (1-6)
export type MotorId = 1 | 2 | 3 | 4 | 5 | 6

// All motor IDs as array for iteration
export const MOTOR_IDS: MotorId[] = [1, 2, 3, 4, 5, 6]

// Joint state received from the robot
export interface JointState {
  position: number // Current position in radians
  velocity: number // Current velocity in rad/s
  load: number // Current load percentage
  torqueEnabled?: boolean // Whether torque is enabled (locked)
}

// Torque state for all joints
export type TorqueState = Record<JointName, boolean>

// Joint configuration
export interface JointConfig {
  motorId: MotorId
  name: JointName
  displayName: string
  lowerLimit: number // Lower limit in radians
  upperLimit: number // Upper limit in radians
  defaultPosition: number
}

// All joints state
export type JointsState = Record<JointName, JointState>

// Target positions for all joints
export type TargetPositions = Record<JointName, number>

// Connection status
export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error'

// Control mode
export type ControlMode = 'readonly' | 'control'

// Robot entity selection
export type RobotEntityKind = 'robot' | 'group' | 'part' | 'motion-input' | 'sensor'

export interface RobotEntityNode {
  id: string
  name: string
  kind: RobotEntityKind
  robotId: string
  subtype?: string
  children?: RobotEntityNode[]
}

export type ThemeMode = 'light' | 'dark'

// Wrap-around configuration for joints that cross the 0 boundary
export interface WrapAroundConfig {
  enabled: boolean
  // When enabled, position values are treated as continuous across 0-4095 boundary
}

// Calibration data for a single joint
export interface JointCalibration {
  zeroOffset: number // Raw position that should be treated as zero
  minLimit: number // Recorded minimum limit (raw units)
  maxLimit: number // Recorded maximum limit (raw units)
  deadZone: number // Dead zone threshold in raw units
  direction: 1 | -1 // Direction multiplier (motor may be inverted)
  isCalibrated: boolean // Whether this joint has been calibrated
  wrapAround?: WrapAroundConfig // Optional wrap-around configuration
}

// All joints calibration (legacy single-profile format)
export type JointsCalibration = Record<JointName, JointCalibration>

// ========== Enhanced Calibration System (Multi-Profile) ==========

// Calibration profile with motor mapping and per-joint calibration
export interface CalibrationProfile {
  name: string // Profile name (e.g., "default", "work", "home")
  createdAt: number // Unix timestamp (ms)
  updatedAt: number // Unix timestamp (ms)

  // Motor ID → Joint mapping (user configurable)
  motorMapping: Record<number, JointName> // e.g., { 1: 'shoulder_pan', 2: 'elbow_flex', ... }

  // Per-joint calibration
  joints: Record<JointName, {
    zeroOffset: number // Raw position that maps to 0 radians
    minLimit: number // Minimum limit (in raw units)
    maxLimit: number // Maximum limit (in raw units)
    deadZone: number // Dead zone in raw units
    direction: 1 | -1 // Direction multiplier (motor may be inverted)
    isCalibrated: boolean
    wrapAround?: WrapAroundConfig // Optional wrap-around configuration
  }>
}

// Calibration store with multiple profiles
export interface CalibrationStore {
  profiles: CalibrationProfile[] // All saved profiles
  activeProfileName: string // Currently active profile name
}

// Robot store state
export interface RobotState {
  // Connection
  connectionStatus: ConnectionStatus
  wsUrl: string
  wsUrlHistory: string[] // Previously connected URLs
  errorMessage: string | null

  // Robot state
  joints: JointsState
  rawPositions: Record<number, number> // Raw positions by motor ID for calibration display
  targetPositions: TargetPositions

  // Control mode
  mode: ControlMode

  // Motor info
  motorCount: number

  // Servo speed (0-100, maps to actual speed for servo commands)
  servoSpeed: number

  // Torque state
  torqueEnabled: TorqueState

  // Calibration (multi-profile)
  calibrationStore: CalibrationStore
  isRecording: boolean
  recordingType: 'min' | 'max' | null

  // UI selection
  selectedRobotId: string | null
  selectedFromScene: boolean
  selectedEntityId: string | null
  selectedEntityKind: RobotEntityKind | null

  // Environment
  robotEntities: RobotEntityNode[]
  motionBindings: Record<string, string | null>

  // Theme
  theme: ThemeMode

  // Actions
  setConnectionStatus: (status: ConnectionStatus) => void
  setWsUrl: (url: string) => void
  addWsUrlToHistory: (url: string) => void
  setErrorMessage: (message: string | null) => void
  updateJoints: (joints: JointsState) => void
  updateRawPositions: (positions: Record<number, number>) => void
  setTargetPosition: (joint: JointName, position: number) => void
  setAllTargetPositions: (positions: TargetPositions) => void
  setMode: (mode: ControlMode) => void
  setMotorCount: (count: number) => void
  setServoSpeed: (speed: number) => void
  resetToDefaults: () => void

  // Torque actions
  setTorqueEnabled: (joint: JointName, enabled: boolean) => void
  setAllTorqueEnabled: (enabled: boolean) => void

  // Calibration profile actions
  getActiveProfile: () => CalibrationProfile | undefined
  createProfile: (name: string) => void
  duplicateProfile: (sourceName: string, newName: string) => void
  deleteProfile: (name: string) => void
  setActiveProfile: (name: string) => void

  // Motor mapping actions
  setMotorMapping: (motorId: number, jointName: JointName) => void

  // Calibration data actions
  setZeroPosition: (joint: JointName) => void
  setAllZeroPositions: () => void
  setJointDirection: (joint: JointName, direction: 1 | -1) => void
  recordMinLimit: (joint: JointName) => void
  recordMaxLimit: (joint: JointName) => void
  recordAllMinLimits: () => void
  recordAllMaxLimits: () => void
  setDeadZone: (joint: JointName, value: number) => void
  setAllDeadZones: (value: number) => void
  resetCalibration: (joint: JointName) => void
  resetAllCalibration: () => void

  // Calibration persistence
  saveCalibration: () => void
  loadCalibration: () => void
  exportProfiles: () => string
  importProfiles: (json: string) => boolean

  // Helpers
  getCalibratedPosition: (joint: JointName, rawPosition: number) => number
  getMotorIdForJoint: (joint: JointName) => number | undefined
  getJointForMotorId: (motorId: number) => JointName | undefined

  // Selection helpers
  clearRobotSelection: () => void
  selectEntityFromScene: (robotId: string, entityId: string, kind: RobotEntityKind) => void
  selectEntityFromUi: (robotId: string, entityId: string, kind: RobotEntityKind) => void

  // Environment helpers
  addRobotEntity: (kind: RobotEntityKind, name: string, subtype?: string) => void
  addMotionInputGroup: (name: string) => string | null
  moveEntityToGroup: (entityId: string, groupId: string) => void
  ungroupMotionInput: (entityId: string) => void
  resetEnvironment: () => void
  clearAllData: () => void

  // Motion input binding
  setMotionInputBinding: (inputId: string, targetId: string | null) => void

  // Theme helpers
  setTheme: (theme: ThemeMode) => void
  toggleTheme: () => void
}
