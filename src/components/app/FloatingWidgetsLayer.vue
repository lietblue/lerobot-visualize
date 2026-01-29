<script setup lang="ts">
import { ref } from 'vue'
import DraggableWidget from './DraggableWidget.vue'

interface FloatingWidget {
  id: string
  title: string
  x: number
  y: number
  w: number
  h: number
}

const initialWidgets: FloatingWidget[] = [
  { id: 'cam-1', title: 'Wrist Cam', x: 24, y: 24, w: 220, h: 140 },
  { id: 'cam-2', title: 'Overhead Cam', x: 280, y: 24, w: 240, h: 160 },
  { id: 'input-1', title: 'Joycon/VR', x: 24, y: 190, w: 220, h: 120 },
]

const widgets = ref<FloatingWidget[]>(initialWidgets)
</script>

<template>
  <div class="relative w-full h-full pointer-events-none">
      <DraggableWidget
        v-for="widget in widgets"
        :key="widget.id"
        v-model:x="widget.x"
        v-model:y="widget.y"
        :w="widget.w"
        :h="widget.h"
        :title="widget.title"
      />
  </div>
</template>
