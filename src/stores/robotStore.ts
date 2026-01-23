import type { CalibrationProfile, CalibrationStore, ConnectionStatus, ControlMode, JointName, JointsState, RobotEntityKind, RobotEntityNode, RobotState, TargetPositions, ThemeMode, TorqueState } from '@/types/robot'

import { create } from 'zustand'

import { CALIBRATION_STORAGE_KEY, createDefaultProfile, DEFAULT_CALIBRATION_STORE, DEFAULT_JOINTS_STATE, DEFAULT_TARGET_POSITIONS, DEFAULT_TORQUE_STATE, DEFAULT_WS_URL, JOINT_CONFIGS, MAX_WS_URL_HISTORY, SERVO_CENTER, WS_URL_HISTORY_KEY } from '@/constants/robot'
import { DEFAULT_ROBOT_ID, findEntityById, ROBOT_ENTITY_TREE } from '@/constants/robotEntities'
import { JOINT_NAMES } from '@/types/robot'
import { normalizeWrappedPosition } from '@/utils/wrapAround'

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

const ENVIRONMENT_STORAGE_KEY = 'so_arm101_environment_state'
const THEME_STORAGE_KEY = 'so_arm101_theme'

function cloneEntityTree(tree: RobotEntityNode[]): RobotEntityNode[] {
  return JSON.parse(JSON.stringify(tree)) as RobotEntityNode[]
}

interface StoredEnvironmentState {
  entities: RobotEntityNode[]
  motionBindings?: Record<string, string | null>
  selection?: {
    selectedRobotId: string | null
    selectedFromScene: boolean
    selectedEntityId: string | null
    selectedEntityKind: RobotEntityKind | null
  }
}

function normalizeSelection(
  entities: RobotEntityNode[],
  selection?: StoredEnvironmentState['selection'],
) {
  if (!selection || !selection.selectedEntityId)
    return null
  const found = findEntityById(entities, selection.selectedEntityId)
  if (!found)
    return null
  return selection
}

function loadEnvironmentFromStorage(): {
  entities: RobotEntityNode[]
  selection?: StoredEnvironmentState['selection']
  motionBindings: Record<string, string | null>
} {
  try {
    const stored = localStorage.getItem(ENVIRONMENT_STORAGE_KEY)
    if (!stored) {
      return { entities: cloneEntityTree(ROBOT_ENTITY_TREE), motionBindings: {} }
    }
    const parsed = JSON.parse(stored) as StoredEnvironmentState
    if (!parsed || !Array.isArray(parsed.entities)) {
      return { entities: cloneEntityTree(ROBOT_ENTITY_TREE), motionBindings: {} }
    }
    const normalizedSelection = normalizeSelection(parsed.entities, parsed.selection)
    const motionBindings = parsed.motionBindings ?? {}
    return {
      entities: parsed.entities,
      selection: normalizedSelection ?? undefined,
      motionBindings,
    }
  }
  catch (e) {
    console.error('Failed to load environment from storage:', e)
    return { entities: cloneEntityTree(ROBOT_ENTITY_TREE), motionBindings: {} }
  }
}

function persistEnvironment(
  entities: RobotEntityNode[],
  selection: StoredEnvironmentState['selection'],
  motionBindings: Record<string, string | null>,
) {
  try {
    const payload: StoredEnvironmentState = { entities, selection, motionBindings }
    localStorage.setItem(ENVIRONMENT_STORAGE_KEY, JSON.stringify(payload))
  }
  catch (e) {
    console.error('Failed to persist environment:', e)
  }
}

function getSystemTheme(): ThemeMode {
  if (typeof window === 'undefined')
    return 'light'
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function loadThemeFromStorage(): ThemeMode {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY)
    if (stored === 'light' || stored === 'dark')
      return stored
  }
  catch (e) {
    console.error('Failed to load theme from storage:', e)
  }
  return getSystemTheme()
}

function persistTheme(theme: ThemeMode) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme)
  }
  catch (e) {
    console.error('Failed to persist theme:', e)
  }
}

// Load WebSocket URL history from localStorage
function loadWsUrlHistory(): { wsUrl: string, wsUrlHistory: string[] } {
  try {
    const stored = localStorage.getItem(WS_URL_HISTORY_KEY)
    if (stored) {
      const history = JSON.parse(stored) as string[]
      if (Array.isArray(history) && history.length > 0) {
        // Use the most recent URL as current, return the full history
        return { wsUrl: history[0], wsUrlHistory: history }
      }
    }
  }
  catch (e) {
    console.error('Failed to load WS URL history from storage:', e)
  }
  return { wsUrl: DEFAULT_WS_URL, wsUrlHistory: [] }
}

// Save WebSocket URL history to localStorage
function persistWsUrlHistory(history: string[]) {
  try {
    localStorage.setItem(WS_URL_HISTORY_KEY, JSON.stringify(history))
  }
  catch (e) {
    console.error('Failed to persist WS URL history:', e)
  }
}

function generateEntityId(prefix: string) {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto)
    return `${prefix}-${crypto.randomUUID()}`
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

function appendEntityToGroup(
  nodes: RobotEntityNode[],
  groupId: string,
  entity: RobotEntityNode,
): { nodes: RobotEntityNode[], added: boolean } {
  let added = false
  const updated = nodes.map((node) => {
    if (node.id === groupId) {
      added = true
      const children = node.children ? [...node.children, entity] : [entity]
      return { ...node, children }
    }
    if (!node.children)
      return node
    const result = appendEntityToGroup(node.children, groupId, entity)
    if (result.added) {
      added = true
      return { ...node, children: result.nodes }
    }
    return node
  })
  return { nodes: updated, added }
}

function removeEntityFromTree(
  nodes: RobotEntityNode[],
  targetId: string,
): { nodes: RobotEntityNode[], removed: RobotEntityNode | null } {
  let removed: RobotEntityNode | null = null
  const nextNodes = nodes.flatMap((node) => {
    if (node.id === targetId) {
      removed = node
      return []
    }
    if (!node.children)
      return [node]
    const result = removeEntityFromTree(node.children, targetId)
    if (result.removed) {
      removed = result.removed
      return [{ ...node, children: result.nodes }]
    }
    return [node]
  })
  return { nodes: nextNodes, removed }
}

const {
  entities: initialEntities,
  selection: initialSelection,
  motionBindings: initialMotionBindings,
} = loadEnvironmentFromStorage()

const {
  wsUrl: initialWsUrl,
  wsUrlHistory: initialWsUrlHistory,
} = loadWsUrlHistory()

export const useRobotStore = create<RobotState>((set, get) => ({
  // Connection state
  connectionStatus: 'disconnected',
  wsUrl: initialWsUrl,
  wsUrlHistory: initialWsUrlHistory,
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
  selectedRobotId: initialSelection?.selectedRobotId ?? null,
  selectedFromScene: initialSelection?.selectedFromScene ?? false,
  selectedEntityId: initialSelection?.selectedEntityId ?? null,
  selectedEntityKind: initialSelection?.selectedEntityKind ?? null,

  // Environment
  robotEntities: initialEntities,
  motionBindings: initialMotionBindings,

  // Theme
  theme: loadThemeFromStorage(),

  // Actions
  setConnectionStatus: (status: ConnectionStatus) =>
    set({ connectionStatus: status, errorMessage: status === 'connected' ? null : undefined }),

  setWsUrl: (url: string) =>
    set({ wsUrl: url }),

  addWsUrlToHistory: (url: string) => {
    const { wsUrlHistory } = get()
    // Remove duplicates and add the new URL at the front
    const filtered = wsUrlHistory.filter(u => u !== url)
    const newHistory = [url, ...filtered].slice(0, MAX_WS_URL_HISTORY)
    set({ wsUrlHistory: newHistory })
    persistWsUrlHistory(newHistory)
  },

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

    // Apply zero offset and direction, considering wrap-around
    const wrapEnabled = cal.wrapAround?.enabled ?? false
    let calibratedPosition = normalizeWrappedPosition(rawPosition, cal.zeroOffset, wrapEnabled) * cal.direction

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
    set((state) => {
      const selection = {
        selectedRobotId: null,
        selectedFromScene: false,
        selectedEntityId: null,
        selectedEntityKind: null,
      }
      persistEnvironment(state.robotEntities, selection, state.motionBindings)
      return selection
    }),

  selectEntityFromScene: (robotId: string, entityId: string, kind: RobotEntityKind) =>
    set((state) => {
      const isSame = state.selectedEntityId === entityId && state.selectedFromScene
      const selection = {
        selectedRobotId: isSame ? null : robotId,
        selectedFromScene: !isSame,
        selectedEntityId: isSame ? null : entityId,
        selectedEntityKind: isSame ? null : kind,
      }
      persistEnvironment(state.robotEntities, selection, state.motionBindings)
      return selection
    }),

  selectEntityFromUi: (robotId: string, entityId: string, kind: RobotEntityKind) =>
    set((state) => {
      const selection = {
        selectedRobotId: robotId,
        selectedFromScene: false,
        selectedEntityId: entityId,
        selectedEntityKind: kind,
      }
      persistEnvironment(state.robotEntities, selection, state.motionBindings)
      return selection
    }),

  // ========== Environment ==========
  addRobotEntity: (kind: RobotEntityKind, name: string, subtype?: string) =>
    set((state) => {
      const trimmedName = name.trim()
      if (!trimmedName) {
        console.warn('Cannot add entity with empty name')
        return state
      }

      const entity: RobotEntityNode = {
        id: generateEntityId(kind),
        name: trimmedName,
        kind,
        robotId: DEFAULT_ROBOT_ID,
        subtype,
      }

      const preferredGroupId = kind === 'part'
        ? 'parts'
        : kind === 'motion-input'
          ? 'motion-inputs'
          : kind === 'sensor'
            ? 'visual-sensors'
            : DEFAULT_ROBOT_ID

      const { nodes: updatedTree, added } = appendEntityToGroup(
        state.robotEntities,
        preferredGroupId,
        entity,
      )

      if (!added && preferredGroupId !== DEFAULT_ROBOT_ID) {
        const fallback = appendEntityToGroup(state.robotEntities, DEFAULT_ROBOT_ID, entity)
        if (fallback.added) {
          const selection = {
            selectedRobotId: DEFAULT_ROBOT_ID,
            selectedFromScene: false,
            selectedEntityId: entity.id,
            selectedEntityKind: entity.kind,
          }
          persistEnvironment(fallback.nodes, selection, state.motionBindings)
          return {
            robotEntities: fallback.nodes,
            ...selection,
          }
        }
        console.warn(`Unable to add entity to group "${preferredGroupId}"`)
        return state
      }

      const selection = {
        selectedRobotId: DEFAULT_ROBOT_ID,
        selectedFromScene: false,
        selectedEntityId: entity.id,
        selectedEntityKind: entity.kind,
      }
      persistEnvironment(updatedTree, selection, state.motionBindings)
      return {
        robotEntities: updatedTree,
        ...selection,
      }
    }),

  addMotionInputGroup: (name: string) => {
    let createdId: string | null = null
    set((state) => {
      const trimmedName = name.trim()
      if (!trimmedName) {
        console.warn('Cannot add group with empty name')
        return state
      }

      createdId = generateEntityId('group')
      const entity: RobotEntityNode = {
        id: createdId,
        name: trimmedName,
        kind: 'group',
        robotId: DEFAULT_ROBOT_ID,
        children: [],
      }

      const { nodes: updatedTree, added } = appendEntityToGroup(
        state.robotEntities,
        'motion-inputs',
        entity,
      )

      if (!added) {
        console.warn('Unable to add motion input group')
        return state
      }

      const selection = {
        selectedRobotId: DEFAULT_ROBOT_ID,
        selectedFromScene: false,
        selectedEntityId: entity.id,
        selectedEntityKind: entity.kind,
      }
      persistEnvironment(updatedTree, selection, state.motionBindings)
      return {
        robotEntities: updatedTree,
        ...selection,
      }
    })
    return createdId
  },

  moveEntityToGroup: (entityId: string, groupId: string) =>
    set((state) => {
      if (entityId === groupId)
        return state

      const { nodes: withoutEntity, removed } = removeEntityFromTree(state.robotEntities, entityId)
      if (!removed)
        return state

      const { nodes: updatedTree, added } = appendEntityToGroup(withoutEntity, groupId, removed)
      if (!added) {
        console.warn(`Unable to move entity "${entityId}" to group "${groupId}"`)
        return state
      }

      const selection = {
        selectedRobotId: DEFAULT_ROBOT_ID,
        selectedFromScene: false,
        selectedEntityId: removed.id,
        selectedEntityKind: removed.kind,
      }
      persistEnvironment(updatedTree, selection, state.motionBindings)
      return {
        robotEntities: updatedTree,
        ...selection,
      }
    }),

  ungroupMotionInput: (entityId: string) =>
    set((state) => {
      const { nodes: withoutEntity, removed } = removeEntityFromTree(state.robotEntities, entityId)
      if (!removed)
        return state

      const { nodes: updatedTree, added } = appendEntityToGroup(withoutEntity, 'motion-inputs', removed)
      if (!added) {
        console.warn(`Unable to ungroup motion input "${entityId}"`)
        return state
      }

      const selection = {
        selectedRobotId: DEFAULT_ROBOT_ID,
        selectedFromScene: false,
        selectedEntityId: removed.id,
        selectedEntityKind: removed.kind,
      }
      persistEnvironment(updatedTree, selection, state.motionBindings)
      return {
        robotEntities: updatedTree,
        ...selection,
      }
    }),

  resetEnvironment: () =>
    set(() => {
      const resetEntities = cloneEntityTree(ROBOT_ENTITY_TREE)
      const selection = {
        selectedRobotId: null,
        selectedFromScene: false,
        selectedEntityId: null,
        selectedEntityKind: null,
      }
      persistEnvironment(resetEntities, selection, {})
      return {
        robotEntities: resetEntities,
        motionBindings: {},
        ...selection,
      }
    }),

  setMotionInputBinding: (inputId: string, targetId: string | null) =>
    set((state) => {
      const nextBindings = {
        ...state.motionBindings,
        [inputId]: targetId,
      }
      const selection = {
        selectedRobotId: state.selectedRobotId,
        selectedFromScene: state.selectedFromScene,
        selectedEntityId: state.selectedEntityId,
        selectedEntityKind: state.selectedEntityKind,
      }
      persistEnvironment(state.robotEntities, selection, nextBindings)
      return {
        motionBindings: nextBindings,
      }
    }),

  clearAllData: () =>
    set(() => {
      try {
        localStorage.removeItem(CALIBRATION_STORAGE_KEY)
        localStorage.removeItem(ENVIRONMENT_STORAGE_KEY)
        localStorage.removeItem(THEME_STORAGE_KEY)
      }
      catch (e) {
        console.error('Failed to clear storage:', e)
      }
      return {
        joints: DEFAULT_JOINTS_STATE,
        rawPositions: {},
        targetPositions: DEFAULT_TARGET_POSITIONS,
        motorCount: 0,
        torqueEnabled: DEFAULT_TORQUE_STATE,
        servoSpeed: 50,
        calibrationStore: { ...DEFAULT_CALIBRATION_STORE },
        isRecording: false,
        recordingType: null,
        robotEntities: cloneEntityTree(ROBOT_ENTITY_TREE),
        selectedRobotId: null,
        selectedFromScene: false,
        selectedEntityId: null,
        selectedEntityKind: null,
        theme: getSystemTheme(),
      }
    }),

  // ========== Theme ==========
  setTheme: (theme: ThemeMode) =>
    set(() => {
      persistTheme(theme)
      return { theme }
    }),

  toggleTheme: () =>
    set((state) => {
      const theme = state.theme === 'dark' ? 'light' : 'dark'
      persistTheme(theme)
      return { theme }
    }),
}))
