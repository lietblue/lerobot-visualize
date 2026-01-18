// Joint names as defined in the URDF
export type JointName =
  | 'shoulder_pan'
  | 'shoulder_lift'
  | 'elbow_flex'
  | 'wrist_flex'
  | 'wrist_roll'
  | 'gripper';

// Motor ID mapping (1-6)
export type MotorId = 1 | 2 | 3 | 4 | 5 | 6;

// Joint state received from the robot
export interface JointState {
  position: number;  // Current position in radians
  velocity: number;  // Current velocity in rad/s
  load: number;      // Current load percentage
  torqueEnabled?: boolean;  // Whether torque is enabled (locked)
}

// Torque state for all joints
export type TorqueState = Record<JointName, boolean>;

// Joint configuration
export interface JointConfig {
  motorId: MotorId;
  name: JointName;
  displayName: string;
  lowerLimit: number;  // Lower limit in radians
  upperLimit: number;  // Upper limit in radians
  defaultPosition: number;
}

// All joints state
export type JointsState = Record<JointName, JointState>;

// Target positions for all joints
export type TargetPositions = Record<JointName, number>;

// Connection status
export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error';

// Control mode
export type ControlMode = 'readonly' | 'control';

// Calibration data for a single joint
export interface JointCalibration {
  zeroOffset: number;       // Raw position that should be treated as zero
  minLimit: number;         // Recorded minimum limit
  maxLimit: number;         // Recorded maximum limit
  deadZone: number;         // Dead zone threshold (positions within this range from zero are treated as zero)
  isCalibrated: boolean;    // Whether this joint has been calibrated
}

// All joints calibration
export type JointsCalibration = Record<JointName, JointCalibration>;

// Robot store state
export interface RobotState {
  // Connection
  connectionStatus: ConnectionStatus;
  wsUrl: string;
  errorMessage: string | null;

  // Robot state
  joints: JointsState;
  targetPositions: TargetPositions;

  // Control mode
  mode: ControlMode;

  // Motor info
  motorCount: number;

  // Torque state
  torqueEnabled: TorqueState;

  // Calibration
  calibration: JointsCalibration;
  isRecording: boolean;
  recordingType: 'min' | 'max' | null;

  // Actions
  setConnectionStatus: (status: ConnectionStatus) => void;
  setWsUrl: (url: string) => void;
  setErrorMessage: (message: string | null) => void;
  updateJoints: (joints: JointsState) => void;
  setTargetPosition: (joint: JointName, position: number) => void;
  setAllTargetPositions: (positions: TargetPositions) => void;
  setMode: (mode: ControlMode) => void;
  setMotorCount: (count: number) => void;
  resetToDefaults: () => void;

  // Torque actions
  setTorqueEnabled: (joint: JointName, enabled: boolean) => void;
  setAllTorqueEnabled: (enabled: boolean) => void;

  // Calibration actions
  setZeroPosition: (joint: JointName) => void;
  setAllZeroPositions: () => void;
  recordMinLimit: (joint: JointName) => void;
  recordMaxLimit: (joint: JointName) => void;
  recordAllMinLimits: () => void;
  recordAllMaxLimits: () => void;
  setDeadZone: (joint: JointName, value: number) => void;
  setAllDeadZones: (value: number) => void;
  resetCalibration: (joint: JointName) => void;
  resetAllCalibration: () => void;
  saveCalibration: () => void;
  loadCalibration: () => void;
  getCalibratedPosition: (joint: JointName, rawPosition: number) => number;
}
