<script setup lang="ts">
import { computed } from 'vue'
import { useRobotStore } from '@/stores/robotStore'
import { useCalibrationWizardStore } from '@/stores/calibrationWizardStore'
import { JOINT_CONFIGS } from '@/constants/robot'
import { NORMAL_JOINTS } from '@/types/calibrationWizard'

const robotStore = useRobotStore()
const wizardStore = useCalibrationWizardStore()

const profile = computed(() => robotStore.getActiveProfile())
const isConnected = computed(() => robotStore.connectionStatus === 'connected')
const normalJointConfigs = JOINT_CONFIGS.filter(c => NORMAL_JOINTS.includes(c.name))

const pendingCalibration = computed(() => wizardStore.pendingCalibration)

const getDirection = (configName: string) => {
    return pendingCalibration.value[configName]?.direction ?? 1
}

const toggleDirection = (configName: string) => {
    const current = getDirection(configName)
    wizardStore.setJointDirection(configName, current === 1 ? -1 : 1)
}

const getMotorId = (configName: string) => {
    return profile.value ? Object.entries(profile.value.motorMapping).find(([, j]) => j === configName)?.[0] : undefined
}

const getRawPosition = (motorId?: string) => {
    return motorId ? robotStore.rawPositions[Number(motorId)] : undefined
}

</script>

<template>
  <div class="space-y-4">
      <div class="rounded-lg bg-neutral-800/50 p-3">
          <p class="text-sm text-neutral-300">
              Configure direction for each joint.
              <br>
              <span class="text-xs text-neutral-400">Positive direction should match the URDF axis.</span>
          </p>
      </div>

      <div class="space-y-2">
          <div v-for="config in normalJointConfigs" :key="config.name" class="flex items-center justify-between rounded-lg bg-neutral-800 p-3">
              <div>
                  <div class="text-sm font-medium text-white">{{ config.displayName }}</div>
                  <div class="text-xs text-neutral-400">
                      Raw: <span class="font-mono">{{ getRawPosition(getMotorId(config.name)) ?? '---' }}</span>
                  </div>
              </div>

              <button
                  type="button"
                  @click="toggleDirection(config.name)"
                  class="flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors border"
                  :class="getDirection(config.name) === 1 ? 'border-primary-500/30 bg-primary-500/10 text-primary-200 hover:bg-primary-500/20' : 'border-neutral-600 bg-neutral-700 text-neutral-300 hover:bg-neutral-600'"
              >
                  <span class="font-mono">{{ getDirection(config.name) === 1 ? '+1' : '-1' }}</span>
                  <span>{{ getDirection(config.name) === 1 ? 'Normal' : 'Inverted' }}</span>
              </button>
          </div>
      </div>
  </div>
</template>
