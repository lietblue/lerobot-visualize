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

const getMotorId = (configName: string) => {
    return profile.value ? Object.entries(profile.value.motorMapping).find(([, j]) => j === configName)?.[0] : undefined
}

const getRawPosition = (motorId?: string) => {
    return motorId ? robotStore.rawPositions[Number(motorId)] : undefined
}

const hasZero = (configName: string) => pendingCalibration.value[configName]?.zeroOffset !== undefined
const getZeroValue = (configName: string) => pendingCalibration.value[configName]?.zeroOffset

</script>

<template>
  <div class="space-y-4">
      <div class="rounded-lg bg-neutral-800/50 p-3">
          <p class="text-sm text-neutral-300">
              Move each joint to match the <span class="text-green-400">green ghost</span> position, then click confirm.
          </p>
      </div>

      <div class="space-y-2">
          <div v-for="config in normalJointConfigs" :key="config.name" class="flex items-center justify-between rounded-lg bg-neutral-800 p-3">
              <div class="flex items-center gap-3">
                  <div class="h-2 w-2 rounded-full" :class="hasZero(config.name) ? 'bg-green-500' : 'bg-neutral-500'" />
                  <div>
                      <div class="text-sm font-medium text-white">{{ config.displayName }}</div>
                      <div class="text-xs text-neutral-400">
                          Raw: <span class="font-mono">{{ getRawPosition(getMotorId(config.name)) ?? '---' }}</span>
                          <span v-if="hasZero(config.name)">
                              {' · Zero: '} <span class="font-mono text-green-400">{{ getZeroValue(config.name) }}</span>
                          </span>
                      </div>
                  </div>
              </div>
              <button
                  type="button"
                  @click="wizardStore.setJointZero(config.name)"
                  :disabled="!isConnected || getRawPosition(getMotorId(config.name)) === undefined"
                  class="rounded-lg px-3 py-1.5 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:bg-neutral-800 disabled:text-neutral-600"
                  :class="hasZero(config.name) ? 'bg-green-600/30 text-green-400 hover:bg-green-600/50' : 'bg-neutral-700 text-white hover:bg-neutral-600'"
              >
                  {{ hasZero(config.name) ? '✓ Update' : 'Confirm' }}
              </button>
          </div>
      </div>

      <div v-if="!isConnected" class="rounded-lg border border-red-500/30 bg-red-500/10 p-3">
          <p class="text-xs text-red-400">Robot not connected</p>
      </div>

      <div class="text-center text-xs text-neutral-500">
          {{ normalJointConfigs.filter(c => hasZero(c.name)).length }} / {{ normalJointConfigs.length }} joints configured
      </div>
  </div>
</template>
