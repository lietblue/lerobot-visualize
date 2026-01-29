<script setup lang="ts">
import { computed } from 'vue'
import { useRobotStore } from '@/stores/robotStore'
import Switch from '@/components/foundation/Switch.vue'

const robotStore = useRobotStore()

const isControlMode = computed({
    get: () => robotStore.mode === 'control',
    set: (val) => robotStore.setMode(val ? 'control' : 'readonly')
})
</script>

<template>
  <div class="flex items-center justify-between">
      <div class="flex items-center gap-3">
          <Switch v-model="isControlMode" />
          <span class="text-sm font-medium text-neutral-200">
              {{ isControlMode ? 'Control Mode' : 'Read-only Mode' }}
          </span>
      </div>
  </div>
</template>
