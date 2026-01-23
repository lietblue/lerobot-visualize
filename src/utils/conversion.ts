// Radians to degrees
export function radToDeg(rad: number): number {
  return rad * (180 / Math.PI)
}

// Degrees to radians
export function degToRad(deg: number): number {
  return deg * (Math.PI / 180)
}

// Clamp a value between min and max
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

// Format radians for display (to 2 decimal places)
export function formatRadians(rad: number): string {
  return rad.toFixed(3)
}

// Format degrees for display (to 1 decimal place)
export function formatDegrees(rad: number): string {
  return radToDeg(rad).toFixed(1)
}

// Linear interpolation
export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

// ========== Servo Unit Conversion ==========
// Raw servo units: 0-4095 (12-bit)
// Center position: 2048 = 0 radians

export const SERVO_CENTER = 2048
export const SERVO_RANGE = 4096

/**
 * Convert radians to raw servo units (0-4095)
 * Center (2048) = 0 radians
 */
export function radiansToServoUnits(radians: number): number {
  return Math.round(radians * (SERVO_RANGE / (2 * Math.PI))) + SERVO_CENTER
}

/**
 * Convert raw servo units (0-4095) to radians
 * Center (2048) = 0 radians
 */
export function servoUnitsToRadians(units: number): number {
  return (units - SERVO_CENTER) * (2 * Math.PI) / SERVO_RANGE
}

/**
 * Convert raw servo units to radians using calibration data
 * Uses the calibration zeroOffset as the center point and applies direction
 */
export function calibratedServoUnitsToRadians(
  units: number,
  zeroOffset: number,
  direction: 1 | -1 = 1,
  wrapEnabled: boolean = false,
): number {
  let diff: number

  if (wrapEnabled) {
    // Handle wrap-around: find shortest path from zeroOffset to current position
    diff = units - zeroOffset

    // If difference is more than half the range, wrap around
    if (diff > SERVO_RANGE / 2) {
      diff -= SERVO_RANGE
    }
    else if (diff < -SERVO_RANGE / 2) {
      diff += SERVO_RANGE
    }
  }
  else {
    diff = units - zeroOffset
  }

  return diff * direction * (2 * Math.PI) / SERVO_RANGE
}

/**
 * Clamp raw servo units to valid range
 */
export function clampServoUnits(units: number, min: number = 0, max: number = 4095): number {
  return Math.min(Math.max(units, min), max)
}

/**
 * Format raw servo units for display
 */
export function formatServoUnits(units: number): string {
  return Math.round(units).toString()
}
