import { useRobotStore } from '@/stores/robotStore';
import { useWebSocket } from '@/hooks/useWebSocket';

export function ConnectionPanel() {
  const {
    wsUrl,
    connectionStatus,
    errorMessage,
    motorCount,
    setWsUrl,
  } = useRobotStore();

  const { connect, disconnect, isConnected } = useWebSocket();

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
        return 'bg-gray-500';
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
    <div className="bg-gray-800 rounded-lg p-4 space-y-4">
      <h2 className="text-lg font-semibold text-white">Connection</h2>

      {/* Status indicator */}
      <div className="flex items-center gap-2">
        <div className={`w-3 h-3 rounded-full ${getStatusColor()}`} />
        <span className="text-sm text-gray-300">{getStatusText()}</span>
        {isConnected && motorCount > 0 && (
          <span className="text-xs text-gray-500">({motorCount} motors)</span>
        )}
      </div>

      {/* URL input */}
      <div className="space-y-2">
        <label className="text-sm text-gray-400">WebSocket URL</label>
        <input
          type="text"
          value={wsUrl}
          onChange={(e) => setWsUrl(e.target.value)}
          disabled={isConnected}
          className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white text-sm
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
    </div>
  );
}
