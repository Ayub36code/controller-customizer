// src/store/controllerStore.js
// Central state management for the controller customizer.
// Uses Zustand for lightweight, reactive state without boilerplate.

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// ─── Skin definitions ────────────────────────────────────────────────────────
export const SKINS = {
  matte:   { name: 'Matte',   roughness: 0.95, metalness: 0.0, clearcoat: 0.0 },
  glossy:  { name: 'Glossy',  roughness: 0.05, metalness: 0.1, clearcoat: 1.0 },
  metallic:{ name: 'Metallic',roughness: 0.2,  metalness: 0.9, clearcoat: 0.3 },
  carbon:  { name: 'Carbon',  roughness: 0.6,  metalness: 0.4, clearcoat: 0.5 },
  camo:    { name: 'Camo',    roughness: 0.85, metalness: 0.0, clearcoat: 0.0 },
  chrome:  { name: 'Chrome',  roughness: 0.0,  metalness: 1.0, clearcoat: 1.0 },
};

// ─── Controller model configs ─────────────────────────────────────────────────
// Replace modelPath with actual GLTF/GLB paths once you have assets.
// Free sources: Sketchfab, poly.pizza, quaternius.com
export const CONTROLLERS = {
  ps4: {
    id: 'ps4',
    label: 'DualShock 4 (PS5)',
    modelPath: './public/ps5_controller.glb',   // ← swap your asset here
    // Mesh name mappings – inspect your GLB in gltf-viewer.donmccurdy.com
    // and update these to match the actual mesh names in your file.
    meshNames: {
      body:     'Body',
      touchpad: 'Touchpad',
      buttons:  ['Cross', 'Circle', 'Square', 'Triangle'],
      triggers: ['L1', 'L2', 'R1', 'R2'],
      lightbar: 'LightBar',
      grips:    'Grips',
    },
  },
  ps3: {
    id: 'ps3',
    label: 'DualShock 3 (PS4)',
    modelPath: './public/ps5_controller.glb',   // ← swap your asset here
    meshNames: {
      body:    'Body',
      buttons: ['Cross', 'Circle', 'Square', 'Triangle'],
      triggers:['L1', 'L2', 'R1', 'R2'],
      grips:   'Grips',
    },
  },
};

// ─── Default customization state ─────────────────────────────────────────────
const DEFAULT_CONFIG = {
  bodyColor:     '#1a1a2e',
  gripColor:     '#16213e',
  buttonColors: {
    cross:    '#4a90d9',
    circle:   '#e74c3c',
    square:   '#9b59b6',
    triangle: '#27ae60',
  },
  ledColor:      '#0066ff',
  skin:          'glossy',
  roughness:     0.05,
  metalness:     0.1,
  clearcoat:     1.0,
  envIntensity:  1.2,
  lightIntensity:1.5,
  emissiveIntensity: 0.8,
};

// ─── Store ────────────────────────────────────────────────────────────────────
export const useControllerStore = create(
  persist(
    (set, get) => ({
      // ── Model selection ──────────────────────────────────────────────────
      activeController: 'ps4',
      isTransitioning: false,

      setController: (id) => {
        set({ isTransitioning: true });
        setTimeout(() => {
          set({ activeController: id, isTransitioning: false });
        }, 400); // matches CSS transition duration
      },

      // ── Customization config ─────────────────────────────────────────────
      config: { ...DEFAULT_CONFIG },

      setBodyColor:   (color) => set(s => ({ config: { ...s.config, bodyColor: color } })),
      setGripColor:   (color) => set(s => ({ config: { ...s.config, gripColor: color } })),
      setLedColor:    (color) => set(s => ({ config: { ...s.config, ledColor: color } })),
      setButtonColor: (btn, color) =>
        set(s => ({
          config: {
            ...s.config,
            buttonColors: { ...s.config.buttonColors, [btn]: color },
          },
        })),

      // Apply a preset skin (updates roughness/metalness/clearcoat)
      applySkin: (skinKey) => {
        const skin = SKINS[skinKey];
        if (!skin) return;
        set(s => ({
          config: {
            ...s.config,
            skin: skinKey,
            roughness:  skin.roughness,
            metalness:  skin.metalness,
            clearcoat:  skin.clearcoat,
          },
        }));
      },

      setRoughness:         (v) => set(s => ({ config: { ...s.config, roughness: v } })),
      setMetalness:         (v) => set(s => ({ config: { ...s.config, metalness: v } })),
      setClearcoat:         (v) => set(s => ({ config: { ...s.config, clearcoat: v } })),
      setEnvIntensity:      (v) => set(s => ({ config: { ...s.config, envIntensity: v } })),
      setLightIntensity:    (v) => set(s => ({ config: { ...s.config, lightIntensity: v } })),
      setEmissiveIntensity: (v) => set(s => ({ config: { ...s.config, emissiveIntensity: v } })),

      // ── Save / Load / Export ─────────────────────────────────────────────
      savedDesigns: [],

      saveDesign: (name) => {
        const design = {
          id: Date.now(),
          name,
          controller: get().activeController,
          config: { ...get().config },
          savedAt: new Date().toISOString(),
        };
        set(s => ({ savedDesigns: [...s.savedDesigns, design] }));
        return design;
      },

      loadDesign: (id) => {
        const design = get().savedDesigns.find(d => d.id === id);
        if (!design) return;
        set({
          activeController: design.controller,
          config: { ...design.config },
        });
      },

      deleteDesign: (id) =>
        set(s => ({ savedDesigns: s.savedDesigns.filter(d => d.id !== id) })),

      exportConfig: () => {
        const data = {
          controller: get().activeController,
          config: get().config,
          exportedAt: new Date().toISOString(),
        };
        const blob = new Blob([JSON.stringify(data, null, 2)], {
          type: 'application/json',
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `controller-config-${Date.now()}.json`;
        a.click();
        URL.revokeObjectURL(url);
      },

      importConfig: (jsonString) => {
        try {
          const data = JSON.parse(jsonString);
          if (data.controller && data.config) {
            set({ activeController: data.controller, config: data.config });
            return true;
          }
        } catch {
          console.error('Invalid config JSON');
        }
        return false;
      },

      resetConfig: () => set({ config: { ...DEFAULT_CONFIG } }),
    }),
    {
      name: 'controller-customizer-storage', // localStorage key
      partialize: (state) => ({
        savedDesigns: state.savedDesigns,
        // Optionally persist last config:
        // config: state.config,
        // activeController: state.activeController,
      }),
    }
  )
);
