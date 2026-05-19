// src/components/GLTFController.jsx
// ─────────────────────────────────────────────────────────────────────────────
// Loads an actual GLTF/GLB controller model and applies dynamic materials.
//
// HOW TO USE:
//   1. Obtain free or purchased GLTF/GLB models:
//      • poly.pizza  (free, CC0)  → search "PS4 controller" / "PS3 controller"
//      • Sketchfab   (free tier)  → filter by "downloadable" + "glTF"
//      • quaternius.com           → free low-poly game assets
//
//   2. Drop your .glb files into:  /public/models/
//      Expected names (or update CONTROLLERS in controllerStore.js):
//        /public/models/ps4_controller.glb
//        /public/models/ps3_controller.glb
//
//   3. Open the model at https://gltf-viewer.donmccurdy.com/ to inspect
//      mesh/node names, then update the meshNames map in controllerStore.js
//      to match the actual names in your file.
//
//   4. In ControllerScene.jsx, swap <ProceduralController> for <GLTFController>
//      to use real models instead of the procedural fallback.
//
// This component:
//   • Uses useGLTF (Drei) with Suspense for lazy loading + caching.
//   • Traverses the scene graph and replaces materials on matched meshes.
//   • Applies body color, grip color, LED emissive, button colors dynamically.
//   • Plays built-in animations if the model has any (via useAnimations).
// ─────────────────────────────────────────────────────────────────────────────

import { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF, useAnimations } from '@react-three/drei';
import * as THREE from 'three';
import { useControllerStore, CONTROLLERS } from '../store/controllerStore';

export default function GLTFController() {
  const groupRef = useRef();
  const { activeController, config, isTransitioning } = useControllerStore();
  const controllerDef = CONTROLLERS[activeController];

  // ── Load GLTF (cached by useGLTF) ──────────────────────────────────────────
  const { scene, animations } = useGLTF(controllerDef.modelPath);
  const { actions } = useAnimations(animations, groupRef);

  // Play first animation if available (e.g., idle float)
  useEffect(() => {
    const firstAction = Object.values(actions)[0];
    if (firstAction) {
      firstAction.reset().fadeIn(0.5).play();
      return () => firstAction.fadeOut(0.5);
    }
  }, [actions, activeController]);

  // ── Apply materials whenever config or model changes ────────────────────────
  useEffect(() => {
    if (!scene) return;
    const { meshNames } = controllerDef;

    scene.traverse((child) => {
      if (!child.isMesh) return;

      const name = child.name;

      // Shared physical props
      const sharedProps = {
        roughness:     config.roughness,
        metalness:     config.metalness,
        clearcoat:     config.clearcoat,
        envMapIntensity: config.envIntensity,
      };

      // ── Body ──────────────────────────────────────────────────────────────
      if (name === meshNames.body) {
        child.material = new THREE.MeshPhysicalMaterial({
          ...sharedProps,
          color: new THREE.Color(config.bodyColor),
        });
        child.castShadow = true;
        child.receiveShadow = true;
        return;
      }

      // ── Grips ──────────────────────────────────────────────────────────────
      if (name === meshNames.grips) {
        child.material = new THREE.MeshPhysicalMaterial({
          ...sharedProps,
          color: new THREE.Color(config.gripColor),
        });
        return;
      }

      // ── Light Bar (PS4) ────────────────────────────────────────────────────
      if (name === meshNames.lightbar) {
        child.material = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color(config.ledColor),
          emissive: new THREE.Color(config.ledColor),
          emissiveIntensity: config.emissiveIntensity,
          roughness: 0.1,
          metalness: 0.2,
          transparent: true,
          opacity: 0.9,
        });
        return;
      }

      // ── Touchpad (PS4) ─────────────────────────────────────────────────────
      if (name === meshNames.touchpad) {
        child.material = new THREE.MeshPhysicalMaterial({
          color: '#1a1a2e',
          roughness: 0.95,
          metalness: 0.0,
        });
        return;
      }

      // ── Face Buttons ───────────────────────────────────────────────────────
      const buttonMap = {
        Cross:    config.buttonColors.cross,
        Circle:   config.buttonColors.circle,
        Square:   config.buttonColors.square,
        Triangle: config.buttonColors.triangle,
      };
      if (meshNames.buttons.includes(name) && buttonMap[name]) {
        child.material = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color(buttonMap[name]),
          emissive: new THREE.Color(buttonMap[name]),
          emissiveIntensity: 0.15,
          roughness: 0.3,
          metalness: 0.1,
        });
        return;
      }
    });
  }, [scene, config, controllerDef]);

  // ── Idle rotation (overridden by animations if present) ────────────────────
  useFrame(({ clock }) => {
    if (!groupRef.current || Object.keys(actions).length > 0) return;
    groupRef.current.rotation.y = Math.sin(clock.elapsedTime * 0.3) * 0.12;
    groupRef.current.rotation.x = Math.sin(clock.elapsedTime * 0.2) * 0.04 - 0.05;
  });

  // Scale-in transition
  const scale = isTransitioning ? 0 : 1;

  return (
    <group
      ref={groupRef}
      scale={[scale, scale, scale]}
    >
      <primitive object={scene} />

      {/* Dynamic LED point light */}
      {controllerDef.meshNames.lightbar && (
        <pointLight
          position={[0, 0.1, -0.3]}
          color={config.ledColor}
          intensity={config.lightIntensity * config.emissiveIntensity * 0.5}
          distance={2}
        />
      )}
    </group>
  );
}

// Pre-warm the GLTF cache for both controllers so switching is instant.
// Call this at app startup or inside a useEffect in your root component.
export function preloadControllers() {
  Object.values(CONTROLLERS).forEach(({ modelPath }) => {
    useGLTF.preload(modelPath);
  });
}
