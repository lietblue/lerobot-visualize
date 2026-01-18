import { create } from 'zustand';
import type { RobotState, JointName, JointsState, TargetPositions, ConnectionStatus, ControlMode, JointsCalibration, TorqueState } from '@/types/robot';
import { DEFAULT_JOINTS_STATE, DEFAULT_TARGET_POSITIONS, DEFAULT_WS_URL, DEFAULT_CALIBRATION, CALIBRATION_STORAGE_KEY, JOINT_CONFIGS, DEFAULT_TORQUE_STATE } from '@/constants/robot';

// Helper function to load calibration from localStorage
const loadCalibrationFromStorage = (): JointsCalibration => {
  try {
    const stored = localStorage.getItem(CALIBRATION_STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (e) {
    console.error('Failed to load calibration from storage:', e);
  }
  return DEFAULT_CALIBRATION;
};

export const useRobotStore = create<RobotState>((set, get) => ({
  // Connection state
  connectionStatus: 'disconnected',
  wsUrl: DEFAULT_WS_URL,
  errorMessage: null,

  // Robot state
  joints: DEFAULT_JOINTS_STATE,
  targetPositions: DEFAULT_TARGET_POSITIONS,

  // Control mode
  mode: 'readonly',

  // Motor info
  motorCount: 0,

  // Torque state
  torqueEnabled: DEFAULT_TORQUE_STATE,

  // Calibration
  calibration: loadCalibrationFromStorage(),
  isRecording: false,
  recordingType: null,

  // Actions
  setConnectionStatus: (status: ConnectionStatus) =>
    set({ connectionStatus: status, errorMessage: status === 'connected' ? null : undefined }),

  setWsUrl: (url: string) =>
    set({ wsUrl: url }),

  setErrorMessage: (message: string | null) =>
    set({ errorMessage: message }),

  updateJoints: (joints: JointsState) =>
    set({ joints }),

  setTargetPosition: (joint: JointName, position: number) =>
    set((state) => ({
      targetPositions: {
        ...state.targetPositions,
        [joint]: position,
      },
    })),

  setAllTargetPositions: (positions: TargetPositions) =>
    set({ targetPositions: positions }),

  setMode: (mode: ControlMode) =>
    set({ mode }),

  setMotorCount: (count: number) =>
    set({ motorCount: count }),

  resetToDefaults: () =>
    set({
      joints: DEFAULT_JOINTS_STATE,
      targetPositions: DEFAULT_TARGET_POSITIONS,
      motorCount: 0,
    }),

  // Torque actions
  setTorqueEnabled: (joint: JointName, enabled: boolean) =>
    set((state) => ({
      torqueEnabled: {
        ...state.torqueEnabled,
        [joint]: enabled,
      },
    })),

  setAllTorqueEnabled: (enabled: boolean) =>
    set(() => {
      const newTorqueState: TorqueState = {} as TorqueState;
      JOINT_CONFIGS.forEach(({ name }) => {
        newTorqueState[name] = enabled;
      });
      return { torqueEnabled: newTorqueState };
    }),

  // Calibration actions

  // Set current position as zero for a joint
  setZeroPosition: (joint: JointName) =>
    set((state) => {
      const rawPosition = state.joints[joint]?.position ?? 0;
      return {
        calibration: {
          ...state.calibration,
          [joint]: {
            ...state.calibration[joint],
            zeroOffset: rawPosition,
            isCalibrated: true,
          },
        },
      };
    }),

  // Set all current positions as zero
  setAllZeroPositions: () =>
    set((state) => {
      const newCalibration = { ...state.calibration };
      JOINT_CONFIGS.forEach(({ name }) => {
        const rawPosition = state.joints[name]?.position ?? 0;
        newCalibration[name] = {
          ...newCalibration[name],
          zeroOffset: rawPosition,
          isCalibrated: true,
        };
      });
      return { calibration: newCalibration };
    }),

  // Record current position as minimum limit
  recordMinLimit: (joint: JointName) =>
    set((state) => {
      const rawPosition = state.joints[joint]?.position ?? 0;
      const calibratedPosition = rawPosition - state.calibration[joint].zeroOffset;
      return {
        calibration: {
          ...state.calibration,
          [joint]: {
            ...state.calibration[joint],
            minLimit: calibratedPosition,
          },
        },
      };
    }),

  // Record current position as maximum limit
  recordMaxLimit: (joint: JointName) =>
    set((state) => {
      const rawPosition = state.joints[joint]?.position ?? 0;
      const calibratedPosition = rawPosition - state.calibration[joint].zeroOffset;
      return {
        calibration: {
          ...state.calibration,
          [joint]: {
            ...state.calibration[joint],
            maxLimit: calibratedPosition,
          },
        },
      };
    }),

  // Record all joints' current positions as minimum limits
  recordAllMinLimits: () =>
    set((state) => {
      const newCalibration = { ...state.calibration };
      JOINT_CONFIGS.forEach(({ name }) => {
        const rawPosition = state.joints[name]?.position ?? 0;
        const calibratedPosition = rawPosition - newCalibration[name].zeroOffset;
        newCalibration[name] = {
          ...newCalibration[name],
          minLimit: calibratedPosition,
        };
      });
      return { calibration: newCalibration };
    }),

  // Record all joints' current positions as maximum limits
  recordAllMaxLimits: () =>
    set((state) => {
      const newCalibration = { ...state.calibration };
      JOINT_CONFIGS.forEach(({ name }) => {
        const rawPosition = state.joints[name]?.position ?? 0;
        const calibratedPosition = rawPosition - newCalibration[name].zeroOffset;
        newCalibration[name] = {
          ...newCalibration[name],
          maxLimit: calibratedPosition,
        };
      });
      return { calibration: newCalibration };
    }),

  // Set dead zone for a joint
  setDeadZone: (joint: JointName, value: number) =>
    set((state) => ({
      calibration: {
        ...state.calibration,
        [joint]: {
          ...state.calibration[joint],
          deadZone: value,
        },
      },
    })),

  // Set dead zone for all joints
  setAllDeadZones: (value: number) =>
    set((state) => {
      const newCalibration = { ...state.calibration };
      JOINT_CONFIGS.forEach(({ name }) => {
        newCalibration[name] = {
          ...newCalibration[name],
          deadZone: value,
        };
      });
      return { calibration: newCalibration };
    }),

  // Reset calibration for a single joint
  resetCalibration: (joint: JointName) =>
    set((state) => ({
      calibration: {
        ...state.calibration,
        [joint]: {
          zeroOffset: 0,
          minLimit: 0,
          maxLimit: 0,
          deadZone: 0.01,
          isCalibrated: false,
        },
      },
    })),

  // Reset all calibration
  resetAllCalibration: () =>
    set({ calibration: { ...DEFAULT_CALIBRATION } }),

  // Save calibration to localStorage
  saveCalibration: () => {
    const { calibration } = get();
    try {
      localStorage.setItem(CALIBRATION_STORAGE_KEY, JSON.stringify(calibration));
      console.log('Calibration saved to storage');
    } catch (e) {
      console.error('Failed to save calibration:', e);
    }
  },

  // Load calibration from localStorage
  loadCalibration: () => {
    const loaded = loadCalibrationFromStorage();
    set({ calibration: loaded });
  },

  // Get calibrated position from raw position
  getCalibratedPosition: (joint: JointName, rawPosition: number): number => {
    const { calibration } = get();
    const cal = calibration[joint];

    // Apply zero offset
    let calibratedPosition = rawPosition - cal.zeroOffset;

    // Apply dead zone (positions within dead zone are treated as 0)
    if (Math.abs(calibratedPosition) < cal.deadZone) {
      calibratedPosition = 0;
    }

    return calibratedPosition;
  },
}));
