import type { ClientMessage, ServerMessage } from '@/types/websocket';
import type { JointName, MotorId, TargetPositions } from '@/types/robot';
import { JOINT_TO_MOTOR, DEFAULT_UPDATE_INTERVAL } from '@/constants/robot';

export type MessageHandler = (message: ServerMessage) => void;

class WebSocketService {
  private ws: WebSocket | null = null;
  private url: string = '';
  private messageHandlers: Set<MessageHandler> = new Set();
  private reconnectAttempts: number = 0;
  private maxReconnectAttempts: number = 5;
  private reconnectDelay: number = 2000;
  private reconnectTimeout: number | null = null;
  private isManualDisconnect: boolean = false;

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

  send(message: ClientMessage): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
    } else {
      console.warn('Cannot send message: WebSocket is not connected');
    }
  }

  // Convenience methods
  listMotors(): void {
    this.send({ type: 'list_motors' });
  }

  getPositions(): void {
    this.send({ type: 'get_positions' });
  }

  setPosition(motorId: MotorId, position: number, speed: number = 1.0): void {
    this.send({
      type: 'set_position',
      motor_id: motorId,
      position,
      speed,
    });
  }

  setJointPosition(joint: JointName, position: number, speed: number = 1.0): void {
    const motorId = JOINT_TO_MOTOR[joint];
    this.setPosition(motorId, position, speed);
  }

  setAllPositions(positions: TargetPositions, speed: number = 1.0): void {
    this.send({
      type: 'set_all_positions',
      positions,
      speed,
    });
  }

  subscribe(interval: number = DEFAULT_UPDATE_INTERVAL): void {
    this.send({
      type: 'subscribe',
      interval,
    });
  }

  unsubscribe(): void {
    this.send({ type: 'unsubscribe' });
  }

  // Freeup - release motor torque for manual movement
  freeup(motorId?: MotorId): void {
    this.send({
      type: 'freeup',
      motor_id: motorId,
    });
  }

  // Lock - enable motor torque
  lock(motorId?: MotorId): void {
    this.send({
      type: 'lock',
      motor_id: motorId,
    });
  }

  isConnected(): boolean {
    return this.ws !== null && this.ws.readyState === WebSocket.OPEN;
  }
}

// Singleton instance
export const wsService = new WebSocketService();
