<script setup lang="ts">
import { RobotEntityNode } from '@/types/robot'
import EntityNode from './EntityNode.vue'

defineProps<{
  nodes: RobotEntityNode[]
  selectedEntityId: string | null
  selectedFromScene: boolean
}>()

const emit = defineEmits<{
  (e: 'select', node: RobotEntityNode): void
}>()

const onSelect = (node: RobotEntityNode) => {
    emit('select', node)
}
</script>

<template>
  <div class="space-y-1">
      <EntityNode
        v-for="node in nodes"
        :key="node.id"
        :node="node"
        :selectedEntityId="selectedEntityId"
        :selectedFromScene="selectedFromScene"
        :depth="0"
        @select="onSelect"
      />
  </div>
</template>
