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
}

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
}
