import type { CalibrationProfile, CalibrationStore, JointName } from '@/types/robot'

import { SERVO_CENTER } from '@/constants/robot'
import { JOINT_NAMES } from '@/types/robot'

/**
 * Validate a calibration profile structure
 */
export function validateProfile(profile: unknown): profile is CalibrationProfile {
  if (!profile || typeof profile !== 'object')
    return false

  const p = profile as Record<string, unknown>

  if (typeof p.name !== 'string' || !p.name)
    return false
  if (typeof p.createdAt !== 'number')
    return false
  if (typeof p.updatedAt !== 'number')
    return false
  if (!p.motorMapping || typeof p.motorMapping !== 'object')
    return false
  if (!p.joints || typeof p.joints !== 'object')
    return false

  // Validate motor mapping
  const mapping = p.motorMapping as Record<string, unknown>
  for (const [key, value] of Object.entries(mapping)) {
    if (isNaN(Number.parseInt(key)))
      return false
    if (!JOINT_NAMES.includes(value as JointName))
      return false
  }

  // Validate joints
  const joints = p.joints as Record<string, unknown>
  for (const name of JOINT_NAMES) {
    const joint = joints[name]
    if (!joint || typeof joint !== 'object')
      return false

    const j = joint as Record<string, unknown>
    if (typeof j.zeroOffset !== 'number')
      return false
    if (typeof j.minLimit !== 'number')
      return false
    if (typeof j.maxLimit !== 'number')
      return false
    if (typeof j.deadZone !== 'number')
      return false
    if (j.direction !== 1 && j.direction !== -1)
      return false
    if (typeof j.isCalibrated !== 'boolean')
      return false
  }

  return true
}

/**
 * Validate a calibration store structure
 */
export function validateCalibrationStore(store: unknown): store is CalibrationStore {
  if (!store || typeof store !== 'object')
    return false

  const s = store as Record<string, unknown>

  if (!Array.isArray(s.profiles))
    return false
  if (typeof s.activeProfileName !== 'string')
    return false

  // Validate each profile
  for (const profile of s.profiles) {
    if (!validateProfile(profile))
      return false
  }

  // Validate that active profile exists
  const profiles = s.profiles as CalibrationProfile[]
  if (!profiles.some(p => p.name === s.activeProfileName))
    return false

  return true
}

/**
 * Export calibration profiles to a downloadable JSON file
 */
export function downloadCalibrationProfiles(store: CalibrationStore, filename?: string): void {
  const json = JSON.stringify(store, null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)

  const a = document.createElement('a')
  a.href = url
  a.download = filename || `so-arm101-calibration-${Date.now()}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

/**
 * Read a JSON file and parse it as CalibrationStore
 */
export function readCalibrationFile(file: File): Promise<CalibrationStore> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = (e) => {
      try {
        const json = e.target?.result as string
        const parsed = JSON.parse(json)

        if (validateCalibrationStore(parsed)) {
          resolve(parsed)
        }
        else {
          reject(new Error('Invalid calibration file format'))
        }
      }
      catch (err) {
        reject(new Error('Failed to parse calibration file'))
      }
    }

    reader.onerror = () => {
      reject(new Error('Failed to read file'))
    }

    reader.readAsText(file)
  })
}

/**
 * Get a summary of a calibration profile
 */
export function getProfileSummary(profile: CalibrationProfile): {
  calibratedJoints: number
  totalJoints: number
  lastUpdated: string
} {
  const calibratedJoints = JOINT_NAMES.filter(
    name => profile.joints[name]?.isCalibrated,
  ).length

  return {
    calibratedJoints,
    totalJoints: JOINT_NAMES.length,
    lastUpdated: new Date(profile.updatedAt).toLocaleString(),
  }
}

/**
 * Calculate calibrated position from raw position
 */
export function calculateCalibratedPosition(
  rawPosition: number,
  jointCalibration: CalibrationProfile['joints'][JointName],
): number {
  const { zeroOffset, direction, deadZone, isCalibrated } = jointCalibration

  if (!isCalibrated) {
    return rawPosition - SERVO_CENTER
  }

  let calibrated = (rawPosition - zeroOffset) * direction

  // Apply dead zone
  if (Math.abs(calibrated) < deadZone) {
    calibrated = 0
  }

  return calibrated
}

/**
 * Check if a position is within calibrated limits
 */
export function isWithinLimits(
  rawPosition: number,
  jointCalibration: CalibrationProfile['joints'][JointName],
): boolean {
  const { minLimit, maxLimit } = jointCalibration
  return rawPosition >= minLimit && rawPosition <= maxLimit
}

/**
 * Generate a unique profile name based on existing profiles
 */
export function generateUniqueProfileName(
  baseName: string,
  existingProfiles: CalibrationProfile[],
): string {
  const existingNames = new Set(existingProfiles.map(p => p.name))

  if (!existingNames.has(baseName)) {
    return baseName
  }

  let counter = 1
  while (existingNames.has(`${baseName} (${counter})`)) {
    counter++
  }

  return `${baseName} (${counter})`
}
