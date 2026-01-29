<script setup lang="ts">
import { watchEffect } from 'vue'
import { useURDFLoader } from '@/composables/useURDFLoader'
import { useRobotStore } from '@/stores/robotStore'
import { DEFAULT_ROBOT_ID } from '@/constants/robotEntities'

const URDF_PATH = '/robot/so_arm101.urdf'
const { robot, loading, error } = useURDFLoader(URDF_PATH)
const robotStore = useRobotStore()

watchEffect(() => {
  if (!robot.value) return

  // Apply joint positions
  for (const [name, jointState] of Object.entries(robotStore.joints)) {
    const joint = robot.value.joints[name]
    if (joint) {
      joint.setJointValue(jointState.position)
    }
  }
})
</script>

<template>
  <primitive v-if="robot" :object="robot" :name="DEFAULT_ROBOT_ID" cast-shadow receive-shadow />
</template>
