import { useRobotStore } from '@/stores/robotStore';
import { useWebSocket } from '@/hooks/useWebSocket';

export function ConnectionPanel() {
  const {
    wsUrl,
    connectionStatus,
    errorMessage,
    motorCount,
    torqueEnabled,
    setWsUrl,
  } = useRobotStore();

  const { connect, disconnect, isConnected, freeupAll, lockAll } = useWebSocket();

  // Check if all motors are free/locked
  const allFree = Object.values(torqueEnabled).every((v) => !v);
  const allLocked = Object.values(torqueEnabled).every((v) => v);

  const handleConnect = () => {
    if (isConnected) {
      disconnect();
    } else {
      connect();
    }
  };

  const getStatusColor = () => {
    switch (connectionStatus) {
      case 'connected':
        return 'bg-green-500';
      case 'connecting':
        return 'bg-yellow-500 animate-pulse';
      case 'error':
        return 'bg-red-500';
      default:
        return 'bg-neutral-500';
    }
  };

  const getStatusText = () => {
    switch (connectionStatus) {
      case 'connected':
        return 'Connected';
      case 'connecting':
        return 'Connecting...';
      case 'error':
        return 'Error';
      default:
        return 'Disconnected';
    }
  };

  return (
    <div className="bg-neutral-800 rounded-lg p-4 space-y-4">
      <h2 className="text-lg font-semibold text-white">Connection</h2>

      {/* Status indicator */}
      <div className="flex items-center gap-2">
        <div className={`w-3 h-3 rounded-full ${getStatusColor()}`} />
        <span className="text-sm text-neutral-300">{getStatusText()}</span>
        {isConnected && motorCount > 0 && (
          <span className="text-xs text-neutral-500">({motorCount} motors)</span>
        )}
      </div>

      {/* URL input */}
      <div className="space-y-2">
        <label className="text-sm text-neutral-400">WebSocket URL</label>
        <input
          type="text"
          value={wsUrl}
          onChange={(e) => setWsUrl(e.target.value)}
          disabled={isConnected}
          className="w-full px-3 py-2 bg-neutral-700 border border-neutral-600 rounded-md text-white text-sm
                     focus:outline-none focus:border-blue-500 disabled:opacity-50"
          placeholder="ws://localhost:8080"
        />
      </div>

      {/* Connect/Disconnect button */}
      <button
        onClick={handleConnect}
        disabled={connectionStatus === 'connecting'}
        className={`w-full py-2 px-4 rounded-md font-medium text-sm transition-colors
                   ${isConnected
                     ? 'bg-red-600 hover:bg-red-700 text-white'
                     : 'bg-blue-600 hover:bg-blue-700 text-white'}
                   disabled:opacity-50 disabled:cursor-not-allowed`}
      >
        {isConnected ? 'Disconnect' : 'Connect'}
      </button>

      {/* Error message */}
      {errorMessage && (
        <div className="p-2 bg-red-900/50 border border-red-700 rounded-md">
          <p className="text-sm text-red-300">{errorMessage}</p>
        </div>
      )}

      {/* Torque Control - only show when connected */}
      {isConnected && (
        <div className="border-t border-neutral-700 pt-4 space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-white">Torque Control</h3>
            <span className={`text-xs px-2 py-0.5 rounded ${
              allFree ? 'bg-yellow-600 text-yellow-100' :
              allLocked ? 'bg-green-600 text-green-100' :
              'bg-neutral-600 text-neutral-300'
            }`}>
              {allFree ? 'All Free' : allLocked ? 'All Locked' : 'Mixed'}
            </span>
          </div>
          <p className="text-xs text-neutral-400">Release torque to manually move the robot arm</p>
          <div className="flex gap-2">
            <button
              onClick={freeupAll}
              className="flex-1 py-2 px-3 bg-yellow-600 hover:bg-yellow-700 text-white text-sm rounded
                         transition-colors"
            >
              Freeup All
            </button>
            <button
              onClick={lockAll}
              className="flex-1 py-2 px-3 bg-green-600 hover:bg-green-700 text-white text-sm rounded
                         transition-colors"
            >
              Lock All
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
