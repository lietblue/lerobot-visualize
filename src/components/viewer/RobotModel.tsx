import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { URDFRobot } from 'urdf-loader';
import * as THREE from 'three';
import { useRobotStore } from '@/stores/robotStore';
import type { JointName } from '@/types/robot';
import { JOINT_CONFIGS } from '@/constants/robot';

interface RobotModelProps {
  robot: URDFRobot;
}

export function RobotModel({ robot }: RobotModelProps) {
  const groupRef = useRef<THREE.Group>(null);
  const joints = useRobotStore((state) => state.joints);
  const mode = useRobotStore((state) => state.mode);
  const targetPositions = useRobotStore((state) => state.targetPositions);

  // Add the robot to the scene
  useEffect(() => {
    if (groupRef.current && robot) {
      // Clear existing children
      while (groupRef.current.children.length > 0) {
        groupRef.current.remove(groupRef.current.children[0]);
      }

      // Add the robot
      groupRef.current.add(robot);

      // Set initial joint positions to 0
      JOINT_CONFIGS.forEach(({ name }) => {
        if (robot.joints[name]) {
          robot.setJointValue(name, 0);
        }
      });
    }
  }, [robot]);

  // Update joint positions every frame
  useFrame(() => {
    if (!robot) return;

    JOINT_CONFIGS.forEach(({ name }) => {
      const jointName = name as JointName;

      // In readonly mode, use actual positions from WebSocket
      // In control mode, use target positions
      const position = mode === 'readonly'
        ? joints[jointName]?.position ?? 0
        : targetPositions[jointName] ?? 0;

      if (robot.joints[jointName]) {
        robot.setJointValue(jointName, position);
      }
    });
  });

  return (
    <group ref={groupRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} />
  );
}
