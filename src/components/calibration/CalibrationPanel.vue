<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRobotStore } from '@/stores/robotStore'
import { useCalibrationWizardStore } from '@/stores/calibrationWizardStore'
import { JOINT_CONFIGS } from '@/constants/robot'
import { JointName } from '@/types/robot'
import Button from '@/components/foundation/Button.vue'
import Slider from '@/components/foundation/Slider.vue'
import ProfileManager from './ProfileManager.vue'
import MotorMappingPanel from './MotorMappingPanel.vue'
import JointCalibrationRow from './JointCalibrationRow.vue'

const robotStore = useRobotStore()
const wizardStore = useCalibrationWizardStore()
const expandedJoint = ref<JointName | null>(null)
const globalDeadZone = ref(10)
const expandedSections = ref(new Set<string>(['zero', 'limits']))

const activeProfile = computed(() => robotStore.getActiveProfile())
const isConnected = computed(() => robotStore.connectionStatus === 'connected')

const toggleJoint = (joint: JointName) => {
    expandedJoint.value = expandedJoint.value === joint ? null : joint
}

const toggleSection = (section: string) => {
    if (expandedSections.value.has(section)) {
        expandedSections.value.delete(section)
    } else {
        expandedSections.value.add(section)
    }
}

const handleGlobalDeadZoneChange = (value: number) => {
    globalDeadZone.value = value
    robotStore.setAllDeadZones(value)
}
</script>

<template>
  <section class="my-2">
      <h2 class="text-lg text-neutral-100 font-semibold">Calibration</h2>

      <Button
        @click="wizardStore.startWizard()"
        block
        class="mt-2 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500"
      >
        <div class="i-ph-magic-wand mr-2 h-4 w-4" />
        Start Calibration Wizard
      </Button>

      <div class="flex items-center justify-between mt-4">
          <Button @click="robotStore.saveCalibration()" size="sm" variant="secondary">Save</Button>
      </div>

      <div class="mt-4 divide-y divide-neutral-800/60">
          <div class="py-4 first:pt-0">
              <ProfileManager />
          </div>

          <div class="py-4 space-y-2">
              <Button @click="toggleSection('mapping')" variant="pure" class="w-full justify-between text-sm text-neutral-100 hover:text-neutral-200">
                  <span>Motor Mapping</span>
                  <div class="i-ph-caret-down transition-transform h-4 w-4" :class="{ 'rotate-180': expandedSections.has('mapping') }" />
              </Button>
              <MotorMappingPanel v-if="expandedSections.has('mapping')" />
          </div>

          <div class="py-4 space-y-2">
              <Button @click="toggleSection('zero')" variant="pure" class="w-full justify-between text-sm text-neutral-100 hover:text-neutral-200">
                  <span>Zero Position</span>
                  <div class="i-ph-caret-down transition-transform h-4 w-4" :class="{ 'rotate-180': expandedSections.has('zero') }" />
              </Button>
              <Button v-if="expandedSections.has('zero')" @click="robotStore.setAllZeroPositions()" :disabled="!isConnected" class="mt-2" block>
                  Set All Current Positions as Zero
              </Button>
          </div>

          <div class="py-4 space-y-2">
              <Button @click="toggleSection('limits')" variant="pure" class="w-full justify-between text-sm text-neutral-100 hover:text-neutral-200">
                  <span>Record Limits</span>
                  <div class="i-ph-caret-down transition-transform h-4 w-4" :class="{ 'rotate-180': expandedSections.has('limits') }" />
              </Button>
              <div v-if="expandedSections.has('limits')">
                  <p class="pt-2 text-xs text-neutral-400">Move robot to limit position, then click Record</p>
                  <div class="flex gap-2">
                      <Button @click="robotStore.recordAllMinLimits()" :disabled="!isConnected" class="flex-1" variant="caution">Record All Min</Button>
                      <Button @click="robotStore.recordAllMaxLimits()" :disabled="!isConnected" class="flex-1" variant="caution">Record All Max</Button>
                  </div>
              </div>
          </div>

          <div class="py-4 space-y-2">
              <Button @click="toggleSection('deadzone')" variant="pure" class="w-full justify-between text-sm text-neutral-100 hover:text-neutral-200">
                  <span>Dead Zone (All Joints)</span>
                  <div class="i-ph-caret-down transition-transform h-4 w-4" :class="{ 'rotate-180': expandedSections.has('deadzone') }" />
              </Button>
              <div v-if="expandedSections.has('deadzone')">
                  <div class="flex items-center justify-between pt-2">
                      <span class="text-xs text-neutral-400">Raw units</span>
                      <span class="text-xs text-neutral-400">{{ globalDeadZone }}</span>
                  </div>
                  <Slider v-model="globalDeadZone" :min="0" :max="100" :step="1" @update:modelValue="(v) => handleGlobalDeadZoneChange(Math.round(v))" size="sm" />
              </div>
          </div>

          <div class="py-4">
              <Button @click="robotStore.resetAllCalibration()" block variant="danger">Reset All Calibration</Button>
          </div>

          <div class="py-4 space-y-1">
              <Button @click="toggleSection('joints')" variant="pure" class="w-full justify-between text-sm text-neutral-100 hover:text-neutral-200">
                  <span>Joint Details</span>
                  <div class="i-ph-caret-down transition-transform h-4 w-4" :class="{ 'rotate-180': expandedSections.has('joints') }" />
              </Button>
              <div v-if="expandedSections.has('joints') && activeProfile" class="pt-2 divide-y divide-neutral-800/60">
                  <JointCalibrationRow
                    v-for="config in JOINT_CONFIGS"
                    :key="config.name"
                    :config="config"
                    :activeProfile="activeProfile"
                    :expanded="expandedJoint === config.name"
                    :isConnected="isConnected"
                    @toggle="toggleJoint(config.name)"
                  />
              </div>
          </div>
      </div>
  </section>
</template>
