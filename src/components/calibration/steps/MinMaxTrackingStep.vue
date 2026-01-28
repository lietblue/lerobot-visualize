<script setup lang="ts">
import { computed, watch } from 'vue'
import { useCalibrationWizardStore } from '@/stores/calibrationWizardStore'
import { useRobotStore } from '@/stores/robotStore'
import { JOINT_CONFIGS } from '@/constants/robot'
import { NORMAL_JOINTS, JointName } from '@/types/calibrationWizard'

const robotStore = useRobotStore()
const wizardStore = useCalibrationWizardStore()

const profile = computed(() => robotStore.getActiveProfile())
const isConnected = computed(() => robotStore.connectionStatus === 'connected')
const normalJointConfigs = JOINT_CONFIGS.filter(c => NORMAL_JOINTS.includes(c.name))

const rawPositions = computed(() => robotStore.rawPositions)

watch(rawPositions, (positions) => {
    if (!wizardStore.isTrackingMinMax || !profile.value) return

    normalJointConfigs.forEach((config) => {
        const motorId = Object.entries(profile.value!.motorMapping).find(([, j]) => j === config.name)?.[0]
        if (!motorId) return

        const rawPosition = positions[Number(motorId)]
        if (rawPosition !== undefined) {
            wizardStore.updateMinMaxFromPosition(config.name as JointName, rawPosition)
        }
    })
}, { deep: true })

const trackingData = computed(() => wizardStore.trackingData)

const getTrackingData = (name: JointName) => trackingData.value[name]
const hasData = (name: JointName) => {
    const d = getTrackingData(name)
    return d && d.min !== null && d.max !== null
}

const allJointsTracked = computed(() => normalJointConfigs.every(c => hasData(c.name as JointName)))

const getMotorId = (configName: string) => {
    return profile.value ? Object.entries(profile.value.motorMapping).find(([, j]) => j === configName)?.[0] : undefined
}

const getRawPosition = (motorId?: string) => {
    return motorId ? rawPositions.value[Number(motorId)] : undefined
}

// Helpers for progress bars
const range = 4095
const getMinPercent = (name: JointName) => {
    const d = getTrackingData(name)
    return d?.min !== null ? (d.min / range) * 100 : 0
}
const getMaxPercent = (name: JointName) => {
    const d = getTrackingData(name)
    return d?.max !== null ? (d.max / range) * 100 : 100
}
const getCurrentPercent = (rawPos?: number) => {
    return rawPos !== undefined ? (rawPos / range) * 100 : 50
}

</script>

<template>
  <div class="space-y-4">
      <div class="rounded-lg bg-neutral-800/50 p-3">
          <p class="text-sm text-neutral-300">
              <template v-if="wizardStore.isTrackingMinMax">
                  <span class="text-green-400">Recording active.</span> Move the arm freely to record limits.
              </template>
              <template v-else>
                  Press Start to begin recording min/max positions.
              </template>
          </p>
      </div>

      <div class="flex items-center justify-center gap-3">
          <button
              type="button"
              @click="wizardStore.isTrackingMinMax ? wizardStore.stopMinMaxTracking() : wizardStore.startMinMaxTracking()"
              :disabled="!isConnected"
              class="flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:bg-neutral-700 disabled:text-neutral-500"
              :class="wizardStore.isTrackingMinMax ? 'bg-red-600/80 text-white hover:bg-red-500' : 'bg-green-600 text-white hover:bg-green-500'"
          >
              <template v-if="wizardStore.isTrackingMinMax">
                  <span class="h-2 w-2 animate-pulse rounded-full bg-red-300" />
                  Pause
              </template>
              <template v-else>
                  <span class="h-2 w-2 rounded-full bg-green-300" />
                  Start Recording
              </template>
          </button>
      </div>

      <div class="space-y-3">
          <div v-for="config in normalJointConfigs" :key="config.name" class="rounded-lg bg-neutral-800 p-3">
              <div class="mb-2 flex items-center justify-between">
                  <div class="flex items-center gap-2">
                      <div class="h-2 w-2 rounded-full" :class="hasData(config.name) ? 'bg-green-500' : 'bg-neutral-500'" />
                      <span class="text-sm font-medium text-white">{{ config.displayName }}</span>
                  </div>
                  <button
                      type="button"
                      @click="wizardStore.resetMinMax(config.name)"
                      class="rounded px-2 py-0.5 text-[10px] text-neutral-400 transition-colors hover:bg-neutral-700 hover:text-white"
                  >
                      Reset
                  </button>
              </div>

              <div class="relative mb-2 h-2 overflow-hidden rounded-full bg-neutral-700">
                  <div
                    v-if="hasData(config.name)"
                    class="absolute h-full bg-green-600/50"
                    :style="{ left: `${getMinPercent(config.name)}%`, width: `${getMaxPercent(config.name) - getMinPercent(config.name)}%` }"
                  />
                  <div
                    v-if="getRawPosition(getMotorId(config.name)) !== undefined"
                    class="absolute top-0 h-full w-1 -translate-x-1/2 bg-white shadow-sm"
                    :style="{ left: `${getCurrentPercent(getRawPosition(getMotorId(config.name)))}%` }"
                  />
              </div>

              <div class="flex justify-between text-xs">
                  <div class="text-neutral-400">
                      Min: <span class="font-mono" :class="getTrackingData(config.name)?.min !== null ? 'text-green-400' : 'text-neutral-500'">{{ getTrackingData(config.name)?.min ?? '---' }}</span>
                  </div>
                  <div class="text-neutral-400">
                      Current: <span class="font-mono text-white">{{ getRawPosition(getMotorId(config.name)) ?? '---' }}</span>
                  </div>
                  <div class="text-neutral-400">
                      Max: <span class="font-mono" :class="getTrackingData(config.name)?.max !== null ? 'text-green-400' : 'text-neutral-500'">{{ getTrackingData(config.name)?.max ?? '---' }}</span>
                  </div>
              </div>
          </div>
      </div>

      <div class="flex items-center justify-between border-t border-neutral-700 pt-3">
          <button
              type="button"
              @click="wizardStore.resetAllMinMax()"
              class="rounded-lg px-3 py-1.5 text-xs text-neutral-400 transition-colors hover:bg-neutral-800 hover:text-white"
          >
              Reset All
          </button>

          <button
              type="button"
              @click="wizardStore.confirmMinMax()"
              :disabled="!allJointsTracked"
              class="rounded-lg bg-green-600 px-4 py-1.5 text-xs font-medium text-white transition-colors hover:bg-green-500 disabled:cursor-not-allowed disabled:bg-neutral-700 disabled:text-neutral-500"
          >
              Confirm Limits
          </button>
      </div>

      <div v-if="!isConnected" class="rounded-lg border border-red-500/30 bg-red-500/10 p-3">
          <p class="text-xs text-red-400">Robot not connected</p>
      </div>

      <div class="text-center text-xs text-neutral-500">
          {{ normalJointConfigs.filter(c => hasData(c.name)).length }} / {{ normalJointConfigs.length }} joints tracked
      </div>
  </div>
</template>
