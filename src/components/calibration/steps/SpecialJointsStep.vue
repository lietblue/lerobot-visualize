<script setup lang="ts">
import { computed } from 'vue'
import { useRobotStore } from '@/stores/robotStore'
import { useCalibrationWizardStore } from '@/stores/calibrationWizardStore'
import { JOINT_CONFIGS } from '@/constants/robot'
import { SPECIAL_JOINTS } from '@/types/calibrationWizard'
import Switch from '@/components/foundation/Switch.vue'

const robotStore = useRobotStore()
const wizardStore = useCalibrationWizardStore()

const profile = computed(() => robotStore.getActiveProfile())
const isConnected = computed(() => robotStore.connectionStatus === 'connected')
const specialJointConfigs = JOINT_CONFIGS.filter(c => SPECIAL_JOINTS.includes(c.name))

const pendingCalibration = computed(() => wizardStore.pendingCalibration)

const getMotorId = (configName: string) => {
    return profile.value ? Object.entries(profile.value.motorMapping).find(([, j]) => j === configName)?.[0] : undefined
}

const getRawPosition = (motorId?: string) => {
    return motorId ? robotStore.rawPositions[Number(motorId)] : undefined
}

const getCal = (name: string) => pendingCalibration.value[name]

</script>

<template>
  <div class="space-y-6">
      <div v-for="config in specialJointConfigs" :key="config.name" class="space-y-3">
          <div class="flex items-center justify-between border-b border-neutral-700 pb-2">
              <h3 class="text-sm font-medium text-white">{{ config.displayName }}</h3>
              <span class="text-xs font-mono text-neutral-400">
                  Raw: {{ getRawPosition(getMotorId(config.name)) ?? '---' }}
              </span>
          </div>

          <div class="space-y-3 px-2">
              <!-- Zero -->
              <div class="flex items-center justify-between">
                  <span class="text-xs text-neutral-300">Zero Position</span>
                  <div class="flex items-center gap-2">
                      <span v-if="getCal(config.name)?.zeroOffset !== undefined" class="font-mono text-xs text-green-400">
                          {{ getCal(config.name)?.zeroOffset }}
                      </span>
                      <button
                          @click="wizardStore.setSpecialJointZero(config.name)"
                          :disabled="!isConnected"
                          class="rounded bg-neutral-700 px-2 py-1 text-xs text-white hover:bg-neutral-600 disabled:opacity-50"
                      >
                          Set
                      </button>
                  </div>
              </div>

              <!-- Min/Max -->
              <div class="flex items-center justify-between">
                  <span class="text-xs text-neutral-300">Limits</span>
                  <div class="flex gap-2">
                      <button
                          @click="wizardStore.setSpecialJointMin(config.name)"
                          :disabled="!isConnected"
                          class="rounded bg-neutral-700 px-2 py-1 text-xs text-white hover:bg-neutral-600 disabled:opacity-50"
                      >
                          Min {{ getCal(config.name)?.minLimit !== undefined ? `(${getCal(config.name)?.minLimit})` : '' }}
                      </button>
                      <button
                          @click="wizardStore.setSpecialJointMax(config.name)"
                          :disabled="!isConnected"
                          class="rounded bg-neutral-700 px-2 py-1 text-xs text-white hover:bg-neutral-600 disabled:opacity-50"
                      >
                          Max {{ getCal(config.name)?.maxLimit !== undefined ? `(${getCal(config.name)?.maxLimit})` : '' }}
                      </button>
                  </div>
              </div>

              <!-- Wrap Around (only for wrist_roll typically) -->
              <div v-if="config.name === 'wrist_roll'" class="flex items-center justify-between">
                  <span class="text-xs text-neutral-300">Wrap Around</span>
                  <Switch
                    :modelValue="getCal(config.name)?.wrapAround?.enabled ?? false"
                    @update:modelValue="(v) => wizardStore.setWrapAroundEnabled(config.name, v)"
                  />
              </div>
          </div>
      </div>
  </div>
</template>
