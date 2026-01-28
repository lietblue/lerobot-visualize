<script setup lang="ts">
import { computed } from 'vue'
import { useRobotStore } from '@/stores/robotStore'
import Slider from '@/components/foundation/Slider.vue'

const robotStore = useRobotStore()

const speed = computed({
    get: () => robotStore.servoSpeed,
    set: (val) => robotStore.setServoSpeed(val)
})
</script>

<template>
  <div class="space-y-2">
      <div class="flex items-center justify-between">
          <span class="text-sm font-medium text-neutral-200">Servo Speed</span>
          <span class="text-xs text-neutral-400">{{ speed }}%</span>
      </div>
      <Slider v-model="speed" :min="1" :max="100" :step="1" />
  </div>
</template>
