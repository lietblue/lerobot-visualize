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

export type ClientMessage =
  | ListMotorsRequest
  | GetPositionsRequest
  | SetPositionRequest
  | SetAllPositionsRequest
  | SubscribeRequest
  | UnsubscribeRequest;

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

export type ServerMessage =
  | MotorsListResponse
  | PositionsResponse
  | AckResponse
  | ErrorResponse;

// Error codes
export const ErrorCodes = {
  UNKNOWN_MESSAGE_TYPE: 1001,
  INVALID_JSON: 1002,
  MISSING_REQUIRED_FIELD: 1003,
  INVALID_MOTOR_ID: 2001,
  POSITION_OUT_OF_RANGE: 2002,
  MOTOR_NOT_RESPONDING: 3001,
} as const;
