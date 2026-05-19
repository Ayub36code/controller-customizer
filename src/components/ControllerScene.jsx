// src/components/ControllerScene.jsx
// ─────────────────────────────────────────────────────────────────────────────
// Three.js canvas with lighting, environment, and controller rendering.
//
// Architecture:
//   Canvas (R3F)
//     ├── Lighting (ambient + directional + rim)
//     ├── Environment (HDR preset or custom .hdr)
//     ├── OrbitControls (rotate / zoom / pan)
//     ├── Suspense
//     │     ├── LoadingFallback (spinning ring)
//     │     └── ProceduralController  ← swap for <GLTFController> when ready
//     └── AdaptiveDpr / AdaptiveEvents (performance scaling)
//
// Switching between ProceduralController and GLTFController:
//   - ProceduralController: built-in geometry, zero assets required, great for dev.
//   - GLTFController: loads real .glb files from /public/models/. See
//     GLTFController.jsx for setup instructions.
// ─────────────────────────────────────────────────────────────────────────────

import { Suspense, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import {
  OrbitControls,
  Environment,
  ContactShadows,
  AdaptiveDpr,
  AdaptiveEvents,
  Float,
  Grid,
} from '@react-three/drei';
import { useControllerStore, CONTROLLERS } from '../store/controllerStore';
import ProceduralController from './ProceduralController';
// import GLTFController from './GLTFController'; // ← uncomment for real models

// ─── Loading Fallback ─────────────────────────────────────────────────────────
function LoadingFallback() {
  return (
    <mesh rotation={[0, 0, 0]}>
      <torusGeometry args={[0.5, 0.05, 12, 60]} />
      <meshStandardMaterial color="#4f46e5" wireframe />
    </mesh>
  );
}

// ─── Lighting Setup ───────────────────────────────────────────────────────────
// Designed for a dark gaming-UI aesthetic.
function Lighting({ config }) {
  return (
    <>
      {/* Soft ambient fill */}
      <ambientLight intensity={0.15} color="#1a1a3e" />

      {/* Key light – top-front */}
      <directionalLight
        position={[2, 4, 3]}
        intensity={config.lightIntensity}
        color="#ffffff"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={0.5}
        shadow-camera-far={20}
        shadow-camera-left={-3}
        shadow-camera-right={3}
        shadow-camera-top={3}
        shadow-camera-bottom={-3}
        shadow-bias={-0.001}
      />

      {/* Rim light – top-back (creates edge separation) */}
      <directionalLight
        position={[-3, 2, -3]}
        intensity={config.lightIntensity * 0.4}
        color="#6070ff"
      />

      {/* Bottom fill to lift shadows slightly */}
      <pointLight position={[0, -2, 1]} intensity={0.2} color="#334155" />
    </>
  );
}

// ─── Scene Content (inside Canvas) ───────────────────────────────────────────
function SceneContent() {
  const { config, activeController } = useControllerStore();
  const isPS4 = activeController === 'ps4';

  return (
    <>
      <Lighting config={config} />

      {/* HDR environment for realistic reflections.
          Preset options: 'apartment'|'city'|'dawn'|'forest'|'lobby'|'night'|
          'park'|'studio'|'sunset'|'warehouse'
          Or swap with <Environment files="/your-custom.hdr" /> */}
      <Environment preset="city" environmentIntensity={config.envIntensity * 0.6} />

      {/* Subtle contact shadow on the "floor" */}
      <ContactShadows
        position={[0, -0.85, 0]}
        opacity={0.55}
        scale={3}
        blur={2.5}
        far={1.5}
        color="#000022"
      />

      {/* Controller with gentle float animation */}
      <Float
        speed={1.2}
        rotationIntensity={0.08}
        floatIntensity={0.12}
        floatingRange={[-0.04, 0.04]}
      >
        <Suspense fallback={<LoadingFallback />}>
          {/*
            SWAP HERE:
              Development (no assets): <ProceduralController isPS4={isPS4} />
              Production (with GLBs):  <GLTFController />
          */}
          <ProceduralController isPS4={isPS4} />
          {/* <GLTFController /> */}
        </Suspense>
      </Float>

      {/* Orbit controls – touch-friendly, limited vertical rotation */}
      <OrbitControls
        enablePan={false}
        enableZoom={true}
        enableRotate={true}
        minDistance={1.8}
        maxDistance={5}
        minPolarAngle={Math.PI * 0.2}
        maxPolarAngle={Math.PI * 0.75}
        target={[0, 0, 0]}
        dampingFactor={0.05}
        enableDamping
        touches={{
          ONE: 2,   // TOUCH.ROTATE
          TWO: 512, // TOUCH.DOLLY_PAN
        }}
      />

      {/* Performance auto-scaling */}
      <AdaptiveDpr pixelated />
      <AdaptiveEvents />
    </>
  );
}

// ─── Main Canvas Export ───────────────────────────────────────────────────────
export default function ControllerScene({ className = '' }) {
  return (
    <Canvas
      className={className}
      camera={{ position: [0, 0.2, 3.2], fov: 45, near: 0.1, far: 100 }}
      shadows
      gl={{
        antialias: true,
        alpha: true,             // transparent canvas background
        powerPreference: 'high-performance',
        outputColorSpace: 'srgb',
        toneMapping: 4,          // THREE.ACESFilmicToneMapping
        toneMappingExposure: 1.1,
      }}
      dpr={[1, 2]}               // pixel ratio: 1–2x (retina)
      style={{ background: 'transparent' }}
    >
      <SceneContent />
    </Canvas>
  );
}
