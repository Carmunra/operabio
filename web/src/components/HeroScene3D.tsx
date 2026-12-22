import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float, MeshTransmissionMaterial, Sparkles } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';

interface SceneConfig {
  rotationSpeed: number;
  bloomIntensity: number;
  particleDensity: number;
  accentColor: string;
}

const DEFAULT_CONFIG: SceneConfig = {
  rotationSpeed: 0.28,
  bloomIntensity: 0.42,
  particleDensity: 56,
  accentColor: '#14B8A6',
};

/**
 * Precision Biotech Vial + Hyaluronic / Exosome Molecular Orbit
 * Uses React Three Fiber + react-postprocessing + optional Tweakpane (?debug=1)
 */
const BiotechVialAssembly: React.FC<{ config: SceneConfig }> = ({ config }) => {
  const groupRef = useRef<THREE.Group>(null);
  const orbitRef = useRef<THREE.Group>(null);

  const molecularNodes = useMemo(() => {
    const nodes: { pos: [number, number, number]; scale: number; isCore: boolean }[] = [];
    const count = 24;
    for (let i = 0; i < count; i++) {
      const t = (i / count) * Math.PI * 2;
      const helixY = ((i / count) - 0.5) * 3.1;
      const radius = 1.42 + Math.sin(t * 2) * 0.22;
      nodes.push({
        pos: [Math.cos(t * 1.5) * radius, helixY, Math.sin(t * 1.5) * radius],
        scale: i % 4 === 0 ? 0.11 : 0.06,
        isCore: i % 4 === 0,
      });
    }
    return nodes;
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * config.rotationSpeed;
      groupRef.current.rotation.z = Math.sin(t * 0.5) * 0.07 + state.pointer.x * 0.14;
      groupRef.current.rotation.x = Math.cos(t * 0.4) * 0.05 - state.pointer.y * 0.1;
    }
    if (orbitRef.current) {
      orbitRef.current.rotation.y -= delta * (config.rotationSpeed * 0.85);
    }
  });

  return (
    <Float speed={1.4} rotationIntensity={0.14} floatIntensity={0.32}>
      <group ref={groupRef} scale={0.92}>
        {/* Outer borosilicate clinical glass vial */}
        <mesh position={[0, -0.15, 0]}>
          <cylinderGeometry args={[0.72, 0.72, 2.35, 48, 1, false]} />
          <MeshTransmissionMaterial
            backside
            samples={6}
            thickness={0.42}
            chromaticAberration={0.035}
            anisotropy={0.2}
            distortion={0.12}
            distortionScale={0.2}
            temporalDistortion={0.1}
            ior={1.48}
            roughness={0.08}
            color="#e9eff8"
          />
        </mesh>

        {/* Internal active serum / HA suspension */}
        <mesh position={[0, -0.45, 0]}>
          <cylinderGeometry args={[0.63, 0.63, 1.52, 40]} />
          <meshPhysicalMaterial
            color="#1c2333"
            emissive={config.accentColor}
            emissiveIntensity={0.42}
            roughness={0.15}
            metalness={0.1}
            transmission={0.55}
            thickness={0.8}
          />
        </mesh>

        {/* Meniscus luminous coral ring */}
        <mesh position={[0, 0.31, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.61, 0.025, 16, 48]} />
          <meshStandardMaterial
            color={config.accentColor}
            emissive={config.accentColor}
            emissiveIntensity={2.2}
            toneMapped={false}
          />
        </mesh>

        {/* Vial shoulder */}
        <mesh position={[0, 1.15, 0]}>
          <cylinderGeometry args={[0.38, 0.71, 0.28, 48]} />
          <meshPhysicalMaterial
            color="#dde4f0"
            roughness={0.12}
            metalness={0.15}
            transmission={0.78}
            thickness={0.2}
          />
        </mesh>

        {/* Brushed titanium crimp collar */}
        <mesh position={[0, 1.44, 0]}>
          <cylinderGeometry args={[0.42, 0.42, 0.34, 48]} />
          <meshStandardMaterial color="#cfd6e3" metalness={0.92} roughness={0.22} />
        </mesh>

        {/* Signature OperaBio coral-crimson flip-off cap */}
        <mesh position={[0, 1.66, 0]}>
          <cylinderGeometry args={[0.44, 0.43, 0.14, 48]} />
          <meshStandardMaterial
            color={config.accentColor}
            emissive={config.accentColor}
            emissiveIntensity={0.45}
            metalness={0.25}
            roughness={0.28}
          />
        </mesh>

        {/* Calibrated metallic base ring */}
        <mesh position={[0, -1.33, 0]}>
          <cylinderGeometry args={[0.72, 0.68, 0.08, 48]} />
          <meshStandardMaterial color="#8f9bb0" metalness={0.88} roughness={0.26} />
        </mesh>

        {/* Precision orbital telemetry rings */}
        <mesh rotation={[Math.PI / 2.6, 0.25, 0]}>
          <torusGeometry args={[1.65, 0.008, 12, 96]} />
          <meshStandardMaterial color="#9aa3b5" metalness={0.8} roughness={0.3} transparent opacity={0.45} />
        </mesh>
        <mesh rotation={[-Math.PI / 3.1, -0.3, 0]}>
          <torusGeometry args={[1.92, 0.006, 12, 96]} />
          <meshStandardMaterial
            color={config.accentColor}
            emissive={config.accentColor}
            emissiveIntensity={1.1}
            transparent
            opacity={0.5}
          />
        </mesh>

        {/* Molecular HA / Exosome Helix Nodes */}
        <group ref={orbitRef}>
          {molecularNodes.map((node, idx) => (
            <mesh key={idx} position={node.pos}>
              <sphereGeometry args={[node.scale, 20, 20]} />
              {node.isCore ? (
                <meshStandardMaterial
                  color={config.accentColor}
                  emissive={config.accentColor}
                  emissiveIntensity={1.8}
                  toneMapped={false}
                />
              ) : (
                <meshStandardMaterial
                  color="#dbe7ff"
                  metalness={0.35}
                  roughness={0.18}
                  transparent
                  opacity={0.82}
                />
              )}
            </mesh>
          ))}
        </group>
      </group>
    </Float>
  );
};

export const HeroScene3D: React.FC = () => {
  const [config, setConfig] = useState<SceneConfig>(DEFAULT_CONFIG);
  const [webglReady, setWebglReady] = useState(true);

  // Optional live Tweakpane tuning when ?debug=1 is in URL (powered by references/tweakpane)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('debug') !== '1') return;

    let pane: { dispose: () => void } | null = null;
    const state = { ...DEFAULT_CONFIG };

    import('tweakpane').then(({ Pane }) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const p = new Pane({ title: 'OperaBio 3D Lab' }) as any;
      p.addBinding(state, 'rotationSpeed', { min: 0, max: 1.5, step: 0.02 }).on(
        'change',
        (ev: { value: number }) => setConfig((c) => ({ ...c, rotationSpeed: ev.value }))
      );
      p.addBinding(state, 'bloomIntensity', { min: 0, max: 2, step: 0.05 }).on(
        'change',
        (ev: { value: number }) => setConfig((c) => ({ ...c, bloomIntensity: ev.value }))
      );
      p.addBinding(state, 'particleDensity', { min: 10, max: 140, step: 2 }).on(
        'change',
        (ev: { value: number }) => setConfig((c) => ({ ...c, particleDensity: ev.value }))
      );
      p.addBinding(state, 'accentColor').on('change', (ev: { value: string }) =>
        setConfig((c) => ({ ...c, accentColor: ev.value }))
      );
      pane = p;
    });

    return () => {
      pane?.dispose();
    };
  }, []);

  if (!webglReady) {
    return (
      <div className="flex h-full w-full items-center justify-center rounded-3xl border border-white/10 bg-obsidian-850/60">
        <div className="h-44 w-44 rounded-full bg-gradient-to-tr from-opera-500/40 via-white/15 to-transparent blur-xl" />
      </div>
    );
  }

  return (
    <div className="relative h-full w-full">
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0.15, 6.2], fov: 36 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', () => setWebglReady(false));
        }}
      >
        <ambientLight intensity={0.35} />
        <directionalLight position={[4, 5, 4]} intensity={0.95} color="#f8fafc" />
        <pointLight position={[-4, -2, 3]} intensity={1.1} color={config.accentColor} />
        <pointLight position={[3, -3, -2]} intensity={0.75} color="#7aa2ff" />

        <BiotechVialAssembly config={config} />

        <Sparkles
          count={config.particleDensity}
          scale={5.2}
          size={1.9}
          speed={0.35}
          opacity={0.55}
          color="#e2e8f0"
        />

        <Environment preset="studio" />

        <EffectComposer multisampling={0}>
          <Bloom
            mipmapBlur
            luminanceThreshold={0.9}
            intensity={config.bloomIntensity}
          />
          <Vignette eskil={false} offset={0.22} darkness={0.55} />
        </EffectComposer>
      </Canvas>
    </div>
  );
};
