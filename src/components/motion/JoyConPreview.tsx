import type { Group } from 'three'

import { Html, OrbitControls, useGLTF } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { Suspense, useMemo, useRef } from 'react'
import * as THREE from 'three'

type JoyConOrientation = {
  alpha: number
  beta: number
  gamma: number
}

interface JoyConPreviewProps {
  orientation: JoyConOrientation
}

const MODEL_PATH = '/joycon/left_joy-con/scene.gltf'

function JoyConModel({ orientation }: JoyConPreviewProps) {
  const group = useRef<Group>(null)
  const gltf = useGLTF(MODEL_PATH)

  const rotation = useMemo(() => {
    return new THREE.Euler(
      THREE.MathUtils.degToRad(orientation.beta),
      THREE.MathUtils.degToRad(orientation.gamma),
      THREE.MathUtils.degToRad(orientation.alpha),
      'XYZ',
    )
  }, [orientation.alpha, orientation.beta, orientation.gamma])

  return (
    <group ref={group} rotation={rotation} scale={0.75} position={[0, -0.4, 0]}>
      <primitive object={gltf.scene} />
    </group>
  )
}

function LoadingFallback() {
  return (
    <Html center>
      <div className="rounded bg-neutral-900/80 px-3 py-1 text-[10px] text-neutral-100">
        Loading Joy-Con model...
      </div>
    </Html>
  )
}

export function JoyConPreview({ orientation }: JoyConPreviewProps) {
  return (
    <div className="h-40 w-full overflow-hidden rounded-xl border border-neutral-800/70 bg-neutral-950/60">
      <Canvas
        camera={{ position: [0, 0.4, 1.2], fov: 45 }}
        dpr={[1, 2]}
      >
        <color attach="background" args={['#0f0f0f']} />
        <ambientLight intensity={0.8} />
        <directionalLight position={[1, 1, 1]} intensity={1.2} />
        <Suspense fallback={<LoadingFallback />}>
          <JoyConModel orientation={orientation} />
        </Suspense>
        <OrbitControls enablePan={false} enableZoom={false} />
      </Canvas>
    </div>
  )
}

useGLTF.preload(MODEL_PATH)
