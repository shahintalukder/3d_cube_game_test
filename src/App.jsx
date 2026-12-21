import React, { Suspense, useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { Physics } from '@react-three/rapier';
import Cube from './components/Cube';
import GameBoard from './components/GameBoard';
import MergeEffects from './components/MergeEffects';
import HUD from './components/HUD';
import { useGameStore } from './store/useGameStore';

function CameraRig() {
  const { camera, size } = useThree();

  useEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    // Keep exact default camera [0, 13, 14] fov 36; softly adjust only on very narrow mobile viewports so tray never clips
    const scale = aspect < 0.58 ? 0.58 / aspect : 1;
    camera.position.set(0, 13 * scale, 14 * scale);
    camera.fov = 36;
    camera.lookAt(0, -0.35, 0.35);
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height]);

  return null;
}

function SceneContent() {
  const cubes = useGameStore((s) => s.cubes);
  const sessionKey = useGameStore((s) => s.sessionKey);

  return (
    <>
      <CameraRig />

      {/* Bright, cheerful casual lighting with soft shadows */}
      <ambientLight intensity={0.85} />
      <hemisphereLight args={['#e0f7ff', '#fce694', 0.6]} />
      <directionalLight
        position={[6.5, 16, 9.5]}
        intensity={1.35}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={1}
        shadow-camera-far={42}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-bias={-0.0004}
        shadow-radius={3}
      />

      {/* Soft rim fill light from front-left to make cube faces pop */}
      <directionalLight position={[-6, 8, 6]} intensity={0.35} color="#fff7ed" />

      <Suspense fallback={null}>
        <Physics key={sessionKey} gravity={[0, -19, 0]} timeStep={1 / 60}>
          <GameBoard />
          {cubes.map((cube) => (
            <Cube
              key={cube.id}
              id={cube.id}
              value={cube.value}
              position={cube.position}
              velocity={cube.velocity}
              angularVelocity={cube.angularVelocity}
              spawnedAt={cube.spawnedAt}
              isMergeSpawn={cube.isMergeSpawn}
            />
          ))}
          <MergeEffects />
        </Physics>
      </Suspense>
    </>
  );
}

export default function App() {
  return (
    <div
      className="relative h-screen w-screen overflow-hidden select-none"
      style={{ touchAction: 'none' }}
    >
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 13, 14], fov: 36, near: 0.5, far: 120 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <SceneContent />
      </Canvas>

      <HUD />
    </div>
  );
}
