import type { MotorId } from './robot';

// ========== Rust Protocol (lerobot-rc) ==========

// Base message format for Rust protocol
export interface ProtocolMessage<T = unknown> {
  type: string;
  data: T;
}

// servo:move request data
export interface ServoMoveData {
  id: number;
  pos?: number;      // Target position (raw units 0-4095)
  delta?: number;    // Relative movement
  speed?: number;    // Movement speed
  clamp?: {          // Optional position clamp
    min?: number;
    max?: number;
  };
}

// servo:move:ack response data
export interface ServoMoveAckData {
  id: number;
  pos: number;       // Final position
  speed: number;
  requested?: number;
  clamped?: boolean;
  clamp?: {
    min: number;
    max: number;
  };
}

// telemetry:servos data
export interface TelemetryJoint {
  id: number;
  pos: number;       // Position in raw units (0-4095)
  speed: number;
  load: number;
  current: number;
  move: number;
  voltage: number;
  temp: number;
}

export interface TelemetryServosData {
  ts: number;        // Timestamp
  joints: TelemetryJoint[];
}

// servo:torque:enable/disable request data
export interface ServoTorqueData {
  id: number;
}

// servos:torque:enable/disable request data (multiple servos)
export interface ServosTorqueData {
  ids: number[];
}

// servo:torque:*:ack response data
export interface TorqueAckData {
  id?: number;
  ids?: number[];
  enabled: boolean;
  ok: boolean;
}

// Error response data
export interface ErrorData {
  code: number;
  message: string;
}

// ========== Rust Protocol Message Types ==========

// Client messages (requests)
export type RustClientMessage =
  | ProtocolMessage<ServoMoveData>      // type: "servo:move"
  | ProtocolMessage<ServoTorqueData>    // type: "servo:torque:enable" | "servo:torque:disable"
  | ProtocolMessage<ServosTorqueData>;  // type: "servos:torque:enable" | "servos:torque:disable"

// Server messages (responses)
export type RustServerMessage =
  | ProtocolMessage<ServoMoveAckData>   // type: "servo:move:ack"
  | ProtocolMessage<TelemetryServosData>// type: "telemetry:servos"
  | ProtocolMessage<TorqueAckData>      // type: "servo:torque:enable:ack" | etc.
  | ProtocolMessage<ErrorData>;         // type: "error"

// ========== Legacy Protocol (for reference, now removed) ==========

// Motor info for motors list
export interface MotorInfo {
  id: MotorId;
  name: string;
  joint: string;
}

// Error codes
export const ErrorCodes = {
  UNKNOWN_MESSAGE_TYPE: 1001,
  INVALID_JSON: 1002,
  MISSING_REQUIRED_FIELD: 1003,
  INVALID_MOTOR_ID: 2001,
  POSITION_OUT_OF_RANGE: 2002,
  MOTOR_NOT_RESPONDING: 3001,
} as const;
