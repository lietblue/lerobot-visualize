import { useRef, useState } from 'react'

import { useRobotStore } from '@/stores/robotStore'
import { downloadCalibrationProfiles, generateUniqueProfileName, getProfileSummary, readCalibrationFile } from '@/utils/calibration'

export function ProfileManager() {
  const [isCreating, setIsCreating] = useState(false)
  const [newProfileName, setNewProfileName] = useState('')
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const calibrationStore = useRobotStore(state => state.calibrationStore)
  const createProfile = useRobotStore(state => state.createProfile)
  const duplicateProfile = useRobotStore(state => state.duplicateProfile)
  const deleteProfile = useRobotStore(state => state.deleteProfile)
  const setActiveProfile = useRobotStore(state => state.setActiveProfile)
  const importProfiles = useRobotStore(state => state.importProfiles)
  const saveCalibration = useRobotStore(state => state.saveCalibration)

  const { profiles, activeProfileName } = calibrationStore

  const handleCreateProfile = () => {
    if (newProfileName.trim()) {
      const uniqueName = generateUniqueProfileName(newProfileName.trim(), profiles)
      createProfile(uniqueName)
      setNewProfileName('')
      setIsCreating(false)
      saveCalibration()
    }
  }

  const handleDuplicateProfile = (sourceName: string) => {
    const newName = generateUniqueProfileName(`${sourceName} Copy`, profiles)
    duplicateProfile(sourceName, newName)
    saveCalibration()
  }

  const handleDeleteProfile = (name: string) => {
    deleteProfile(name)
    setShowDeleteConfirm(null)
    saveCalibration()
  }

  const handleExport = () => {
    downloadCalibrationProfiles(calibrationStore)
  }

  const handleImportClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file)
      return

    try {
      const imported = await readCalibrationFile(file)
      const json = JSON.stringify(imported)
      if (importProfiles(json)) {
        saveCalibration()
      }
    }
    catch (err) {
      console.error('Import failed:', err)
      alert('Failed to import calibration file. Please check the file format.')
    }

    // Reset the input
    e.target.value = ''
  }

  return (
    <div className="rounded-lg bg-neutral-700 p-3 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm text-white font-medium">Calibration Profiles</h3>
        <div className="flex gap-1">
          <button
            onClick={handleExport}
            className="rounded bg-neutral-600 px-2 py-1 text-xs text-white transition-colors hover:bg-neutral-500"
            title="Export profiles"
          >
            Export
          </button>
          <button
            onClick={handleImportClick}
            className="rounded bg-neutral-600 px-2 py-1 text-xs text-white transition-colors hover:bg-neutral-500"
            title="Import profiles"
          >
            Import
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
      </div>

      {/* Profile List */}
      <div className="space-y-1">
        {profiles.map((profile) => {
          const isActive = profile.name === activeProfileName
          const summary = getProfileSummary(profile)
          const isDeleting = showDeleteConfirm === profile.name

          return (
            <div
              key={profile.name}
              className={`flex items-center gap-2 rounded p-2 transition-colors ${
                isActive
                  ? 'bg-blue-600/30 border border-blue-500'
                  : 'bg-neutral-800 hover:bg-neutral-750'
              }`}
            >
              <button
                onClick={() => setActiveProfile(profile.name)}
                className="flex-1 text-left"
              >
                <div className="flex items-center gap-2">
                  <span className={`text-sm font-medium ${isActive ? 'text-blue-300' : 'text-white'}`}>
                    {profile.name}
                  </span>
                  {isActive && (
                    <span className="rounded bg-blue-500 px-1 py-0.5 text-[10px] text-white">
                      Active
                    </span>
                  )}
                </div>
                <div className="text-[10px] text-neutral-500">
                  {summary.calibratedJoints}
                  /
                  {summary.totalJoints}
                  {' '}
                  calibrated
                </div>
              </button>

              {isDeleting
                ? (
                    <div className="flex gap-1">
                      <button
                        onClick={() => handleDeleteProfile(profile.name)}
                        className="rounded bg-red-600 px-2 py-1 text-xs text-white transition-colors hover:bg-red-700"
                      >
                        Confirm
                      </button>
                      <button
                        onClick={() => setShowDeleteConfirm(null)}
                        className="rounded bg-neutral-600 px-2 py-1 text-xs text-white transition-colors hover:bg-neutral-500"
                      >
                        Cancel
                      </button>
                    </div>
                  )
                : (
                    <div className="flex gap-1">
                      <button
                        onClick={() => handleDuplicateProfile(profile.name)}
                        className="p-1 text-neutral-400 transition-colors hover:text-white"
                        title="Duplicate"
                      >
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                          />
                        </svg>
                      </button>
                      {profiles.length > 1 && (
                        <button
                          onClick={() => setShowDeleteConfirm(profile.name)}
                          className="p-1 text-neutral-400 transition-colors hover:text-red-400"
                          title="Delete"
                        >
                          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                            />
                          </svg>
                        </button>
                      )}
                    </div>
                  )}
            </div>
          )
        })}
      </div>

      {/* Create New Profile */}
      {isCreating
        ? (
            <div className="flex gap-2">
              <input
                type="text"
                value={newProfileName}
                onChange={e => setNewProfileName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleCreateProfile()}
                placeholder="Profile name..."
                className="flex-1 border border-neutral-600 rounded bg-neutral-800 px-2 py-1.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                autoFocus
              />
              <button
                onClick={handleCreateProfile}
                disabled={!newProfileName.trim()}
                className="rounded bg-blue-600 px-3 py-1.5 text-xs text-white transition-colors disabled:cursor-not-allowed hover:bg-blue-700 disabled:opacity-50"
              >
                Create
              </button>
              <button
                onClick={() => {
                  setIsCreating(false)
                  setNewProfileName('')
                }}
                className="rounded bg-neutral-600 px-3 py-1.5 text-xs text-white transition-colors hover:bg-neutral-500"
              >
                Cancel
              </button>
            </div>
          )
        : (
            <button
              onClick={() => setIsCreating(true)}
              className="w-full flex items-center justify-center gap-2 rounded bg-neutral-600 px-3 py-2 text-sm text-white transition-colors hover:bg-neutral-500"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              New Profile
            </button>
          )}
    </div>
  )
}
