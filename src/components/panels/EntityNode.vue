<script setup lang="ts">
import { ref, computed } from 'vue'
import type { RobotEntityNode } from '@/types/robot'
import { RobotEntityKind } from '@/types/robot'

defineOptions({
  name: 'EntityNode'
})

const props = defineProps<{
  node: RobotEntityNode
  selectedEntityId: string | null
  selectedFromScene: boolean
  depth: number
}>()

const emit = defineEmits<{
  (e: 'select', node: RobotEntityNode): void
}>()

const isOpen = ref(false)

const isSelected = computed(() => props.selectedEntityId === props.node.id)
const paddingLeft = computed(() => (12 + props.depth * 12) + 'px')
const hasChildren = computed(() => props.node.children && props.node.children.length > 0)

const kindIcons: Record<RobotEntityKind, string> = {
  'robot': 'i-ph-finn-the-human-fill',
  'group': 'i-ph-rectangle-dashed',
  'part': 'i-ph-cube-fill',
  'motion-input': 'i-ph-person-simple-walk-fill',
  'sensor': 'i-ph-swap-fill',
}

const iconClass = computed(() => {
    if (props.node.kind === 'sensor' && props.node.subtype === 'camera')
        return 'i-ph-camera-fill'
    return kindIcons[props.node.kind]
})

const handleSelect = () => {
    emit('select', props.node)
}

const toggleOpen = (e: Event) => {
    e.stopPropagation()
    isOpen.value = !isOpen.value
}
</script>

<template>
  <div>
      <div
          class="group flex w-full items-center justify-between rounded-md border px-2 py-1.5 text-left text-xs transition-colors cursor-pointer border-transparent hover:border-neutral-200/70 hover:bg-white/80 dark:hover:border-neutral-800/70 dark:hover:bg-neutral-900/60"
          :class="{ 'border-amber-400/40 bg-amber-200/20 text-amber-900 dark:bg-amber-400/10 dark:text-amber-100': isSelected, 'text-neutral-700 dark:text-neutral-200': !isSelected }"
          :style="{ paddingLeft }"
          @click="handleSelect"
      >
          <div class="flex items-center gap-2">
              <button
                  v-if="hasChildren"
                  @click="toggleOpen"
                  class="flex h-4 w-4 items-center justify-center rounded hover:bg-neutral-300/50 dark:hover:bg-neutral-700/50"
              >
                  <div class="i-ph-caret-right transition-transform text-neutral-400" :class="{ 'rotate-90': isOpen }" />
              </button>
              <div v-else class="w-4" />

              <div :class="[iconClass, 'h-4 w-4 text-neutral-400']" />
              <div class="font-medium">{{ node.name }}</div>
          </div>

          <div class="flex items-center gap-2 text-[9px] text-neutral-400">
             <span v-if="isSelected && selectedFromScene" class="rounded-full bg-amber-400/20 px-2 py-0.5">Scene</span>
          </div>
      </div>

      <div v-if="hasChildren && isOpen" class="border-l border-neutral-200/70 py-1 pl-2 space-y-1 dark:border-neutral-800/70 ml-2">
          <EntityNode
            v-for="child in node.children"
            :key="child.id"
            :node="child"
            :selectedEntityId="selectedEntityId"
            :selectedFromScene="selectedFromScene"
            :depth="depth + 1"
            @select="emit('select', $event)"
          />
      </div>
  </div>
</template>
