<script setup lang="ts">
import { cn } from '@/utils/cn'

const props = defineProps<{
  options: Array<{ label: string, value: string }>
  modelValue: string
  readOnly?: boolean
  size?: 'sm' | 'md'
  class?: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

const select = (value: string) => {
    if (props.readOnly) return
    emit('update:modelValue', value)
}
</script>

<template>
  <div :class="cn('flex rounded-lg bg-neutral-900/40 p-1', props.class)">
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      @click="select(option.value)"
      :disabled="readOnly"
      :class="cn(
        'flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-all duration-200',
        modelValue === option.value
          ? 'bg-neutral-700 text-white shadow-sm'
          : 'text-neutral-400 hover:text-neutral-200',
        readOnly && modelValue !== option.value && 'opacity-50 cursor-not-allowed'
      )"
    >
      {{ option.label }}
    </button>
  </div>
</template>
