<script setup lang="ts">
import JointControlPanel from '@/components/controls/JointControlPanel.vue'
import ConnectionPanel from '@/components/connection/ConnectionPanel.vue'
import CalibrationPanel from '@/components/calibration/CalibrationPanel.vue'

export type AppTab = 'control' | 'connection' | 'calibration'

defineProps<{
  activeTab: AppTab
}>()

const emit = defineEmits<{
  (e: 'update:activeTab', tab: AppTab): void
}>()

const tabs: { id: AppTab; label: string; icon: string }[] = [
  { id: 'control', label: 'Control', icon: 'i-ph-sliders' },
  { id: 'connection', label: 'Connection', icon: 'i-ph-plugs-connected' },
  { id: 'calibration', label: 'Calibration', icon: 'i-ph-wrench' },
]
</script>

<template>
  <div class="flex h-full flex-col">
      <!-- Tabs -->
      <div class="flex border-b border-neutral-800/60 px-2 pb-2">
          <button
            v-for="tab in tabs"
            :key="tab.id"
            @click="emit('update:activeTab', tab.id)"
            class="flex flex-1 items-center justify-center gap-2 rounded-lg py-2 text-sm font-medium transition-colors hover:bg-neutral-800/60"
            :class="activeTab === tab.id ? 'bg-neutral-800 text-primary-200' : 'text-neutral-400'"
          >
              <div :class="[tab.icon, 'h-4 w-4']" />
              <span class="hidden xl:inline">{{ tab.label }}</span>
          </button>
      </div>

      <!-- Content -->
      <div class="flex-1 overflow-hidden p-3">
          <KeepAlive>
              <component
                :is="activeTab === 'control' ? JointControlPanel : activeTab === 'connection' ? ConnectionPanel : CalibrationPanel"
              />
          </KeepAlive>
      </div>
  </div>
</template>
