import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { getWoodTexture } from '../utils/cubeTextures';
import { BOARD_CONFIG, useGameStore } from '../store/useGameStore';
import { DiceRoundedBox } from './Cube';

function TropicalBeachBackdrop() {
  const wave1Ref = useRef(null);
  const wave2Ref = useRef(null);
  const palmRightRef = useRef(null);
  const palmLeftRef = useRef(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (wave1Ref.current) {
      wave1Ref.current.position.z = -7.8 + Math.sin(t * 1.1) * 0.28;
    }
    if (wave2Ref.current) {
      wave2Ref.current.position.z = -9.6 + Math.cos(t * 0.9 + 1.1) * 0.35;
    }
    if (palmRightRef.current) {
      palmRightRef.current.rotation.z = Math.sin(t * 1.3) * 0.045;
    }
    if (palmLeftRef.current) {
      palmLeftRef.current.rotation.z = Math.cos(t * 1.15) * 0.04;
    }
  });

  const frondShape = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.quadraticCurveTo(0.9, 0.55, 2.3, 0.12);
    shape.quadraticCurveTo(1.2, -0.35, 0, 0);
    return shape;
  }, []);

  return (
    <group position={[0, -0.35, 0]}>
      {/* Warm sunny golden beach sand */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.02, 2.0]}
        receiveShadow
      >
        <planeGeometry args={[52, 24]} />
        <meshStandardMaterial color="#fce694" roughness={0.95} metalness={0} />
      </mesh>

      {/* Soft wet-sand transition band along the shoreline */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, -6.9]}>
        <planeGeometry args={[52, 2.8]} />
        <meshStandardMaterial color="#f6d576" roughness={0.9} />
      </mesh>

      {/* Animated white sea-foam wave edge */}
      <mesh
        ref={wave1Ref}
        rotation={[-Math.PI / 2, 0, 0.03]}
        position={[0, 0.01, -7.8]}
      >
        <planeGeometry args={[52, 1.05]} />
        <meshStandardMaterial
          color="#ecfeff"
          transparent
          opacity={0.86}
          roughness={0.4}
        />
      </mesh>

      {/* Shallow turquoise ocean water */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0, -11.5]}>
        <planeGeometry args={[56, 7.6]} />
        <meshStandardMaterial color="#5ad8f5" roughness={0.3} metalness={0.08} />
      </mesh>

      {/* Secondary soft wave ripple */}
      <mesh
        ref={wave2Ref}
        rotation={[-Math.PI / 2, 0, -0.025]}
        position={[0, 0.015, -9.6]}
      >
        <planeGeometry args={[52, 0.45]} />
        <meshStandardMaterial
          color="#cffafe"
          transparent
          opacity={0.62}
          roughness={0.3}
        />
      </mesh>

      {/* Deeper tropical ocean horizon */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, -21]}>
        <planeGeometry args={[70, 14]} />
        <meshStandardMaterial color="#22b8e8" roughness={0.35} />
      </mesh>

      {/* Subtle warm sandy mounds along edges */}
      <mesh position={[-5.2, -0.15, 0.5]} scale={[2.4, 0.25, 4.2]}>
        <sphereGeometry args={[1, 20, 14]} />
        <meshStandardMaterial color="#f9de82" roughness={0.95} />
      </mesh>
      <mesh position={[5.3, -0.15, 1.4]} scale={[2.5, 0.28, 4.4]}>
        <sphereGeometry args={[1, 20, 14]} />
        <meshStandardMaterial color="#f9de82" roughness={0.95} />
      </mesh>

      {/* Right-side stylized tropical palm fronds peeking into the scene */}
      <group
        ref={palmRightRef}
        position={[6.2, 0.85, -3.5]}
        rotation={[0.32, -0.25, 0.22]}
      >
        {[-0.45, -0.1, 0.28, 0.65].map((angle, idx) => (
          <mesh
            key={idx}
            position={[-1.4, 0.15 * idx, 0.35 * idx]}
            rotation={[-Math.PI / 2 + 0.18, 0.15, Math.PI + angle]}
            scale={[1.05, 0.9, 1]}
          >
            <shapeGeometry args={[frondShape]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? '#22c55e' : '#16a34a'}
              roughness={0.65}
              side={THREE.DoubleSide}
            />
          </mesh>
        ))}
      </group>

      {/* Left-side subtle tropical palm fronds */}
      <group
        ref={palmLeftRef}
        position={[-6.4, 0.75, -0.5]}
        rotation={[0.25, 0.2, -0.18]}
      >
        {[-0.35, 0.05, 0.42].map((angle, idx) => (
          <mesh
            key={idx}
            position={[1.1, 0.12 * idx, 0.35 * idx]}
            rotation={[-Math.PI / 2 + 0.2, -0.1, angle]}
            scale={[0.95, 0.85, 1]}
          >
            <shapeGeometry args={[frondShape]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? '#4ade80' : '#22c55e'}
              roughness={0.65}
              side={THREE.DoubleSide}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function PreviewLauncher() {
  const aimX = useGameStore((s) => s.aimX);
  const isAiming = useGameStore((s) => s.isAiming);
  const canShoot = useGameStore((s) => s.canShoot);
  const nextValue = useGameStore((s) => s.nextValue);
  const gameOver = useGameStore((s) => s.gameOver);
  const bombMode = useGameStore((s) => s.bombMode);

  const previewRef = useRef(null);
  const railMatRef = useRef(null);
  const scaleRef = useRef(0.01);

  // Reset pop-in scale each time a new preview cube becomes ready
  useEffect(() => {
    if (canShoot) {
      scaleRef.current = 0.2;
    }
  }, [canShoot, nextValue]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();

    if (previewRef.current) {
      if (scaleRef.current < 1) {
        scaleRef.current = Math.min(1, scaleRef.current + dt * 6.5);
      }
      const s = scaleRef.current;
      const bounce =
        s < 0.75 ? 0.2 + (s / 0.75) * 0.92 : 1.12 - ((s - 0.75) / 0.25) * 0.12;
      previewRef.current.scale.setScalar(bounce);
      previewRef.current.position.y =
        BOARD_CONFIG.CUBE_SIZE / 2 + 0.05 + Math.sin(t * 3.8) * 0.018;
    }

    if (railMatRef.current) {
      const base = isAiming ? 0.42 : 0.22;
      railMatRef.current.opacity = base + Math.sin(t * 5) * 0.05;
    }
  });

  if (!canShoot || gameOver || bombMode) return null;

  const railLength = BOARD_CONFIG.LAUNCH_Z - BOARD_CONFIG.BACK_Z - 0.55;
  const railCenterZ = BOARD_CONFIG.LAUNCH_Z - 0.45 - railLength / 2;

  return (
    <group position={[aimX, 0, 0]}>
      {/* Semi-transparent glowing white aiming rail */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.014, railCenterZ]}
      >
        <planeGeometry args={[0.92, railLength]} />
        <meshBasicMaterial
          ref={railMatRef}
          color="#ffffff"
          transparent
          opacity={0.28}
          depthWrite={false}
        />
      </mesh>

      {/* Crisp center highlight line inside aiming rail */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.017, railCenterZ]}
      >
        <planeGeometry args={[0.09, railLength]} />
        <meshBasicMaterial
          color="#ffffff"
          transparent
          opacity={isAiming ? 0.8 : 0.45}
          depthWrite={false}
        />
      </mesh>

      {/* Ready-to-shoot rounded preview cube */}
      <group ref={previewRef} position={[0, 0.52, BOARD_CONFIG.LAUNCH_Z]}>
        <DiceRoundedBox value={nextValue} size={BOARD_CONFIG.CUBE_SIZE} />
      </group>
    </group>
  );
}

function DangerLineAndSensor() {
  const cubes = useGameStore((s) => s.cubes);
  const gameOver = useGameStore((s) => s.gameOver);
  const dangerProgress = useGameStore((s) => s.dangerProgress);
  const setDangerProgress = useGameStore((s) => s.setDangerProgress);
  const triggerGameOver = useGameStore((s) => s.triggerGameOver);

  // Map<cubeId, enteredAtMs>
  const insideZoneRef = useRef(new Map());
  const cubesRef = useRef(cubes);
  const dashMatRefs = useRef([]);

  useEffect(() => {
    cubesRef.current = cubes;
  }, [cubes]);

  // Clear sensor tracker whenever the game resets or ends
  useEffect(() => {
    if (gameOver) {
      insideZoneRef.current.clear();
    }
  }, [gameOver]);

  const handleIntersectionEnter = (payload) => {
    const data = payload.other?.rigidBodyObject?.userData;
    if (!data?.cubeId) return;
    if (!insideZoneRef.current.has(data.cubeId)) {
      insideZoneRef.current.set(data.cubeId, performance.now());
    }
  };

  const handleIntersectionExit = (payload) => {
    const data = payload.other?.rigidBodyObject?.userData;
    if (!data?.cubeId) return;
    insideZoneRef.current.delete(data.cubeId);
  };

  useFrame(({ clock }) => {
    if (gameOver) return;

    const now = performance.now();
    const activeById = new Map();
    for (const c of cubesRef.current) {
      activeById.set(c.id, c);
    }

    let maxDangerElapsed = 0;

    for (const [cubeId, enteredAt] of insideZoneRef.current.entries()) {
      const cube = activeById.get(cubeId);
      if (!cube) {
        insideZoneRef.current.delete(cubeId);
        continue;
      }

      // Ignore newly launched or freshly spawned cubes for the first 1.2s
      const graceEnd = cube.spawnedAt + BOARD_CONFIG.SPAWN_GRACE_MS;
      if (now < graceEnd) continue;

      const effectiveStart = Math.max(enteredAt, graceEnd);
      const elapsed = now - effectiveStart;
      if (elapsed > maxDangerElapsed) {
        maxDangerElapsed = elapsed;
      }
    }

    const progress = Math.min(1, maxDangerElapsed / BOARD_CONFIG.DANGER_LIMIT_MS);
    setDangerProgress(progress);

    if (maxDangerElapsed >= BOARD_CONFIG.DANGER_LIMIT_MS) {
      triggerGameOver();
    }

    // Animate all danger line dashes smoothly from bright yellow -> pulsing coral red when threatened
    if (dashMatRefs.current.length > 0) {
      if (progress > 0.05) {
        const blink = 0.5 + 0.5 * Math.sin(clock.getElapsedTime() * (8 + progress * 12));
        const r = 1.0;
        const g = THREE.MathUtils.lerp(0.84, 0.16, Math.max(progress, blink * 0.7));
        const b = THREE.MathUtils.lerp(0.08, 0.16, progress);
        for (const mat of dashMatRefs.current) {
          if (mat) mat.color.setRGB(r, g, b);
        }
      } else {
        for (const mat of dashMatRefs.current) {
          if (mat) mat.color.set('#fde047');
        }
      }
    }
  });

  const dashPositions = [-1.85, -1.23, -0.62, 0, 0.62, 1.23, 1.85];

  return (
    <group>
      {/* Dashed yellow danger line */}
      {dashPositions.map((xPos, i) => (
        <mesh
          key={i}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[xPos, 0.02, BOARD_CONFIG.DANGER_LINE_Z]}
        >
          <planeGeometry args={[0.42, 0.11]} />
          <meshBasicMaterial
            ref={(el) => {
              dashMatRefs.current[i] = el;
            }}
            color="#fde047"
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* Subtle translucent red danger zone floor glow when a cube lingers */}
      {dangerProgress > 0.05 && (
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.012, 4.42]}
        >
          <planeGeometry args={[BOARD_CONFIG.INNER_WIDTH - 0.1, 2.05]} />
          <meshBasicMaterial
            color="#ef4444"
            transparent
            opacity={0.12 + dangerProgress * 0.25}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Rapier Sensor Collider behind the dashed yellow danger line */}
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider
          sensor
          args={[BOARD_CONFIG.INNER_WIDTH / 2 - 0.05, 2.4, 1.02]}
          position={[0, 2.4, 4.48]}
          onIntersectionEnter={handleIntersectionEnter}
          onIntersectionExit={handleIntersectionExit}
        />
      </RigidBody>
    </group>
  );
}

export default function GameBoard() {
  const setAimX = useGameStore((s) => s.setAimX);
  const setIsAiming = useGameStore((s) => s.setIsAiming);
  const shootCube = useGameStore((s) => s.shootCube);
  const canShoot = useGameStore((s) => s.canShoot);
  const bombMode = useGameStore((s) => s.bombMode);
  const gameOver = useGameStore((s) => s.gameOver);
  const isAimingRef = useRef(false);

  const woodTexture = useMemo(() => getWoodTexture(), []);

  const W = BOARD_CONFIG.INNER_WIDTH; // 4.8
  const L = BOARD_CONFIG.INNER_LENGTH; // 11.0
  const centerZ = (BOARD_CONFIG.BACK_Z + BOARD_CONFIG.FRONT_Z) / 2; // 0.1
  const wallT = 0.24; // Visual wood rail thickness
  const railH = 0.44; // Visual wood rail height

  const handlePointerDown = (e) => {
    if (bombMode || gameOver || !canShoot) return;
    e.stopPropagation();
    isAimingRef.current = true;
    setIsAiming(true);
    setAimX(e.point.x);
    const domEl = e.nativeEvent?.target;
    if (domEl && typeof domEl.setPointerCapture === 'function') {
      try {
        domEl.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture failure on synthetic events
      }
    }
  };

  const handlePointerMove = (e) => {
    if (!isAimingRef.current || bombMode || gameOver) return;
    e.stopPropagation();
    setAimX(e.point.x);
  };

  const handlePointerUp = (e) => {
    if (!isAimingRef.current) return;
    e.stopPropagation();
    isAimingRef.current = false;
    setIsAiming(false);
    const domEl = e.nativeEvent?.target;
    if (domEl && typeof domEl.releasePointerCapture === 'function') {
      try {
        domEl.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
    }
    if (!bombMode && !gameOver && canShoot) {
      shootCube(e.point.x);
    }
  };

  const handlePointerCancel = () => {
    if (!isAimingRef.current) return;
    isAimingRef.current = false;
    setIsAiming(false);
  };

  // Global pointerup fallback (if released outside canvas) + optional desktop keyboard controls
  useEffect(() => {
    const onWindowPointerUp = () => {
      if (!isAimingRef.current) return;
      isAimingRef.current = false;
      setIsAiming(false);
      const s = useGameStore.getState();
      if (!s.bombMode && !s.gameOver && s.canShoot) {
        s.shootCube(s.aimX);
      }
    };

    const onKeyDown = (e) => {
      const s = useGameStore.getState();
      if (s.gameOver || s.bombMode) return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        s.setAimX(s.aimX - 0.35);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        s.setAimX(s.aimX + 0.35);
      } else if ((e.key === ' ' || e.key === 'Enter') && s.canShoot) {
        e.preventDefault();
        s.shootCube(s.aimX);
      }
    };

    window.addEventListener('pointerup', onWindowPointerUp);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerup', onWindowPointerUp);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [setIsAiming]);

  return (
    <group>
      {/* Sunny tropical beach, ocean waves & swaying palm fronds */}
      <TropicalBeachBackdrop />

      {/* Physics floor + tall invisible containment walls */}
      <RigidBody
        type="fixed"
        colliders={false}
        restitution={0.14}
        friction={0.22}
      >
        {/* Solid floor collider with top surface strictly at y = 0 */}
        <CuboidCollider
          args={[W / 2 + 0.6, 0.5, L / 2 + 0.6]}
          position={[0, -0.5, centerZ]}
        />

        {/* Tall thick invisible left containment wall */}
        <CuboidCollider
          args={[0.5, 7.5, L / 2 + 1.0]}
          position={[-W / 2 - 0.5, 7.0, centerZ]}
          restitution={0.32}
          friction={0.08}
        />

        {/* Tall thick invisible right containment wall */}
        <CuboidCollider
          args={[0.5, 7.5, L / 2 + 1.0]}
          position={[W / 2 + 0.5, 7.0, centerZ]}
          restitution={0.32}
          friction={0.08}
        />

        {/* Tall thick invisible back containment wall */}
        <CuboidCollider
          args={[W / 2 + 1.2, 7.5, 0.5]}
          position={[0, 7.0, BOARD_CONFIG.BACK_Z - 0.5]}
          restitution={0.28}
          friction={0.12}
        />

        {/* Tall thick invisible front containment wall behind shooter */}
        <CuboidCollider
          args={[W / 2 + 1.2, 7.5, 0.5]}
          position={[0, 7.0, BOARD_CONFIG.FRONT_Z + 0.5]}
          restitution={0.25}
          friction={0.12}
        />

        {/* High invisible ceiling to guarantee no cube ever launches out of bounds */}
        <CuboidCollider
          args={[W / 2 + 1.2, 0.5, L / 2 + 1.2]}
          position={[0, 12.5, centerZ]}
        />
      </RigidBody>

      {/* Visual Wooden Game Tray */}
      <group>
        {/* Main light-wood play surface (#f6c478) */}
        <mesh position={[0, -0.16, centerZ]} receiveShadow castShadow>
          <boxGeometry args={[W + 0.04, 0.32, L + 0.04]} />
          <meshStandardMaterial
            map={woodTexture}
            color="#f6c478"
            roughness={0.58}
            metalness={0.02}
          />
        </mesh>

        {/* Outer dark-wood tray base/underbody (#784212) */}
        <mesh position={[0, -0.26, centerZ]} castShadow receiveShadow>
          <boxGeometry args={[W + wallT * 2 + 0.08, 0.28, L + wallT * 2 + 0.08]} />
          <meshStandardMaterial color="#784212" roughness={0.72} />
        </mesh>

        {/* Left raised dark-wood border (#a16207) */}
        <mesh
          position={[-W / 2 - wallT / 2, railH / 2 - 0.06, centerZ]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[wallT, railH, L + wallT * 2]} />
          <meshStandardMaterial color="#a16207" roughness={0.55} />
        </mesh>
        {/* Left golden top rim trim */}
        <mesh position={[-W / 2 - wallT / 2, railH - 0.03, centerZ]} castShadow>
          <boxGeometry args={[wallT + 0.04, 0.09, L + wallT * 2 + 0.04]} />
          <meshStandardMaterial color="#facc15" roughness={0.35} metalness={0.08} />
        </mesh>

        {/* Right raised dark-wood border (#a16207) */}
        <mesh
          position={[W / 2 + wallT / 2, railH / 2 - 0.06, centerZ]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[wallT, railH, L + wallT * 2]} />
          <meshStandardMaterial color="#a16207" roughness={0.55} />
        </mesh>
        {/* Right golden top rim trim */}
        <mesh position={[W / 2 + wallT / 2, railH - 0.03, centerZ]} castShadow>
          <boxGeometry args={[wallT + 0.04, 0.09, L + wallT * 2 + 0.04]} />
          <meshStandardMaterial color="#facc15" roughness={0.35} metalness={0.08} />
        </mesh>

        {/* Back raised dark-wood border (#a16207) */}
        <mesh
          position={[0, railH / 2 - 0.06, BOARD_CONFIG.BACK_Z - wallT / 2]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[W + wallT * 2, railH, wallT]} />
          <meshStandardMaterial color="#a16207" roughness={0.55} />
        </mesh>
        {/* Back golden top rim trim */}
        <mesh
          position={[0, railH - 0.03, BOARD_CONFIG.BACK_Z - wallT / 2]}
          castShadow
        >
          <boxGeometry args={[W + wallT * 2 + 0.04, 0.09, wallT + 0.04]} />
          <meshStandardMaterial color="#facc15" roughness={0.35} metalness={0.08} />
        </mesh>

        {/* Front wooden tray lip (lower profile so camera sees launcher clearly) */}
        <mesh
          position={[0, 0.01, BOARD_CONFIG.FRONT_Z + wallT / 2]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[W + wallT * 2 + 0.04, 0.24, wallT]} />
          <meshStandardMaterial color="#854d0e" roughness={0.58} />
        </mesh>
        <mesh
          position={[0, 0.14, BOARD_CONFIG.FRONT_Z + wallT / 2]}
          castShadow
        >
          <boxGeometry args={[W + wallT * 2 + 0.04, 0.07, wallT + 0.03]} />
          <meshStandardMaterial color="#facc15" roughness={0.35} metalness={0.08} />
        </mesh>
      </group>

      {/* Dashed yellow danger line + Rapier danger sensor */}
      <DangerLineAndSensor />

      {/* Preview cube + glowing white aiming rail */}
      <PreviewLauncher />

      {/* Invisible pointer-capture plane covering the board for drag-to-aim & shoot */}
      {!bombMode && !gameOver && (
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.52, centerZ]}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
        >
          <planeGeometry args={[18, 22]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
}
