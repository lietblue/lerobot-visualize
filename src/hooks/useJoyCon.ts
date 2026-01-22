import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { connectJoyCon, connectedJoyCons } from '@/libs/inputs/joy-con'

type JoyConOrientation = {
  alpha: number
  beta: number
  gamma: number
}

type JoyConStatus = {
  supported: boolean
  connectedCount: number
  deviceNames: string[]
}

type JoyConPacket = {
  actualOrientation?: {
    alpha?: string
    beta?: string
    gamma?: string
  }
  actualOrientationQuaternion?: {
    alpha?: string
    beta?: string
    gamma?: string
  }
}

const listenerKey = '__lerobotJoyConListener'

function parseOrientation(packet: JoyConPacket): JoyConOrientation | null {
  const source = packet.actualOrientation ?? packet.actualOrientationQuaternion
  if (!source)
    return null
  const alpha = Number.parseFloat(source.alpha ?? '0')
  const beta = Number.parseFloat(source.beta ?? '0')
  const gamma = Number.parseFloat(source.gamma ?? '0')
  if (Number.isNaN(alpha) || Number.isNaN(beta) || Number.isNaN(gamma))
    return null
  return { alpha, beta, gamma }
}

export function useJoyCon() {
  const [orientation, setOrientation] = useState<JoyConOrientation>({ alpha: 0, beta: 0, gamma: 0 })
  const [status, setStatus] = useState<JoyConStatus>({
    supported: typeof navigator !== 'undefined' && 'hid' in navigator,
    connectedCount: 0,
    deviceNames: [],
  })
  const lastOrientationRef = useRef<JoyConOrientation>(orientation)

  const connect = useCallback(async () => {
    if (!status.supported)
      return
    await connectJoyCon()
  }, [status.supported])

  useEffect(() => {
    if (!status.supported)
      return

    const attachListeners = () => {
      const devices = Array.from(connectedJoyCons.values())
      const deviceNames = devices
        .map(device => device.device?.productName)
        .filter((name): name is string => Boolean(name))

      setStatus(prev => ({
        ...prev,
        connectedCount: devices.length,
        deviceNames,
      }))

      devices.forEach((device) => {
        const trackedDevice = device as unknown as Record<string, unknown>
        if (trackedDevice[listenerKey])
          return

        const handler = (event: Event) => {
          const customEvent = event as CustomEvent<JoyConPacket>
          const nextOrientation = parseOrientation(customEvent.detail)
          if (!nextOrientation)
            return
          lastOrientationRef.current = nextOrientation
        }
        device.addEventListener('hidinput', handler as EventListener)
        trackedDevice[listenerKey] = handler
      })
    }

    attachListeners()
    const intervalId = window.setInterval(attachListeners, 1000)

    return () => {
      window.clearInterval(intervalId)
      for (const device of connectedJoyCons.values()) {
        const trackedDevice = device as unknown as Record<string, unknown>
        const handler = trackedDevice[listenerKey]
        if (handler && typeof handler === 'function') {
          device.removeEventListener('hidinput', handler as EventListener)
        }
        delete trackedDevice[listenerKey]
      }
    }
  }, [status.supported])

  useEffect(() => {
    if (!status.supported)
      return

    let frame = 0
    const tick = () => {
      setOrientation(lastOrientationRef.current)
      frame = window.requestAnimationFrame(tick)
    }
    frame = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(frame)
  }, [status.supported])

  const isConnected = status.connectedCount > 0
  const label = useMemo(() => {
    if (!status.supported)
      return 'WebHID not supported'
    if (!status.connectedCount)
      return 'No Joy-Con connected'
    if (status.connectedCount === 1)
      return status.deviceNames[0] ?? 'Joy-Con connected'
    return `${status.connectedCount} Joy-Cons connected`
  }, [status.connectedCount, status.deviceNames, status.supported])

  return {
    orientation,
    connect,
    isConnected,
    status,
    label,
  }
}
