import { motion } from 'framer-motion';

const SOURCES = [
  { key: 'reddit_score', label: 'Reddit JSON', icon: '🔴', bar: 'bg-[#ff4500]' },
  { key: 'gtrends_score', label: 'Google Trends', icon: '📈', bar: 'bg-[#4285f4]' },
  { key: 'news_score', label: 'NewsAPI', icon: '📰', bar: 'bg-warning' },
];

/**
 * Signal feed with horizontal score bars.
 * @param {{ signals: object }} props
 * @returns {JSX.Element}
 */
export default function SignalFeed({ signals }) {
  const mode = signals.mode || 'unknown';
  const meta = signals.sources_meta || {};

  const valueColor = (v) =>
    v > 0.6 ? 'text-netflix' : v >= 0.3 ? 'text-warning' : 'text-success';

  return (
    <motion.div className="flat-card p-5">
      <motion.div className="flex items-center justify-between mb-4">
        <h3 className="text-[0.75rem] uppercase tracking-[0.1em] text-text-secondary">
          Signal Feed
        </h3>
        <span
          className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full ${
            mode === 'live'
              ? 'bg-success/20 text-success'
              : mode === 'demo'
                ? 'bg-success/20 text-success'
                : 'bg-surface-elevated text-muted'
          }`}
        >
          {mode}
        </span>
      </motion.div>

      {mode === 'live' && (
        <p className="text-[10px] text-muted mb-3 leading-relaxed">
          Live scores from Reddit, Google Trends, and NewsAPI. HypeScore = 0.5×R + 0.35×G +
          0.15×N (EMA smoothed). Baseline buzz counts — not only Black Swan headlines.
        </p>
      )}

      <ul className="space-y-4">
        {SOURCES.map(({ key, label, icon, bar }, i) => {
          const val = signals[key] ?? 0;
          const sourceKey = key.replace('_score', '');
          const hint = meta[sourceKey];
          return (
            <motion.li
              key={key}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <motion.div className="flex justify-between text-sm mb-1">
                <span className="text-text-secondary">
                  {icon} {label}
                </span>
                <span className={`font-mono font-medium ${valueColor(val)}`}>
                  {val.toFixed(3)}
                </span>
              </motion.div>
              <motion.div className="h-1 bg-surface-elevated rounded-full overflow-hidden">
                <motion.div
                  className={`h-1 rounded-full ${bar}`}
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(100, val * 100)}%` }}
                  transition={{ duration: 0.3, ease: 'easeOut' }}
                />
              </motion.div>
              {mode === 'live' && hint && typeof hint === 'object' && (
                <p className="text-[10px] text-muted mt-1 font-mono">
                  {hint.error ? `⚠ ${hint.error}` : JSON.stringify(hint).slice(0, 80)}
                </p>
              )}
            </motion.li>
          );
        })}
      </ul>
    </motion.div>
  );
}
