'use client';

import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/** Deterministic pseudo-random so the scene is identical on every render. */
function seeded(seed: number) {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

/** A glowing core with a wireframe shell and orbiting "ledger" blocks. */
function Core({ reduceMotion }: { reduceMotion: boolean }) {
  const group = useRef<THREE.Group>(null);
  const shell = useRef<THREE.Mesh>(null);
  const ring = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const pointer = state.pointer;
    if (group.current) {
      // Ease toward the pointer so the whole scene leans in 3D.
      group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, pointer.x * 0.5, 0.05);
      group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, -pointer.y * 0.35, 0.05);
    }
    if (reduceMotion) return;
    if (shell.current) {
      shell.current.rotation.y += delta * 0.25;
      shell.current.rotation.x += delta * 0.1;
    }
    if (ring.current) ring.current.rotation.y += delta * 0.35;
  });

  const blocks = useMemo(() => {
    const random = seeded(42);
    return Array.from({ length: 22 }, (_, index) => {
      const angle = (index / 22) * Math.PI * 2;
      const radius = 2.1 + random() * 0.9;
      return {
        position: [Math.cos(angle) * radius, (random() - 0.5) * 1.6, Math.sin(angle) * radius] as const,
        scale: 0.1 + random() * 0.14,
        rotation: [random() * 3, random() * 3, 0] as const,
        accent: index % 4 === 0,
      };
    });
  }, []);

  return (
    <group ref={group}>
      <mesh>
        <icosahedronGeometry args={[0.95, 2]} />
        <meshStandardMaterial color="#7c6cff" emissive="#4f3df5" emissiveIntensity={0.9} roughness={0.25} metalness={0.6} />
      </mesh>
      <mesh ref={shell}>
        <icosahedronGeometry args={[1.45, 1]} />
        <meshBasicMaterial color="#22d3ee" wireframe transparent opacity={0.55} />
      </mesh>
      <group ref={ring}>
        {blocks.map((block, index) => (
          <mesh key={index} position={block.position as unknown as THREE.Vector3Tuple} rotation={block.rotation as unknown as THREE.Vector3Tuple} scale={block.scale}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial
              color={block.accent ? '#22d3ee' : '#a5a0ff'}
              emissive={block.accent ? '#0891b2' : '#4f3df5'}
              emissiveIntensity={0.7}
              roughness={0.3}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export default function HeroScene({ reduceMotion, visible }: { reduceMotion: boolean; visible: boolean }) {
  return (
    <Canvas
      camera={{ position: [0, 0, 6.2], fov: 45 }}
      dpr={[1, 1.5]}
      frameloop={visible ? 'always' : 'never'}
      gl={{ antialias: true, alpha: true }}
      aria-hidden="true"
    >
      <ambientLight intensity={0.5} />
      <pointLight position={[4, 4, 5]} intensity={60} color="#a5a0ff" />
      <pointLight position={[-5, -3, 3]} intensity={40} color="#22d3ee" />
      <Core reduceMotion={reduceMotion} />
    </Canvas>
  );
}
