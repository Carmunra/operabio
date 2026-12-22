import React, { Component, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useReducedMotion } from 'framer-motion';
import * as THREE from 'three';

interface AtomicWorldCanvasProps {
  energized?: boolean;
}

interface AtomSpec {
  pos: [number, number, number];
  scale: number;
  tilt: [number, number, number];
  orbitSpeed: number;
  driftPhase: number;
}

const ATOM_SPECS: AtomSpec[] = [
  { pos: [-5.2, 1.9, -2.0], scale: 1.15, tilt: [0.4, 0.2, 0.3], orbitSpeed: 0.9, driftPhase: 0.0 },
  { pos: [5.4, -1.5, -1.6], scale: 1.25, tilt: [-0.5, 0.4, -0.2], orbitSpeed: 0.78, driftPhase: 1.3 },
  { pos: [-4.6, -2.3, -3.6], scale: 0.95, tilt: [0.7, -0.3, 0.5], orbitSpeed: 1.05, driftPhase: 2.5 },
  { pos: [4.8, 2.4, -3.2], scale: 0.9, tilt: [-0.3, 0.6, 0.4], orbitSpeed: 1.12, driftPhase: 3.7 },
  { pos: [0.4, 2.9, -4.5], scale: 0.85, tilt: [0.2, -0.5, -0.4], orbitSpeed: 0.86, driftPhase: 4.9 },
  { pos: [-0.9, -2.9, -4.2], scale: 0.88, tilt: [-0.6, -0.2, 0.6], orbitSpeed: 0.95, driftPhase: 5.4 },
  { pos: [2.1, 0.2, -5.8], scale: 0.72, tilt: [0.5, 0.5, -0.3], orbitSpeed: 1.2, driftPhase: 2.1 },
];

/** Single 3D Bohr-style Quantum Atom: clustered 3D nucleus + 3 tilted orbital rings + glowing electrons */
function QuantumAtom({
  spec,
  energized,
  sphereGeo,
  ringGeo,
  electronGeo,
}: {
  spec: AtomSpec;
  energized: boolean;
  sphereGeo: THREE.SphereGeometry;
  ringGeo: THREE.TorusGeometry;
  electronGeo: THREE.SphereGeometry;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const e1Ref = useRef<THREE.Mesh>(null);
  const e2Ref = useRef<THREE.Mesh>(null);
  const e3Ref = useRef<THREE.Mesh>(null);
  const phaseRef = useRef(spec.driftPhase);

  // Tightly packed 3D proton/neutron nucleus cluster (7 micro-spheres)
  const nucleons = useMemo(
    () => [
      { p: [0, 0, 0] as [number, number, number], proton: true },
      { p: [0.16, 0.08, 0.06] as [number, number, number], proton: false },
      { p: [-0.15, 0.1, -0.05] as [number, number, number], proton: true },
      { p: [0.04, -0.16, 0.08] as [number, number, number], proton: false },
      { p: [-0.08, -0.12, -0.12] as [number, number, number], proton: true },
      { p: [0.06, 0.12, -0.14] as [number, number, number], proton: false },
      { p: [-0.12, -0.04, 0.13] as [number, number, number], proton: true },
    ],
    []
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const speedMult = energized ? 1.55 : 1.0;
    phaseRef.current += dt * spec.orbitSpeed * speedMult;
    const t = phaseRef.current;

    if (groupRef.current) {
      groupRef.current.position.y = spec.pos[1] + Math.sin(state.clock.elapsedTime * 0.45 + spec.driftPhase) * 0.24;
      groupRef.current.position.x = spec.pos[0] + Math.cos(state.clock.elapsedTime * 0.35 + spec.driftPhase) * 0.18;
      groupRef.current.rotation.y += dt * 0.16 * speedMult;
      groupRef.current.rotation.x = spec.tilt[0] + Math.sin(state.clock.elapsedTime * 0.3 + spec.driftPhase) * 0.12;
    }

    const r = 1.12;
    if (e1Ref.current) {
      e1Ref.current.position.set(Math.cos(t * 1.45) * r, Math.sin(t * 1.45) * r, 0);
    }
    if (e2Ref.current) {
      e2Ref.current.position.set(Math.cos(-t * 1.25 + 2.1) * r, Math.sin(-t * 1.25 + 2.1) * r, 0);
    }
    if (e3Ref.current) {
      e3Ref.current.position.set(Math.cos(t * 1.65 + 4.2) * r, Math.sin(t * 1.65 + 4.2) * r, 0);
    }
  });

  return (
    <group ref={groupRef} position={spec.pos} rotation={spec.tilt} scale={spec.scale}>
      {/* Central 3D Nucleus Cluster (Protons + Neutrons) */}
      <group>
        {nucleons.map((n, idx) => (
          <mesh key={idx} position={n.p} geometry={sphereGeo}>
            <meshPhysicalMaterial
              color={n.proton ? '#63B3ED' : '#16527E'}
              emissive={n.proton ? '#1C6BA0' : '#082942'}
              emissiveIntensity={energized ? 1.15 : 0.65}
              roughness={0.22}
              metalness={0.35}
              clearcoat={1}
              clearcoatRoughness={0.12}
            />
          </mesh>
        ))}
        {/* Soft core glow halo */}
        <mesh scale={3.2} geometry={sphereGeo}>
          <meshBasicMaterial
            color="#63B3ED"
            transparent
            opacity={energized ? 0.14 : 0.08}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Orbital Plane 1 */}
      <group rotation={[0.45, 0.2, 0]}>
        <mesh geometry={ringGeo}>
          <meshBasicMaterial color="#90CDF4" transparent opacity={0.28} depthWrite={false} />
        </mesh>
        <mesh ref={e1Ref} geometry={electronGeo}>
          <meshBasicMaterial color="#EBF8FF" />
        </mesh>
      </group>

      {/* Orbital Plane 2 (Tilted +60deg) */}
      <group rotation={[-0.75, 0.85, 0.4]}>
        <mesh geometry={ringGeo}>
          <meshBasicMaterial color="#63B3ED" transparent opacity={0.24} depthWrite={false} />
        </mesh>
        <mesh ref={e2Ref} geometry={electronGeo}>
          <meshBasicMaterial color="#BEE3F8" />
        </mesh>
      </group>

      {/* Orbital Plane 3 (Tilted -60deg) */}
      <group rotation={[1.15, -0.65, -0.5]}>
        <mesh geometry={ringGeo}>
          <meshBasicMaterial color="#4299E1" transparent opacity={0.22} depthWrite={false} />
        </mesh>
        <mesh ref={e3Ref} geometry={electronGeo}>
          <meshBasicMaterial color="#FFFFFF" />
        </mesh>
      </group>
    </group>
  );
}

/** Suspended Subatomic Quantum Dust Field */
function SubatomicField({ energized }: { energized: boolean }) {
  const worldRef = useRef<THREE.Group>(null);
  const dustRef = useRef<THREE.Points>(null);

  const sharedGeos = useMemo(
    () => ({
      sphere: new THREE.SphereGeometry(0.14, 18, 18),
      ring: new THREE.TorusGeometry(1.12, 0.008, 10, 96),
      electron: new THREE.SphereGeometry(0.048, 12, 12),
    }),
    []
  );

  const dustPositions = useMemo(() => {
    const count = 160;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const theta = i * 2.399963229728653; // golden angle
      const r = 4.2 + ((i * 53) % 100) * 0.06;
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta) * 1.65;
      arr[i * 3 + 1] = r * Math.cos(phi) * 0.9;
      arr[i * 3 + 2] = -1.5 - ((i * 29) % 100) * 0.065;
    }
    return arr;
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (worldRef.current) {
      // Silky 3D camera-like parallax responding to mouse pointer
      const tx = state.pointer.x * 0.55;
      const ty = state.pointer.y * 0.35;
      worldRef.current.position.x = THREE.MathUtils.lerp(worldRef.current.position.x, -tx, 0.04);
      worldRef.current.position.y = THREE.MathUtils.lerp(worldRef.current.position.y, -ty, 0.04);
      worldRef.current.rotation.y = THREE.MathUtils.lerp(worldRef.current.rotation.y, tx * 0.08, 0.04);
    }
    if (dustRef.current) {
      dustRef.current.rotation.y += dt * (energized ? 0.045 : 0.022);
      dustRef.current.rotation.x += dt * 0.008;
    }
  });

  return (
    <group ref={worldRef}>
      <ambientLight intensity={0.75} color="#BEE3F8" />
      <directionalLight position={[6, 8, 6]} intensity={2.1} color="#EBF8FF" />
      <pointLight position={[-6, -4, 3]} intensity={1.8} color="#3182CE" />
      <pointLight position={[5, 3, -2]} intensity={1.5} color="#63B3ED" />

      {ATOM_SPECS.map((spec, idx) => (
        <QuantumAtom
          key={idx}
          spec={spec}
          energized={energized}
          sphereGeo={sharedGeos.sphere}
          ringGeo={sharedGeos.ring}
          electronGeo={sharedGeos.electron}
        />
      ))}

      <points ref={dustRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={dustPositions.length / 3}
            array={dustPositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#BEE3F8"
          size={0.055}
          sizeAttenuation
          transparent
          opacity={energized ? 0.65 : 0.42}
          depthWrite={false}
        />
      </points>
    </group>
  );
}

class AtomicErrorBoundary extends Component<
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

export const AtomicWorldCanvas: React.FC<AtomicWorldCanvasProps> = ({ energized = false }) => {
  const prefersReduced = useReducedMotion();
  if (prefersReduced) return null;

  return (
    <AtomicErrorBoundary>
      <div className="pointer-events-none absolute inset-0 z-0 opacity-90" aria-hidden="true">
        <Canvas
          camera={{ position: [0, 0, 7.2], fov: 48 }}
          dpr={[1, 1.5]}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        >
          <SubatomicField energized={energized} />
        </Canvas>
      </div>
    </AtomicErrorBoundary>
  );
};
