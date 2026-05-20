import { motion } from 'framer-motion';

const STATE_STYLES = {
  NORMAL: { bg: 'bg-success', label: '● NORMAL', pulse: '' },
  ALERT: { bg: 'bg-warning text-black', label: '⚠ ALERT', pulse: 'badge-alert' },
  PREWARMING: { bg: 'bg-imminent', label: '▲ PREWARMING', pulse: 'badge-prewarm' },
  IMMINENT: { bg: 'bg-netflix', label: '🚨 IMMINENT', pulse: 'badge-imminent' },
};

/**
 * SVG semicircle HypeScore gauge with state pill.
 * @param {{ score: number, state: string }} props
 * @returns {JSX.Element}
 */
export default function HypeGauge({ score, state }) {
  const pct = Math.min(1, Math.max(0, score));
  const angle = pct * 180;
  const st = STATE_STYLES[state] || STATE_STYLES.NORMAL;

  const gradientId = 'hypeArcGrad';
  const arcPath = describeArc(100, 100, 70, 180, 180 - angle);

  return (
    <motion.div
      className="flat-card p-6"
      layout
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
    >
      <p className="text-[0.75rem] uppercase tracking-[0.1em] text-text-secondary mb-2 text-center">
        HypeScore Gauge
      </p>
      <svg viewBox="0 0 200 120" className="w-full max-w-[220px] mx-auto">
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#46d369" />
            <stop offset="40%" stopColor="#f5a623" />
            <stop offset="70%" stopColor="#e87c26" />
            <stop offset="100%" stopColor="#e50914" />
          </linearGradient>
        </defs>
        <path
          d="M 30 100 A 70 70 0 0 1 170 100"
          fill="none"
          stroke="#333333"
          strokeWidth="12"
          strokeLinecap="round"
        />
        {angle > 0 && (
          <path d={arcPath} fill="none" stroke={`url(#${gradientId})`} strokeWidth="12" strokeLinecap="round" />
        )}
        <text x="100" y="88" textAnchor="middle" fill="#ffffff" fontSize="28" fontWeight="700">
          {score.toFixed(2)}
        </text>
      </svg>
      <div className="flex justify-center mt-2">
        <span
          className={`text-xs font-semibold px-3 py-1 rounded-full ${st.bg} ${st.pulse}`}
        >
          {st.label}
        </span>
      </div>
    </motion.div>
  );
}

/**
 * SVG arc path helper.
 * @param {number} x
 * @param {number} y
 * @param {number} radius
 * @param {number} startAngle
 * @param {number} endAngle
 * @returns {string}
 */
function describeArc(x, y, radius, startAngle, endAngle) {
  const start = polarToCartesian(x, y, radius, endAngle);
  const end = polarToCartesian(x, y, radius, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArc} 0 ${end.x} ${end.y}`;
}

/**
 * @param {number} cx
 * @param {number} cy
 * @param {number} r
 * @param {number} deg
 */
function polarToCartesian(cx, cy, r, deg) {
  const rad = (deg * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy - r * Math.sin(rad) };
}
