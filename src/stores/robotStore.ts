import type { CalibrationProfile, CalibrationStore, ConnectionStatus, ControlMode, JointName, JointsState, RobotEntityKind, RobotState, TargetPositions, TorqueState } from '@/types/robot'

import { create } from 'zustand'

import { CALIBRATION_STORAGE_KEY, createDefaultProfile, DEFAULT_CALIBRATION_STORE, DEFAULT_JOINTS_STATE, DEFAULT_TARGET_POSITIONS, DEFAULT_TORQUE_STATE, DEFAULT_WS_URL, JOINT_CONFIGS, SERVO_CENTER } from '@/constants/robot'
import { JOINT_NAMES } from '@/types/robot'

// Helper function to load calibration from localStorage
function loadCalibrationFromStorage(): CalibrationStore {
  try {
    const stored = localStorage.getItem(CALIBRATION_STORAGE_KEY)
    if (stored) {
      const parsed = JSON.parse(stored) as CalibrationStore
      // Validate the structure
      if (parsed.profiles && Array.isArray(parsed.profiles) && parsed.activeProfileName) {
        return parsed
      }
    }
  }
  catch (e) {
    console.error('Failed to load calibration from storage:', e)
  }
  return { ...DEFAULT_CALIBRATION_STORE }
}

export const useRobotStore = create<RobotState>((set, get) => ({
  // Connection state
  connectionStatus: 'disconnected',
  wsUrl: DEFAULT_WS_URL,
  errorMessage: null,

  // Robot state
  joints: DEFAULT_JOINTS_STATE,
  rawPositions: {},
  targetPositions: DEFAULT_TARGET_POSITIONS,

  // Control mode
  mode: 'readonly',

  // Motor info
  motorCount: 0,

  // Torque state
  torqueEnabled: DEFAULT_TORQUE_STATE,

  // Servo speed (percentage 0-100, will be scaled for actual commands)
  servoSpeed: 50,

  // Calibration (multi-profile)
  calibrationStore: loadCalibrationFromStorage(),
  isRecording: false,
  recordingType: null,

  // UI selection
  selectedRobotId: null,
  selectedFromScene: false,
  selectedEntityId: null,
  selectedEntityKind: null,

  // Actions
  setConnectionStatus: (status: ConnectionStatus) =>
    set({ connectionStatus: status, errorMessage: status === 'connected' ? null : undefined }),

  setWsUrl: (url: string) =>
    set({ wsUrl: url }),

  setErrorMessage: (message: string | null) =>
    set({ errorMessage: message }),

  updateJoints: (joints: JointsState) => {
    console.log('[robotStore] updateJoints called')
    set({ joints })
  },

  updateRawPositions: (positions: Record<number, number>) =>
    set({ rawPositions: positions }),

  setTargetPosition: (joint: JointName, position: number) =>
    set(state => ({
      targetPositions: {
        ...state.targetPositions,
        [joint]: position,
      },
    })),

  setAllTargetPositions: (positions: TargetPositions) => {
    console.log('[robotStore] setAllTargetPositions called with:', positions)
    set({ targetPositions: positions })
  },

  setMode: (mode: ControlMode) =>
    set({ mode }),

  setMotorCount: (count: number) =>
    set({ motorCount: count }),

  setServoSpeed: (speed: number) =>
    set({ servoSpeed: Math.max(1, Math.min(100, speed)) }),

  resetToDefaults: () =>
    set({
      joints: DEFAULT_JOINTS_STATE,
      rawPositions: {},
      targetPositions: DEFAULT_TARGET_POSITIONS,
      motorCount: 0,
    }),

  // Torque actions
  setTorqueEnabled: (joint: JointName, enabled: boolean) =>
    set(state => ({
      torqueEnabled: {
        ...state.torqueEnabled,
        [joint]: enabled,
      },
    })),

  setAllTorqueEnabled: (enabled: boolean) =>
    set(() => {
      const newTorqueState: TorqueState = {} as TorqueState
      JOINT_CONFIGS.forEach(({ name }) => {
        newTorqueState[name] = enabled
      })
      return { torqueEnabled: newTorqueState }
    }),

  // ========== Calibration Profile Actions ==========

  getActiveProfile: (): CalibrationProfile | undefined => {
    const { calibrationStore } = get()
    return calibrationStore.profiles.find(p => p.name === calibrationStore.activeProfileName)
  },

  createProfile: (name: string) =>
    set((state) => {
      // Check if profile already exists
      if (state.calibrationStore.profiles.some(p => p.name === name)) {
        console.warn(`Profile "${name}" already exists`)
        return state
      }

      const newProfile = createDefaultProfile(name)
      return {
        calibrationStore: {
          ...state.calibrationStore,
          profiles: [...state.calibrationStore.profiles, newProfile],
          activeProfileName: name,
        },
      }
    }),

  duplicateProfile: (sourceName: string, newName: string) =>
    set((state) => {
      const sourceProfile = state.calibrationStore.profiles.find(p => p.name === sourceName)
      if (!sourceProfile) {
        console.warn(`Source profile "${sourceName}" not found`)
        return state
      }

      if (state.calibrationStore.profiles.some(p => p.name === newName)) {
        console.warn(`Profile "${newName}" already exists`)
        return state
      }

      const now = Date.now()
      const newProfile: CalibrationProfile = {
        ...JSON.parse(JSON.stringify(sourceProfile)),
        name: newName,
        createdAt: now,
        updatedAt: now,
      }

      return {
        calibrationStore: {
          ...state.calibrationStore,
          profiles: [...state.calibrationStore.profiles, newProfile],
          activeProfileName: newName,
        },
      }
    }),

  deleteProfile: (name: string) =>
    set((state) => {
      // Prevent deleting the last profile
      if (state.calibrationStore.profiles.length <= 1) {
        console.warn('Cannot delete the last profile')
        return state
      }

      const newProfiles = state.calibrationStore.profiles.filter(p => p.name !== name)
      const wasActive = state.calibrationStore.activeProfileName === name

      return {
        calibrationStore: {
          profiles: newProfiles,
          activeProfileName: wasActive ? newProfiles[0].name : state.calibrationStore.activeProfileName,
        },
      }
    }),

  setActiveProfile: (name: string) =>
    set((state) => {
      if (!state.calibrationStore.profiles.some(p => p.name === name)) {
        console.warn(`Profile "${name}" not found`)
        return state
      }
      return {
        calibrationStore: {
          ...state.calibrationStore,
          activeProfileName: name,
        },
      }
    }),

  // ========== Motor Mapping Actions ==========

  setMotorMapping: (motorId: number, jointName: JointName) =>
    set((state) => {
      const profile = state.calibrationStore.profiles.find(
        p => p.name === state.calibrationStore.activeProfileName,
      )
      if (!profile)
        return state

      const now = Date.now()
      const updatedProfile: CalibrationProfile = {
        ...profile,
        updatedAt: now,
        motorMapping: {
          ...profile.motorMapping,
          [motorId]: jointName,
        },
      }

      return {
        calibrationStore: {
          ...state.calibrationStore,
          profiles: state.calibrationStore.profiles.map(p =>
            p.name === profile.name ? updatedProfile : p,
          ),
        },
      }
    }),

  // ========== Calibration Data Actions ==========

  setZeroPosition: (joint: JointName) =>
    set((state) => {
      const profile = state.calibrationStore.profiles.find(
        p => p.name === state.calibrationStore.activeProfileName,
      )
      if (!profile)
        return state

      // Find motor ID for this joint
      const motorId = Object.entries(profile.motorMapping).find(
        ([, j]) => j === joint,
      )?.[0]
      if (!motorId)
        return state

      const rawPosition = state.rawPositions[Number.parseInt(motorId)] ?? SERVO_CENTER
      const now = Date.now()

      const updatedProfile: CalibrationProfile = {
        ...profile,
        updatedAt: now,
        joints: {
          ...profile.joints,
          [joint]: {
            ...profile.joints[joint],
            zeroOffset: rawPosition,
            isCalibrated: true,
          },
        },
      }

      return {
        calibrationStore: {
          ...state.calibrationStore,
          profiles: state.calibrationStore.profiles.map(p =>
            p.name === profile.name ? updatedProfile : p,
          ),
        },
      }
    }),

  setAllZeroPositions: () =>
    set((state) => {
      const profile = state.calibrationStore.profiles.find(
        p => p.name === state.calibrationStore.activeProfileName,
      )
      if (!profile)
        return state

      const now = Date.now()
      const newJoints = { ...profile.joints }

      for (const [motorIdStr, jointName] of Object.entries(profile.motorMapping)) {
        const motorId = Number.parseInt(motorIdStr)
        const rawPosition = state.rawPositions[motorId] ?? SERVO_CENTER
        newJoints[jointName] = {
          ...newJoints[jointName],
          zeroOffset: rawPosition,
          isCalibrated: true,
        }
      }

      const updatedProfile: CalibrationProfile = {
        ...profile,
        updatedAt: now,
        joints: newJoints,
      }

      return {
        calibrationStore: {
          ...state.calibrationStore,
          profiles: state.calibrationStore.profiles.map(p =>
            p.name === profile.name ? updatedProfile : p,
          ),
        },
      }
    }),

  setJointDirection: (joint: JointName, direction: 1 | -1) =>
    set((state) => {
      const profile = state.calibrationStore.profiles.find(
        p => p.name === state.calibrationStore.activeProfileName,
      )
      if (!profile)
        return state

      const now = Date.now()
      const updatedProfile: CalibrationProfile = {
        ...profile,
        updatedAt: now,
        joints: {
          ...profile.joints,
          [joint]: {
            ...profile.joints[joint],
            direction,
          },
        },
      }

      return {
        calibrationStore: {
          ...state.calibrationStore,
          profiles: state.calibrationStore.profiles.map(p =>
            p.name === profile.name ? updatedProfile : p,
          ),
        },
      }
    }),

  recordMinLimit: (joint: JointName) =>
    set((state) => {
      const profile = state.calibrationStore.profiles.find(
        p => p.name === state.calibrationStore.activeProfileName,
      )
      if (!profile)
        return state

      const motorId = Object.entries(profile.motorMapping).find(
        ([, j]) => j === joint,
      )?.[0]
      if (!motorId)
        return state

      const rawPosition = state.rawPositions[Number.parseInt(motorId)] ?? 0
      const now = Date.now()

      const updatedProfile: CalibrationProfile = {
        ...profile,
        updatedAt: now,
        joints: {
          ...profile.joints,
          [joint]: {
            ...profile.joints[joint],
            minLimit: rawPosition,
          },
        },
      }

      return {
        calibrationStore: {
          ...state.calibrationStore,
          profiles: state.calibrationStore.profiles.map(p =>
            p.name === profile.name ? updatedProfile : p,
          ),
        },
      }
    }),

  recordMaxLimit: (joint: JointName) =>
    set((state) => {
      const profile = state.calibrationStore.profiles.find(
        p => p.name === state.calibrationStore.activeProfileName,
      )
      if (!profile)
        return state

      const motorId = Object.entries(profile.motorMapping).find(
        ([, j]) => j === joint,
      )?.[0]
      if (!motorId)
        return state

      const rawPosition = state.rawPositions[Number.parseInt(motorId)] ?? 4095
      const now = Date.now()

      const updatedProfile: CalibrationProfile = {
        ...profile,
        updatedAt: now,
        joints: {
          ...profile.joints,
          [joint]: {
            ...profile.joints[joint],
            maxLimit: rawPosition,
          },
        },
      }

      return {
        calibrationStore: {
          ...state.calibrationStore,
          profiles: state.calibrationStore.profiles.map(p =>
            p.name === profile.name ? updatedProfile : p,
          ),
        },
      }
    }),

  recordAllMinLimits: () =>
    set((state) => {
      const profile = state.calibrationStore.profiles.find(
        p => p.name === state.calibrationStore.activeProfileName,
      )
      if (!profile)
        return state

      const now = Date.now()
      const newJoints = { ...profile.joints }

      for (const [motorIdStr, jointName] of Object.entries(profile.motorMapping)) {
        const motorId = Number.parseInt(motorIdStr)
        const rawPosition = state.rawPositions[motorId] ?? 0
        newJoints[jointName] = {
          ...newJoints[jointName],
          minLimit: rawPosition,
        }
      }

      const updatedProfile: CalibrationProfile = {
        ...profile,
        updatedAt: now,
        joints: newJoints,
      }

      return {
        calibrationStore: {
          ...state.calibrationStore,
          profiles: state.calibrationStore.profiles.map(p =>
            p.name === profile.name ? updatedProfile : p,
          ),
        },
      }
    }),

  recordAllMaxLimits: () =>
    set((state) => {
      const profile = state.calibrationStore.profiles.find(
        p => p.name === state.calibrationStore.activeProfileName,
      )
      if (!profile)
        return state

      const now = Date.now()
      const newJoints = { ...profile.joints }

      for (const [motorIdStr, jointName] of Object.entries(profile.motorMapping)) {
        const motorId = Number.parseInt(motorIdStr)
        const rawPosition = state.rawPositions[motorId] ?? 4095
        newJoints[jointName] = {
          ...newJoints[jointName],
          maxLimit: rawPosition,
        }
      }

      const updatedProfile: CalibrationProfile = {
        ...profile,
        updatedAt: now,
        joints: newJoints,
      }

      return {
        calibrationStore: {
          ...state.calibrationStore,
          profiles: state.calibrationStore.profiles.map(p =>
            p.name === profile.name ? updatedProfile : p,
          ),
        },
      }
    }),

  setDeadZone: (joint: JointName, value: number) =>
    set((state) => {
      const profile = state.calibrationStore.profiles.find(
        p => p.name === state.calibrationStore.activeProfileName,
      )
      if (!profile)
        return state

      const now = Date.now()
      const updatedProfile: CalibrationProfile = {
        ...profile,
        updatedAt: now,
        joints: {
          ...profile.joints,
          [joint]: {
            ...profile.joints[joint],
            deadZone: value,
          },
        },
      }

      return {
        calibrationStore: {
          ...state.calibrationStore,
          profiles: state.calibrationStore.profiles.map(p =>
            p.name === profile.name ? updatedProfile : p,
          ),
        },
      }
    }),

  setAllDeadZones: (value: number) =>
    set((state) => {
      const profile = state.calibrationStore.profiles.find(
        p => p.name === state.calibrationStore.activeProfileName,
      )
      if (!profile)
        return state

      const now = Date.now()
      const newJoints = { ...profile.joints }
      for (const name of JOINT_NAMES) {
        newJoints[name] = {
          ...newJoints[name],
          deadZone: value,
        }
      }

      const updatedProfile: CalibrationProfile = {
        ...profile,
        updatedAt: now,
        joints: newJoints,
      }

      return {
        calibrationStore: {
          ...state.calibrationStore,
          profiles: state.calibrationStore.profiles.map(p =>
            p.name === profile.name ? updatedProfile : p,
          ),
        },
      }
    }),

  resetCalibration: (joint: JointName) =>
    set((state) => {
      const profile = state.calibrationStore.profiles.find(
        p => p.name === state.calibrationStore.activeProfileName,
      )
      if (!profile)
        return state

      const now = Date.now()
      const updatedProfile: CalibrationProfile = {
        ...profile,
        updatedAt: now,
        joints: {
          ...profile.joints,
          [joint]: {
            zeroOffset: SERVO_CENTER,
            minLimit: 0,
            maxLimit: 4095,
            deadZone: 10,
            direction: 1,
            isCalibrated: false,
          },
        },
      }

      return {
        calibrationStore: {
          ...state.calibrationStore,
          profiles: state.calibrationStore.profiles.map(p =>
            p.name === profile.name ? updatedProfile : p,
          ),
        },
      }
    }),

  resetAllCalibration: () =>
    set((state) => {
      const profile = state.calibrationStore.profiles.find(
        p => p.name === state.calibrationStore.activeProfileName,
      )
      if (!profile)
        return state

      const now = Date.now()
      const newJoints: CalibrationProfile['joints'] = {} as CalibrationProfile['joints']
      for (const name of JOINT_NAMES) {
        newJoints[name] = {
          zeroOffset: SERVO_CENTER,
          minLimit: 0,
          maxLimit: 4095,
          deadZone: 10,
          direction: 1,
          isCalibrated: false,
        }
      }

      const updatedProfile: CalibrationProfile = {
        ...profile,
        updatedAt: now,
        joints: newJoints,
      }

      return {
        calibrationStore: {
          ...state.calibrationStore,
          profiles: state.calibrationStore.profiles.map(p =>
            p.name === profile.name ? updatedProfile : p,
          ),
        },
      }
    }),

  // ========== Calibration Persistence ==========

  saveCalibration: () => {
    const { calibrationStore } = get()
    try {
      localStorage.setItem(CALIBRATION_STORAGE_KEY, JSON.stringify(calibrationStore))
      console.log('Calibration profiles saved to storage')
    }
    catch (e) {
      console.error('Failed to save calibration:', e)
    }
  },

  loadCalibration: () => {
    const loaded = loadCalibrationFromStorage()
    set({ calibrationStore: loaded })
  },

  exportProfiles: (): string => {
    const { calibrationStore } = get()
    return JSON.stringify(calibrationStore, null, 2)
  },

  importProfiles: (json: string): boolean => {
    try {
      const imported = JSON.parse(json) as CalibrationStore

      // Validate structure
      if (!imported.profiles || !Array.isArray(imported.profiles) || !imported.activeProfileName) {
        console.error('Invalid calibration data structure')
        return false
      }

      // Validate each profile
      for (const profile of imported.profiles) {
        if (!profile.name || !profile.motorMapping || !profile.joints) {
          console.error('Invalid profile structure')
          return false
        }
      }

      set({ calibrationStore: imported })
      return true
    }
    catch (e) {
      console.error('Failed to import calibration profiles:', e)
      return false
    }
  },

  // ========== Helpers ==========

  getCalibratedPosition: (joint: JointName, rawPosition: number): number => {
    const profile = get().getActiveProfile()
    if (!profile)
      return rawPosition

    const cal = profile.joints[joint]
    if (!cal || !cal.isCalibrated)
      return rawPosition

    // Apply zero offset and direction
    let calibratedPosition = (rawPosition - cal.zeroOffset) * cal.direction

    // Apply dead zone
    if (Math.abs(calibratedPosition) < cal.deadZone) {
      calibratedPosition = 0
    }

    return calibratedPosition
  },

  getMotorIdForJoint: (joint: JointName): number | undefined => {
    const profile = get().getActiveProfile()
    if (!profile)
      return undefined

    const entry = Object.entries(profile.motorMapping).find(([, j]) => j === joint)
    return entry ? Number.parseInt(entry[0]) : undefined
  },

  getJointForMotorId: (motorId: number): JointName | undefined => {
    const profile = get().getActiveProfile()
    if (!profile)
      return undefined

    return profile.motorMapping[motorId]
  },

  // ========== Selection ==========
  clearRobotSelection: () =>
    set({
      selectedRobotId: null,
      selectedFromScene: false,
      selectedEntityId: null,
      selectedEntityKind: null,
    }),

  selectEntityFromScene: (robotId: string, entityId: string, kind: RobotEntityKind) =>
    set((state) => {
      const isSame = state.selectedEntityId === entityId && state.selectedFromScene
      return {
        selectedRobotId: isSame ? null : robotId,
        selectedFromScene: !isSame,
        selectedEntityId: isSame ? null : entityId,
        selectedEntityKind: isSame ? null : kind,
      }
    }),

  selectEntityFromUi: (robotId: string, entityId: string, kind: RobotEntityKind) =>
    set({
      selectedRobotId: robotId,
      selectedFromScene: false,
      selectedEntityId: entityId,
      selectedEntityKind: kind,
    }),
}))
