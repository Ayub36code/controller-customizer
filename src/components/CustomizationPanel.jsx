// src/components/CustomizationPanel.jsx
// ─────────────────────────────────────────────────────────────────────────────
// The sidebar / panel UI with all customization controls.
// Uses react-colorful for inline color pickers.
// Communicates entirely through the Zustand store.
// ─────────────────────────────────────────────────────────────────────────────

import { useState, useRef } from 'react';
import { HexColorPicker } from 'react-colorful';
import { useControllerStore, SKINS, CONTROLLERS } from '../store/controllerStore';

// ─── Reusable primitives ──────────────────────────────────────────────────────

function SectionTitle({ children }) {
  return (
    <h3 className="text-xs font-semibold tracking-[0.15em] uppercase text-slate-400 mb-2">
      {children}
    </h3>
  );
}

// Inline color swatch + popover picker
function ColorSwatch({ label, color, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef();

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2 w-full group"
        aria-label={`Pick ${label} color`}
      >
        <div
          className="w-7 h-7 rounded-md border border-white/10 shadow-inner flex-shrink-0 transition-transform group-hover:scale-110"
          style={{ background: color }}
        />
        <span className="text-xs text-slate-300 truncate">{label}</span>
        <span className="ml-auto text-xs text-slate-500 font-mono">{color}</span>
      </button>
      {open && (
        <div
          ref={ref}
          className="absolute z-50 left-0 mt-2 p-3 bg-slate-900 border border-white/10 rounded-xl shadow-2xl"
          style={{ minWidth: 220 }}
        >
          <HexColorPicker color={color} onChange={onChange} style={{ width: '100%' }} />
          <div className="mt-2 flex items-center gap-2">
            <span className="text-xs text-slate-400 font-mono">{color}</span>
            <button
              onClick={() => setOpen(false)}
              className="ml-auto text-xs text-indigo-400 hover:text-indigo-300"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// Slider control
function Slider({ label, value, min = 0, max = 1, step = 0.01, onChange, unit = '' }) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="space-y-1">
      <div className="flex justify-between items-center">
        <span className="text-xs text-slate-400">{label}</span>
        <span className="text-xs font-mono text-slate-300">
          {Number(value).toFixed(2)}{unit}
        </span>
      </div>
      <div className="relative h-2">
        <div className="absolute inset-0 rounded-full bg-white/10" />
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-indigo-500"
          style={{ width: `${pct}%` }}
        />
        <input
          type="range"
          min={min} max={max} step={step}
          value={value}
          onChange={e => onChange(parseFloat(e.target.value))}
          className="absolute inset-0 w-full opacity-0 cursor-pointer h-2"
        />
      </div>
    </div>
  );
}

// ─── Panel sections ───────────────────────────────────────────────────────────

function ModelSelector() {
  const { activeController, setController } = useControllerStore();
  return (
    <div className="space-y-2">
      <SectionTitle>Controller Model</SectionTitle>
      <div className="grid grid-cols-2 gap-2">
        {Object.values(CONTROLLERS).map(({ id, label }) => (
          <button
            key={id}
            onClick={() => setController(id)}
            className={`
              py-2 px-3 rounded-lg text-xs font-medium transition-all duration-200
              ${activeController === id
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30'
                : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-slate-200'
              }
            `}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

function ColorsSection() {
  const {
    config,
    setBodyColor, setGripColor, setLedColor, setButtonColor,
    activeController,
  } = useControllerStore();
  const isPS4 = activeController === 'ps4';

  return (
    <div className="space-y-3">
      <SectionTitle>Colors</SectionTitle>
      <ColorSwatch label="Body"  color={config.bodyColor} onChange={setBodyColor} />
      <ColorSwatch label="Grips" color={config.gripColor} onChange={setGripColor} />
      {isPS4 && (
        <ColorSwatch label="LED Light Bar" color={config.ledColor} onChange={setLedColor} />
      )}
    </div>
  );
}

function ButtonsSection() {
  const { config, setButtonColor } = useControllerStore();
  const buttons = [
    { key: 'cross',    label: '✕ Cross'    },
    { key: 'circle',   label: '○ Circle'   },
    { key: 'square',   label: '□ Square'   },
    { key: 'triangle', label: '△ Triangle' },
  ];
  return (
    <div className="space-y-3">
      <SectionTitle>Face Buttons</SectionTitle>
      {buttons.map(({ key, label }) => (
        <ColorSwatch
          key={key}
          label={label}
          color={config.buttonColors[key]}
          onChange={(c) => setButtonColor(key, c)}
        />
      ))}
    </div>
  );
}

function SkinsSection() {
  const { config, applySkin } = useControllerStore();
  return (
    <div className="space-y-2">
      <SectionTitle>Surface Finish</SectionTitle>
      <div className="grid grid-cols-3 gap-1.5">
        {Object.entries(SKINS).map(([key, skin]) => (
          <button
            key={key}
            onClick={() => applySkin(key)}
            className={`
              py-1.5 px-2 rounded-lg text-xs transition-all duration-150
              ${config.skin === key
                ? 'bg-indigo-600 text-white ring-1 ring-indigo-400'
                : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-slate-300'
              }
            `}
          >
            {skin.name}
          </button>
        ))}
      </div>
    </div>
  );
}

function MaterialSection() {
  const {
    config,
    setRoughness, setMetalness, setClearcoat,
  } = useControllerStore();
  return (
    <div className="space-y-3">
      <SectionTitle>Material Fine-tuning</SectionTitle>
      <Slider label="Roughness"  value={config.roughness} onChange={setRoughness} />
      <Slider label="Metalness"  value={config.metalness} onChange={setMetalness} />
      <Slider label="Clearcoat"  value={config.clearcoat} onChange={setClearcoat} />
    </div>
  );
}

function LightingSection() {
  const {
    config,
    setEnvIntensity, setLightIntensity, setEmissiveIntensity,
  } = useControllerStore();
  return (
    <div className="space-y-3">
      <SectionTitle>Lighting</SectionTitle>
      <Slider label="Environment"   value={config.envIntensity}      max={3} onChange={setEnvIntensity} />
      <Slider label="Key Light"     value={config.lightIntensity}    max={4} onChange={setLightIntensity} />
      <Slider label="LED Intensity" value={config.emissiveIntensity} max={3} onChange={setEmissiveIntensity} />
    </div>
  );
}

function SaveLoadSection() {
  const {
    savedDesigns, saveDesign, loadDesign, deleteDesign,
    exportConfig, importConfig, resetConfig,
  } = useControllerStore();
  const [saveName, setSaveName] = useState('');
  const fileRef = useRef();

  const handleSave = () => {
    const name = saveName.trim() || `Design ${savedDesigns.length + 1}`;
    saveDesign(name);
    setSaveName('');
  };

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => importConfig(ev.target.result);
    reader.readAsText(file);
  };

  return (
    <div className="space-y-3">
      <SectionTitle>Save / Load</SectionTitle>

      {/* Save input */}
      <div className="flex gap-1.5">
        <input
          type="text"
          placeholder="Design name…"
          value={saveName}
          onChange={e => setSaveName(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSave()}
          className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500"
        />
        <button
          onClick={handleSave}
          className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs rounded-lg transition-colors"
        >
          Save
        </button>
      </div>

      {/* Saved designs list */}
      {savedDesigns.length > 0 && (
        <div className="space-y-1 max-h-32 overflow-y-auto pr-1 scrollbar-hide">
          {savedDesigns.map(d => (
            <div key={d.id} className="flex items-center gap-1.5 group">
              <button
                onClick={() => loadDesign(d.id)}
                className="flex-1 text-left text-xs text-slate-300 hover:text-indigo-300 truncate py-1 px-2 rounded-md hover:bg-white/5 transition-colors"
              >
                {d.name}
              </button>
              <button
                onClick={() => deleteDesign(d.id)}
                className="opacity-0 group-hover:opacity-100 text-slate-600 hover:text-red-400 text-xs transition-all px-1"
                aria-label="Delete design"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Action row */}
      <div className="flex gap-1.5 flex-wrap">
        <button
          onClick={exportConfig}
          className="flex-1 py-1.5 bg-white/5 hover:bg-white/10 text-slate-300 text-xs rounded-lg transition-colors"
        >
          ↓ Export JSON
        </button>
        <button
          onClick={() => fileRef.current?.click()}
          className="flex-1 py-1.5 bg-white/5 hover:bg-white/10 text-slate-300 text-xs rounded-lg transition-colors"
        >
          ↑ Import
        </button>
        <input ref={fileRef} type="file" accept=".json" onChange={handleImport} className="hidden" />
      </div>
      <button
        onClick={resetConfig}
        className="w-full py-1.5 border border-white/10 hover:border-red-500/40 text-slate-500 hover:text-red-400 text-xs rounded-lg transition-colors"
      >
        Reset to Default
      </button>
    </div>
  );
}

// ─── Main Panel ───────────────────────────────────────────────────────────────
export default function CustomizationPanel() {
  const [activeTab, setActiveTab] = useState('colors');

  const tabs = [
    { key: 'colors',    label: 'Colors'   },
    { key: 'material',  label: 'Material' },
    { key: 'lighting',  label: 'Lighting' },
    { key: 'save',      label: 'Designs'  },
  ];

  return (
    <div className="flex flex-col h-full bg-slate-950/80 backdrop-blur-xl border border-white/[0.06] rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-white/[0.06]">
        <ModelSelector />
      </div>

      {/* Tabs */}
      <div className="flex border-b border-white/[0.06]">
        {tabs.map(t => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key)}
            className={`
              flex-1 py-2 text-xs font-medium transition-colors
              ${activeTab === t.key
                ? 'text-indigo-400 border-b-2 border-indigo-500 -mb-px'
                : 'text-slate-500 hover:text-slate-300'
              }
            `}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5 scrollbar-hide">
        {activeTab === 'colors' && (
          <>
            <ColorsSection />
            <div className="h-px bg-white/[0.06]" />
            <ButtonsSection />
            <div className="h-px bg-white/[0.06]" />
            <SkinsSection />
          </>
        )}
        {activeTab === 'material' && <MaterialSection />}
        {activeTab === 'lighting' && <LightingSection />}
        {activeTab === 'save'     && <SaveLoadSection />}
      </div>
    </div>
  );
}
