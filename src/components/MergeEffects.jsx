import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { useGameStore } from '../store/useGameStore';

const DURATION_SEC = 0.9;

function BurstInstance({ effect }) {
  const removeEffect = useGameStore((s) => s.removeEffect);
  const groupRef = useRef(null);
  const ringRef = useRef(null);
  const particleRefs = useRef([]);
  const elapsedRef = useRef(0);

  const isBomb = effect.type === 'bomb';
  const isMagnet = effect.type === 'magnet';
  const count = isBomb ? 18 : 14;

  const particles = useMemo(() => {
    const items = [];
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
      const speed = (isBomb ? 4.2 : 3.2) + Math.random() * 3.4;
      const upSpeed = (isBomb ? 4.5 : 3.8) + Math.random() * 3.2;

      let color = '#38bdf8'; // Bright cyan diamond crystal
      if (isBomb) {
        color = i % 3 === 0 ? '#facc15' : i % 3 === 1 ? '#f97316' : '#ef4444';
      } else if (isMagnet) {
        color = i % 2 === 0 ? '#38bdf8' : '#f472b6';
      } else {
        color = i % 3 === 0 ? '#7dd3fc' : i % 3 === 1 ? '#38bdf8' : effect.color;
      }

      items.push({
        vx: Math.cos(angle) * speed,
        vy: upSpeed,
        vz: Math.sin(angle) * speed,
        rx: (Math.random() - 0.5) * 10,
        ry: (Math.random() - 0.5) * 10,
        scale: (isBomb ? 0.16 : 0.13) + Math.random() * 0.08,
        color,
      });
    }
    return items;
  }, [count, effect.color, isBomb, isMagnet]);

  useEffect(() => {
    const timer = setTimeout(() => {
      removeEffect(effect.id);
    }, DURATION_SEC * 1000 + 80);
    return () => clearTimeout(timer);
  }, [effect.id, removeEffect]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    elapsedRef.current += dt;
    const t = elapsedRef.current;
    const progress = Math.min(1, t / DURATION_SEC);

    // Animate outward 3D diamond/octahedron shards
    for (let i = 0; i < particles.length; i++) {
      const mesh = particleRefs.current[i];
      if (!mesh) continue;
      const p = particles[i];

      mesh.position.set(
        p.vx * t,
        p.vy * t - 6.8 * t * t,
        p.vz * t
      );
      mesh.rotation.x += p.rx * dt;
      mesh.rotation.y += p.ry * dt;

      const fadeScale = Math.max(0.001, p.scale * (1 - progress * progress));
      mesh.scale.setScalar(fadeScale);
    }

    // Expanding shockwave ring
    if (ringRef.current) {
      const ringProgress = Math.min(1, t / 0.42);
      const s = 0.35 + ringProgress * (isBomb ? 2.4 : 1.75);
      ringRef.current.scale.set(s, s, 1);
      if (ringRef.current.material) {
        ringRef.current.material.opacity = Math.max(0, (1 - ringProgress) * 0.72);
      }
    }
  });

  return (
    <group ref={groupRef} position={effect.position}>
      {/* Expanding luminous ring burst */}
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.25, 0]}>
        <ringGeometry args={[0.52, 0.78, 28]} />
        <meshBasicMaterial
          color={isBomb ? '#fb923c' : isMagnet ? '#f472b6' : '#7dd3fc'}
          transparent
          opacity={0.7}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* 3D Octahedron / Diamond particles */}
      {particles.map((p, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            particleRefs.current[idx] = el;
          }}
        >
          <octahedronGeometry args={[1, 0]} />
          <meshStandardMaterial
            color={p.color}
            emissive={p.color}
            emissiveIntensity={0.45}
            roughness={0.18}
            metalness={0.25}
          />
        </mesh>
      ))}

      {/* Floating +10 Diamond / Combo / Boom Popup */}
      <Html
        position={[0, 0.65, 0]}
        center
        style={{ pointerEvents: 'none', userSelect: 'none' }}
      >
        <div className="animate-float-up flex flex-col items-center whitespace-nowrap">
          {!isBomb && effect.comboCount > 0 && (
            <span className="text-stroke-sm text-sm font-black tracking-wide text-amber-300">
              CHAIN x{effect.comboCount + 1}!
            </span>
          )}
          {isBomb ? (
            <span className="text-stroke-dark text-xl font-black text-orange-400">
              BOOM!
            </span>
          ) : (
            <div className="flex items-center gap-1">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                className="drop-shadow"
              >
                <polygon points="12,2 22,9 12,22 2,9" fill="#38bdf8" />
                <polygon points="12,2 17,9 12,22 7,9" fill="#7dd3fc" />
                <polygon points="2,9 7,9 12,2" fill="#bae6fd" />
                <polygon points="17,9 22,9 12,22" fill="#0284c7" />
              </svg>
              <span className="text-stroke-dark text-xl font-black text-white">
                +{effect.diamondsDelta}
              </span>
            </div>
          )}
        </div>
      </Html>
    </group>
  );
}

export default function MergeEffects() {
  const effects = useGameStore((s) => s.effects);

  return (
    <group>
      {effects.map((fx) => (
        <BurstInstance key={fx.id} effect={fx} />
      ))}
    </group>
  );
}
