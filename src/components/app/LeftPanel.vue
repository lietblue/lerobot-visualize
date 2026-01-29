<script setup lang="ts">
import { useRobotStore } from '@/stores/robotStore'
import RobotEntityManagerPanel from '@/components/panels/RobotEntityManagerPanel.vue'
import type { RobotEntityNode } from '@/types/robot'

const robotStore = useRobotStore()

const handleSelect = (node: RobotEntityNode) => {
    robotStore.selectEntityFromUi(robotStore.selectedRobotId || 'default', node.id, node.kind)
}
</script>

<template>
  <div class="flex h-full flex-col">
      <div class="px-3 pb-2 pt-1">
          <h2 class="text-xs font-semibold uppercase tracking-wider text-neutral-500">Explorer</h2>
      </div>

      <div class="flex-1 overflow-y-auto px-2">
          <RobotEntityManagerPanel
              :nodes="robotStore.robotEntities"
              :selectedEntityId="robotStore.selectedEntityId"
              :selectedFromScene="robotStore.selectedFromScene"
              @select="handleSelect"
          />
      </div>
  </div>
</template>
