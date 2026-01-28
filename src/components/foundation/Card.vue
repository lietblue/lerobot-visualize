<script setup lang="ts">
import { cn } from '@/utils/cn'

type CardVariant = 'default' | 'surface' | 'outline'

const props = withDefaults(defineProps<{
  variant?: CardVariant
  class?: string
}>(), {
  variant: 'default'
})

const variantClasses: Record<CardVariant, string> = {
  default: 'bg-white/80 dark:bg-neutral-900/80 backdrop-blur-md border border-neutral-200 dark:border-neutral-800 shadow-sm',
  surface: 'bg-neutral-100/50 dark:bg-neutral-800/50 backdrop-blur-sm border border-neutral-200/50 dark:border-neutral-700/50',
  outline: 'bg-transparent border border-neutral-200 dark:border-neutral-800',
}
</script>

<template>
  <div :class="cn('rounded-xl', variantClasses[variant], props.class)">
    <slot />
  </div>
</template>
