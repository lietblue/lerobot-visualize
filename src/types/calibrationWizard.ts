import type { JointName } from './robot'

// Normal joints (not special)
export const NORMAL_JOINTS: JointName[] = [
  'shoulder_pan',
  'shoulder_lift',
  'elbow_flex',
  'wrist_flex',
]

// Special joints that need separate configuration
export const SPECIAL_JOINTS: JointName[] = [
  'wrist_roll',
  'gripper',
]

// Wizard step types
export type WizardStepType
  = | 'zero-normal' // Set zero for normal joints
    | 'minmax-normal' // Auto-track min/max for normal joints
    | 'direction' // Set direction for all joints
    | 'special-joints' // Configure wrist_roll and gripper
    | 'summary' // Review and save

// Individual step definition
export interface WizardStep {
  id: string
  type: WizardStepType
  title: string
  description: string
}

// Wrap-around configuration for joints that cross the 0 boundary
export interface WrapAroundConfig {
  enabled: boolean
}

// Pending calibration data for a single joint during wizard
export interface PendingJointCalibration {
  zeroOffset?: number
  minLimit?: number
  maxLimit?: number
  direction?: 1 | -1
  wrapAround?: WrapAroundConfig
}

// Min/Max tracking data
export interface MinMaxTrackingData {
  min: number | null
  max: number | null
}

// Wizard state
export interface CalibrationWizardState {
  isActive: boolean
  currentStepIndex: number
  steps: WizardStep[]

  // Temporary calibration data (not saved until wizard completes)
  pendingCalibration: Record<JointName, PendingJointCalibration>

  // Min/Max tracking for normal joints
  isTrackingMinMax: boolean
  trackingData: Record<JointName, MinMaxTrackingData>

  // UI state
  showGhost: boolean
  highlightedJoint: JointName | null
}

// Wizard actions
export interface CalibrationWizardActions {
  startWizard: () => void
  cancelWizard: () => void
  completeWizard: () => void

  nextStep: () => void
  prevStep: () => void
  goToStep: (index: number) => void

  // Zero position actions
  setJointZero: (joint: JointName) => void

  // Min/Max tracking actions
  startMinMaxTracking: () => void
  stopMinMaxTracking: () => void
  updateMinMaxFromPosition: (joint: JointName, rawPosition: number) => void
  resetMinMax: (joint: JointName) => void
  resetAllMinMax: () => void
  confirmMinMax: () => void

  // Direction actions
  setJointDirection: (joint: JointName, direction: 1 | -1) => void

  // Special joints actions
  setSpecialJointZero: (joint: JointName) => void
  setSpecialJointMin: (joint: JointName) => void
  setSpecialJointMax: (joint: JointName) => void
  setWrapAroundEnabled: (joint: JointName, enabled: boolean) => void

  // Ghost visibility
  setShowGhost: (show: boolean) => void
  setHighlightedJoint: (joint: JointName | null) => void

  // Helpers
  getCurrentStep: () => WizardStep | undefined
}
