import { useEffect, useCallback } from 'react';
import { wsService } from '@/services/websocketService';
import { useRobotStore } from '@/stores/robotStore';
import type { ServerMessage } from '@/types/websocket';
import type { JointName, TargetPositions } from '@/types/robot';

export function useWebSocket() {
  const {
    connectionStatus,
    wsUrl,
    mode,
    setConnectionStatus,
    setErrorMessage,
    updateJoints,
    setMotorCount,
  } = useRobotStore();

  // Handle incoming messages
  useEffect(() => {
    const handleMessage = (message: ServerMessage) => {
      switch (message.type) {
        case 'motors_list':
          setMotorCount(message.count);
          break;

        case 'positions':
          updateJoints(message.joints);
          break;

        case 'error':
          setErrorMessage(message.message);
          break;

        case 'ack':
          // Acknowledgment received
          break;
      }
    };

    wsService.addMessageHandler(handleMessage);

    return () => {
      wsService.removeMessageHandler(handleMessage);
    };
  }, [setMotorCount, updateJoints, setErrorMessage]);

  // Set up connection callbacks
  useEffect(() => {
    wsService.onConnectionChange = (status) => {
      setConnectionStatus(status);

      // When connected, request motor list and subscribe
      if (status === 'connected') {
        wsService.listMotors();
        wsService.subscribe();
      }
    };

    wsService.onError = (message) => {
      setErrorMessage(message);
    };

    return () => {
      wsService.onConnectionChange = undefined;
      wsService.onError = undefined;
    };
  }, [setConnectionStatus, setErrorMessage]);

  // Connect function
  const connect = useCallback(() => {
    wsService.connect(wsUrl);
  }, [wsUrl]);

  // Disconnect function
  const disconnect = useCallback(() => {
    wsService.unsubscribe();
    wsService.disconnect();
  }, []);

  // Set joint position
  const setJointPosition = useCallback((joint: JointName, position: number) => {
    if (mode === 'control') {
      wsService.setJointPosition(joint, position);
    }
  }, [mode]);

  // Set all positions
  const setAllPositions = useCallback((positions: TargetPositions) => {
    if (mode === 'control') {
      wsService.setAllPositions(positions);
    }
  }, [mode]);

  return {
    connectionStatus,
    connect,
    disconnect,
    setJointPosition,
    setAllPositions,
    isConnected: connectionStatus === 'connected',
  };
}
