import type { JointName } from '@/types/robot'

import { useFrame } from '@react-three/fiber'
import { useEffect, useRef } from 'react'

import * as THREE from 'three'

import { JOINT_CONFIGS } from '@/constants/robot'
import { useURDFLoader } from '@/hooks/useURDFLoader'

const URDF_PATH = '/robot/so_arm101.urdf'

// Ghost material colors
const GHOST_COLOR = new THREE.Color('#22c55e') // Green
const HIGHLIGHT_COLOR = new THREE.Color('#06b6d4') // Cyan

interface GhostRobotModelProps {
  highlightedJoint?: JointName | null
  opacity?: number
}

export function GhostRobotModel({
  highlightedJoint = null,
  opacity = 0.3,
}: GhostRobotModelProps) {
  const { robot, loading, error } = useURDFLoader(URDF_PATH)
  const groupRef = useRef<THREE.Group>(null)
  const materialsRef = useRef<Map<THREE.Mesh, THREE.Material | THREE.Material[]>>(new Map())

  // Store original materials and apply ghost materials
  useEffect(() => {
    if (!robot)
      return

    const originalMaterials = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>()

    robot.traverse((child) => {
      const mesh = child as THREE.Mesh
      if (!mesh.isMesh)
        return

      // Store original material
      originalMaterials.set(mesh, mesh.material)

      // Create ghost material
      const ghostMaterial = new THREE.MeshStandardMaterial({
        color: GHOST_COLOR,
        transparent: true,
        opacity,
        side: THREE.DoubleSide,
        depthWrite: false,
      })

      mesh.material = ghostMaterial
      mesh.renderOrder = -1 // Render behind the real robot
    })

    materialsRef.current = originalMaterials

    // Cleanup: restore original materials
    return () => {
      robot.traverse((child) => {
        const mesh = child as THREE.Mesh
        if (!mesh.isMesh)
          return

        const original = originalMaterials.get(mesh)
        if (original) {
          // Dispose ghost material
          const currentMaterial = mesh.material
          if (Array.isArray(currentMaterial)) {
            currentMaterial.forEach(m => m.dispose())
          }
          else if (currentMaterial) {
            currentMaterial.dispose()
          }
          mesh.material = original
        }
      })
    }
  }, [robot, opacity])

  // Update highlight when highlightedJoint changes
  useEffect(() => {
    if (!robot)
      return

    robot.traverse((child) => {
      const mesh = child as THREE.Mesh
      if (!mesh.isMesh)
        return

      const material = mesh.material as THREE.MeshStandardMaterial
      if (!material || !material.isMeshStandardMaterial)
        return

      // Check if this mesh belongs to the highlighted joint
      let isHighlighted = false
      if (highlightedJoint) {
        // Find the joint config for the highlighted joint
        const jointConfig = JOINT_CONFIGS.find(c => c.name === highlightedJoint)
        if (jointConfig) {
          // Check if this mesh is a descendant of the joint
          let parent = mesh.parent
          while (parent) {
            if (parent.name === highlightedJoint || parent.name.includes(highlightedJoint)) {
              isHighlighted = true
              break
            }
            parent = parent.parent
          }
        }
      }

      // Update material color and opacity
      if (isHighlighted) {
        material.color.copy(HIGHLIGHT_COLOR)
        material.opacity = 0.6
      }
      else {
        material.color.copy(GHOST_COLOR)
        material.opacity = opacity
      }
    })
  }, [robot, highlightedJoint, opacity])

  // Set all joints to zero position (target pose)
  useFrame(() => {
    if (!robot)
      return

    JOINT_CONFIGS.forEach(({ name }) => {
      if (robot.joints[name]) {
        robot.setJointValue(name, 0) // All joints at zero
      }
    })
  })

  if (loading || error || !robot) {
    return null
  }

  return (
    <group ref={groupRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
      <primitive object={robot} />
    </group>
  )
}
