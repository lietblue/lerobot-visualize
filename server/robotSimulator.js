// Robot arm state simulator

// Joint configurations matching the client
const JOINT_CONFIGS = [
  { motorId: 1, name: 'shoulder_pan', lowerLimit: -1.91986, upperLimit: 1.91986 },
  { motorId: 2, name: 'shoulder_lift', lowerLimit: -1.74533, upperLimit: 1.74533 },
  { motorId: 3, name: 'elbow_flex', lowerLimit: -1.69, upperLimit: 1.69 },
  { motorId: 4, name: 'wrist_flex', lowerLimit: -1.65806, upperLimit: 1.65806 },
  { motorId: 5, name: 'wrist_roll', lowerLimit: -2.74385, upperLimit: 2.84121 },
  { motorId: 6, name: 'gripper', lowerLimit: -0.174533, upperLimit: 1.74533 },
];

// Motor ID to joint name mapping
const MOTOR_TO_JOINT = {
  1: 'shoulder_pan',
  2: 'shoulder_lift',
  3: 'elbow_flex',
  4: 'wrist_flex',
  5: 'wrist_roll',
  6: 'gripper',
};

class RobotSimulator {
  constructor() {
    // Current joint positions
    this.positions = {
      shoulder_pan: 0,
      shoulder_lift: 0,
      elbow_flex: 0,
      wrist_flex: 0,
      wrist_roll: 0,
      gripper: 0,
    };

    // Target positions (for smooth movement simulation)
    this.targets = { ...this.positions };

    // Torque enabled state for each motor (true = locked, false = free)
    this.torqueEnabled = {
      shoulder_pan: true,
      shoulder_lift: true,
      elbow_flex: true,
      wrist_flex: true,
      wrist_roll: true,
      gripper: true,
    };

    // Movement speed (rad/s)
    this.speed = 1.0;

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

    for (const joint of Object.keys(this.positions)) {
      if (this.torqueEnabled[joint]) {
        // Torque enabled: move toward target
        const current = this.positions[joint];
        const target = this.targets[joint];
        const diff = target - current;

        if (Math.abs(diff) < 0.001) {
          this.positions[joint] = target;
        } else {
          const move = Math.sign(diff) * Math.min(Math.abs(diff), maxMove);
          this.positions[joint] = current + move;
        }
      } else {
        // Torque disabled: simulate small random drift (manual movement simulation)
        const config = JOINT_CONFIGS.find(c => c.name === joint);
        const drift = (Math.random() - 0.5) * 0.02; // Small random drift
        let newPos = this.positions[joint] + drift;

        // Clamp to limits
        newPos = Math.max(config.lowerLimit, Math.min(config.upperLimit, newPos));
        this.positions[joint] = newPos;

        // Update target to match current position when free
        this.targets[joint] = newPos;
      }
    }
  }

  // Get current state for all joints
  getJointsState() {
    const joints = {};
    for (const config of JOINT_CONFIGS) {
      const pos = this.positions[config.name];
      const target = this.targets[config.name];
      const isFree = !this.torqueEnabled[config.name];
      const velocity = isFree ? 0 : (Math.abs(target - pos) > 0.001 ? this.speed * Math.sign(target - pos) : 0);

      joints[config.name] = {
        position: parseFloat(pos.toFixed(4)),
        velocity: parseFloat(velocity.toFixed(4)),
        load: isFree ? 0 : (Math.abs(velocity) > 0 ? 10 + Math.random() * 20 : Math.random() * 5),
        torqueEnabled: this.torqueEnabled[config.name],
      };
    }
    return joints;
  }

  // Set target position for a single motor
  setMotorPosition(motorId, position, speed = 1.0) {
    const jointName = MOTOR_TO_JOINT[motorId];
    if (!jointName) {
      return { success: false, error: `Invalid motor ID: ${motorId}` };
    }

    // Can't set position if torque is disabled
    if (!this.torqueEnabled[jointName]) {
      return { success: false, error: `Motor ${motorId} torque is disabled (free mode)` };
    }

    const config = JOINT_CONFIGS.find(c => c.motorId === motorId);
    if (position < config.lowerLimit || position > config.upperLimit) {
      return {
        success: false,
        error: `Position ${position} out of range [${config.lowerLimit}, ${config.upperLimit}]`,
      };
    }

    this.targets[jointName] = position;
    this.speed = speed;
    return { success: true };
  }

  // Set target positions for all joints
  setAllPositions(positions, speed = 1.0) {
    for (const [joint, position] of Object.entries(positions)) {
      const config = JOINT_CONFIGS.find(c => c.name === joint);
      if (!config) continue;

      // Skip joints with torque disabled
      if (!this.torqueEnabled[joint]) continue;

      if (position < config.lowerLimit || position > config.upperLimit) {
        return {
          success: false,
          error: `Position ${position} for ${joint} out of range [${config.lowerLimit}, ${config.upperLimit}]`,
        };
      }
    }

    for (const [joint, position] of Object.entries(positions)) {
      if (this.targets[joint] !== undefined && this.torqueEnabled[joint]) {
        this.targets[joint] = position;
      }
    }
    this.speed = speed;
    return { success: true };
  }

  // Set torque enabled/disabled for motor(s)
  setTorqueEnabled(enabled, motorId = null) {
    if (motorId) {
      // Single motor
      const jointName = MOTOR_TO_JOINT[motorId];
      if (jointName) {
        this.torqueEnabled[jointName] = enabled;
        if (enabled) {
          // When re-enabling torque, set target to current position
          this.targets[jointName] = this.positions[jointName];
        }
      }
    } else {
      // All motors
      for (const joint of Object.keys(this.torqueEnabled)) {
        this.torqueEnabled[joint] = enabled;
        if (enabled) {
          this.targets[joint] = this.positions[joint];
        }
      }
    }
  }

  // Get torque status
  getTorqueStatus() {
    return { ...this.torqueEnabled };
  }

  // Get motors list
  getMotorsList() {
    return JOINT_CONFIGS.map(config => ({
      id: config.motorId,
      name: `Motor ${config.motorId}`,
      joint: config.name,
      torqueEnabled: this.torqueEnabled[config.name],
    }));
  }
}

export default RobotSimulator;
