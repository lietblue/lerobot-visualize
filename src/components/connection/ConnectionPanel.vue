<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRobotStore } from '@/stores/robotStore'
import { wsService } from '@/services/websocketService'
import Button from '@/components/foundation/Button.vue'
import Input from '@/components/foundation/Input.vue'
import SelectTab from '@/components/foundation/SelectTab.vue'
import { onClickOutside } from '@vueuse/core'

const robotStore = useRobotStore()
const dropdownRef = ref<HTMLDivElement | null>(null)
const showHistory = ref(false)

onClickOutside(dropdownRef, () => {
    showHistory.value = false
})

const isConnected = computed(() => robotStore.connectionStatus === 'connected')
const allFree = computed(() => Object.values(robotStore.torqueEnabled).every(v => !v))
const allLocked = computed(() => Object.values(robotStore.torqueEnabled).every(v => v))

const handleConnect = () => {
    if (isConnected.value) {
        wsService.disconnect()
    } else {
        wsService.connect(robotStore.wsUrl)
        if (robotStore.wsUrl) {
            robotStore.addWsUrlToHistory(robotStore.wsUrl)
        }
    }
}

const statusColor = computed(() => {
    switch (robotStore.connectionStatus) {
        case 'connected': return 'bg-green-500'
        case 'connecting': return 'bg-yellow-500 animate-pulse'
        case 'error': return 'bg-red-500'
        default: return 'bg-neutral-500'
    }
})

const statusText = computed(() => {
    switch (robotStore.connectionStatus) {
        case 'connected': return 'Connected'
        case 'connecting': return 'Connecting...'
        case 'error': return 'Error'
        default: return 'Disconnected'
    }
})

const selectHistory = (url: string) => {
    robotStore.setWsUrl(url)
    showHistory.value = false
}
</script>

<template>
  <section class="h-full flex flex-col">
    <h2 class="text-lg text-neutral-100 font-semibold mb-4">Connection</h2>
    <div class="flex-1 overflow-y-auto pr-2 space-y-4">
      <div class="py-4 first:pt-0">
        <div class="flex items-center gap-2">
          <div :class="['h-3 w-3 rounded-full', statusColor]" />
          <span class="text-sm text-neutral-300">{{ statusText }}</span>
          <span v-if="isConnected && robotStore.motorCount > 0" class="text-xs text-neutral-500">
             ({{ robotStore.motorCount }} motors)
          </span>
        </div>
      </div>

      <div class="space-y-2">
          <div class="text-xs text-neutral-500 dark:text-neutral-400">Transport</div>
          <SelectTab
            modelValue="websocket"
            readOnly
            size="sm"
            :options="[
              { label: 'WebSocket', value: 'websocket' },
              { label: 'Web Serial (soon)', value: 'web-serial' },
            ]"
          />
      </div>

      <div class="pt-2">
          <div class="relative space-y-2" ref="dropdownRef">
              <div class="relative">
                  <Input
                    type="text"
                    v-model="robotStore.wsUrl"
                    @focus="robotStore.wsUrlHistory.length > 0 && (showHistory = true)"
                    :disabled="isConnected"
                    placeholder="ws://localhost:8080"
                  />
                  <button
                    v-if="robotStore.wsUrlHistory.length > 0 && !isConnected"
                    type="button"
                    @click="showHistory = !showHistory"
                    class="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-neutral-400 hover:text-neutral-200"
                  >
                    <div class="i-ph-caret-down transition-transform" :class="{ 'rotate-180': showHistory }" />
                  </button>
              </div>

              <div v-if="showHistory && robotStore.wsUrlHistory.length > 0 && !isConnected" class="absolute left-0 right-0 top-full z-10 mt-1 max-h-48 overflow-y-auto rounded-lg border border-neutral-700 bg-neutral-800 py-1 shadow-lg">
                  <button
                    v-for="(url, index) in robotStore.wsUrlHistory"
                    :key="url"
                    type="button"
                    @click="selectHistory(url)"
                    class="flex w-full items-center gap-2 px-3 py-2 text-left text-sm transition-colors hover:bg-neutral-700"
                    :class="{ 'bg-neutral-700/50 text-green-400': url === robotStore.wsUrl, 'text-neutral-300': url !== robotStore.wsUrl }"
                  >
                    <span v-if="index === 0" class="text-[10px] text-neutral-500">Recent</span>
                    <span class="flex-1 truncate font-mono text-xs">{{ url }}</span>
                  </button>
              </div>
          </div>
      </div>

      <div class="pt-2">
          <Button
            @click="handleConnect"
            :disabled="robotStore.connectionStatus === 'connecting'"
            :variant="isConnected ? 'danger' : 'primary'"
            block
          >
            {{ isConnected ? 'Disconnect' : 'Connect' }}
          </Button>
      </div>

      <div v-if="robotStore.errorMessage" class="py-4">
          <div class="border border-red-700/60 rounded-lg bg-red-900/40 p-2">
              <p class="text-sm text-red-300">{{ robotStore.errorMessage }}</p>
          </div>
      </div>

      <div v-if="isConnected" class="py-4 space-y-2">
          <div class="flex items-center justify-between">
              <h3 class="text-sm text-neutral-100 font-medium">Torque Control</h3>
              <span
                class="rounded px-2 py-0.5 text-xs"
                :class="{
                    'bg-amber-400/40 text-amber-100': allFree,
                    'bg-emerald-400/40 text-emerald-100': allLocked,
                    'bg-neutral-800/70 text-neutral-300': !allFree && !allLocked
                }"
              >
                  {{ allFree ? 'All Free' : allLocked ? 'All Locked' : 'Mixed' }}
              </span>
          </div>
          <p class="text-xs text-neutral-400">Release torque to manually move the robot arm</p>
          <div class="flex gap-2">
              <Button @click="wsService.freeup()" class="flex-1" variant="caution">Freeup All</Button>
              <Button @click="wsService.lock()" class="flex-1" variant="secondary">Lock All</Button>
          </div>
      </div>
    </div>
  </section>
</template>
