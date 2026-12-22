import React, { useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, MeshTransmissionMaterial, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { assetUrl } from '../lib/asset';

interface UnboxingScene3DProps {
  /** Ref holding normalized scroll progress 0..1 for 60fps zero-rerender updates */
  progressRef: React.MutableRefObject<number>;
  /** Static mode for prefers-reduced-motion or user toggle */
  staticMode?: boolean;
  /** Compact framing for mobile viewports (<768px) */
  isMobile?: boolean;
}

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Separated 3D SKU Assembly using official Botulax 100 textures:
 * 1. Closed white clinical Botulax 100 carton base
 * 2. Removable top lid
 * 3. Inner protective molded tray
 * 4. Borosilicate sterile glass vial with official Botulax 100 label & metallic silver cap
 * 5. Secondary precision reconstitution syringe
 */
const FlagshipUnboxingRig: React.FC<{
  progressRef: React.MutableRefObject<number>;
  staticMode: boolean;
  isMobile: boolean;
}> = ({ progressRef, staticMode, isMobile }) => {
  const { camera } = useThree();

  const rootRef = useRef<THREE.Group>(null);
  const boxGroupRef = useRef<THREE.Group>(null);
  const lidGroupRef = useRef<THREE.Group>(null);
  const trayRef = useRef<THREE.Group>(null);
  const vialGroupRef = useRef<THREE.Group>(null);
  const syringeGroupRef = useRef<THREE.Group>(null);

  const smoothProgress = useRef(staticMode ? 0.55 : 0);

  const [boxFrontTex, vialLabelTex] = useTexture([
    assetUrl('/products/botulax-box-face.png'),
    assetUrl('/products/botulax-vial-label.png'),
  ]);
  boxFrontTex.colorSpace = THREE.SRGBColorSpace;
  boxFrontTex.anisotropy = 8;
  vialLabelTex.colorSpace = THREE.SRGBColorSpace;
  vialLabelTex.anisotropy = 8;

  useFrame((state, delta) => {
    const targetP = staticMode ? 0.88 : clamp01(progressRef.current);
    // Semfio-like damped precision follow
    const damp = 1 - Math.exp(-7.5 * Math.min(delta, 0.05));
    smoothProgress.current = THREE.MathUtils.lerp(smoothProgress.current, targetP, damp);
    const p = smoothProgress.current;
    const t = state.clock.getElapsedTime();

    // Stage curves:
    // 0.00 - 0.20: Closed clinical box in petrol studio
    // 0.20 - 0.58: Layered unboxing (lid lifts, tray slides, vial + syringe emerge)
    // 0.58 - 1.00: Scene elevates & recedes cleanly to open space for OEM + Portfolio split
    const lidLift = smoothstep(0.14, 0.44, p);
    const boxShift = smoothstep(0.18, 0.56, p);
    const vialEmerge = smoothstep(0.20, 0.58, p);
    const openStage = smoothstep(0.58, 0.96, p);

    // Calm studio camera choreography
    const baseCamZ = isMobile ? 7.4 : 6.0;
    const camX = THREE.MathUtils.lerp(0.55, 0.0, openStage);
    const camY = THREE.MathUtils.lerp(0.35, 0.65, lidLift) - openStage * 0.25;
    const camZ = THREE.MathUtils.lerp(baseCamZ, baseCamZ - 0.35, vialEmerge) + openStage * 2.15;
    camera.position.set(camX, camY, camZ);
    camera.lookAt(0, THREE.MathUtils.lerp(-0.05, -0.35, openStage), 0);

    // Whole rig gently rises & scales down cleanly without clipping at the top edge
    if (rootRef.current) {
      const idleRot = staticMode ? 0 : Math.sin(t * 0.35) * 0.028;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(-0.32, 0.04, openStage) + idleRot;
      rootRef.current.position.x = THREE.MathUtils.lerp(isMobile ? 0 : 1.05, 0, openStage);
      rootRef.current.position.y = THREE.MathUtils.lerp(-0.08, 0.48, openStage);
      const baseScale = isMobile ? 0.8 : 1.0;
      rootRef.current.scale.setScalar(baseScale * THREE.MathUtils.lerp(1, 0.62, openStage));
    }

    // 1. Carton Box Base: starts centered, slides cleanly to left-back to frame vial
    if (boxGroupRef.current) {
      boxGroupRef.current.position.x = THREE.MathUtils.lerp(0, -1.25, boxShift);
      boxGroupRef.current.position.z = THREE.MathUtils.lerp(0, -0.55, boxShift);
      boxGroupRef.current.position.y = -0.1;
      boxGroupRef.current.rotation.y = THREE.MathUtils.lerp(0.15, 0.34, boxShift);
    }

    // 2. Top Lid / Cap of Carton: starts sealed flush, lifts up & drifts gently behind
    if (lidGroupRef.current) {
      lidGroupRef.current.position.y = THREE.MathUtils.lerp(1.13, 2.25, lidLift) - openStage * 0.3;
      lidGroupRef.current.position.z = THREE.MathUtils.lerp(0, -0.8, lidLift);
      lidGroupRef.current.rotation.x = THREE.MathUtils.lerp(0, -0.28, lidLift);
      lidGroupRef.current.scale.setScalar(THREE.MathUtils.lerp(1, 0.9, openStage));
    }

    // 3. Inner Clinical Tray: emerges slightly forward from box
    if (trayRef.current) {
      trayRef.current.position.x = THREE.MathUtils.lerp(0, -0.35, boxShift);
      trayRef.current.position.y = THREE.MathUtils.lerp(-0.35, -0.92, vialEmerge);
      trayRef.current.position.z = THREE.MathUtils.lerp(0, 0.15, vialEmerge);
      trayRef.current.scale.setScalar(THREE.MathUtils.lerp(0.82, 1, vialEmerge));
    }

    // 4. Flagship Borosilicate Vial: hidden inside closed box -> rises & takes hero center
    if (vialGroupRef.current) {
      vialGroupRef.current.position.x = THREE.MathUtils.lerp(0, 0.35, vialEmerge);
      vialGroupRef.current.position.y = THREE.MathUtils.lerp(-0.28, -0.18, vialEmerge);
      vialGroupRef.current.position.z = THREE.MathUtils.lerp(-0.08, 0.55, vialEmerge);
      vialGroupRef.current.scale.setScalar(THREE.MathUtils.lerp(0.58, 1.05, vialEmerge));
      vialGroupRef.current.rotation.y =
        THREE.MathUtils.lerp(-0.6, 0.25, vialEmerge) + (staticMode ? 0 : t * 0.14);
    }

    // 5. Companion Precision Syringe: reveals on right side in Act 2 -> settles cleanly in Act 3
    if (syringeGroupRef.current) {
      syringeGroupRef.current.position.x = THREE.MathUtils.lerp(0.1, 1.48, vialEmerge);
      syringeGroupRef.current.position.y = THREE.MathUtils.lerp(-0.45, -0.15, vialEmerge);
      syringeGroupRef.current.position.z = THREE.MathUtils.lerp(-0.15, 0.18, vialEmerge);
      syringeGroupRef.current.rotation.z = THREE.MathUtils.lerp(0.05, -0.16, vialEmerge);
      syringeGroupRef.current.scale.setScalar(THREE.MathUtils.lerp(0.01, 0.96, smoothstep(0.32, 0.72, p)));
    }
  });

  return (
    <group ref={rootRef} position={[isMobile ? 0 : 0.75, -0.05, 0]} scale={isMobile ? 0.82 : 1}>
      {/* 1. OFFICIAL WHITE BOTULAX 100 CARTON BASE + 2. DETACHABLE LID */}
      <group ref={boxGroupRef}>
        {/* Main rigid cool-white pharmaceutical carton body */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.48, 2.22, 0.88]} />
          <meshStandardMaterial color="#EFF3F6" roughness={0.5} metalness={0.04} />
        </mesh>

        {/* Official Botulax 100 Front Face Texture */}
        <mesh position={[0, 0, 0.443]}>
          <planeGeometry args={[1.44, 2.18]} />
          <meshStandardMaterial map={boxFrontTex} roughness={0.44} metalness={0.02} />
        </mesh>

        {/* Clean side panel */}
        <mesh position={[0.742, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[0.84, 2.18]} />
          <meshStandardMaterial color="#E2E9EE" roughness={0.52} metalness={0.04} />
        </mesh>

        {/* 2. Detachable Top Lid (Matches white Botulax carton crease) */}
        <group ref={lidGroupRef} position={[0, 1.15, 0]}>
          <mesh castShadow>
            <boxGeometry args={[1.51, 0.2, 0.91]} />
            <meshStandardMaterial color="#E9EFF3" roughness={0.46} metalness={0.05} />
          </mesh>
        </group>
      </group>

      {/* 3. MOLDED INNER CLINICAL TRAY */}
      <group ref={trayRef}>
        <mesh receiveShadow>
          <boxGeometry args={[1.38, 0.14, 0.84]} />
          <meshStandardMaterial color="#25343D" roughness={0.55} metalness={0.12} />
        </mesh>
      </group>

      {/* 4. OFFICIAL BOROSILICATE GLASS VIAL (BOTULAX 100U) */}
      <group ref={vialGroupRef}>
        {/* Outer borosilicate glass cylinder */}
        <mesh position={[0, -0.05, 0]} castShadow>
          <cylinderGeometry args={[0.46, 0.46, 1.48, 48]} />
          <MeshTransmissionMaterial
            backside
            samples={4}
            thickness={0.26}
            chromaticAberration={0.015}
            ior={1.48}
            roughness={0.07}
            color="#f2f6fa"
          />
        </mesh>

        {/* Lyophilized white powder base */}
        <mesh position={[0, -0.56, 0]}>
          <cylinderGeometry args={[0.41, 0.41, 0.36, 36]} />
          <meshStandardMaterial color="#F5F8FA" roughness={0.68} metalness={0.02} />
        </mesh>

        {/* Dark rubber stopper visible inside neck (authentic to Botulax photo) */}
        <mesh position={[0, 0.72, 0]}>
          <cylinderGeometry args={[0.21, 0.21, 0.22, 32]} />
          <meshStandardMaterial color="#222831" roughness={0.7} metalness={0.08} />
        </mesh>

        {/* Official Botulax 100 Vial Label */}
        <mesh position={[0, -0.1, 0]}>
          <cylinderGeometry args={[0.466, 0.466, 0.82, 48, 1, true, -Math.PI * 0.55, Math.PI * 1.1]} />
          <meshStandardMaterial map={vialLabelTex} roughness={0.42} metalness={0.02} />
        </mesh>

        {/* Vial shoulder */}
        <mesh position={[0, 0.76, 0]}>
          <cylinderGeometry args={[0.24, 0.45, 0.16, 40]} />
          <meshPhysicalMaterial
            color="#eaf0f6"
            roughness={0.1}
            metalness={0.08}
            transmission={0.78}
            thickness={0.16}
          />
        </mesh>

        {/* Authentic Metallic Silver/Grey Flip-Off Cap & Crimp Collar */}
        <mesh position={[0, 0.94, 0]}>
          <cylinderGeometry args={[0.29, 0.28, 0.22, 40]} />
          <meshStandardMaterial color="#CBD3DC" metalness={0.86} roughness={0.24} />
        </mesh>
        <mesh position={[0, 1.08, 0]}>
          <cylinderGeometry args={[0.31, 0.3, 0.08, 40]} />
          <meshStandardMaterial color="#DCE3EA" metalness={0.62} roughness={0.28} />
        </mesh>
      </group>

      {/* 5. COMPANION CLINICAL SYRINGE */}
      <group ref={syringeGroupRef}>
        {/* Transparent syringe barrel */}
        <mesh position={[0, 0.05, 0]} castShadow>
          <cylinderGeometry args={[0.14, 0.14, 1.48, 32]} />
          <meshPhysicalMaterial
            color="#eef4fc"
            roughness={0.1}
            metalness={0.05}
            transmission={0.82}
            thickness={0.14}
          />
        </mesh>
        {/* Clear saline / serum column */}
        <mesh position={[0, -0.15, 0]}>
          <cylinderGeometry args={[0.115, 0.115, 0.92, 24]} />
          <meshStandardMaterial color="#CBD8EC" transparent opacity={0.55} roughness={0.2} />
        </mesh>
        {/* Plunger rod */}
        <mesh position={[0, 0.92, 0]}>
          <cylinderGeometry args={[0.045, 0.045, 0.65, 20]} />
          <meshStandardMaterial color="#DCE3EE" metalness={0.45} roughness={0.3} />
        </mesh>
        {/* Thumb rest */}
        <mesh position={[0, 1.26, 0]}>
          <cylinderGeometry args={[0.22, 0.22, 0.05, 28]} />
          <meshStandardMaterial color="#14B8A6" roughness={0.3} metalness={0.2} />
        </mesh>
        {/* Finger flange */}
        <mesh position={[0, 0.78, 0]}>
          <boxGeometry args={[0.48, 0.05, 0.24]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.28} metalness={0.25} />
        </mesh>
        {/* Luer lock tip */}
        <mesh position={[0, -0.78, 0]}>
          <cylinderGeometry args={[0.06, 0.09, 0.18, 24]} />
          <meshStandardMaterial color="#9AA3B5" metalness={0.85} roughness={0.22} />
        </mesh>
      </group>

      {/* REAL SOFT STUDIO CONTACT SHADOW ON FLOOR */}
      <ContactShadows
        position={[0, -1.24, 0]}
        opacity={0.62}
        scale={9.5}
        blur={2.4}
        far={3.6}
        color="#0C2530"
      />
    </group>
  );
};

export const UnboxingScene3D: React.FC<UnboxingScene3DProps> = ({
  progressRef,
  staticMode = false,
  isMobile = false,
}) => {
  const [webglReady, setWebglReady] = useState(true);

  if (!webglReady) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-obsidian-950">
        <img
          src={assetUrl('/categories/botulinum.jpg')}
          alt="OperaBio Flagship SKU"
          className="h-full w-full object-cover opacity-80"
        />
      </div>
    );
  }

  return (
    <div className="h-full w-full">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0.65, 0.45, isMobile ? 7.6 : 6.1], fov: 35 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', () => setWebglReady(false));
        }}
      >
        {/* Cool Soft Biotech Studio Lighting (Petrol + Cool White, minimal glare) */}
        <ambientLight intensity={0.5} color="#e8f2f5" />
        <directionalLight
          position={[4.5, 7, 5]}
          intensity={1.2}
          color="#f4f8fa"
          castShadow
          shadow-mapSize={[1024, 1024]}
        />
        <directionalLight position={[-5, 3, -3]} intensity={0.75} color="#76b5c5" />
        <pointLight position={[2, -1.2, 3]} intensity={0.28} color="#589EB0" />

        <FlagshipUnboxingRig
          progressRef={progressRef}
          staticMode={staticMode}
          isMobile={isMobile}
        />

        <Environment preset="studio" environmentIntensity={0.7} />
      </Canvas>
    </div>
  );
};
