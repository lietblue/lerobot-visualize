<script setup lang="ts">
import { cn } from '@/utils/cn'

const props = defineProps<{
  modelValue: boolean
  disabled?: boolean
  class?: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
}>()

const toggle = () => {
    if (props.disabled) return
    emit('update:modelValue', !props.modelValue)
}
</script>

<template>
  <button
      type="button"
      role="switch"
      :aria-checked="modelValue"
      :disabled="disabled"
      @click="toggle"
      :class="cn(
        'relative inline-flex h-7 w-12 items-center rounded-full border-2 border-solid border-neutral-700/70',
        'bg-neutral-800/70 backdrop-blur-md shadow-sm transition-colors duration-200',
        modelValue ? 'border-primary-200/50 bg-primary-400/70' : '',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-300/40',
        disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
        props.class,
      )"
  >
      <span
        :class="cn(
          'block h-5 w-5 rounded-full bg-white/90 shadow-lg ring-0 transition-transform duration-200',
          modelValue ? 'translate-x-6' : 'translate-x-1'
        )"
      />
  </button>
</template>
