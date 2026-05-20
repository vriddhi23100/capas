import { motion } from 'framer-motion';

const CONFIG = [
  { key: 'reactive', label: 'Reactive', border: 'border-l-netflix' },
  { key: 'predictive', label: 'Predictive', border: 'border-l-warning' },
  { key: 'capas', label: 'CAPAS', border: 'border-l-success', glow: true },
];

/**
 * Bottom-pinned 3-scaler comparison bar.
 * @param {{ snap: object, focus: string }} props
 * @returns {JSX.Element}
 */
export default function ScalerComparison({ snap, focus }) {
  return (
    <motion.div className="grid grid-cols-1 md:grid-cols-3 gap-3">
      {CONFIG.map(({ key, label, border, glow }) => {
        const s = snap[key] || {};
        const hi = focus === key;
        const violated = s.slaViolated;

        return (
          <motion.div
            key={key}
            className={`rounded-card p-5 bg-surface border border-border border-l-4 ${border} shadow-netflix transition-all duration-200 ${
              glow ? 'shadow-capas-glow' : ''
            } ${hi ? 'ring-1 ring-capas/50 scale-[1.02]' : 'hover:bg-surface-elevated'} ${
              violated ? 'sla-violated-flash' : ''
            }`}
            layout
          >
            <p className="text-sm font-medium text-text-primary">{label}</p>
            <p className="text-2xl font-bold mt-2 text-text-primary">{s.pods ?? 0} pods</p>
            <p className="text-sm text-text-secondary mt-1">p99: {s.p99 ?? 120} ms</p>
            <p className="text-xs text-muted mt-1">cost: ${(s.cost ?? 0).toFixed(3)}</p>
            <span
              className={`inline-block mt-3 text-xs font-semibold px-3 py-1 rounded-full ${
                violated
                  ? 'bg-netflix/20 text-netflix border border-netflix'
                  : 'bg-success/20 text-success border border-success'
              }`}
            >
              {violated ? '❌ VIOLATED' : '✅ SLA OK'}
            </span>
            {key === 'capas' && snap.capaState === 'PREWARMING' && (
              <p className="text-xs text-capas mt-2">Pre-warming active</p>
            )}
          </motion.div>
        );
      })}
    </motion.div>
  );
}
