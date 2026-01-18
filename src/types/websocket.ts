import type { JointsState, MotorId } from './robot';

// ========== Client Request Messages ==========

export interface ListMotorsRequest {
  type: 'list_motors';
}

export interface GetPositionsRequest {
  type: 'get_positions';
}

export interface SetPositionRequest {
  type: 'set_position';
  motor_id: MotorId;
  position: number;
  speed?: number;
}

export interface SetAllPositionsRequest {
  type: 'set_all_positions';
  positions: Record<string, number>;
  speed?: number;
}

export interface SubscribeRequest {
  type: 'subscribe';
  interval?: number;  // Update interval in milliseconds
}

export interface UnsubscribeRequest {
  type: 'unsubscribe';
}

// Freeup - release motor torque for manual movement
export interface FreeupRequest {
  type: 'freeup';
  motor_id?: MotorId;  // Optional: specific motor, or all if not specified
}

// Lock - enable motor torque
export interface LockRequest {
  type: 'lock';
  motor_id?: MotorId;  // Optional: specific motor, or all if not specified
}

export type ClientMessage =
  | ListMotorsRequest
  | GetPositionsRequest
  | SetPositionRequest
  | SetAllPositionsRequest
  | SubscribeRequest
  | UnsubscribeRequest
  | FreeupRequest
  | LockRequest;

// ========== Server Response Messages ==========

export interface MotorInfo {
  id: MotorId;
  name: string;
  joint: string;
}

export interface MotorsListResponse {
  type: 'motors_list';
  count: number;
  motors: MotorInfo[];
}

export interface PositionsResponse {
  type: 'positions';
  timestamp: number;
  joints: JointsState;
}

export interface AckResponse {
  type: 'ack';
  request_type: string;
  success: boolean;
}

export interface ErrorResponse {
  type: 'error';
  code: number;
  message: string;
}

// Torque status response
export interface TorqueStatusResponse {
  type: 'torque_status';
  enabled: boolean;  // true = locked, false = free
  motors?: MotorId[];  // Which motors are affected
}

export type ServerMessage =
  | MotorsListResponse
  | PositionsResponse
  | AckResponse
  | ErrorResponse
  | TorqueStatusResponse;

// Error codes
export const ErrorCodes = {
  UNKNOWN_MESSAGE_TYPE: 1001,
  INVALID_JSON: 1002,
  MISSING_REQUIRED_FIELD: 1003,
  INVALID_MOTOR_ID: 2001,
  POSITION_OUT_OF_RANGE: 2002,
  MOTOR_NOT_RESPONDING: 3001,
} as const;
