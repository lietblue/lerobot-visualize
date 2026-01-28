import type {
  CalibrationWizardActions,
  CalibrationWizardState,
  MinMaxTrackingData,
  PendingJointCalibration,
  WizardStep,
} from '@/types/calibrationWizard'
import type { JointName } from '@/types/robot'

import { create } from 'zustand'

import { JOINT_CONFIGS } from '@/constants/robot'
import { NORMAL_JOINTS, SPECIAL_JOINTS } from '@/types/calibrationWizard'

import { useRobotStore } from './robotStore'

// Generate wizard steps
function generateWizardSteps(): WizardStep[] {
  return [
    {
      id: 'zero-normal',
      type: 'zero-normal',
      title: 'Set Zero Position',
      description: 'Move each joint to match the ghost position and confirm.',
    },
    {
      id: 'minmax-normal',
      type: 'minmax-normal',
      title: 'Record Limits',
      description: 'Move the arm freely to record min/max positions.',
    },
    {
      id: 'direction',
      type: 'direction',
      title: 'Set Direction',
      description: 'Configure motor direction for each joint.',
    },
    {
      id: 'special-joints',
      type: 'special-joints',
      title: 'Special Joints',
      description: 'Configure Wrist Roll and Gripper.',
    },
    {
      id: 'summary',
      type: 'summary',
      title: 'Review & Save',
      description: 'Review your settings and save.',
    },
  ]
}

// Create initial pending calibration
function createInitialPendingCalibration(): Record<JointName, PendingJointCalibration> {
  const pending: Record<JointName, PendingJointCalibration> = {} as Record<JointName, PendingJointCalibration>
  JOINT_CONFIGS.forEach((config) => {
    pending[config.name] = {
      direction: 1,
      wrapAround: { enabled: false },
    }
  })
  return pending
}

// Create initial tracking data
function createInitialTrackingData(): Record<JointName, MinMaxTrackingData> {
  const tracking: Record<JointName, MinMaxTrackingData> = {} as Record<JointName, MinMaxTrackingData>
  NORMAL_JOINTS.forEach((joint) => {
    tracking[joint] = { min: null, max: null }
  })
  return tracking
}

export const useCalibrationWizardStore = create<CalibrationWizardState & CalibrationWizardActions>((set, get) => ({
  // Initial state
  isActive: false,
  currentStepIndex: 0,
  steps: [],
  pendingCalibration: {} as Record<JointName, PendingJointCalibration>,
  isTrackingMinMax: false,
  trackingData: {} as Record<JointName, MinMaxTrackingData>,
  showGhost: true,
  highlightedJoint: null,

  // Actions
  startWizard: () => {
    const steps = generateWizardSteps()
    set({
      isActive: true,
      currentStepIndex: 0,
      steps,
      pendingCalibration: createInitialPendingCalibration(),
      isTrackingMinMax: false,
      trackingData: createInitialTrackingData(),
      showGhost: true,
      highlightedJoint: null,
    })
  },

  cancelWizard: () => {
    set({
      isActive: false,
      currentStepIndex: 0,
      steps: [],
      pendingCalibration: {} as Record<JointName, PendingJointCalibration>,
      isTrackingMinMax: false,
      trackingData: {} as Record<JointName, MinMaxTrackingData>,
      showGhost: false,
      highlightedJoint: null,
    })
  },

  completeWizard: () => {
    const { pendingCalibration } = get()
    const robotStore = useRobotStore.getState()
    const profile = robotStore.getActiveProfile()

    if (!profile) {
      console.warn('No active profile found')
      return
    }

    const now = Date.now()
    const newJoints = { ...profile.joints }

    // Apply all pending calibration
    Object.entries(pendingCalibration).forEach(([jointName, cal]) => {
      const joint = jointName as JointName
      newJoints[joint] = {
        ...newJoints[joint],
        ...(cal.zeroOffset !== undefined && { zeroOffset: cal.zeroOffset }),
        ...(cal.minLimit !== undefined && { minLimit: cal.minLimit }),
        ...(cal.maxLimit !== undefined && { maxLimit: cal.maxLimit }),
        ...(cal.direction !== undefined && { direction: cal.direction }),
        ...(cal.wrapAround !== undefined && { wrapAround: cal.wrapAround }),
        isCalibrated: cal.zeroOffset !== undefined,
      }
    })

    // Update the profile in robotStore
    useRobotStore.setState((state) => {
      const updatedProfile = {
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
    })

    robotStore.saveCalibration()

    set({
      isActive: false,
      currentStepIndex: 0,
      steps: [],
      pendingCalibration: {} as Record<JointName, PendingJointCalibration>,
      isTrackingMinMax: false,
      trackingData: {} as Record<JointName, MinMaxTrackingData>,
      showGhost: false,
      highlightedJoint: null,
    })
  },

  nextStep: () => {
    const { currentStepIndex, steps } = get()
    if (currentStepIndex < steps.length - 1) {
      set({ currentStepIndex: currentStepIndex + 1 })
    }
  },

  prevStep: () => {
    const { currentStepIndex } = get()
    if (currentStepIndex > 0) {
      set({ currentStepIndex: currentStepIndex - 1 })
    }
  },

  goToStep: (index: number) => {
    const { steps } = get()
    if (index >= 0 && index < steps.length) {
      set({ currentStepIndex: index })
    }
  },

  // Zero position for normal joints
  setJointZero: (joint: JointName) => {
    const robotStore = useRobotStore.getState()
    const profile = robotStore.getActiveProfile()
    if (!profile)
      return

    const motorId = Object.entries(profile.motorMapping).find(
      ([, j]) => j === joint,
    )?.[0]
    if (!motorId)
      return

    const rawPosition = robotStore.rawPositions[Number.parseInt(motorId)]
    if (rawPosition === undefined)
      return

    set(state => ({
      pendingCalibration: {
        ...state.pendingCalibration,
        [joint]: {
          ...state.pendingCalibration[joint],
          zeroOffset: rawPosition,
        },
      },
    }))
  },

  // Min/Max tracking
  startMinMaxTracking: () => {
    set({ isTrackingMinMax: true })
  },

  stopMinMaxTracking: () => {
    set({ isTrackingMinMax: false })
  },

  updateMinMaxFromPosition: (joint: JointName, rawPosition: number) => {
    const { isTrackingMinMax, trackingData } = get()
    if (!isTrackingMinMax)
      return
    if (!NORMAL_JOINTS.includes(joint))
      return

    const current = trackingData[joint]
    if (!current)
      return

    const newMin = current.min === null ? rawPosition : Math.min(current.min, rawPosition)
    const newMax = current.max === null ? rawPosition : Math.max(current.max, rawPosition)

    if (newMin !== current.min || newMax !== current.max) {
      set(state => ({
        trackingData: {
          ...state.trackingData,
          [joint]: { min: newMin, max: newMax },
        },
      }))
    }
  },

  resetMinMax: (joint: JointName) => {
    set(state => ({
      trackingData: {
        ...state.trackingData,
        [joint]: { min: null, max: null },
      },
    }))
  },

  resetAllMinMax: () => {
    set({ trackingData: createInitialTrackingData() })
  },

  confirmMinMax: () => {
    const { trackingData } = get()

    set((state) => {
      const newPending = { ...state.pendingCalibration }
      NORMAL_JOINTS.forEach((joint) => {
        const data = trackingData[joint]
        if (data && data.min !== null && data.max !== null) {
          newPending[joint] = {
            ...newPending[joint],
            minLimit: data.min,
            maxLimit: data.max,
          }
        }
      })
      return { pendingCalibration: newPending }
    })
  },

  // Direction
  setJointDirection: (joint: JointName, direction: 1 | -1) => {
    set(state => ({
      pendingCalibration: {
        ...state.pendingCalibration,
        [joint]: {
          ...state.pendingCalibration[joint],
          direction,
        },
      },
    }))
  },

  // Special joints
  setSpecialJointZero: (joint: JointName) => {
    if (!SPECIAL_JOINTS.includes(joint))
      return

    const robotStore = useRobotStore.getState()
    const profile = robotStore.getActiveProfile()
    if (!profile)
      return

    const motorId = Object.entries(profile.motorMapping).find(
      ([, j]) => j === joint,
    )?.[0]
    if (!motorId)
      return

    const rawPosition = robotStore.rawPositions[Number.parseInt(motorId)]
    if (rawPosition === undefined)
      return

    set(state => ({
      pendingCalibration: {
        ...state.pendingCalibration,
        [joint]: {
          ...state.pendingCalibration[joint],
          zeroOffset: rawPosition,
        },
      },
    }))
  },

  setSpecialJointMin: (joint: JointName) => {
    if (!SPECIAL_JOINTS.includes(joint))
      return

    const robotStore = useRobotStore.getState()
    const profile = robotStore.getActiveProfile()
    if (!profile)
      return

    const motorId = Object.entries(profile.motorMapping).find(
      ([, j]) => j === joint,
    )?.[0]
    if (!motorId)
      return

    const rawPosition = robotStore.rawPositions[Number.parseInt(motorId)]
    if (rawPosition === undefined)
      return

    set(state => ({
      pendingCalibration: {
        ...state.pendingCalibration,
        [joint]: {
          ...state.pendingCalibration[joint],
          minLimit: rawPosition,
        },
      },
    }))
  },

  setSpecialJointMax: (joint: JointName) => {
    if (!SPECIAL_JOINTS.includes(joint))
      return

    const robotStore = useRobotStore.getState()
    const profile = robotStore.getActiveProfile()
    if (!profile)
      return

    const motorId = Object.entries(profile.motorMapping).find(
      ([, j]) => j === joint,
    )?.[0]
    if (!motorId)
      return

    const rawPosition = robotStore.rawPositions[Number.parseInt(motorId)]
    if (rawPosition === undefined)
      return

    set(state => ({
      pendingCalibration: {
        ...state.pendingCalibration,
        [joint]: {
          ...state.pendingCalibration[joint],
          maxLimit: rawPosition,
        },
      },
    }))
  },

  setWrapAroundEnabled: (joint: JointName, enabled: boolean) => {
    set(state => ({
      pendingCalibration: {
        ...state.pendingCalibration,
        [joint]: {
          ...state.pendingCalibration[joint],
          wrapAround: { enabled },
        },
      },
    }))
  },

  setShowGhost: (show: boolean) => set({ showGhost: show }),
  setHighlightedJoint: (joint: JointName | null) => set({ highlightedJoint: joint }),

  getCurrentStep: () => {
    const { currentStepIndex, steps } = get()
    return steps[currentStepIndex]
  },
}))
