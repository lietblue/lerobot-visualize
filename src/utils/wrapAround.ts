/**
 * Wrap-around position handling utilities
 *
 * Some joints (like wrist_roll) may have a range that crosses the encoder zero point.
 * For example: min=3500, max=500 means the valid range is 3500→4095→0→500
 *
 * These utilities help normalize positions and check ranges while considering wrap-around.
 */

const SERVO_RANGE = 4096 // 0-4095

/**
 * Normalize a raw position relative to a zero offset, considering wrap-around
 *
 * @param rawPosition - Current raw position (0-4095)
 * @param zeroOffset - The raw position that should be treated as zero
 * @param wrapEnabled - Whether wrap-around handling is enabled
 * @returns Normalized position (can be negative or positive)
 */
export function normalizeWrappedPosition(
  rawPosition: number,
  zeroOffset: number,
  wrapEnabled: boolean,
): number {
  if (!wrapEnabled) {
    return rawPosition - zeroOffset
  }

  // Calculate difference
  let diff = rawPosition - zeroOffset

  // If difference is more than half the range, wrap around
  if (diff > SERVO_RANGE / 2) {
    diff -= SERVO_RANGE
  }
  else if (diff < -SERVO_RANGE / 2) {
    diff += SERVO_RANGE
  }

  return diff
}

/**
 * Check if a position is within a range, considering wrap-around
 *
 * @param position - Position to check (0-4095)
 * @param min - Minimum limit (0-4095)
 * @param max - Maximum limit (0-4095)
 * @param wrapEnabled - Whether wrap-around handling is enabled
 * @returns True if position is within range
 */
export function isInWrappedRange(
  position: number,
  min: number,
  max: number,
  wrapEnabled: boolean,
): boolean {
  if (!wrapEnabled || min <= max) {
    // Normal case: no wrap-around
    return position >= min && position <= max
  }

  // Wrap-around case: range crosses 0
  // e.g., min=3500, max=500 means valid range is [3500, 4095] ∪ [0, 500]
  return position >= min || position <= max
}

/**
 * Check if a range crosses the wrap boundary (i.e., min > max)
 *
 * @param min - Minimum limit
 * @param max - Maximum limit
 * @returns True if range wraps around
 */
export function rangeIncludesWrap(min: number, max: number): boolean {
  return min > max
}

/**
 * Calculate the shortest distance between two positions, considering wrap-around
 *
 * @param from - Starting position
 * @param to - Target position
 * @param wrapEnabled - Whether wrap-around is enabled
 * @returns Signed distance (positive = clockwise, negative = counter-clockwise)
 */
export function getWrappedDistance(
  from: number,
  to: number,
  wrapEnabled: boolean,
): number {
  if (!wrapEnabled) {
    return to - from
  }

  // Calculate both possible distances
  const directDistance = to - from
  const wrappedDistance = directDistance > 0
    ? directDistance - SERVO_RANGE
    : directDistance + SERVO_RANGE

  // Return the shorter path
  return Math.abs(directDistance) <= Math.abs(wrappedDistance)
    ? directDistance
    : wrappedDistance
}

/**
 * Calculate the total range size, considering wrap-around
 *
 * @param min - Minimum limit
 * @param max - Maximum limit
 * @returns Size of the range in raw units
 */
export function getWrappedRangeSize(min: number, max: number): number {
  if (min <= max) {
    return max - min
  }
  // Wrap case: [min, 4095] + [0, max]
  return (SERVO_RANGE - min) + max
}

/**
 * Get the midpoint of a range, considering wrap-around
 *
 * @param min - Minimum limit
 * @param max - Maximum limit
 * @returns Midpoint position (0-4095)
 */
export function getWrappedMidpoint(min: number, max: number): number {
  if (min <= max) {
    return Math.round((min + max) / 2)
  }

  // Wrap case: need to find midpoint across the boundary
  const rangeSize = getWrappedRangeSize(min, max)
  const halfRange = Math.round(rangeSize / 2)

  let midpoint = min + halfRange
  if (midpoint >= SERVO_RANGE) {
    midpoint -= SERVO_RANGE
  }

  return midpoint
}
