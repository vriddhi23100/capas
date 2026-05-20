import AnimatedNumber from '../AnimatedNumber';

/**
 * Flat dark metric tile (#1f1f1f).
 */
export default function MetricTile({
  label,
  value,
  format = (n) => String(Math.round(n)),
  sub,
  icon,
  iconClass = 'text-muted',
}) {
  return (
    <div className="metric-tile">
      {icon && <div className={`mb-2 ${iconClass}`}>{icon}</div>}
      <p className="label-upper">{label}</p>
      <AnimatedNumber value={value} format={format} className="text-metric text-text-primary block mt-1" />
      {sub && <p className="text-xs text-muted mt-1">{sub}</p>}
    </div>
  );
}
