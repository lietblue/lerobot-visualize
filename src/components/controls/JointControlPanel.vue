<script setup lang="ts">
import { computed } from 'vue'
import { useRobotStore } from '@/stores/robotStore'
import { wsService } from '@/services/websocketService'
import { JOINT_CONFIGS } from '@/constants/robot'
import JointSlider from './JointSlider.vue'
import ModeSwitch from './ModeSwitch.vue'
import SpeedSlider from './SpeedSlider.vue'
import Button from '@/components/foundation/Button.vue'
import { JointName } from '@/types/robot'

const robotStore = useRobotStore()

const isConnected = computed(() => robotStore.connectionStatus === 'connected')
const isControlMode = computed(() => robotStore.mode === 'control')

const handlePositionChange = (joint: JointName, position: number) => {
    robotStore.setTargetPosition(joint, position)
    wsService.setJointPosition(joint, position, robotStore.servoSpeed)
}

const resetAll = () => {
    JOINT_CONFIGS.forEach((config) => {
        handlePositionChange(config.name, 0)
    })
}
</script>

<template>
  <section class="h-full flex flex-col">
    <h2 class="text-lg text-neutral-100 font-semibold mb-4">Control</h2>
    <div class="flex-1 overflow-y-auto pr-2 space-y-4 divide-y divide-neutral-800/60">
      <div class="space-y-3 pt-1">
        <ModeSwitch />
        <div class="text-xs text-neutral-500">
          <span v-if="isControlMode" class="text-amber-300">
            Control mode: Drag sliders to move the robot
          </span>
          <span v-else class="text-primary-300">
            Read-only mode: Displaying live robot positions
          </span>
        </div>
      </div>

      <div class="py-4">
        <SpeedSlider />
      </div>

      <div class="py-4">
        <div class="space-y-4">
            <JointSlider
              v-for="config in JOINT_CONFIGS"
              :key="config.name"
              :config="config"
              :current-state="robotStore.joints[config.name]"
              :target-position="robotStore.targetPositions[config.name]"
              :is-control-mode="isControlMode"
              :disabled="!isConnected"
              @position-change="handlePositionChange"
            />
        </div>
      </div>

      <div v-if="isControlMode" class="py-4">
          <Button
            @click="resetAll"
            :disabled="!isConnected"
            block
            variant="secondary"
          >
            Reset All Joints to Zero
          </Button>
      </div>
    </div>
  </section>
</template>
