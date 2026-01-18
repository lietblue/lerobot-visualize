// Radians to degrees
export function radToDeg(rad: number): number {
  return rad * (180 / Math.PI);
}

// Degrees to radians
export function degToRad(deg: number): number {
  return deg * (Math.PI / 180);
}

// Clamp a value between min and max
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

// Format radians for display (to 2 decimal places)
export function formatRadians(rad: number): string {
  return rad.toFixed(3);
}

// Format degrees for display (to 1 decimal place)
export function formatDegrees(rad: number): string {
  return radToDeg(rad).toFixed(1);
}

// Linear interpolation
export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}
