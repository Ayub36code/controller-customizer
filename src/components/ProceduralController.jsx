// src/components/ProceduralController.jsx
// ─────────────────────────────────────────────────────────────────────────────
// Renders a stylized procedural controller shape using Three.js primitives.
// This is the FALLBACK / DEMO renderer used when you don't have actual GLTF
// assets. Once you obtain .glb files (see GLTFController.jsx), swap this out.
//
// Shape breakdown:
//   • Body     – rounded box (main chassis)
//   • Grips    – two tapered cylinders hanging below
//   • Buttons  – 4 small spheres (cross / circle / square / triangle)
//   • D-pad    – flat plus shape from two boxes
//   • Triggers – flat boxes above grips
//   • Thumbsticks – cylinders with sphere tops
//   • Light bar  – thin emissive strip (PS4 only)
//   • Touchpad   – flat rounded rectangle (PS4 only)
// ─────────────────────────────────────────────────────────────────────────────

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Cylinder, Sphere } from '@react-three/drei';
import * as THREE from 'three';
import { useControllerStore } from '../store/controllerStore';

// Helper: create a MeshStandardMaterial with physical props from store config
function useBodyMaterial(color, config, emissive = '#000000', emissiveIntensity = 0) {
  return useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(color),
        roughness: config.roughness,
        metalness: config.metalness,
        clearcoat: config.clearcoat,
        clearcoatRoughness: 0.1,
        emissive: new THREE.Color(emissive),
        emissiveIntensity,
        envMapIntensity: config.envIntensity,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      color,
      config.roughness,
      config.metalness,
      config.clearcoat,
      config.envIntensity,
      emissive,
      emissiveIntensity,
    ]
  );
}

// ─── Face Buttons ────────────────────────────────────────────────────────────
function FaceButtons({ config, isPS4 }) {
  const positions = [
    { key: 'cross',    pos: [0.58, 0.22, 0.18],  color: config.buttonColors.cross    },
    { key: 'circle',   pos: [0.73, 0.36, 0.18],  color: config.buttonColors.circle   },
    { key: 'square',   pos: [0.43, 0.36, 0.18],  color: config.buttonColors.square   },
    { key: 'triangle', pos: [0.58, 0.50, 0.18],  color: config.buttonColors.triangle },
  ];

  return (
    <group>
      {positions.map(({ key, pos, color }) => (
        <mesh key={key} position={pos} castShadow>
          <sphereGeometry args={[0.06, 16, 16]} />
          <meshPhysicalMaterial
            color={color}
            roughness={0.3}
            metalness={0.1}
            emissive={color}
            emissiveIntensity={0.15}
          />
        </mesh>
      ))}
    </group>
  );
}

// ─── Thumbstick ──────────────────────────────────────────────────────────────
function Thumbstick({ position, color }) {
  return (
    <group position={position}>
      <mesh castShadow>
        <cylinderGeometry args={[0.1, 0.12, 0.08, 20]} />
        <meshPhysicalMaterial color={color} roughness={0.8} metalness={0.05} />
      </mesh>
      <mesh position={[0, 0.06, 0]} castShadow>
        <sphereGeometry args={[0.1, 20, 20]} />
        <meshPhysicalMaterial color={color} roughness={0.9} metalness={0.02} />
      </mesh>
    </group>
  );
}

// ─── D-Pad ───────────────────────────────────────────────────────────────────
function DPad({ position, color }) {
  return (
    <group position={position}>
      <mesh castShadow>
        <boxGeometry args={[0.28, 0.08, 0.06]} />
        <meshPhysicalMaterial color={color} roughness={0.7} metalness={0.1} />
      </mesh>
      <mesh castShadow>
        <boxGeometry args={[0.08, 0.28, 0.06]} />
        <meshPhysicalMaterial color={color} roughness={0.7} metalness={0.1} />
      </mesh>
    </group>
  );
}

// ─── Trigger ─────────────────────────────────────────────────────────────────
function Trigger({ position, rotation, color }) {
  return (
    <mesh position={position} rotation={rotation} castShadow>
      <boxGeometry args={[0.22, 0.07, 0.14]} />
      <meshPhysicalMaterial color={color} roughness={0.6} metalness={0.05} />
    </mesh>
  );
}

// ─── Light Bar (PS4) ─────────────────────────────────────────────────────────
function LightBar({ color, intensity }) {
  return (
    <mesh position={[0, 0.07, -0.21]}>
      <boxGeometry args={[0.55, 0.04, 0.02]} />
      <meshPhysicalMaterial
        color={color}
        emissive={color}
        emissiveIntensity={intensity}
        roughness={0.1}
        metalness={0.2}
        transparent
        opacity={0.9}
      />
    </mesh>
  );
}

// ─── Touchpad (PS4) ──────────────────────────────────────────────────────────
function Touchpad({ config }) {
  const mat = useBodyMaterial(
    '#2a2a3e',
    { ...config, roughness: 0.9, metalness: 0.0, clearcoat: 0 },
  );
  return (
    <mesh position={[0, 0.3, 0.18]} receiveShadow>
      <boxGeometry args={[0.42, 0.26, 0.025]} />
      <primitive object={mat} attach="material" />
    </mesh>
  );
}

// ─── Main Controller ─────────────────────────────────────────────────────────
export default function ProceduralController({ isPS4 = true }) {
  const groupRef = useRef();
  const { config, isTransitioning } = useControllerStore();

  // Subtle idle rotation
  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y = Math.sin(clock.elapsedTime * 0.3) * 0.12;
    groupRef.current.rotation.x = Math.sin(clock.elapsedTime * 0.2) * 0.04 - 0.05;
  });

  const bodyMat  = useBodyMaterial(config.bodyColor, config);
  const gripMat  = useBodyMaterial(config.gripColor, config);
  const darkMat  = useBodyMaterial('#111111', { ...config, roughness: 0.8, metalness: 0 });

  // PS4 grips are longer/different shape from PS3
  const gripY    = isPS4 ? -0.52 : -0.46;
  const gripH    = isPS4 ? 0.38  : 0.32;

  return (
    <group
      ref={groupRef}
      scale={isTransitioning ? 0 : 1}
      style={{ transition: 'transform 0.4s cubic-bezier(0.34,1.56,0.64,1)' }}
    >
      {/* ── Body ── */}
      <RoundedBox args={[1.6, 0.72, 0.42]} radius={0.12} smoothness={6} castShadow receiveShadow>
        <primitive object={bodyMat} attach="material" />
      </RoundedBox>

      {/* ── Left Grip ── */}
      <mesh position={[-0.46, gripY, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.19, gripH, 20, 1, false]} />
        <primitive object={gripMat} attach="material" />
      </mesh>

      {/* ── Right Grip ── */}
      <mesh position={[0.46, gripY, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.19, gripH, 20, 1, false]} />
        <primitive object={gripMat} attach="material" />
      </mesh>

      {/* ── Face Buttons ── */}
      <FaceButtons config={config} isPS4={isPS4} />

      {/* ── Left Thumbstick ── */}
      <Thumbstick
        position={isPS4 ? [-0.38, -0.05, 0.18] : [-0.22, 0.08, 0.18]}
        color="#222222"
      />

      {/* ── Right Thumbstick ── */}
      <Thumbstick
        position={isPS4 ? [0.2, -0.18, 0.18] : [0.38, -0.05, 0.18]}
        color="#222222"
      />

      {/* ── D-Pad ── */}
      <DPad
        position={isPS4 ? [-0.55, 0.06, 0.18] : [-0.52, -0.04, 0.18]}
        color="#1a1a1a"
      />

      {/* ── L1 / R1 Shoulder ── */}
      <Trigger position={[-0.6, 0.32, 0.05]}  rotation={[0.3, 0, 0.1]}  color={config.gripColor} />
      <Trigger position={[0.6, 0.32, 0.05]}   rotation={[0.3, 0, -0.1]} color={config.gripColor} />

      {/* ── L2 / R2 Trigger ── */}
      <Trigger position={[-0.6, 0.42, -0.08]} rotation={[0.6, 0, 0.1]}  color={config.gripColor} />
      <Trigger position={[0.6, 0.42, -0.08]}  rotation={[0.6, 0, -0.1]} color={config.gripColor} />

      {/* ── PS4 exclusive: Touchpad + Light Bar ── */}
      {isPS4 && (
        <>
          <Touchpad config={config} />
          <LightBar color={config.ledColor} intensity={config.emissiveIntensity} />
          {/* Point light from lightbar */}
          <pointLight
            position={[0, 0.07, -0.2]}
            color={config.ledColor}
            intensity={config.lightIntensity * config.emissiveIntensity * 0.4}
            distance={1.5}
          />
        </>
      )}

      {/* ── Center Logo area ── */}
      <mesh position={[0, 0.14, 0.2]} castShadow>
        <sphereGeometry args={[0.07, 16, 16]} />
        <meshPhysicalMaterial
          color="#cccccc"
          roughness={0.1}
          metalness={0.8}
          emissive={isPS4 ? config.ledColor : '#000000'}
          emissiveIntensity={0.2}
        />
      </mesh>

      {/* ── Options / Share buttons (PS4) ── */}
      {isPS4 && (
        <>
          <mesh position={[-0.18, 0.2, 0.2]}>
            <boxGeometry args={[0.1, 0.04, 0.03]} />
            <primitive object={darkMat} attach="material" />
          </mesh>
          <mesh position={[0.18, 0.2, 0.2]}>
            <boxGeometry args={[0.1, 0.04, 0.03]} />
            <primitive object={darkMat} attach="material" />
          </mesh>
        </>
      )}
    </group>
  );
}
