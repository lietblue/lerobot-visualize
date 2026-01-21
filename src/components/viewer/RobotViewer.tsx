import type { RefObject } from 'react'

import { Html } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { Suspense } from 'react'

import { useURDFLoader } from '@/hooks/useURDFLoader'

import { RobotModel } from './RobotModel'
import { Scene } from './Scene'

const URDF_PATH = '/robot/so_arm101.urdf'

function LoadingFallback() {
  return (
    <Html center>
      <div className="rounded bg-neutral-800 px-4 py-2 text-sm text-white">
        Loading robot model...
      </div>
    </Html>
  )
}

function RobotContent() {
  const { robot, loading, error } = useURDFLoader(URDF_PATH)

  console.log('RobotContent state:', { loading, error, hasRobot: !!robot })

  if (loading) {
    return <LoadingFallback />
  }

  if (error) {
    console.error('URDF loading error:', error)
    return (
      <Html center>
        <div className="rounded bg-neutral-800 px-4 py-2 text-sm text-red-400">
          Error:
          {' '}
          {error}
        </div>
      </Html>
    )
  }

  if (!robot) {
    return (
      <Html center>
        <div className="rounded bg-neutral-800 px-4 py-2 text-sm text-yellow-400">
          No robot loaded
        </div>
      </Html>
    )
  }

  return <RobotModel robot={robot} />
}

interface RobotViewerProps {
  eventSource?: HTMLElement | RefObject<HTMLElement | null>
}

export function RobotViewer({ eventSource }: RobotViewerProps) {
  const resolvedEventSource = eventSource && typeof eventSource === 'object' && 'current' in eventSource
    ? eventSource.current ?? undefined
    : eventSource

  return (
    <div className="h-full w-full overflow-hidden rounded-lg from-neutral-900 to-neutral-800 bg-gradient-to-b">
      <Canvas
        shadows
        camera={{ position: [0.5, 0.5, 0.5], fov: 50 }}
        gl={{ antialias: true, preserveDrawingBuffer: true }}
        eventSource={resolvedEventSource}
        eventPrefix="client"
      >
        <color attach="background" args={['#171717']} />
        <fog attach="fog" args={['#171717', 2, 10]} />

        <Suspense fallback={<LoadingFallback />}>
          <Scene />
          <RobotContent />
        </Suspense>
      </Canvas>
    </div>
  )
}
