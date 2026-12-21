import React, { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { getCubeTexture } from '../utils/cubeTextures';
import { playBounceSound } from '../utils/sound';
import { BOARD_CONFIG, bodyRegistry, useGameStore } from '../store/useGameStore';

// Re-projects RoundedBox (ExtrudeGeometry) UVs cleanly onto all 6 faces [0..1] upright
export function applyCubeBoxUVs(geometry, size) {
  if (!geometry || geometry.userData.__boxUVApplied) return;

  const pos = geometry.attributes.position;
  let uv = geometry.attributes.uv;
  if (!pos) return;
  if (!uv) {
    uv = new THREE.BufferAttribute(new Float32Array(pos.count * 2), 2);
    geometry.setAttribute('uv', uv);
  }

  const v0 = new THREE.Vector3();
  const v1 = new THREE.Vector3();
  const v2 = new THREE.Vector3();
  const e1 = new THREE.Vector3();
  const e2 = new THREE.Vector3();
  const n = new THREE.Vector3();
  const invSize = 1 / size;

  const projectVertex = (idx, axis, sign) => {
    const x = pos.getX(idx);
    const y = pos.getY(idx);
    const z = pos.getZ(idx);
    let u = 0.5;
    let v = 0.5;

    if (axis === 'z') {
      u = (sign >= 0 ? x : -x) * invSize + 0.5;
      v = y * invSize + 0.5;
    } else if (axis === 'x') {
      u = (sign >= 0 ? -z : z) * invSize + 0.5;
      v = y * invSize + 0.5;
    } else {
      u = x * invSize + 0.5;
      v = (sign >= 0 ? -z : z) * invSize + 0.5;
    }

    uv.setXY(
      idx,
      Math.max(0.004, Math.min(0.996, u)),
      Math.max(0.004, Math.min(0.996, v))
    );
  };

  for (let i = 0; i < pos.count; i += 3) {
    v0.fromBufferAttribute(pos, i);
    v1.fromBufferAttribute(pos, i + 1);
    v2.fromBufferAttribute(pos, i + 2);
    e1.subVectors(v1, v0);
    e2.subVectors(v2, v0);
    n.crossVectors(e1, e2);

    const ax = Math.abs(n.x);
    const ay = Math.abs(n.y);
    const az = Math.abs(n.z);

    let axis = 'y';
    let sign = n.y >= 0 ? 1 : -1;
    if (az >= ax && az >= ay) {
      axis = 'z';
      sign = n.z >= 0 ? 1 : -1;
    } else if (ax >= ay && ax >= az) {
      axis = 'x';
      sign = n.x >= 0 ? 1 : -1;
    }

    projectVertex(i, axis, sign);
    projectVertex(i + 1, axis, sign);
    projectVertex(i + 2, axis, sign);
  }

  uv.needsUpdate = true;
  geometry.userData.__boxUVApplied = true;
}

export function DiceRoundedBox({
  value,
  size = BOARD_CONFIG.CUBE_SIZE,
  emissive = '#000000',
  emissiveIntensity = 0,
}) {
  const meshRef = useRef(null);
  const texture = useMemo(() => getCubeTexture(value), [value]);

  useLayoutEffect(() => {
    if (meshRef.current?.geometry) {
      applyCubeBoxUVs(meshRef.current.geometry, size);
    }
  }, [size]);

  return (
    <RoundedBox
      ref={meshRef}
      args={[size, size, size]}
      radius={0.14}
      smoothness={4}
      castShadow
      receiveShadow
    >
      <meshStandardMaterial
        map={texture}
        roughness={0.25}
        metalness={0.05}
        emissive={emissive}
        emissiveIntensity={emissiveIntensity}
      />
    </RoundedBox>
  );
}

const Cube = memo(function Cube({
  id,
  value,
  position,
  velocity,
  angularVelocity,
  spawnedAt,
  isMergeSpawn,
}) {
  const rbRef = useRef(null);
  const meshGroupRef = useRef(null);
  const scaleAnimRef = useRef(isMergeSpawn ? 0.45 : 1.0);
  const appliedHandleRef = useRef(null);
  const [hovered, setHovered] = useState(false);

  const bombMode = useGameStore((s) => s.bombMode);
  const tryMerge = useGameStore((s) => s.tryMerge);
  const destroyCubeWithBomb = useGameStore((s) => s.destroyCubeWithBomb);

  const userData = useMemo(
    () => ({ cubeId: id, value, spawnedAt }),
    [id, value, spawnedAt]
  );

  useEffect(() => {
    const rb = rbRef.current;
    if (!rb) return;

    bodyRegistry.set(id, rb);

    if (appliedHandleRef.current !== rb.handle) {
      appliedHandleRef.current = rb.handle;
      if (velocity && (velocity[0] !== 0 || velocity[1] !== 0 || velocity[2] !== 0)) {
        rb.setLinvel({ x: velocity[0], y: velocity[1], z: velocity[2] }, true);
      }
      if (
        angularVelocity &&
        (angularVelocity[0] !== 0 || angularVelocity[1] !== 0 || angularVelocity[2] !== 0)
      ) {
        rb.setAngvel(
          { x: angularVelocity[0], y: angularVelocity[1], z: angularVelocity[2] },
          true
        );
      }
    }

    return () => {
      bodyRegistry.delete(id);
    };
  }, [id, velocity, angularVelocity]);

  // Reset hover cursor when leaving bomb mode
  useEffect(() => {
    if (!bombMode) setHovered(false);
  }, [bombMode]);

  useEffect(() => {
    if (bombMode && hovered) {
      document.body.style.cursor = 'crosshair';
      return () => {
        document.body.style.cursor = 'auto';
      };
    }
    return undefined;
  }, [bombMode, hovered]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);

    // Pop-in spring scale animation for merged cubes + subtle pulse when targeted by Bomb
    if (meshGroupRef.current) {
      if (scaleAnimRef.current < 1.0) {
        scaleAnimRef.current = Math.min(1.0, scaleAnimRef.current + dt * 5.2);
        const t = scaleAnimRef.current;
        // Overshoot spring curve
        const overshoot =
          t < 0.72
            ? 0.45 + (t / 0.72) * 0.71
            : 1.16 - ((t - 0.72) / 0.28) * 0.16;
        meshGroupRef.current.scale.setScalar(overshoot);
      } else if (bombMode) {
        const pulse = hovered
          ? 1.08 + Math.sin(state.clock.elapsedTime * 14) * 0.04
          : 1.0 + Math.sin(state.clock.elapsedTime * 7) * 0.02;
        meshGroupRef.current.scale.setScalar(pulse);
      } else if (meshGroupRef.current.scale.x !== 1) {
        meshGroupRef.current.scale.setScalar(1);
      }
    }

    // Safety guard: keep cubes cleanly inside board if an extreme multi-body impulse occurs
    const rb = rbRef.current;
    if (rb) {
      const t = rb.translation();
      if (t.y < -1.5) {
        rb.setTranslation({ x: 0, y: 1.2, z: -2.0 }, true);
        rb.setLinvel({ x: 0, y: 0, z: 0 }, true);
      }
    }
  });

  const handleCollisionEnter = (payload) => {
    const otherData = payload.other?.rigidBodyObject?.userData;
    if (otherData && otherData.cubeId && otherData.value === value) {
      tryMerge(id, otherData.cubeId, value);
      return;
    }

    // Soft wooden clack on stronger non-merge collisions
    const rb = rbRef.current;
    if (rb) {
      const lv = rb.linvel();
      const speed = Math.hypot(lv.x, lv.y, lv.z);
      if (speed > 4.5) {
        playBounceSound(Math.min(1, speed / 18));
      }
    }
  };

  const handlePointerDown = (e) => {
    if (!bombMode) return;
    e.stopPropagation();
    destroyCubeWithBomb(id);
  };

  const size = BOARD_CONFIG.CUBE_SIZE;
  const half = size / 2;

  return (
    <RigidBody
      ref={rbRef}
      position={position}
      colliders={false}
      ccd
      linearDamping={0.42}
      angularDamping={0.62}
      userData={userData}
      onCollisionEnter={handleCollisionEnter}
    >
      <CuboidCollider
        args={[half, half, half]}
        restitution={0.28}
        friction={0.24}
        density={1}
      />
      <group
        ref={meshGroupRef}
        onPointerDown={handlePointerDown}
        onPointerOver={(e) => {
          if (bombMode) {
            e.stopPropagation();
            setHovered(true);
          }
        }}
        onPointerOut={() => {
          if (hovered) setHovered(false);
        }}
      >
        <DiceRoundedBox
          value={value}
          size={size}
          emissive={bombMode ? (hovered ? '#ef4444' : '#7f1d1d') : '#000000'}
          emissiveIntensity={bombMode ? (hovered ? 0.52 : 0.16) : 0}
        />
      </group>
    </RigidBody>
  );
});

export default Cube;
