<script setup lang="ts">
import { watchEffect } from 'vue'
import { useURDFLoader } from '@/composables/useURDFLoader'
import { useRobotStore } from '@/stores/robotStore'
import * as THREE from 'three'
import { JointName } from '@/types/robot'

const props = defineProps<{
  highlightedJoint: JointName | null
}>()

const URDF_PATH = '/robot/so_arm101.urdf'
const { robot } = useURDFLoader(URDF_PATH)
const robotStore = useRobotStore()

const ghostMaterial = new THREE.MeshBasicMaterial({
  color: 0x4ade80,
  transparent: true,
  opacity: 0.3,
  wireframe: true,
})

watchEffect(() => {
  if (!robot.value) return

  robot.value.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.material = ghostMaterial
      child.castShadow = false
      child.receiveShadow = false
    }
  })

  for (const [name, pos] of Object.entries(robotStore.targetPositions)) {
      const joint = robot.value.joints[name]
      if (joint) {
          joint.setJointValue(pos)
      }
  }
})
</script>

<template>
  <primitive v-if="robot" :object="robot" />
</template>
