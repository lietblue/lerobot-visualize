<script setup lang="ts">
import { useRobotStore } from '@/stores/robotStore'
import { JOINT_NAMES, MOTOR_IDS, JointName } from '@/types/robot'
import Select from '@/components/foundation/Select.vue'

const robotStore = useRobotStore()
const activeProfile = robotStore.getActiveProfile()

const JOINT_DISPLAY_NAMES: Record<JointName, string> = {
  shoulder_pan: 'Shoulder Pan',
  shoulder_lift: 'Shoulder Lift',
  elbow_flex: 'Elbow Flex',
  wrist_flex: 'Wrist Flex',
  wrist_roll: 'Wrist Roll',
  gripper: 'Gripper',
}

const jointOptions = JOINT_NAMES.map(joint => ({
    value: joint,
    label: JOINT_DISPLAY_NAMES[joint],
}))

</script>

<template>
  <div v-if="activeProfile" class="space-y-3">
    <h3 class="text-sm text-neutral-100 font-medium">Motor ID Mapping</h3>
    <p class="text-xs text-neutral-400">
      Assign each motor ID to its corresponding joint
    </p>

    <div class="space-y-2">
      <div v-for="motorId in MOTOR_IDS" :key="motorId" class="flex items-center gap-2 rounded bg-neutral-900/70 p-2">
        <div class="min-w-[80px] flex items-center gap-2">
          <span class="text-xs text-neutral-400 font-mono">Motor {{ motorId }}</span>
        </div>

        <div class="i-ph-arrow-right h-4 w-4 flex-shrink-0 text-neutral-500" />

        <Select
          :modelValue="activeProfile.motorMapping[motorId] || JOINT_NAMES[0]"
          @update:modelValue="(val) => robotStore.setMotorMapping(motorId, val as JointName)"
          class="flex-1"
          :options="jointOptions"
        />

        <div class="min-w-[60px] text-right">
          <span class="text-xs text-neutral-500 font-mono">
            {{ robotStore.rawPositions[motorId] !== undefined ? robotStore.rawPositions[motorId] : '---' }}
          </span>
        </div>
      </div>
    </div>

    <p class="text-xs text-neutral-500 italic">
      Tip: Move a joint to see which motor ID changes position
    </p>
  </div>
</template>
