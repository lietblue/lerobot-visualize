<script setup lang="ts">
import { cn } from '@/utils/cn'

const props = defineProps<{
  options: Array<{ label: string, value: string }>
  modelValue: string
  placeholder?: string
  class?: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

const onChange = (e: Event) => {
    emit('update:modelValue', (e.target as HTMLSelectElement).value)
}
</script>

<template>
  <div :class="cn('relative', props.class)">
      <select
        :value="modelValue"
        @change="onChange"
        class="w-full appearance-none rounded-lg border-2 border-solid border-neutral-800/70 bg-neutral-900/70 px-3 py-2 text-xs text-neutral-100 outline-none transition-all duration-200 hover:bg-neutral-800/70 focus:ring-2 focus:ring-primary-300/40"
      >
        <option v-if="placeholder" value="" disabled>{{ placeholder }}</option>
        <option v-for="option in options" :key="option.value" :value="option.value">
            {{ option.label }}
        </option>
      </select>
      <div class="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400">
         <div class="i-ph-caret-down block h-4 w-4" />
      </div>
  </div>
</template>
