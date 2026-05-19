// src/App.jsx
// ─────────────────────────────────────────────────────────────────────────────
// Demo page showing <ControllerCustomizer> embedded in a realistic
// gaming-website grid layout. Shows how the component lives alongside other
// content without taking over the whole page.
// ─────────────────────────────────────────────────────────────────────────────

import ControllerCustomizer from './components/ControllerCustomizer';

// ─── Fake sibling widgets
function StatCard({ label, value, delta }) {
  const up = delta >= 0;
  return (
    <div className="bg-slate-950/60 border border-white/[0.06] rounded-xl p-4">
      <p className="text-xs text-slate-500 mb-1">{label}</p>
      <p className="text-xl font-bold text-white">{value}</p>
      <p className={`text-xs mt-1 ${up ? 'text-emerald-400' : 'text-red-400'}`}>
        {up ? '▲' : '▼'} {Math.abs(delta)}% this week
      </p>
    </div>
  );
}

function ActivityFeed() {
  const items = [
    { user: 'Ryuken_X',  action: 'shared a Camo PS4 build',   time: '2m ago'  },
    { user: 'Void_9',    action: 'unlocked Chrome skin',       time: '11m ago' },
    { user: 'NightFall', action: 'exported Midnight config',   time: '28m ago' },
    { user: 'Asura',     action: 'set LED to #FF2D55',         time: '1h ago'  },
  ];
  return (
    <div className="bg-slate-950/60 border border-white/[0.06] rounded-xl p-4 h-full">
      <h3 className="text-xs font-semibold tracking-widest uppercase text-slate-500 mb-3">
        Community Activity
      </h3>
      <ul className="space-y-3">
        {items.map((item, i) => (
          <li key={i} className="flex items-start gap-2.5">
            <div className="w-6 h-6 rounded-full bg-indigo-600/30 border border-indigo-500/30 flex items-center justify-center text-[10px] text-indigo-300 flex-shrink-0 mt-0.5">
              {item.user[0]}
            </div>
            <div className="min-w-0">
              <p className="text-xs text-slate-300">
                <span className="text-indigo-400 font-medium">{item.user}</span>{' '}
                {item.action}
              </p>
              <p className="text-[10px] text-slate-600 mt-0.5">{item.time}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function FeaturedBuilds() {
  const builds = [
    { name: 'Midnight Void',  skin: 'Glossy',   body: '#0d0d1a', led: '#7c3aed' },
    { name: 'Arctic Frost',   skin: 'Chrome',   body: '#e0f2fe', led: '#38bdf8' },
    { name: 'Oni Red',        skin: 'Matte',    body: '#7f1d1d', led: '#ef4444' },
    { name: 'Forest Ops',     skin: 'Camo',     body: '#14532d', led: '#4ade80' },
  ];
  return (
    <div className="bg-slate-950/60 border border-white/[0.06] rounded-xl p-4">
      <h3 className="text-xs font-semibold tracking-widest uppercase text-slate-500 mb-3">
        Featured Builds
      </h3>
      <div className="grid grid-cols-2 gap-2">
        {builds.map((b, i) => (
          <button
            key={i}
            className="flex items-center gap-2 p-2 rounded-lg hover:bg-white/5 transition-colors text-left group"
          >
            <div
              className="w-8 h-8 rounded-md border border-white/10 flex-shrink-0"
              style={{ background: b.body, boxShadow: `0 0 8px ${b.led}44` }}
            />
            <div className="min-w-0">
              <p className="text-xs text-slate-300 group-hover:text-white truncate transition-colors">
                {b.name}
              </p>
              <p className="text-[10px] text-slate-600">{b.skin}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── Demo Page ────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <div
      className="min-h-screen p-4 sm:p-6 lg:p-8 font-sans"
      style={{ background: '#030712' }}
    >
      {/* Page header */}
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">
            Controller Lab
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Customise · Preview · Share
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs text-slate-500">Live</span>
        </div>
      </header>

      {/* Responsive grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 max-w-6xl mx-auto">

        {/* ── Main customizer (spans 2 cols on large screens) ── */}
        <div className="lg:col-span-2">
          <ControllerCustomizer height="520px" />
        </div>

        {/* ── Right sidebar ── */}
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <StatCard label="Designs Saved"  value="1,284"  delta={12} />
            <StatCard label="Active Users"   value="3.7k"   delta={-4} />
          </div>
          <div className="flex-1">
            <ActivityFeed />
          </div>
        </div>

        {/* ── Bottom row ── */}
        <div className="lg:col-span-3">
          <FeaturedBuilds />
        </div>
      </div>

      {/* Usage note */}
      <p className="mt-8 text-center text-[11px] text-slate-700">
        Drop{' '}
        <code className="text-indigo-600">&lt;ControllerCustomizer /&gt;</code>
        {' '}anywhere in your layout · See{' '}
        <code className="text-indigo-600">src/components/ControllerCustomizer.jsx</code>
        {' '}for props
      </p>
    </div>
  );
}
