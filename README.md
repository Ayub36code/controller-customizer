# 🎮 Controller Lab — 3D Controller Customizer

A compact, embeddable React + Three.js component for real-time 3D controller
customization. Designed to live inside a responsive grid, not take over the
whole page.

---

## 📁 Project Structure

```
controller-customizer/
├── public/
│   └── models/               ← Drop your .glb files here (see §Assets)
│       ├── ps4_controller.glb
│       └── ps3_controller.glb
├── src/
│   ├── store/
│   │   └── controllerStore.js    State (Zustand): colors, skin, lighting, saves
│   ├── components/
│   │   ├── ControllerCustomizer.jsx  ← ROOT — import this in your app
│   │   ├── ControllerScene.jsx       R3F Canvas, lighting, OrbitControls
│   │   ├── ProceduralController.jsx  Built-in geometry (no assets needed)
│   │   ├── GLTFController.jsx        Real GLTF/GLB loader (needs assets)
│   │   └── CustomizationPanel.jsx    Sidebar UI (colors, skins, saves…)
│   ├── App.jsx               Demo page showing grid integration
│   ├── main.jsx              Entry point
│   └── index.css             Tailwind + range/colorpicker overrides
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
└── postcss.config.js
```

---

## 🚀 Quick Start

```bash
# 1. Install
npm install

# 2. Run dev server (works immediately with procedural controller)
npm run dev

# 3. Build for production
npm run build
```

Open http://localhost:5173

---

## 🧩 Integration — Adding to Your Website

The component is self-contained. Import it anywhere:

```jsx
import ControllerCustomizer from './components/ControllerCustomizer';

// Basic usage
<ControllerCustomizer />

// In a grid
<div className="grid grid-cols-3 gap-4">
  <ControllerCustomizer className="col-span-2" height="480px" />
  <YourSidebarWidget />
</div>

// Without the panel (viewer only)
<ControllerCustomizer showPanel={false} height="300px" />
```

### Props

| Prop        | Type    | Default  | Description                            |
|-------------|---------|----------|----------------------------------------|
| `className` | string  | `''`     | Tailwind / CSS classes on outer div    |
| `height`    | string  | `'520px'`| CSS height of the component            |
| `showPanel` | boolean | `true`   | Show/hide the customization sidebar    |

---

## 🎨 3D Model Assets

The component ships with a **procedural fallback** (zero assets needed) that
renders a stylized controller shape for development and testing.

### Getting Real GLTF/GLB Models

Free sources (no sign-up required):

| Source | Notes |
|--------|-------|
| [poly.pizza](https://poly.pizza) | CC0 licence, search "PS4 controller" |
| [Sketchfab](https://sketchfab.com) | Filter: downloadable + glTF |
| [quaternius.com](https://quaternius.com) | Free low-poly packs |
| [KhronosGroup samples](https://github.com/KhronosGroup/glTF-Sample-Models) | Reference models |

### Setting Up Real Models

1. Download `.glb` files and place them in `/public/models/`:
   ```
   public/models/ps4_controller.glb
   public/models/ps3_controller.glb
   ```

2. Inspect mesh names using the free online viewer:
   https://gltf-viewer.donmccurdy.com/

3. Update the `meshNames` map in `src/store/controllerStore.js`:
   ```js
   ps4: {
     meshNames: {
       body:     'Body',        // ← change to actual mesh names
       grips:    'Grips',
       lightbar: 'LightBar',
       touchpad: 'Touchpad',
       buttons:  ['Cross', 'Circle', 'Square', 'Triangle'],
       triggers: ['L1', 'L2', 'R1', 'R2'],
     }
   }
   ```

4. Switch from procedural to GLTF in `ControllerScene.jsx`:
   ```jsx
   // Replace:
   <ProceduralController isPS4={isPS4} />
   // With:
   <GLTFController />
   ```

5. Optionally pre-warm the cache at app start:
   ```js
   import { preloadControllers } from './components/GLTFController';
   preloadControllers(); // call once at startup
   ```

---

## 🏗 Architecture

### State (`controllerStore.js`)

All customization state lives in a single Zustand store. Any component can
read or write it without prop drilling:

```js
import { useControllerStore } from './store/controllerStore';

// Read
const { config, activeController } = useControllerStore();

// Write
const { setBodyColor, applySkin, setController } = useControllerStore();
setBodyColor('#ff0000');
applySkin('chrome');
setController('ps3');
```

The store is persisted to `localStorage` (saved designs only by default).
To also persist the last config, edit the `partialize` function in the store.

### Rendering Pipeline

```
ControllerCustomizer
└── ControllerScene (R3F Canvas)
    ├── Lighting (ambient + directional + rim)
    ├── Environment (HDR preset: "city")
    ├── ContactShadows
    ├── Float (gentle idle movement)
    │   └── Suspense
    │       └── ProceduralController | GLTFController
    └── OrbitControls (rotate/zoom/pan, touch-enabled)
```

### Material System

Each mesh gets a `THREE.MeshPhysicalMaterial` with dynamic props:

| Property          | Controlled by           |
|-------------------|-------------------------|
| `color`           | Body/grip/button color pickers |
| `roughness`       | Slider or skin preset   |
| `metalness`       | Slider or skin preset   |
| `clearcoat`       | Slider or skin preset   |
| `emissive`        | LED color picker        |
| `emissiveIntensity`| LED intensity slider   |
| `envMapIntensity` | Environment slider      |

### Skin Presets

Defined in `controllerStore.js` — add your own by extending `SKINS`:

```js
export const SKINS = {
  myCustomSkin: {
    name:      'My Skin',
    roughness:  0.3,
    metalness:  0.5,
    clearcoat:  0.8,
  },
  // ...
};
```

---

## 💾 Save / Load / Export

Users can:
- **Save** named designs (persisted in localStorage via Zustand persist)
- **Load** any saved design
- **Export** the current config as a `.json` file
- **Import** a previously exported `.json` file
- **Reset** to factory defaults

Saved designs survive page refresh. To clear all saves:
```js
localStorage.removeItem('controller-customizer-storage');
```

---

## ⚡ Performance

| Technique | Where |
|-----------|-------|
| `Suspense` + lazy GLTF loading | `ControllerScene.jsx` |
| `useGLTF.preload()` for instant model switching | `GLTFController.jsx` |
| `AdaptiveDpr` (scales pixel ratio under load) | `ControllerScene.jsx` |
| `AdaptiveEvents` (skips raycasting when idle) | `ControllerScene.jsx` |
| Manual chunk splitting (Three.js / R3F / Zustand) | `vite.config.js` |
| `useMemo` on material creation | `ProceduralController.jsx` |

---

## 📱 Mobile / Touch

- `OrbitControls` is configured with touch presets:
  - ONE finger → rotate
  - TWO fingers → pinch zoom / pan
- The panel collapses to zero-width (hidden) on narrow viewports.
- The Canvas uses `dpr={[1, 2]}` to cap at 2× on retina.

---

## 🔧 Customization Cheatsheet

| I want to…                        | File to edit                        |
|-----------------------------------|-------------------------------------|
| Add a new skin preset             | `store/controllerStore.js` → SKINS  |
| Add a new controller model        | `store/controllerStore.js` → CONTROLLERS |
| Change default colors             | `store/controllerStore.js` → DEFAULT_CONFIG |
| Change camera position / FOV      | `ControllerScene.jsx` → `<Canvas camera=…>` |
| Change HDR environment            | `ControllerScene.jsx` → `<Environment preset=…>` |
| Adjust orbit limits               | `ControllerScene.jsx` → `<OrbitControls>` |
| Change panel width                | `ControllerCustomizer.jsx` → `w-64` |
| Add a new UI control              | `CustomizationPanel.jsx`            |
| Change procedural shape           | `ProceduralController.jsx`          |
| Hook into state from outside      | `import { useControllerStore }`     |

---

## 📦 Key Dependencies

| Package | Purpose |
|---------|---------|
| `@react-three/fiber` | React renderer for Three.js |
| `@react-three/drei` | R3F helpers (OrbitControls, Environment, useGLTF…) |
| `three` | 3D engine |
| `zustand` | Lightweight state management |
| `react-colorful` | Performant color picker |
| `framer-motion` | UI animations (available for panel transitions) |

---

## 🪪 License

MIT — use freely in personal and commercial projects.
