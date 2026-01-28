<script setup lang="ts">
import { TresCanvas } from '@tresjs/core'
import { OrbitControls, Environment, Html } from '@tresjs/cientos'
import { Suspense } from 'vue'
import RobotModel from './RobotModel.vue'
import GhostRobotModel from './GhostRobotModel.vue'
import { useCalibrationWizardStore } from '@/stores/calibrationWizardStore'
import { useRobotStore } from '@/stores/robotStore'
import * as THREE from 'three'

const robotStore = useRobotStore()
const wizardStore = useCalibrationWizardStore()

const clearSelection = () => {
    robotStore.clearRobotSelection()
}
</script>

<template>
  <div class="h-full w-full overflow-hidden bg-gradient-to-b from-neutral-900 to-neutral-800">
    <TresCanvas
      shadows
      :camera="{ position: [0.5, 0.5, 0.5], fov: 50 }"
      :dpr="[1, 4]"
      :gl="{ antialias: true, preserveDrawingBuffer: true, shadowMap: { enabled: true, type: THREE.PCFSoftShadowMap } }"
      @pointer-missed="clearSelection"
    >
      <TresColor attach="background" args="#171717" />
      <TresFog attach="fog" :args="['#171717', 2, 10]" />

      <Suspense>
        <template #default>
            <group>
                <Environment preset="city" />
                <TresAmbientLight :intensity="0.5" />
                <TresDirectionalLight
                    :position="[5, 5, 5]"
                    :intensity="1"
                    cast-shadow
                    :shadow-mapSize="[1024, 1024]"
                />

                <GhostRobotModel
                    v-if="wizardStore.isActive && wizardStore.showGhost"
                    :highlighted-joint="wizardStore.highlightedJoint"
                />

                <RobotModel />
            </group>
        </template>
        <template #fallback>
           <Html center>
             <div class="rounded bg-neutral-800 px-4 py-2 text-sm text-white">
                Loading robot model...
             </div>
           </Html>
        </template>
      </Suspense>

      <OrbitControls make-default />
    </TresCanvas>
  </div>
</template>
