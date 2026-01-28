<script setup lang="ts">
import { WizardStep } from '@/types/calibrationWizard'

defineProps<{
  steps: WizardStep[]
  currentIndex: number
}>()

const emit = defineEmits<{
  (e: 'goToStep', index: number): void
}>()
</script>

<template>
  <div class="flex items-center justify-between py-2">
      <div v-for="(step, index) in steps" :key="step.id" class="flex flex-col items-center">
          <button
              @click="emit('goToStep', index)"
              class="flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium transition-colors"
              :class="index === currentIndex
                  ? 'bg-primary-500 text-white'
                  : index < currentIndex
                      ? 'bg-green-500 text-white'
                      : 'bg-neutral-800 text-neutral-500 hover:bg-neutral-700'"
          >
              <span v-if="index < currentIndex" class="i-ph-check h-3 w-3" />
              <span v-else>{{ index + 1 }}</span>
          </button>
      </div>
  </div>
</template>
