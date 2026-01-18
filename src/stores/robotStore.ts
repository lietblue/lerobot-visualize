import { create } from 'zustand';
import type { RobotState, JointName, JointsState, TargetPositions, ConnectionStatus, ControlMode } from '@/types/robot';
import { DEFAULT_JOINTS_STATE, DEFAULT_TARGET_POSITIONS, DEFAULT_WS_URL } from '@/constants/robot';

export const useRobotStore = create<RobotState>((set) => ({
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
}));
