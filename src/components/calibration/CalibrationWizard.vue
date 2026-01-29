<script setup lang="ts">
import { computed } from 'vue'
import { useCalibrationWizardStore } from '@/stores/calibrationWizardStore'
import WizardStepIndicator from './WizardStepIndicator.vue'
import ZeroNormalStep from './steps/ZeroNormalStep.vue'
import MinMaxTrackingStep from './steps/MinMaxTrackingStep.vue'
import DirectionStep from './steps/DirectionStep.vue'
import SpecialJointsStep from './steps/SpecialJointsStep.vue'
import SummaryStep from './steps/SummaryStep.vue'

const wizardStore = useCalibrationWizardStore()

const currentStep = computed(() => wizardStore.steps[wizardStore.currentStepIndex])
const isFirstStep = computed(() => wizardStore.currentStepIndex === 0)
const isLastStep = computed(() => wizardStore.currentStepIndex === wizardStore.steps.length - 1)

</script>

<template>
  <div v-if="wizardStore.isActive && wizardStore.steps.length > 0" class="fixed right-4 top-4 bottom-4 z-50 w-96 overflow-hidden rounded-2xl border border-neutral-700 bg-neutral-900/95 shadow-2xl backdrop-blur-sm flex flex-col">
      <!-- Header -->
      <div class="flex items-center justify-between border-b border-neutral-800 px-5 py-3 shrink-0">
          <div>
              <h2 class="text-base font-semibold text-white">{{ currentStep.title }}</h2>
              <p class="mt-0.5 text-xs text-neutral-400">Step {{ wizardStore.currentStepIndex + 1 }} of {{ wizardStore.steps.length }}</p>
          </div>
          <button @click="wizardStore.cancelWizard()" class="flex h-8 w-8 items-center justify-center rounded-lg text-neutral-400 transition-colors hover:bg-neutral-800 hover:text-white" aria-label="Close wizard">
              <div class="i-ph-x h-5 w-5" />
          </button>
      </div>

      <!-- Step indicator -->
      <div class="border-b border-neutral-800 px-3 shrink-0">
          <WizardStepIndicator :steps="wizardStore.steps" :current-index="wizardStore.currentStepIndex" @go-to-step="wizardStore.goToStep" />
      </div>

      <!-- Step content -->
      <div class="flex-1 overflow-y-auto px-5 py-5 pb-20">
          <ZeroNormalStep v-if="currentStep.type === 'zero-normal'" />
          <MinMaxTrackingStep v-else-if="currentStep.type === 'minmax-normal'" />
          <DirectionStep v-else-if="currentStep.type === 'direction'" />
          <SpecialJointsStep v-else-if="currentStep.type === 'special-joints'" />
          <SummaryStep v-else-if="currentStep.type === 'summary'" @complete="wizardStore.completeWizard" />
      </div>

      <!-- Navigation buttons -->
      <div v-if="currentStep.type !== 'summary'" class="absolute bottom-0 left-0 right-0 flex items-center justify-between border-t border-neutral-800 bg-neutral-900 px-5 py-3">
          <button
              type="button"
              @click="wizardStore.prevStep()"
              :disabled="isFirstStep"
              class="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-neutral-400 transition-colors hover:text-white disabled:cursor-not-allowed disabled:text-neutral-600"
          >
              <div class="i-ph-arrow-left h-4 w-4" />
              Back
          </button>

          <div class="text-xs text-neutral-500 max-w-[120px] truncate text-center">
              {{ currentStep.description }}
          </div>

          <button
              type="button"
              @click="wizardStore.nextStep()"
              :disabled="isLastStep"
              class="flex items-center gap-2 rounded-lg bg-green-600 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-green-500 disabled:cursor-not-allowed disabled:bg-neutral-700 disabled:text-neutral-500"
          >
              Next
              <div class="i-ph-arrow-right h-4 w-4" />
          </button>
      </div>
  </div>
</template>
