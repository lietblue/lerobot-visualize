import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { Scene } from './Scene';
import { RobotModel } from './RobotModel';
import { useURDFLoader } from '@/hooks/useURDFLoader';

const URDF_PATH = '/robot/so_arm101.urdf';

function LoadingFallback() {
  return (
    <Html center>
      <div className="text-white text-sm bg-neutral-800 px-4 py-2 rounded">
        Loading robot model...
      </div>
    </Html>
  );
}

function RobotContent() {
  const { robot, loading, error } = useURDFLoader(URDF_PATH);

  console.log('RobotContent state:', { loading, error, hasRobot: !!robot });

  if (loading) {
    return <LoadingFallback />;
  }

  if (error) {
    console.error('URDF loading error:', error);
    return (
      <Html center>
        <div className="text-red-400 text-sm bg-neutral-800 px-4 py-2 rounded">
          Error: {error}
        </div>
      </Html>
    );
  }

  if (!robot) {
    return (
      <Html center>
        <div className="text-yellow-400 text-sm bg-neutral-800 px-4 py-2 rounded">
          No robot loaded
        </div>
      </Html>
    );
  }

  return <RobotModel robot={robot} />;
}

export function RobotViewer() {
  return (
    <div className="w-full h-full bg-gradient-to-b from-neutral-900 to-neutral-800 rounded-lg overflow-hidden">
      <Canvas
        shadows
        camera={{ position: [0.5, 0.5, 0.5], fov: 50 }}
        gl={{ antialias: true, preserveDrawingBuffer: true }}
      >
        <color attach="background" args={['#1a1a2e']} />
        <fog attach="fog" args={['#1a1a2e', 2, 10]} />

        <Suspense fallback={<LoadingFallback />}>
          <Scene />
          <RobotContent />
        </Suspense>
      </Canvas>
    </div>
  );
}
