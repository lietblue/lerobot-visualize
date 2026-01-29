<script setup lang="ts">
import { ref, useRef } from 'vue'
import { useRobotStore } from '@/stores/robotStore'
import { downloadCalibrationProfiles, generateUniqueProfileName, getProfileSummary, readCalibrationFile } from '@/utils/calibration'
import Button from '@/components/foundation/Button.vue'
import Card from '@/components/foundation/Card.vue'
import Input from '@/components/foundation/Input.vue'

const robotStore = useRobotStore()
const isCreating = ref(false)
const newProfileName = ref('')
const showDeleteConfirm = ref<string | null>(null)
const fileInputRef = ref<HTMLInputElement | null>(null)

const handleCreateProfile = () => {
    if (newProfileName.value.trim()) {
        const uniqueName = generateUniqueProfileName(newProfileName.value.trim(), robotStore.calibrationStore.profiles)
        robotStore.createProfile(uniqueName)
        newProfileName.value = ''
        isCreating.value = false
        robotStore.saveCalibration()
    }
}

const handleDuplicateProfile = (sourceName: string) => {
    const newName = generateUniqueProfileName(`${sourceName} Copy`, robotStore.calibrationStore.profiles)
    robotStore.duplicateProfile(sourceName, newName)
    robotStore.saveCalibration()
}

const handleDeleteProfile = (name: string) => {
    robotStore.deleteProfile(name)
    showDeleteConfirm.value = null
    robotStore.saveCalibration()
}

const handleExport = () => {
    downloadCalibrationProfiles(robotStore.calibrationStore)
}

const handleImportClick = () => {
    fileInputRef.value?.click()
}

const handleFileChange = async (e: Event) => {
    const target = e.target as HTMLInputElement
    const file = target.files?.[0]
    if (!file) return

    try {
        const imported = await readCalibrationFile(file)
        const json = JSON.stringify(imported)
        if (robotStore.importProfiles(json)) {
            robotStore.saveCalibration()
        }
    } catch (err) {
        console.error('Import failed:', err)
        alert('Failed to import calibration file. Please check the file format.')
    }

    target.value = ''
}
</script>

<template>
  <Card class="p-3 space-y-3" variant="surface">
      <div class="flex items-center justify-between">
        <h3 class="text-sm text-neutral-100 font-medium">Calibration Profiles</h3>
        <div class="flex gap-1">
          <Button @click="handleExport" size="sm" variant="secondary" title="Export profiles">Export</Button>
          <Button @click="handleImportClick" size="sm" variant="secondary" title="Import profiles">Import</Button>
          <input
            ref="fileInputRef"
            type="file"
            accept=".json"
            @change="handleFileChange"
            class="hidden"
          />
        </div>
      </div>

      <!-- Profile List -->
      <div class="space-y-1">
          <div
            v-for="profile in robotStore.calibrationStore.profiles"
            :key="profile.name"
            class="flex items-center gap-2 rounded p-2 transition-colors"
            :class="profile.name === robotStore.calibrationStore.activeProfileName
                ? 'bg-primary-500/20 border border-primary-300/30'
                : 'bg-neutral-900/60 hover:bg-neutral-800/70'"
          >
              <button @click="robotStore.setActiveProfile(profile.name)" class="flex-1 text-left">
                  <div class="flex items-center gap-2">
                      <span class="text-sm font-medium" :class="profile.name === robotStore.calibrationStore.activeProfileName ? 'text-primary-200' : 'text-white'">
                          {{ profile.name }}
                      </span>
                      <span v-if="profile.name === robotStore.calibrationStore.activeProfileName" class="rounded bg-primary-400/60 px-1 py-0.5 text-[10px] text-white">
                          Active
                      </span>
                  </div>
                  <div class="text-[10px] text-neutral-500">
                      {{ getProfileSummary(profile).calibratedJoints }}/{{ getProfileSummary(profile).totalJoints }} calibrated
                  </div>
              </button>

              <div v-if="showDeleteConfirm === profile.name" class="flex gap-1">
                  <Button @click="handleDeleteProfile(profile.name)" size="sm" variant="danger">Confirm</Button>
                  <Button @click="showDeleteConfirm = null" size="sm" variant="secondary">Cancel</Button>
              </div>
              <div v-else class="flex gap-1">
                  <Button @click="handleDuplicateProfile(profile.name)" size="sm" variant="ghost" class="px-2" title="Duplicate">
                      <div class="i-ph-copy h-4 w-4" />
                  </Button>
                  <Button v-if="robotStore.calibrationStore.profiles.length > 1" @click="showDeleteConfirm = profile.name" size="sm" variant="ghost" class="px-2" title="Delete">
                      <div class="i-ph-trash h-4 w-4" />
                  </Button>
              </div>
          </div>
      </div>

      <!-- Create New Profile -->
      <div v-if="isCreating" class="flex gap-2">
          <Input
            type="text"
            v-model="newProfileName"
            @keydown.enter="handleCreateProfile"
            placeholder="Profile name..."
            class="flex-1"
            autofocus
          />
          <Button @click="handleCreateProfile" :disabled="!newProfileName.trim()" size="sm">Create</Button>
          <Button @click="isCreating = false; newProfileName = ''" size="sm" variant="secondary">Cancel</Button>
      </div>
      <Button v-else @click="isCreating = true" block variant="secondary">
          <div class="i-ph-plus mr-2 h-4 w-4" />
          New Profile
      </Button>
  </Card>
</template>
