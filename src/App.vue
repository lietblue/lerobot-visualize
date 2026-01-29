<script setup lang="ts">
import { Pane, Splitpanes } from 'splitpanes'
import 'splitpanes/dist/splitpanes.css'
import { ref, watch } from 'vue'
import { useRobotStore } from '@/stores/robotStore'
import RobotViewer from '@/components/viewer/RobotViewer.vue'
import CalibrationWizard from '@/components/calibration/CalibrationWizard.vue'
import BottomToolbar from '@/components/app/BottomToolbar.vue'
import LeftPanel from '@/components/app/LeftPanel.vue'
import RightPanel, { type AppTab } from '@/components/app/RightPanel.vue'
import FloatingWidgetsLayer from '@/components/app/FloatingWidgetsLayer.vue'

const robotStore = useRobotStore()
const activeTab = ref<AppTab>('control')

// Theme handling
watch(() => robotStore.theme, (newTheme) => {
  const root = document.documentElement
  root.classList.toggle('dark', newTheme === 'dark')
  root.style.colorScheme = newTheme
}, { immediate: true })

</script>

<template>
  <div class="relative h-full w-full overflow-hidden text-neutral-900 dark:text-neutral-50 bg-neutral-100 dark:bg-neutral-900">
    <!-- 3D Viewer Background -->
    <div class="absolute inset-0 z-0">
      <RobotViewer />
    </div>

    <!-- UI Overlay -->
    <div class="relative h-full w-full p-4 z-10 pointer-events-none flex flex-col">
      <Splitpanes class="default-theme h-full w-full pointer-events-auto" style="height: 100%">
        <Pane size="20" min-size="15" max-size="30">
           <!-- Left Panel -->
           <div class="h-full bg-white/80 dark:bg-neutral-900/80 backdrop-blur-md rounded-xl border border-neutral-200 dark:border-neutral-800 overflow-hidden shadow-lg">
             <LeftPanel />
           </div>
        </Pane>

        <Pane size="60" min-size="40">
           <!-- Viewport (Transparent) -->
           <div class="h-full w-full relative">
               <FloatingWidgetsLayer />
           </div>
        </Pane>

        <Pane size="20" min-size="20" max-size="40">
           <!-- Right Panel -->
           <div class="h-full bg-white/80 dark:bg-neutral-900/80 backdrop-blur-md rounded-xl border border-neutral-200 dark:border-neutral-800 overflow-hidden shadow-lg">
             <RightPanel v-model:activeTab="activeTab" />
           </div>
        </Pane>
      </Splitpanes>

      <!-- Bottom Toolbar -->
      <BottomToolbar />
    </div>

    <!-- Calibration Wizard Overlay -->
    <CalibrationWizard />
  </div>
</template>

<style>
/* Custom splitpanes styling to match design */
.splitpanes.default-theme .splitpanes__splitter {
    background-color: transparent !important;
    border: none !important;
    position: relative;
    width: 12px !important;
    margin-left: -6px;
    margin-right: -6px;
    z-index: 20;
}
.splitpanes.default-theme .splitpanes__splitter:before {
    content: '';
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    width: 4px;
    height: 32px;
    border-radius: 99px;
    background-color: rgba(128, 128, 128, 0.3);
    transition: background-color 0.2s;
}
.splitpanes.default-theme .splitpanes__splitter:hover:before {
    background-color: rgba(128, 128, 128, 0.6);
}
.splitpanes.default-theme .splitpanes__pane {
    background-color: transparent !important;
}
</style>
