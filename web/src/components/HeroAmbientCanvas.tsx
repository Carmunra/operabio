import React, { Component, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Ambient Layer (motion-design Layer 3):
 * Subtle clinical molecular field + calibrated orbital glass rings in Three.js.
 * Designed to stay ultra-calm so the photorealistic product & editorial type remain the hero.
 */
function MolecularField() {
  const pointsRef = useRef<THREE.Points>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);

  const { positions, sizes } = useMemo(() => {
    const count = 90;
    const pos = new Float32Array(count * 3);
    const sz = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      // Deterministic pseudo-random distribution for clean, organic molecular scatter
      const t = i * 1.61803398875;
      const radius = 2.6 + ((i * 37) % 100) * 0.045;
      const theta = t * Math.PI * 2;
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      pos[i * 3] = radius * Math.sin(phi) * Math.cos(theta) * 1.45;
      pos[i * 3 + 1] = radius * Math.cos(phi) * 0.85;
      pos[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta) - 2.2;
      sz[i] = 0.02 + (i % 4) * 0.008;
    }
    return { positions: pos, sizes: sz };
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const targetX = state.pointer.x * 0.35;
    const targetY = state.pointer.y * 0.22;

    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * 0.032;
      pointsRef.current.rotation.x = THREE.MathUtils.lerp(
        pointsRef.current.rotation.x,
        -targetY * 0.35,
        0.04
      );
      pointsRef.current.position.x = THREE.MathUtils.lerp(
        pointsRef.current.position.x,
        targetX * 0.6,
        0.04
      );
    }

    if (ring1Ref.current) {
      ring1Ref.current.rotation.z = t * 0.06;
      ring1Ref.current.rotation.x = 1.18 + Math.sin(t * 0.25) * 0.06 + targetY * 0.15;
      ring1Ref.current.rotation.y = 0.25 + targetX * 0.2;
    }

    if (ring2Ref.current) {
      ring2Ref.current.rotation.z = -t * 0.045;
      ring2Ref.current.rotation.x = 1.42 + Math.cos(t * 0.2) * 0.05 - targetY * 0.12;
      ring2Ref.current.rotation.y = -0.35 + targetX * 0.14;
    }
  });

  return (
    <group position={[1.4, 0.1, 0]}>
      {/* Calibrated Orbital Ring 1 (Titanium Silver) */}
      <mesh ref={ring1Ref}>
        <torusGeometry args={[2.55, 0.007, 16, 128]} />
        <meshBasicMaterial color="#9bb4c4" transparent opacity={0.22} />
      </mesh>

      {/* Calibrated Orbital Ring 2 (Clinical Teal Micro Accent) */}
      <mesh ref={ring2Ref}>
        <torusGeometry args={[1.92, 0.005, 16, 112]} />
        <meshBasicMaterial color="#2dd4bf" transparent opacity={0.34} />
      </mesh>

      {/* Suspended Clinical Micro-Particles */}
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={positions.length / 3}
            array={positions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-size"
            count={sizes.length}
            array={sizes}
            itemSize={1}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#d8e6ee"
          size={0.045}
          sizeAttenuation
          transparent
          opacity={0.42}
          depthWrite={false}
        />
      </points>
    </group>
  );
}

class WebGLErrorBoundary extends Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

export const HeroAmbientCanvas: React.FC<{ enabled: boolean }> = ({ enabled }) => {
  if (!enabled) return null;

  return (
    <WebGLErrorBoundary>
      <div className="pointer-events-none absolute inset-0 z-0 opacity-85" aria-hidden="true">
        <Canvas
          camera={{ position: [0, 0, 6.2], fov: 42 }}
          dpr={[1, 1.5]}
          gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
        >
          <MolecularField />
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
};
