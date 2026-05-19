// src/components/ControllerCustomizer.jsx
// ─────────────────────────────────────────────────────────────────────────────
// Root component. Drop this anywhere in your gaming website.
// It is self-contained: brings its own Canvas, panel, and state.
//
// Usage:
//   import ControllerCustomizer from './components/ControllerCustomizer';
//   <ControllerCustomizer className="col-span-2 row-span-2" />
//
// Props:
//   className   – extra Tailwind classes forwarded to the outer wrapper
//   height      – CSS height string (default: '520px')
//   showPanel   – whether to show the right-hand customization panel (default: true)
// ─────────────────────────────────────────────────────────────────────────────

import { useState } from 'react';
import ControllerScene from './ControllerScene';
import CustomizationPanel from './CustomizationPanel';
import { useControllerStore, CONTROLLERS } from '../store/controllerStore';

// ─── Compact top toolbar (model name + hint) ──────────────────────────────────
function Toolbar({ onTogglePanel, panelOpen }) {
  const { activeController, isTransitioning } = useControllerStore();
  const label = CONTROLLERS[activeController]?.label ?? '';

  return (
    <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between px-4 py-2.5 pointer-events-none">
      {/* Left: model badge */}
      <div className="pointer-events-auto flex items-center gap-2">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/40 backdrop-blur-sm border border-white/10 text-xs text-slate-300 font-medium">
          <span className={`w-1.5 h-1.5 rounded-full ${isTransitioning ? 'bg-yellow-400 animate-pulse' : 'bg-emerald-400'}`} />
          {label}
        </span>
      </div>

      {/* Center: interaction hint */}
      <span className="hidden sm:block text-[10px] text-slate-600 select-none tracking-wide">
        Drag to rotate · Scroll to zoom
      </span>

      {/* Right: toggle panel button */}
      <button
        onClick={onTogglePanel}
        className="pointer-events-auto flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/40 backdrop-blur-sm border border-white/10 text-xs text-slate-300 hover:text-white hover:border-indigo-500/50 transition-all"
        aria-label={panelOpen ? 'Hide panel' : 'Show panel'}
      >
        <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
          <path d="M2 3h8v1H2V3zm0 2.5h8v1H2v-1zM2 8h8v1H2V8z" />
        </svg>
        <span className="hidden sm:inline">{panelOpen ? 'Hide' : 'Customize'}</span>
      </button>
    </div>
  );
}

// ─── Screenshot button ────────────────────────────────────────────────────────
function ScreenshotButton({ canvasRef }) {
  const handleSnapshot = () => {
    // R3F renders to a canvas – grab the underlying DOM canvas element
    const canvas = canvasRef?.current?.querySelector('canvas');
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `controller-${Date.now()}.png`;
    a.click();
  };

  return (
    <button
      onClick={handleSnapshot}
      title="Save snapshot"
      className="absolute bottom-3 left-3 z-10 p-2 rounded-xl bg-black/40 backdrop-blur-sm border border-white/10 text-slate-400 hover:text-white hover:border-indigo-500/40 transition-all"
    >
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="1" y="3" width="12" height="9" rx="1.5" />
        <circle cx="7" cy="7.5" r="2" />
        <path d="M4.5 3L5.5 1h3l1 2" />
      </svg>
    </button>
  );
}

// ─── Root component ───────────────────────────────────────────────────────────
export default function ControllerCustomizer({
  className = '',
  height = '520px',
  showPanel = true,
}) {
  const [panelOpen, setPanelOpen] = useState(showPanel);
  const canvasRef = { current: null };

  return (
    <div
      className={`relative flex rounded-2xl overflow-hidden bg-slate-950 border border-white/[0.06] shadow-2xl shadow-black/60 ${className}`}
      style={{ height }}
    >
      {/* ── 3D Viewport ── */}
      <div
        ref={el => (canvasRef.current = el)}
        className="relative flex-1 min-w-0 transition-all duration-300"
        style={{
          background: 'radial-gradient(ellipse at 50% 30%, #0f172a 0%, #020617 70%)',
        }}
      >
        {/* Subtle grid overlay for depth */}
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.03]"
          style={{
            backgroundImage: 'linear-gradient(#6366f1 1px, transparent 1px), linear-gradient(90deg, #6366f1 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }}
        />

        <ControllerScene className="w-full h-full" />
        <Toolbar onTogglePanel={() => setPanelOpen(o => !o)} panelOpen={panelOpen} />
        <ScreenshotButton canvasRef={canvasRef} />
      </div>

      {/* ── Customization Panel ── */}
      <div
        className={`
          transition-all duration-300 ease-in-out overflow-hidden flex-shrink-0
          ${panelOpen ? 'w-64 opacity-100' : 'w-0 opacity-0'}
          border-l border-white/[0.06]
        `}
        style={{ minWidth: panelOpen ? 256 : 0 }}
      >
        <div className="w-64 h-full">
          <CustomizationPanel />
        </div>
      </div>
    </div>
  );
}
