<script setup lang="ts">
import { computed } from 'vue'
import { useRobotStore } from '@/stores/robotStore'
import { useCalibrationWizardStore } from '@/stores/calibrationWizardStore'
import { JOINT_CONFIGS } from '@/constants/robot'

const robotStore = useRobotStore()
const wizardStore = useCalibrationWizardStore()

const emit = defineEmits<{
  (e: 'complete'): void
}>()

const pendingCalibration = computed(() => wizardStore.pendingCalibration)

const getSummary = (configName: string) => {
    const cal = pendingCalibration.value[configName]
    if (!cal) return 'Not configured'

    const parts = []
    if (cal.zeroOffset !== undefined) parts.push(`Zero: ${cal.zeroOffset}`)
    if (cal.minLimit !== undefined) parts.push(`Min: ${cal.minLimit}`)
    if (cal.maxLimit !== undefined) parts.push(`Max: ${cal.maxLimit}`)
    if (cal.direction !== undefined) parts.push(`Dir: ${cal.direction}`)
    if (cal.wrapAround?.enabled) parts.push('Wrap')

    return parts.join(', ') || 'No changes'
}

</script>

<template>
  <div class="space-y-4">
      <div class="rounded-lg bg-neutral-800/50 p-3">
          <p class="text-sm text-neutral-300">
              Review your calibration settings before saving.
          </p>
      </div>

      <div class="space-y-2 max-h-60 overflow-y-auto pr-2">
          <div v-for="config in JOINT_CONFIGS" :key="config.name" class="rounded-lg bg-neutral-800 p-3">
              <div class="text-sm font-medium text-white">{{ config.displayName }}</div>
              <div class="text-xs text-neutral-400 mt-1">
                  {{ getSummary(config.name) }}
              </div>
          </div>
      </div>

      <button
          type="button"
          @click="emit('complete')"
          class="w-full rounded-lg bg-green-600 px-4 py-3 text-sm font-bold text-white shadow-lg transition-colors hover:bg-green-500"
      >
          Save Calibration
      </button>
  </div>
</template>
