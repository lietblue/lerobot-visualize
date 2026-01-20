import type { ProtocolMessage, TelemetryServosData, ServoMoveAckData, TorqueAckData, ErrorData } from '@/types/websocket';
import type { JointName, MotorId, TargetPositions } from '@/types/robot';
import { JOINT_TO_MOTOR } from '@/constants/robot';
import { radiansToServoUnits } from '@/utils/conversion';

// Server message union type
export type ServerMessage = ProtocolMessage<TelemetryServosData | ServoMoveAckData | TorqueAckData | ErrorData>;

export type MessageHandler = (message: ServerMessage) => void;

// Default speed for servo movements (percentage 1-100, will be scaled to servo units)
const DEFAULT_SPEED = 50;

// Throttle interval for position commands (ms)
const POSITION_THROTTLE_MS = 50;

// Scale UI speed (1-100) to servo speed units (30-3000)
// 1 = very slow (30), 50 = medium (1500), 100 = fast (3000)
function scaleSpeedToServoUnits(uiSpeed: number): number {
  return Math.round(uiSpeed * 30);
}

// Pending position command
interface PendingPosition {
  position: number;
  speed: number;
  timeoutId: number;
}

class WebSocketService {
  private ws: WebSocket | null = null;
  private url: string = '';
  private messageHandlers: Set<MessageHandler> = new Set();
  private reconnectAttempts: number = 0;
  private maxReconnectAttempts: number = 5;
  private reconnectDelay: number = 2000;
  private reconnectTimeout: number | null = null;
  private isManualDisconnect: boolean = false;

  // Throttle state for position commands (per motor)
  private lastPositionSent: Map<MotorId, number> = new Map();
  private pendingPositions: Map<MotorId, PendingPosition> = new Map();

  // Connection state callbacks
  onConnectionChange?: (status: 'disconnected' | 'connecting' | 'connected' | 'error') => void;
  onError?: (message: string) => void;

  connect(url: string): void {
    this.url = url;
    this.isManualDisconnect = false;
    this.reconnectAttempts = 0;

    this.onConnectionChange?.('connecting');

    try {
      this.ws = new WebSocket(url);

      this.ws.onopen = () => {
        console.log('WebSocket connected');
        this.reconnectAttempts = 0;
        this.onConnectionChange?.('connected');
      };

      this.ws.onclose = (event) => {
        console.log('WebSocket closed:', event.code, event.reason);
        this.ws = null;

        if (!this.isManualDisconnect) {
          this.onConnectionChange?.('disconnected');
          this.attemptReconnect();
        } else {
          this.onConnectionChange?.('disconnected');
        }
      };

      this.ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        this.onError?.('Connection error occurred');
        this.onConnectionChange?.('error');
      };

      this.ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data) as ServerMessage;
          console.log('[wsService] Received message:', message.type, message.data);
          this.handleMessage(message);
        } catch (error) {
          console.error('Failed to parse message:', error);
        }
      };
    } catch (error) {
      console.error('Failed to create WebSocket:', error);
      this.onError?.('Failed to create connection');
      this.onConnectionChange?.('error');
    }
  }

  disconnect(): void {
    this.isManualDisconnect = true;

    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }

    // Clear any pending position commands
    for (const pending of this.pendingPositions.values()) {
      clearTimeout(pending.timeoutId);
    }
    this.pendingPositions.clear();
    this.lastPositionSent.clear();

    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }

    this.onConnectionChange?.('disconnected');
  }

  private attemptReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.log('Max reconnect attempts reached');
      this.onError?.('Connection lost. Max reconnect attempts reached.');
      return;
    }

    this.reconnectAttempts++;
    console.log(`Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`);

    this.reconnectTimeout = window.setTimeout(() => {
      this.connect(this.url);
    }, this.reconnectDelay);
  }

  private handleMessage(message: ServerMessage): void {
    this.messageHandlers.forEach((handler) => {
      handler(message);
    });
  }

  addMessageHandler(handler: MessageHandler): void {
    this.messageHandlers.add(handler);
  }

  removeMessageHandler(handler: MessageHandler): void {
    this.messageHandlers.delete(handler);
  }

  private send<T>(type: string, data: T): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      const message: ProtocolMessage<T> = { type, data };
      this.ws.send(JSON.stringify(message));
    } else {
      console.warn('Cannot send message: WebSocket is not connected');
    }
  }

  // ========== Position Commands ==========

  /**
   * Send position command immediately (internal use)
   */
  private sendPositionNow(motorId: MotorId, position: number, speed: number): void {
    const rawPos = radiansToServoUnits(position);
    const servoSpeed = scaleSpeedToServoUnits(speed);
    console.log(`[wsService] Sending servo:move - motor=${motorId}, radians=${position.toFixed(4)}, raw=${rawPos}, speed=${speed}%->${servoSpeed}`);
    this.send('servo:move', {
      id: motorId,
      pos: rawPos,
      speed: servoSpeed,
    });
    this.lastPositionSent.set(motorId, Date.now());
  }

  /**
   * Set position for a single motor (throttled)
   * @param motorId Motor ID (1-6)
   * @param position Position in radians
   * @param speed Speed percentage (0-100), default 50
   */
  setPosition(motorId: MotorId, position: number, speed: number = DEFAULT_SPEED): void {
    const now = Date.now();
    const lastSent = this.lastPositionSent.get(motorId) || 0;
    const timeSinceLastSend = now - lastSent;

    // Cancel any pending position for this motor
    const pending = this.pendingPositions.get(motorId);
    if (pending) {
      clearTimeout(pending.timeoutId);
      this.pendingPositions.delete(motorId);
    }

    // If enough time has passed, send immediately
    if (timeSinceLastSend >= POSITION_THROTTLE_MS) {
      this.sendPositionNow(motorId, position, speed);
    } else {
      // Schedule to send after throttle interval
      const delay = POSITION_THROTTLE_MS - timeSinceLastSend;
      const timeoutId = window.setTimeout(() => {
        this.pendingPositions.delete(motorId);
        this.sendPositionNow(motorId, position, speed);
      }, delay);

      this.pendingPositions.set(motorId, { position, speed, timeoutId });
    }
  }

  /**
   * Set position for a single joint by name
   * @param joint Joint name
   * @param position Position in radians
   * @param speed Speed percentage (0-100), default 50
   */
  setJointPosition(joint: JointName, position: number, speed: number = DEFAULT_SPEED): void {
    const motorId = JOINT_TO_MOTOR[joint];
    this.setPosition(motorId, position, speed);
  }

  /**
   * Set positions for all joints
   * Sends multiple servo:move messages
   * @param positions Target positions in radians, keyed by joint name
   * @param speed Speed percentage (0-100), default 50
   */
  setAllPositions(positions: TargetPositions, speed: number = DEFAULT_SPEED): void {
    for (const [joint, position] of Object.entries(positions)) {
      const motorId = JOINT_TO_MOTOR[joint as JointName];
      if (motorId) {
        this.setPosition(motorId, position, speed);
      }
    }
  }

  // ========== Subscription (No-op for Rust protocol) ==========
  // Telemetry is auto-broadcast by the Rust server, but we keep
  // these methods for UI compatibility

  /**
   * Subscribe to position updates (no-op, telemetry auto-broadcasts)
   */
  subscribe(_interval?: number): void {
    console.log('Subscribe called - telemetry auto-broadcasts in Rust protocol');
  }

  /**
   * Unsubscribe from position updates (no-op)
   */
  unsubscribe(): void {
    console.log('Unsubscribe called - telemetry auto-broadcasts in Rust protocol');
  }

  // ========== Torque Control ==========

  /**
   * Disable motor torque for manual movement (freeup)
   * @param motorId Optional motor ID. If not provided, affects all motors.
   */
  freeup(motorId?: MotorId): void {
    if (motorId !== undefined) {
      this.send('servo:torque:disable', { id: motorId });
    } else {
      this.send('servos:torque:disable', { ids: [1, 2, 3, 4, 5, 6] });
    }
  }

  /**
   * Enable motor torque (lock)
   * @param motorId Optional motor ID. If not provided, affects all motors.
   */
  lock(motorId?: MotorId): void {
    if (motorId !== undefined) {
      this.send('servo:torque:enable', { id: motorId });
    } else {
      this.send('servos:torque:enable', { ids: [1, 2, 3, 4, 5, 6] });
    }
  }

  /**
   * Disable torque for a specific joint
   */
  freeJoint(joint: JointName): void {
    const motorId = JOINT_TO_MOTOR[joint];
    this.freeup(motorId);
  }

  /**
   * Enable torque for a specific joint
   */
  lockJoint(joint: JointName): void {
    const motorId = JOINT_TO_MOTOR[joint];
    this.lock(motorId);
  }

  isConnected(): boolean {
    return this.ws !== null && this.ws.readyState === WebSocket.OPEN;
  }
}

// Singleton instance
export const wsService = new WebSocketService();
