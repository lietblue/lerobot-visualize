<script setup lang="ts">
import { ref } from 'vue'
import { useRobotStore } from '@/stores/robotStore'
import { RobotEntityKind } from '@/types/robot'

const robotStore = useRobotStore()
const isOpen = ref(false)

const addOptions: Array<{
  label: string
  kind: RobotEntityKind
  subtype?: string
  defaultName: string
  description: string
}> = [
  {
    label: 'Part',
    kind: 'part',
    defaultName: 'New Part',
    description: 'Physical piece or attachment',
  },
  {
    label: 'Motion Input',
    kind: 'motion-input',
    defaultName: 'New Input',
    description: 'Teleop or control source',
  },
  {
    label: 'Sensor',
    kind: 'sensor',
    subtype: 'camera',
    defaultName: 'New Sensor',
    description: 'Camera or telemetry feed',
  },
]

const handleAdd = (option: typeof addOptions[number]) => {
  const label = option.label.toLowerCase()
  const name = window.prompt(`Name this ${label}:`, option.defaultName)
  if (!name) return
  robotStore.addRobotEntity(option.kind, name, option.subtype)
  isOpen.value = false
}

const toggle = () => isOpen.value = !isOpen.value
</script>

<template>
  <div class="relative">
    <div v-if="isOpen" @click="isOpen = false" class="fixed inset-0 z-40 cursor-default" />

    <button
      @click="toggle"
      class="relative z-50 flex items-center gap-2 rounded-full border border-neutral-200/70 bg-neutral-50/90 px-3 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-neutral-600 shadow-xl backdrop-blur-md transition hover:border-amber-400/60 hover:text-amber-600 dark:border-neutral-800/70 dark:bg-neutral-900/85 dark:text-neutral-300 dark:hover:text-amber-300"
    >
      <div class="i-ph-plus-bold text-base" aria-hidden="true" />
      Add
    </button>

    <div v-if="isOpen" class="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 w-56 rounded-xl border border-neutral-200/70 bg-neutral-50/95 p-2 text-neutral-900 shadow-2xl backdrop-blur-md outline-none dark:border-neutral-800/70 dark:bg-neutral-950/95 dark:text-neutral-50 z-50">
        <div class="px-2 pb-2 text-[10px] font-semibold uppercase tracking-[0.3em] text-neutral-400">
            Add to environment
        </div>
        <div class="space-y-1">
            <button
                v-for="option in addOptions"
                :key="option.label"
                @click="handleAdd(option)"
                class="flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-xs outline-none transition text-neutral-700 hover:bg-amber-400/10 hover:text-amber-700 dark:text-neutral-200 dark:hover:bg-amber-400/15 dark:hover:text-amber-200"
            >
                <div class="text-left">
                    <div class="text-sm font-semibold">{{ option.label }}</div>
                    <div class="text-[10px] text-neutral-400 dark:text-neutral-500">{{ option.description }}</div>
                </div>
                <span class="i-ph-arrow-up-right text-sm text-neutral-400" aria-hidden="true" />
            </button>
        </div>
    </div>
  </div>
</template>
