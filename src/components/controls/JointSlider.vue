<script setup lang="ts">
import { computed } from 'vue'
import type { JointConfig, JointState, JointName } from '@/types/robot'
import { formatRadians, radToDeg } from '@/utils/conversion'
import Slider from '@/components/foundation/Slider.vue'

const props = defineProps<{
  config: JointConfig
  currentState: JointState
  targetPosition: number
  isControlMode: boolean
  disabled: boolean
}>()

const emit = defineEmits<{
  (e: 'positionChange', joint: JointName, position: number): void
}>()

const { name, displayName, lowerLimit, upperLimit } = props.config

// Display value depends on mode
const displayValue = computed({
    get: () => props.isControlMode ? props.targetPosition : props.currentState.position,
    set: (val) => {
        emit('positionChange', name, val)
    }
})

const targetPercentage = computed(() => ((props.targetPosition - lowerLimit) / (upperLimit - lowerLimit)) * 100)

</script>

<template>
  <div class="space-y-1">
      <div class="flex items-center justify-between">
          <span class="text-sm text-neutral-200 font-medium">{{ displayName }}</span>
          <div class="flex items-center gap-2 text-xs text-neutral-400">
              <span>{{ formatRadians(displayValue) }} rad</span>
              <span class="text-neutral-600">|</span>
              <span>{{ radToDeg(displayValue).toFixed(1) }}°</span>
          </div>
      </div>

      <div class="relative">
          <Slider
              :min="lowerLimit"
              :max="upperLimit"
              :step="0.01"
              v-model="displayValue"
              :disabled="disabled || !isControlMode"
              size="sm"
          />

          <div v-if="!isControlMode"
               class="pointer-events-none absolute top-1/2 h-5 w-1 rounded bg-amber-400 -translate-y-1/2"
               :style="{ left: `calc(${targetPercentage}% - 2px)` }"
          />
      </div>

      <div class="flex justify-between text-xs text-neutral-500">
          <span>{{ lowerLimit.toFixed(2) }}</span>
          <span>{{ upperLimit.toFixed(2) }}</span>
      </div>

      <div class="flex items-center gap-4 text-xs text-neutral-500">
          <span>
              Vel: <span :class="{ 'text-yellow-400': currentState.velocity !== 0 }">{{ currentState.velocity.toFixed(2) }} rad/s</span>
          </span>
          <span>
              Load: <span :class="{ 'text-red-400': currentState.load > 50 }">{{ currentState.load.toFixed(1) }}%</span>
          </span>
      </div>
  </div>
</template>
