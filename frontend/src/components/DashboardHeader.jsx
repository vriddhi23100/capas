import AnimatedNumber from './AnimatedNumber';
import Controls from './Controls';

/**
 * Compact live status strip + simulation controls.
 */
export default function DashboardHeader({
  snap,
  onStart,
  onPause,
  onReset,
  config,
  setConfig,
}) {
  const rps = snap.rps ?? 800;
  const hype = snap.hypeScore ?? 0;

  const kpis = [
    { label: 'RPS', value: rps, fmt: (n) => Math.round(n).toLocaleString() },
    { label: 'HypeScore', value: hype, fmt: (n) => n.toFixed(2) },
    { label: 'Tick', value: snap.tick ?? 0, fmt: (n) => String(Math.round(n)) },
    { label: 'CAPAS state', value: 0, fmt: () => snap.capaState || 'NORMAL', raw: true },
  ];

  return (
    <header className="space-y-4">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-text-primary leading-tight">
          Black Swan streams, scaled before the flood
        </h1>
        <p className="text-sm text-muted mt-2 max-w-2xl">
          Reddit, Google Trends, and NewsAPI feed HypeScore. CAPAS pre-warms pods while reactive HPA
          waits for CPU.
        </p>
      </div>

      <div className="flex flex-wrap gap-4">
        {kpis.map((k) => (
          <div key={k.label} className="bg-surface rounded-card px-4 py-2 min-w-[100px]">
            <p className="label-upper text-[10px]">{k.label}</p>
            {k.raw ? (
              <p className="text-lg font-bold text-text-primary mt-0.5">{k.fmt()}</p>
            ) : (
              <AnimatedNumber
                value={k.value}
                format={k.fmt}
                className="text-lg font-bold text-text-primary block mt-0.5"
              />
            )}
          </div>
        ))}
        {snap.activeEvent && (
          <div className="bg-netflix/15 border border-netflix/40 rounded-card px-4 py-2 flex items-center">
            <p className="text-xs font-bold text-netflix uppercase">
              Event live: {snap.activeEvent.name}
            </p>
          </div>
        )}
        {snap.capaState === 'PREWARMING' && !snap.activeEvent && (
          <div className="bg-warning/10 border border-warning/30 rounded-card px-4 py-2 flex items-center">
            <p className="text-xs font-bold text-warning">CAPAS pre-warming</p>
          </div>
        )}
      </div>

      <Controls
        onStart={onStart}
        onPause={onPause}
        onReset={onReset}
        config={config}
        setConfig={setConfig}
      />
    </header>
  );
}
