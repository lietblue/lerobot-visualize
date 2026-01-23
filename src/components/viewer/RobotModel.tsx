import type { URDFRobot } from 'urdf-loader'

import type { JointName } from '@/types/robot'

import { useFrame } from '@react-three/fiber'
import { useEffect, useRef } from 'react'

import * as THREE from 'three'

import { JOINT_CONFIGS } from '@/constants/robot'
import { DEFAULT_ARM_ENTITY_ID } from '@/constants/robotEntities'
import { useRobotStore } from '@/stores/robotStore'

interface RobotModelProps {
  robot: URDFRobot
  robotId: string
}

const OUTLINE_COLOR = new THREE.Color('#fbbf24')
const OUTLINE_SCALE = 1.03

export function RobotModel({ robot, robotId }: RobotModelProps) {
  const groupRef = useRef<THREE.Group>(null)
  const joints = useRobotStore(state => state.joints)
  const mode = useRobotStore(state => state.mode)
  const targetPositions = useRobotStore(state => state.targetPositions)
  const selectedEntityId = useRobotStore(state => state.selectedEntityId)
  const selectEntityFromScene = useRobotStore(state => state.selectEntityFromScene)

  const isSelected = selectedEntityId === DEFAULT_ARM_ENTITY_ID

  // Initialize joint positions when the robot is ready
  useEffect(() => {
    if (!robot)
      return

    JOINT_CONFIGS.forEach(({ name }) => {
      if (robot.joints[name]) {
        robot.setJointValue(name, 0)
      }
    })
  }, [robot])

  useEffect(() => {
    if (!robot)
      return

    robot.traverse((child) => {
      const mesh = child as THREE.Mesh
      if (!mesh.isMesh)
        return
      if (mesh.userData.isOutline)
        return

      const existing = mesh.userData.outlineMesh as THREE.Mesh | undefined
      if (isSelected) {
        if (!existing) {
          const outline = new THREE.Mesh(
            mesh.geometry,
            new THREE.MeshBasicMaterial({
              color: OUTLINE_COLOR,
              side: THREE.BackSide,
              transparent: true,
              opacity: 0.8,
              depthWrite: false,
            }),
          )
          outline.scale.setScalar(OUTLINE_SCALE)
          outline.userData.isOutline = true
          outline.renderOrder = 1
          mesh.add(outline)
          mesh.userData.outlineMesh = outline
        }
      }
      else if (existing) {
        mesh.remove(existing)
        const materials = Array.isArray(existing.material) ? existing.material : [existing.material]
        materials.forEach(material => material.dispose())
        mesh.userData.outlineMesh = undefined
      }
    })
  }, [robot, isSelected])

  // Update joint positions every frame
  useFrame(() => {
    if (!robot)
      return

    JOINT_CONFIGS.forEach(({ name }) => {
      const jointName = name as JointName

      // In readonly mode, use actual positions from WebSocket
      // In control mode, use target positions
      const position = mode === 'readonly'
        ? joints[jointName]?.position ?? 0
        : targetPositions[jointName] ?? 0

      if (robot.joints[jointName]) {
        robot.setJointValue(jointName, position)
      }
    })
  })

  return (
    <group ref={groupRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
      <primitive
        object={robot}
        onPointerDown={(event: { stopPropagation: () => void }) => {
          event.stopPropagation()
          selectEntityFromScene(robotId, DEFAULT_ARM_ENTITY_ID, 'part')
        }}
      />
    </group>
  )
}
