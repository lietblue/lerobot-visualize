// Robot arm state simulator (Rust protocol compatible)
// Uses raw servo units (0-4095) internally

// Servo unit constants
const SERVO_CENTER = 2048;
const SERVO_RANGE = 4096;
const SERVO_MIN = 0;
const SERVO_MAX = 4095;

// Joint configurations with raw limits
// Converting radians to raw units: raw = rad * (4096 / (2 * PI)) + 2048
const JOINT_CONFIGS = [
  { motorId: 1, name: 'shoulder_pan', rawMin: 796, rawMax: 3300 },   // -1.92 to 1.92 rad
  { motorId: 2, name: 'shoulder_lift', rawMin: 909, rawMax: 3187 },  // -1.75 to 1.75 rad
  { motorId: 3, name: 'elbow_flex', rawMin: 946, rawMax: 3150 },     // -1.69 to 1.69 rad
  { motorId: 4, name: 'wrist_flex', rawMin: 966, rawMax: 3130 },     // -1.66 to 1.66 rad
  { motorId: 5, name: 'wrist_roll', rawMin: 260, rawMax: 3900 },     // -2.74 to 2.84 rad
  { motorId: 6, name: 'gripper', rawMin: 1934, rawMax: 3187 },       // -0.17 to 1.75 rad
];

// Motor ID to joint config mapping
const MOTOR_TO_CONFIG = {};
JOINT_CONFIGS.forEach((config) => {
  MOTOR_TO_CONFIG[config.motorId] = config;
});

class RobotSimulator {
  constructor() {
    // Current positions in raw servo units (0-4095)
    this.positions = {
      1: SERVO_CENTER,
      2: SERVO_CENTER,
      3: SERVO_CENTER,
      4: SERVO_CENTER,
      5: SERVO_CENTER,
      6: SERVO_CENTER,
    };

    // Target positions in raw servo units
    this.targets = { ...this.positions };

    // Torque enabled state for each motor (true = locked, false = free)
    this.torqueEnabled = {
      1: true,
      2: true,
      3: true,
      4: true,
      5: true,
      6: true,
    };

    // Movement speed (units per second, roughly)
    this.speed = 200;

    // Update interval handle
    this.updateInterval = null;

    // Start internal update loop
    this.startUpdateLoop();
  }

  startUpdateLoop() {
    const UPDATE_RATE = 20; // 20ms = 50Hz
    this.updateInterval = setInterval(() => {
      this.updatePositions(UPDATE_RATE / 1000);
    }, UPDATE_RATE);
  }

  stopUpdateLoop() {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
  }

  // Smoothly move positions toward targets (or simulate drift when free)
  updatePositions(dt) {
    const maxMove = this.speed * dt;

    for (const motorId of Object.keys(this.positions)) {
      const id = parseInt(motorId);
      const config = MOTOR_TO_CONFIG[id];

      if (this.torqueEnabled[id]) {
        // Torque enabled: move toward target
        const current = this.positions[id];
        const target = this.targets[id];
        const diff = target - current;

        if (Math.abs(diff) < 1) {
          this.positions[id] = target;
        } else {
          const move = Math.sign(diff) * Math.min(Math.abs(diff), maxMove);
          this.positions[id] = current + move;
        }
      } else {
        // Torque disabled: simulate small random drift (manual movement simulation)
        const drift = (Math.random() - 0.5) * 10; // Small random drift in raw units
        let newPos = this.positions[id] + drift;

        // Clamp to limits
        newPos = Math.max(config.rawMin, Math.min(config.rawMax, newPos));
        this.positions[id] = Math.round(newPos);

        // Update target to match current position when free
        this.targets[id] = this.positions[id];
      }
    }
  }

  // Get telemetry in Rust protocol format
  getTelemetry() {
    const joints = [];

    for (const config of JOINT_CONFIGS) {
      const id = config.motorId;
      const pos = Math.round(this.positions[id]);
      const target = this.targets[id];
      const isFree = !this.torqueEnabled[id];
      const isMoving = Math.abs(target - pos) > 1;

      joints.push({
        id,
        pos,
        speed: isFree ? 0 : (isMoving ? this.speed : 0),
        load: isFree ? 0 : (isMoving ? 10 + Math.random() * 20 : Math.random() * 5),
        current: Math.random() * 100, // Simulated current in mA
        move: isMoving ? 1 : 0,
        voltage: 11.5 + Math.random() * 0.5, // Simulated voltage
        temp: 30 + Math.random() * 10, // Simulated temperature in C
      });
    }

    return {
      ts: Date.now(),
      joints,
    };
  }

  // Set position for a servo (new Rust protocol method)
  setServoPosition(id, pos, delta, speed, clamp) {
    const config = MOTOR_TO_CONFIG[id];
    if (!config) {
      return { success: false, error: `Invalid motor ID: ${id}` };
    }

    // Can't set position if torque is disabled
    if (!this.torqueEnabled[id]) {
      return {
        pos: this.positions[id],
        speed: 0,
        clamped: false,
        clamp: { min: config.rawMin, max: config.rawMax },
      };
    }

    // Calculate target position
    let targetPos;
    if (pos !== undefined) {
      targetPos = pos;
    } else if (delta !== undefined) {
      targetPos = this.positions[id] + delta;
    } else {
      return {
        pos: this.positions[id],
        speed: this.speed,
        clamped: false,
        clamp: { min: config.rawMin, max: config.rawMax },
      };
    }

    // Apply clamp limits
    const minLimit = clamp?.min ?? config.rawMin;
    const maxLimit = clamp?.max ?? config.rawMax;

    const originalTarget = targetPos;
    targetPos = Math.max(minLimit, Math.min(maxLimit, targetPos));
    const wasClamped = targetPos !== originalTarget;

    // Update speed if provided
    if (speed !== undefined) {
      this.speed = speed * 10; // Scale speed percentage to units/second
    }

    this.targets[id] = Math.round(targetPos);

    return {
      pos: this.targets[id],
      speed: this.speed,
      clamped: wasClamped,
      clamp: { min: minLimit, max: maxLimit },
    };
  }

  // Set torque enabled/disabled for motor(s)
  setTorqueEnabled(enabled, motorId) {
    if (motorId !== undefined) {
      // Single motor
      if (this.torqueEnabled[motorId] !== undefined) {
        this.torqueEnabled[motorId] = enabled;
        if (enabled) {
          // When re-enabling torque, set target to current position
          this.targets[motorId] = this.positions[motorId];
        }
      }
    } else {
      // All motors
      for (const id of Object.keys(this.torqueEnabled)) {
        const motorIdNum = parseInt(id);
        this.torqueEnabled[motorIdNum] = enabled;
        if (enabled) {
          this.targets[motorIdNum] = this.positions[motorIdNum];
        }
      }
    }
  }

  // Get torque status
  getTorqueStatus() {
    return { ...this.torqueEnabled };
  }
}

export default RobotSimulator;
