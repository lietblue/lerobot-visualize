import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Scene } from './Scene';
import { RobotModel } from './RobotModel';
import { useURDFLoader } from '@/hooks/useURDFLoader';

const URDF_PATH = '/robot/so_arm101.urdf';

function LoadingFallback() {
  return (
    <mesh>
      <boxGeometry args={[0.1, 0.1, 0.1]} />
      <meshStandardMaterial color="orange" wireframe />
    </mesh>
  );
}

function RobotContent() {
  const { robot, loading, error } = useURDFLoader(URDF_PATH);

  if (loading) {
    return <LoadingFallback />;
  }

  if (error) {
    console.error('URDF loading error:', error);
    return (
      <mesh>
        <boxGeometry args={[0.1, 0.1, 0.1]} />
        <meshStandardMaterial color="red" />
      </mesh>
    );
  }

  if (!robot) {
    return null;
  }

  return <RobotModel robot={robot} />;
}

export function RobotViewer() {
  return (
    <div className="w-full h-full bg-gradient-to-b from-gray-900 to-gray-800 rounded-lg overflow-hidden">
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
