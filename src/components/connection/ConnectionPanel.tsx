import type { HTMLAttributes } from 'react'

import { useEffect, useRef, useState } from 'react'

import { Button, Input, SelectTab } from '@/components/foundation'
import { useWebSocket } from '@/hooks/useWebSocket'
import { useRobotStore } from '@/stores/robotStore'
import { cn } from '@/utils/cn'

type ConnectionPanelProps = HTMLAttributes<HTMLElement>

export function ConnectionPanel({ className, ...props }: ConnectionPanelProps) {
  const {
    wsUrl,
    wsUrlHistory,
    connectionStatus,
    errorMessage,
    motorCount,
    torqueEnabled,
    setWsUrl,
    addWsUrlToHistory,
  } = useRobotStore()

  const { connect, disconnect, isConnected, freeupAll, lockAll } = useWebSocket()

  const [showHistory, setShowHistory] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowHistory(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Add URL to history when successfully connected
  useEffect(() => {
    if (connectionStatus === 'connected' && wsUrl) {
      addWsUrlToHistory(wsUrl)
    }
  }, [connectionStatus, wsUrl, addWsUrlToHistory])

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
    <section className={cn(className)} {...props}>
      <h2 className="text-lg text-neutral-100 font-semibold">Connection</h2>
      <div className="mt-4">
        <div className="py-4 first:pt-0">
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
        </div>

        <div className="space-y-2">
          <div className="text-xs text-neutral-500 dark:text-neutral-400">Transport</div>
          <SelectTab
            value="websocket"
            onValueChange={() => {}}
            readOnly
            size="sm"
            options={[
              { label: 'WebSocket', value: 'websocket' },
              { label: 'Web Serial (soon)', value: 'web-serial' },
            ]}
          />
        </div>

        <div className="pt-2">
          {/* URL input with dropdown */}
          <div className="relative space-y-2" ref={dropdownRef}>
            <div className="relative">
              <Input
                type="text"
                value={wsUrl}
                onChange={e => setWsUrl(e.target.value)}
                onFocus={() => wsUrlHistory.length > 0 && setShowHistory(true)}
                disabled={isConnected}
                placeholder="ws://localhost:8080"
              />
              {wsUrlHistory.length > 0 && !isConnected && (
                <button
                  type="button"
                  onClick={() => setShowHistory(!showHistory)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-neutral-400 hover:text-neutral-200"
                >
                  <svg
                    className={cn('h-4 w-4 transition-transform', showHistory && 'rotate-180')}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
              )}
            </div>

            {/* History dropdown */}
            {showHistory && wsUrlHistory.length > 0 && !isConnected && (
              <div className="absolute left-0 right-0 top-full z-10 mt-1 max-h-48 overflow-y-auto rounded-lg border border-neutral-700 bg-neutral-800 py-1 shadow-lg">
                {wsUrlHistory.map((url, index) => (
                  <button
                    key={url}
                    type="button"
                    onClick={() => {
                      setWsUrl(url)
                      setShowHistory(false)
                    }}
                    className={cn(
                      'flex w-full items-center gap-2 px-3 py-2 text-left text-sm transition-colors hover:bg-neutral-700',
                      url === wsUrl ? 'bg-neutral-700/50 text-green-400' : 'text-neutral-300',
                    )}
                  >
                    {index === 0 && (
                      <span className="text-[10px] text-neutral-500">Recent</span>
                    )}
                    <span className="flex-1 truncate font-mono text-xs">{url}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="pt-2">
          {/* Connect/Disconnect button */}
          <Button
            onClick={handleConnect}
            disabled={connectionStatus === 'connecting'}
            variant={isConnected ? 'danger' : 'primary'}
            block
          >
            {isConnected ? 'Disconnect' : 'Connect'}
          </Button>
        </div>

        {errorMessage && (
          <div className="py-4">
            {/* Error message */}
            <div className="border border-red-700/60 rounded-lg bg-red-900/40 p-2">
              <p className="text-sm text-red-300">{errorMessage}</p>
            </div>
          </div>
        )}

        {/* Torque Control - only show when connected */}
        {isConnected && (
          <div className="py-4 space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-sm text-neutral-100 font-medium">Torque Control</h3>
              <span className={`rounded px-2 py-0.5 text-xs ${
                allFree
                  ? 'bg-amber-400/40 text-amber-100'
                  : allLocked
                    ? 'bg-emerald-400/40 text-emerald-100'
                    : 'bg-neutral-800/70 text-neutral-300'
              }`}
              >
                {allFree ? 'All Free' : allLocked ? 'All Locked' : 'Mixed'}
              </span>
            </div>
            <p className="text-xs text-neutral-400">Release torque to manually move the robot arm</p>
            <div className="flex gap-2">
              <Button
                onClick={freeupAll}
                className="flex-1"
                variant="caution"
              >
                Freeup All
              </Button>
              <Button
                onClick={lockAll}
                className="flex-1"
                variant="secondary"
              >
                Lock All
              </Button>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
