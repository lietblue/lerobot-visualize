<script setup lang="ts">
import { computed } from 'vue'
import { useRobotStore } from '@/stores/robotStore'
import { JointConfig } from '@/types/robot'
import Button from '@/components/foundation/Button.vue'
import Slider from '@/components/foundation/Slider.vue'

const props = defineProps<{
  config: JointConfig
  activeProfile: any
  expanded: boolean
  isConnected: boolean
}>()

const emit = defineEmits<{
  (e: 'toggle'): void
}>()

const robotStore = useRobotStore()

const motorId = computed(() => {
    return Object.entries(props.activeProfile.motorMapping).find(([, j]) => j === props.config.name)?.[0]
})

const rawPos = computed(() => {
    return motorId.value ? robotStore.rawPositions[Number(motorId.value)] : undefined
})

const jointCal = computed(() => props.activeProfile.joints[props.config.name])

const calibratedPos = computed(() => {
    return rawPos.value !== undefined
        ? robotStore.getCalibratedPosition(props.config.name, rawPos.value)
        : 0
})

</script>

<template>
  <div v-if="jointCal" class="py-2">
      <!-- Joint header -->
      <Button @click="emit('toggle')" variant="pure" class="w-full justify-between px-1 py-2 hover:bg-neutral-800/60">
          <div class="flex items-center gap-2">
              <span class="h-2 w-2 rounded-full" :class="jointCal.isCalibrated ? 'bg-green-500' : 'bg-neutral-500'" />
              <span class="text-xs text-white font-medium">{{ config.displayName }}</span>
              <span v-if="motorId" class="text-[10px] text-neutral-500">M{{ motorId }}</span>
          </div>
          <div class="flex items-center gap-2">
              <span class="text-xs text-neutral-400 font-mono">
                  {{ rawPos !== undefined ? rawPos : '---' }}
              </span>
              <span class="text-xs text-neutral-500">
                  [{{ jointCal.minLimit }}, {{ jointCal.maxLimit }}]
              </span>
              <span class="rounded px-1 text-[10px]" :class="jointCal.direction === 1 ? 'bg-primary-500/70' : 'bg-neutral-600/70'">
                  {{ jointCal.direction === 1 ? '+' : '-' }}
              </span>
              <div class="i-ph-caret-down transition-transform h-3 w-3 text-neutral-400" :class="{ 'rotate-180': expanded }" />
          </div>
      </Button>

      <!-- Expanded content -->
      <div v-if="expanded" class="mt-2 border-t border-neutral-800/70 pt-2 space-y-2">
          <!-- Position info -->
          <div class="grid grid-cols-3 gap-1 text-xs">
              <div class="rounded bg-neutral-900/70 p-1.5">
                  <span class="text-neutral-400">Raw: </span>
                  <span class="text-white font-mono">{{ rawPos ?? '---' }}</span>
              </div>
              <div class="rounded bg-neutral-900/70 p-1.5">
                  <span class="text-neutral-400">Zero: </span>
                  <span class="text-primary-300 font-mono">{{ jointCal.zeroOffset }}</span>
              </div>
              <div class="rounded bg-neutral-900/70 p-1.5">
                  <span class="text-neutral-400">Cal: </span>
                  <span class="text-green-400 font-mono">{{ Math.round(calibratedPos) }}</span>
              </div>
          </div>

          <!-- Direction toggle -->
          <div class="flex items-center gap-2">
              <span class="text-xs text-neutral-400">Direction:</span>
              <Button
                @click="robotStore.setJointDirection(config.name, jointCal.direction === 1 ? -1 : 1)"
                size="sm"
                :variant="jointCal.direction === 1 ? 'primary' : 'secondary'"
              >
                  {{ jointCal.direction === 1 ? 'Normal (+1)' : 'Inverted (-1)' }}
              </Button>
          </div>

          <!-- Individual controls -->
          <div class="flex gap-1">
              <Button @click="robotStore.setZeroPosition(config.name)" :disabled="!isConnected" class="flex-1" size="sm">Set Zero</Button>
              <Button @click="robotStore.recordMinLimit(config.name)" :disabled="!isConnected" class="flex-1" size="sm" variant="caution">Min</Button>
              <Button @click="robotStore.recordMaxLimit(config.name)" :disabled="!isConnected" class="flex-1" size="sm" variant="caution">Max</Button>
              <Button @click="robotStore.resetCalibration(config.name)" size="sm" variant="danger">Reset</Button>
          </div>

          <!-- Dead zone -->
          <div class="space-y-1">
              <div class="flex items-center justify-between text-xs">
                  <span class="text-neutral-400">Dead Zone</span>
                  <span class="text-neutral-400 font-mono">{{ jointCal.deadZone }}</span>
              </div>
              <Slider
                :modelValue="jointCal.deadZone"
                @update:modelValue="(v) => robotStore.setDeadZone(config.name, Math.round(v))"
                :min="0" :max="100" :step="1" size="sm"
              />
          </div>
      </div>
  </div>
</template>
