import MetricTile from './ui/MetricTile';
import { IconWarning, IconShield } from './ui/Icons';

function StatusSquares({ count, filled, colorClass }) {
  return (
    <div className="flex flex-wrap gap-1 mt-4">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className={`w-3 h-3 rounded-sm ${i < filled ? colorClass : 'bg-tile'}`}
        />
      ))}
    </div>
  );
}

/**
 * Side-by-side Reactive vs CAPAS comparison.
 */
export default function BlackSwanComparison({ snap, onInjectDemo }) {
  const reactive = snap.reactive || {};
  const capas = snap.capas || {};
  const rViolated = reactive.slaViolated || (reactive.p99 ?? 0) > 200;
  const cViolated = capas.slaViolated;

  const reactiveCpu = Math.min(99, Math.round(((snap.rps ?? 800) / Math.max(reactive.pods * 500, 1)) * 100));
  const capasCpu = Math.min(99, Math.round(((snap.rps ?? 800) / Math.max(capas.pods * 500, 1)) * 100));

  const droppedReactive = (reactive.totalViolations ?? 0) * 11200 + (rViolated ? 5500 : 0);
  const droppedCapas = (capas.totalViolations ?? 0) * 11200 + (cViolated ? 800 : 0);

  return (
    <section className="space-y-4">
      <div className="flat-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-l-4 border-l-warning">
        <div>
          <p className="label-upper text-warning">Replica scaling trigger</p>
          <h2 className="text-lg font-bold text-text-primary mt-1">
            Black Swan scenario running live.
          </h2>
          <p className="text-xs text-muted mt-1 max-w-xl">
            Trigger an event to see signals lead traffic. Watch Now adds playback pressure on top
            of the scenario.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onInjectDemo('super-over')}
          className="shrink-0 px-4 py-2 bg-netflix text-white text-sm font-bold rounded"
        >
          Start Super Over Demo
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {/* Reactive */}
        <div className="flat-card overflow-hidden">
          <div className="bg-netflix/10 px-4 py-3 flex items-start justify-between border-b border-border">
            <div>
              <p className="label-upper text-netflix">Reactive HPA</p>
              <p className="text-xl font-bold text-text-primary mt-1">
                {rViolated ? 'overloaded' : 'catching up'}
              </p>
            </div>
            <span className="text-netflix p-1">
              <IconWarning />
            </span>
          </div>
          <div className="p-4 grid grid-cols-2 gap-3">
            <MetricTile
              label="Replicas"
              value={reactive.pods ?? 0}
              sub={`target ${Math.ceil((snap.rps ?? 800) / 500)}`}
            />
            <MetricTile label="CPU" value={reactiveCpu} format={(n) => `${n}%`} sub="cluster load" />
            <MetricTile
              label="P99 latency"
              value={reactive.p99 ?? 120}
              format={(n) => `${Math.round(n)}ms`}
              sub="playback"
            />
            <MetricTile
              label="Dropped streams"
              value={droppedReactive}
              format={(n) => Math.round(n).toLocaleString()}
              sub="SLA impact"
            />
          </div>
          <div className="px-4 pb-4">
            <StatusSquares
              count={14}
              filled={rViolated ? 14 : Math.max(4, 14 - (capas.pods ?? 0))}
              colorClass="bg-netflix"
            />
          </div>
        </div>

        {/* CAPAS */}
        <div className="flat-card overflow-hidden">
          <div className="bg-success/10 px-4 py-3 flex items-start justify-between border-b border-border">
            <div>
              <p className="label-upper text-success">CAPAS (context-aware)</p>
              <p className="text-xl font-bold text-text-primary mt-1">
                {cViolated ? 'recovering' : 'scaled before flood'}
              </p>
            </div>
            <span className="text-success p-1">
              <IconShield />
            </span>
          </div>
          <div className="p-4 grid grid-cols-2 gap-3">
            <MetricTile
              label="Replicas"
              value={capas.pods ?? 0}
              sub={`target ${Math.ceil((snap.forecastPeak ?? snap.rps ?? 800) / 500)}`}
            />
            <MetricTile label="CPU" value={capasCpu} format={(n) => `${n}%`} sub="cluster load" />
            <MetricTile
              label="P99 latency"
              value={capas.p99 ?? 120}
              format={(n) => `${Math.round(n)}ms`}
              sub="playback"
            />
            <MetricTile
              label="Dropped streams"
              value={droppedCapas}
              format={(n) => Math.round(n).toLocaleString()}
              sub="SLA impact"
            />
          </div>
          <div className="px-4 pb-4">
            <StatusSquares
              count={14}
              filled={cViolated ? 3 : 14}
              colorClass="bg-success"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
