<script setup lang="ts">
import { cn } from '@/utils/cn'

defineOptions({
  inheritAttrs: false
})

const props = defineProps<{
  modelValue?: string | number
  disabled?: boolean
  class?: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

const onInput = (e: Event) => {
    emit('update:modelValue', (e.target as HTMLInputElement).value)
}
</script>

<template>
  <input
      :value="modelValue"
      :disabled="disabled"
      @input="onInput"
      :class="cn(
        'w-full rounded-lg border-2 border-solid border-neutral-700/60 bg-neutral-800/60 px-3 py-2 text-sm text-neutral-100 placeholder-neutral-500 shadow-sm backdrop-blur-md transition-all duration-200 focus:border-primary-500/50 focus:bg-neutral-800/80 focus:outline-none focus:ring-2 focus:ring-primary-500/20 disabled:cursor-not-allowed disabled:opacity-50',
        props.class
      )"
      v-bind="$attrs"
  />
</template>
