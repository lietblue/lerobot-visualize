import { useRobotStore } from '@/stores/robotStore';
import type { ControlMode } from '@/types/robot';

export function ModeSwitch() {
  const mode = useRobotStore((state) => state.mode);
  const setMode = useRobotStore((state) => state.setMode);
  const connectionStatus = useRobotStore((state) => state.connectionStatus);

  const isConnected = connectionStatus === 'connected';

  const handleModeChange = (newMode: ControlMode) => {
    if (isConnected) {
      setMode(newMode);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-gray-400">Mode:</span>
      <div className="flex bg-gray-700 rounded-md p-1">
        <button
          onClick={() => handleModeChange('readonly')}
          disabled={!isConnected}
          className={`px-3 py-1 text-sm rounded transition-colors
                     ${mode === 'readonly'
                       ? 'bg-blue-600 text-white'
                       : 'text-gray-300 hover:text-white'}
                     disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          Read-only
        </button>
        <button
          onClick={() => handleModeChange('control')}
          disabled={!isConnected}
          className={`px-3 py-1 text-sm rounded transition-colors
                     ${mode === 'control'
                       ? 'bg-orange-600 text-white'
                       : 'text-gray-300 hover:text-white'}
                     disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          Control
        </button>
      </div>
    </div>
  );
}
