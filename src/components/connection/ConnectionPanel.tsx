import { useWebSocket } from '@/hooks/useWebSocket'
import { useRobotStore } from '@/stores/robotStore'

export function ConnectionPanel() {
  const {
    wsUrl,
    connectionStatus,
    errorMessage,
    motorCount,
    torqueEnabled,
    setWsUrl,
  } = useRobotStore()

  const { connect, disconnect, isConnected, freeupAll, lockAll } = useWebSocket()

  // Check if all motors are free/locked
  const allFree = Object.values(torqueEnabled).every(v => !v)
  const allLocked = Object.values(torqueEnabled).every(v => v)

  const handleConnect = () => {
    if (isConnected) {
      disconnect()
    }
    else {
      connect()
    }
  }

  const getStatusColor = () => {
    switch (connectionStatus) {
      case 'connected':
        return 'bg-green-500'
      case 'connecting':
        return 'bg-yellow-500 animate-pulse'
      case 'error':
        return 'bg-red-500'
      default:
        return 'bg-neutral-500'
    }
  }

  const getStatusText = () => {
    switch (connectionStatus) {
      case 'connected':
        return 'Connected'
      case 'connecting':
        return 'Connecting...'
      case 'error':
        return 'Error'
      default:
        return 'Disconnected'
    }
  }

  return (
    <div className="rounded-lg bg-neutral-800 p-4 space-y-4">
      <h2 className="text-lg text-white font-semibold">Connection</h2>

      {/* Status indicator */}
      <div className="flex items-center gap-2">
        <div className={`h-3 w-3 rounded-full ${getStatusColor()}`} />
        <span className="text-sm text-neutral-300">{getStatusText()}</span>
        {isConnected && motorCount > 0 && (
          <span className="text-xs text-neutral-500">
            (
            {motorCount}
            {' '}
            motors)
          </span>
        )}
      </div>

      {/* URL input */}
      <div className="space-y-2">
        <label className="text-sm text-neutral-400">WebSocket URL</label>
        <input
          type="text"
          value={wsUrl}
          onChange={e => setWsUrl(e.target.value)}
          disabled={isConnected}
          className="w-full border border-neutral-600 rounded-md bg-neutral-700 px-3 py-2 text-sm text-white focus:border-blue-500 disabled:opacity-50 focus:outline-none"
          placeholder="ws://localhost:8080"
        />
      </div>

      {/* Connect/Disconnect button */}
      <button
        onClick={handleConnect}
        disabled={connectionStatus === 'connecting'}
        className={`w-full rounded-md px-4 py-2 text-sm font-medium transition-colors ${isConnected
          ? 'bg-red-600 hover:bg-red-700 text-white'
          : 'bg-blue-600 hover:bg-blue-700 text-white'} disabled:cursor-not-allowed disabled:opacity-50`}
      >
        {isConnected ? 'Disconnect' : 'Connect'}
      </button>

      {/* Error message */}
      {errorMessage && (
        <div className="border border-red-700 rounded-md bg-red-900/50 p-2">
          <p className="text-sm text-red-300">{errorMessage}</p>
        </div>
      )}

      {/* Torque Control - only show when connected */}
      {isConnected && (
        <div className="border-t border-neutral-700 pt-4 space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm text-white font-medium">Torque Control</h3>
            <span className={`rounded px-2 py-0.5 text-xs ${
              allFree
                ? 'bg-yellow-600 text-yellow-100'
                : allLocked
                  ? 'bg-green-600 text-green-100'
                  : 'bg-neutral-600 text-neutral-300'
            }`}
            >
              {allFree ? 'All Free' : allLocked ? 'All Locked' : 'Mixed'}
            </span>
          </div>
          <p className="text-xs text-neutral-400">Release torque to manually move the robot arm</p>
          <div className="flex gap-2">
            <button
              onClick={freeupAll}
              className="flex-1 rounded bg-yellow-600 px-3 py-2 text-sm text-white transition-colors hover:bg-yellow-700"
            >
              Freeup All
            </button>
            <button
              onClick={lockAll}
              className="flex-1 rounded bg-green-600 px-3 py-2 text-sm text-white transition-colors hover:bg-green-700"
            >
              Lock All
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
