import type { JointConfig, JointName, MotorId, JointsState, TargetPositions, JointsCalibration, JointCalibration } from '@/types/robot';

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
];

// Motor ID to Joint Name mapping
export const MOTOR_TO_JOINT: Record<MotorId, JointName> = {
  1: 'shoulder_pan',
  2: 'shoulder_lift',
  3: 'elbow_flex',
  4: 'wrist_flex',
  5: 'wrist_roll',
  6: 'gripper',
};

// Joint Name to Motor ID mapping
export const JOINT_TO_MOTOR: Record<JointName, MotorId> = {
  shoulder_pan: 1,
  shoulder_lift: 2,
  elbow_flex: 3,
  wrist_flex: 4,
  wrist_roll: 5,
  gripper: 6,
};

// Get joint config by name
export function getJointConfig(name: JointName): JointConfig | undefined {
  return JOINT_CONFIGS.find(config => config.name === name);
}

// Get joint config by motor ID
export function getJointConfigByMotorId(motorId: MotorId): JointConfig | undefined {
  return JOINT_CONFIGS.find(config => config.motorId === motorId);
}

// Default joints state
export const DEFAULT_JOINTS_STATE: JointsState = {
  shoulder_pan: { position: 0, velocity: 0, load: 0 },
  shoulder_lift: { position: 0, velocity: 0, load: 0 },
  elbow_flex: { position: 0, velocity: 0, load: 0 },
  wrist_flex: { position: 0, velocity: 0, load: 0 },
  wrist_roll: { position: 0, velocity: 0, load: 0 },
  gripper: { position: 0, velocity: 0, load: 0 },
};

// Default target positions
export const DEFAULT_TARGET_POSITIONS: TargetPositions = {
  shoulder_pan: 0,
  shoulder_lift: 0,
  elbow_flex: 0,
  wrist_flex: 0,
  wrist_roll: 0,
  gripper: 0,
};

// Default WebSocket URL
export const DEFAULT_WS_URL = 'ws://localhost:8080';

// Update interval for subscription (ms)
export const DEFAULT_UPDATE_INTERVAL = 50;
