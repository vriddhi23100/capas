import { IconWarning, IconShield } from './ui/Icons';

const COLS = [
  {
    key: 'reactive',
    label: 'Reactive HPA',
    tint: 'bg-netflix/10',
    labelClass: 'text-netflix',
    icon: <IconWarning className="text-netflix" />,
    barClass: 'bg-netflix',
    describe: (s) => {
      if (s.phase === 'booting') return `CPU spike — booting pods (${s.pendingBoot} ticks)`;
      if (s.phase === 'overloaded') return 'overloaded — waiting for CPU threshold';
      if (s.slaViolated) return 'SLA breach — reactive lag';
      return 'normal load';
    },
  },
  {
    key: 'predictive',
    label: 'Predictive',
    tint: 'bg-warning/10',
    labelClass: 'text-warning',
    icon: null,
    barClass: 'bg-warning',
    describe: (s) => {
      if (s.phase === 'blindsided') return 'blindsided — forecast missed spike';
      if (s.phase === 'booting') return `outage — users waiting (~${s.pendingBoot * 5} min)`;
      if (s.phase === 'recovering' || s.phase === 'catch-up') return 'slow catch-up — cost rising';
      if (s.slaViolated) return 'SLA breach — under-provisioned';
      return 'forecasting baseline';
    },
  },
  {
    key: 'capas',
    label: 'CAPAS',
    tint: 'bg-success/10',
    labelClass: 'text-success',
    icon: <IconShield className="text-success" />,
    barClass: 'bg-success',
    describe: (s, snap) => {
      if (snap.capaState === 'PREWARMING' || snap.capaState === 'IMMINENT') {
        return 'scaled before flood — hype-led';
      }
      if (s.slaViolated) return 'recovering';
      return 'holding SLA';
    },
  },
];

/**
 * Three-way scaler comparison with phase, cost, boot delay.
 */
export default function ScalerComparisonPanel({ snap }) {
  return (
    <section>
      <p className="label-upper text-muted mb-1">Side-by-side comparison</p>
      <h2 className="text-lg font-bold text-text-primary mb-1">Scaler behavior under Black Swan</h2>
      <p className="text-xs text-muted mb-4">
        Reactive &amp; Predictive react only after overload (slow boot). CAPAS uses HypeScore to
        pre-warm. Predictive accrues emergency cost while users wait.
      </p>

      <div className="grid lg:grid-cols-3 gap-4">
        {COLS.map(({ key, label, tint, labelClass, icon, barClass, describe }) => {
          const s = snap[key] || {};
          const violated = s.slaViolated || (s.p99 ?? 0) > 200;
          const cpu = Math.min(
            99,
            Math.round(((snap.rps ?? 800) / Math.max((s.pods ?? 1) * 500, 1)) * 100)
          );
          const filled = violated || s.phase === 'blindsided' || s.phase === 'overloaded' ? 4 : 14;

          return (
            <div key={key} className="flat-card overflow-hidden">
              <div className={`${tint} px-4 py-3 flex items-start justify-between border-b border-border`}>
                <div className="min-w-0">
                  <p className={`label-upper ${labelClass}`}>{label}</p>
                  <p className="text-base font-bold text-text-primary mt-1 leading-snug">
                    {describe(s, snap)}
                  </p>
                </div>
                {icon && <span className="p-1 shrink-0">{icon}</span>}
              </div>
              <div className="p-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                <div>
                  <p className="label-upper text-[10px]">Replicas</p>
                  <p className="text-xl font-bold text-text-primary">{s.pods ?? 0}</p>
                  {s.warming > 0 && (
                    <p className="text-[10px] text-warning">+{s.warming} warming</p>
                  )}
                </div>
                <div>
                  <p className="label-upper text-[10px]">P99</p>
                  <p className={`text-xl font-bold ${violated ? 'text-netflix' : 'text-text-primary'}`}>
                    {s.p99 ?? 120}ms
                  </p>
                </div>
                <div>
                  <p className="label-upper text-[10px]">CPU</p>
                  <p className="text-text-primary font-semibold">{cpu}%</p>
                </div>
                <div>
                  <p className="label-upper text-[10px]">7d cost</p>
                  <p className="text-text-primary font-semibold">${(s.cost ?? 0).toFixed(3)}</p>
                </div>
                <div className="col-span-2">
                  <p className="label-upper text-[10px]">SLA violations</p>
                  <p className={`font-bold ${violated ? 'text-netflix' : 'text-success'}`}>
                    {s.totalViolations ?? 0}
                    {s.pendingBoot > 0 && (
                      <span className="text-warning font-normal text-xs ml-2">
                        · boot ETA {s.pendingBoot} ticks
                      </span>
                    )}
                  </p>
                </div>
              </div>
              <div className="px-4 pb-4 flex gap-1">
                {Array.from({ length: 14 }).map((_, i) => (
                  <div
                    key={i}
                    className={`h-2 flex-1 rounded-sm ${i < filled ? barClass : 'bg-tile'}`}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
