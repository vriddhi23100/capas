import { Link } from 'react-router-dom';
import { IconDatabase } from './ui/Icons';

/**
 * System status panel — backend / ML connectivity hints.
 */
export default function SystemStatus({ snap }) {
  const mode = snap.signals?.mode || (snap.config?.demoMode ? 'demo' : 'live');
  const mlOk = mode === 'demo' || mode === 'live';
  const telemetry = 'In-memory';

  const rows = [
    {
      label: 'Telemetry',
      status: telemetry,
      className: 'text-warning',
    },
    {
      label: 'ML engine',
      status: mlOk ? (mode === 'demo' ? 'Demo trace' : 'Connected') : 'Fallback',
      className: mlOk ? (mode === 'demo' ? 'text-warning' : 'text-success') : 'text-warning',
    },
    {
      label: 'Python research',
      status: 'FastAPI + evaluation',
      className: 'text-capas',
      link: '/research',
    },
  ];

  const latestLog = snap.log?.[0];

  return (
    <aside className="flat-card p-5 h-full">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-netflix">
          <IconDatabase />
        </span>
        <h2 className="text-base font-bold text-text-primary">System status</h2>
      </div>

      <ul className="space-y-3 border-b border-border pb-4">
        {rows.map((row) => (
          <li key={row.label} className="flex items-center justify-between text-sm">
            <span className="text-muted">{row.label}</span>
            {row.link ? (
              <Link to={row.link} className={`text-xs font-medium ${row.className}`}>
                {row.status}
              </Link>
            ) : (
              <span className={`text-xs font-medium ${row.className}`}>{row.status}</span>
            )}
          </li>
        ))}
      </ul>

      <div className="mt-4">
        <p className="label-upper mb-2">Latest playback</p>
        <p className="text-xs text-muted">
          {latestLog?.message || 'No events yet — start simulation or inject Black Swan'}
        </p>
      </div>

      <div className="mt-4">
        <p className="label-upper mb-2">Live notices</p>
        <p className="text-xs text-muted">
          CAPAS state: <span className="text-text-primary">{snap.capaState || 'NORMAL'}</span>
          {' · '}
          Hype {(snap.hypeScore ?? 0).toFixed(2)}
        </p>
      </div>
    </aside>
  );
}
