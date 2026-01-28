<script setup lang="ts">
import { ref, watch } from 'vue'
import { useDraggable } from '@vueuse/core'

const props = defineProps<{
  x: number
  y: number
  w: number
  h: number
  title: string
}>()

const emit = defineEmits<{
  (e: 'update:x', val: number): void
  (e: 'update:y', val: number): void
}>()

const el = ref<HTMLElement | null>(null)

const { x, y, style } = useDraggable(el, {
  initialValue: { x: props.x, y: props.y },
  preventDefault: true,
})

watch(x, (val) => emit('update:x', val))
watch(y, (val) => emit('update:y', val))

</script>

<template>
  <div
    ref="el"
    class="pointer-events-auto fixed border border-neutral-200/70 rounded-lg bg-neutral-50/90 text-neutral-900 shadow-xl backdrop-blur-md dark:border-neutral-800/70 dark:bg-neutral-900/85 dark:text-neutral-50"
    :style="[style, { width: w + 'px', height: h + 'px' }]"
  >
      <div class="flex items-center justify-between border-b border-neutral-200/70 px-3 py-2 text-xs font-semibold tracking-[0.2em] uppercase dark:border-neutral-800/70 cursor-move">
        {{ title }}
        <div class="flex gap-1 text-xs text-neutral-400">
          <span class="h-2 w-2 rounded-full bg-emerald-400" />
          <span class="h-2 w-2 rounded-full bg-amber-400" />
        </div>
      </div>
      <div class="h-[calc(100%-36px)] flex items-center justify-center text-xs text-neutral-500 dark:text-neutral-400">
        Stream slot ready
      </div>
  </div>
</template>
