import AnimatedNumber from './AnimatedNumber';
import { IconUsers, IconPlay, IconClock, IconGrid } from './ui/Icons';

/**
 * Text-dominant hero + 4 metric tiles.
 */
export default function HeroSection({ snap }) {
  const rps = snap.rps ?? 800;
  const viewers = Math.round(rps * 17.5);
  const queueDepth = (snap.reactive?.warming ?? 0) + (snap.predictive?.warming ?? 0) + (snap.capas?.warming ?? 0);
  const slots = (snap.capas?.pods ?? 2) * 910;

  const tiles = [
    {
      label: 'Concurrent Viewers',
      value: viewers,
      format: (n) => Math.round(n).toLocaleString('en-IN'),
      sub: 'on platform',
      icon: <IconUsers />,
      iconClass: 'text-capas',
    },
    {
      label: 'Playback RPS',
      value: rps,
      format: (n) => Math.round(n).toLocaleString(),
      sub: 'stream requests',
      icon: <IconPlay />,
      iconClass: 'text-netflix',
    },
    {
      label: 'Queue Depth',
      value: queueDepth,
      format: (n) => String(Math.round(n)),
      sub: 'pending scale ops',
      icon: <IconClock />,
      iconClass: 'text-warning',
    },
    {
      label: 'Stream Slots',
      value: slots,
      format: (n) => Math.round(n).toLocaleString(),
      sub: 'CAPAS capacity',
      icon: <IconGrid />,
      iconClass: 'text-muted',
    },
  ];

  return (
    <section>
      <h1 className="text-3xl md:text-[2.75rem] font-bold text-text-primary leading-tight max-w-3xl">
        Black Swan streams, scaled before the flood.
      </h1>
      <p className="text-muted text-sm md:text-base mt-3 max-w-2xl leading-relaxed">
        Reddit, Google Trends, and NewsAPI feed HypeScore. CAPAS pre-warms pods while reactive HPA
        still waits for CPU.
      </p>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-6">
        {tiles.map((t) => (
          <div key={t.label} className="bg-surface rounded-card p-4">
            <div className={`mb-2 ${t.iconClass}`}>{t.icon}</div>
            <p className="label-upper">{t.label}</p>
            <AnimatedNumber
              value={t.value}
              format={t.format}
              className="text-metric text-text-primary block mt-1"
            />
            <p className="text-xs text-muted mt-1">{t.sub}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
