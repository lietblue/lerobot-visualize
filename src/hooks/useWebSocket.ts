import { useEffect, useCallback } from 'react';
import { wsService } from '@/services/websocketService';
import { useRobotStore } from '@/stores/robotStore';
import type { ServerMessage } from '@/types/websocket';
import type { JointName, TargetPositions, MotorId } from '@/types/robot';
import { MOTOR_TO_JOINT } from '@/constants/robot';

export function useWebSocket() {
  const {
    connectionStatus,
    wsUrl,
    mode,
    setConnectionStatus,
    setErrorMessage,
    updateJoints,
    setMotorCount,
    setTorqueEnabled,
    setAllTorqueEnabled,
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
          // Update torque state from joint data
          Object.entries(message.joints).forEach(([jointName, jointState]) => {
            if (jointState.torqueEnabled !== undefined) {
              setTorqueEnabled(jointName as JointName, jointState.torqueEnabled);
            }
          });
          break;

        case 'torque_status':
          // Handle torque status response
          if (message.motors) {
            message.motors.forEach((motorId) => {
              const jointName = MOTOR_TO_JOINT[motorId as MotorId];
              if (jointName) {
                setTorqueEnabled(jointName, message.enabled);
              }
            });
          } else {
            setAllTorqueEnabled(message.enabled);
          }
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
  }, [setMotorCount, updateJoints, setErrorMessage, setTorqueEnabled, setAllTorqueEnabled]);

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

  // Freeup motor(s) - disable torque for manual movement
  const freeup = useCallback((motorId?: MotorId) => {
    wsService.freeup(motorId);
  }, []);

  // Lock motor(s) - enable torque
  const lock = useCallback((motorId?: MotorId) => {
    wsService.lock(motorId);
  }, []);

  // Freeup all motors
  const freeupAll = useCallback(() => {
    wsService.freeup();
  }, []);

  // Lock all motors
  const lockAll = useCallback(() => {
    wsService.lock();
  }, []);

  return {
    connectionStatus,
    connect,
    disconnect,
    setJointPosition,
    setAllPositions,
    freeup,
    lock,
    freeupAll,
    lockAll,
    isConnected: connectionStatus === 'connected',
  };
}
