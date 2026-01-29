<script setup lang="ts">
import { cn } from '@/utils/cn'

type SliderSize = 'sm' | 'md'

const props = withDefaults(defineProps<{
  min?: number
  max?: number
  step?: number
  modelValue: number
  size?: SliderSize
  disabled?: boolean
  class?: string
}>(), {
  min: 0,
  max: 100,
  step: 1,
  size: 'md'
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: number): void
}>()

const onInput = (e: Event) => {
    const val = Number((e.target as HTMLInputElement).value)
    emit('update:modelValue', val)
}
</script>

<template>
  <div :class="cn('w-full flex items-center relative', props.class)">
     <input
        type="range"
        :min="min"
        :max="max"
        :step="step"
        :value="modelValue"
        :disabled="disabled"
        @input="onInput"
        class="w-full h-2 bg-neutral-800 rounded-lg appearance-none cursor-pointer dark:bg-neutral-700 accent-primary-500 hover:accent-primary-400 active:accent-primary-600 disabled:opacity-50 disabled:cursor-not-allowed"
     />
  </div>
</template>
