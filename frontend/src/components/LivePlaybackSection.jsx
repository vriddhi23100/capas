import MetricTile from './ui/MetricTile';
import { IconSignal, IconCheck, IconWarning, IconClock } from './ui/Icons';
import RpsChart from './RpsChart';

/**
 * Live playback flood — signals + chart + stream metrics.
 */
export default function LivePlaybackSection({ snap, chartData }) {
  const hype = snap.hypeScore ?? 0;
  const reactiveV = snap.reactive?.totalViolations ?? 0;
  const predictiveV = snap.predictive?.totalViolations ?? 0;
  const capasV = snap.capas?.totalViolations ?? 0;
  const failed = reactiveV + predictiveV;
  const successful = Math.max(0, (snap.tick || 1) * 420 - failed * 1200);
  const leadSec = Math.round(hype * 40 + (snap.capaState === 'PREWARMING' ? 16 : 4));

  const barCount = 24;
  const filled = Math.round(hype * barCount);

  return (
    <section className="flat-card p-5">
      <p className="label-upper text-muted mb-1">Live playback flood</p>
      <div className="flex items-center gap-2 mb-4">
        <h2 className="text-xl font-bold text-text-primary">
          From social signal to stream requests
        </h2>
        <span className="text-netflix">
          <IconSignal />
        </span>
      </div>

      <div className="flex gap-1 mb-4 h-2">
        {Array.from({ length: barCount }).map((_, i) => (
          <div
            key={i}
            className={`flex-1 rounded-sm ${i < filled ? 'bg-netflix' : 'bg-tile'}`}
          />
        ))}
      </div>

      <div className="grid sm:grid-cols-3 gap-3 mb-6">
        <MetricTile
          label="Successful streams"
          value={successful}
          format={(n) => Math.round(n).toLocaleString()}
          sub="SLA held"
          icon={<IconCheck />}
          iconClass="text-success"
        />
        <MetricTile
          label="Failed streams"
          value={failed}
          format={(n) => Math.round(n).toLocaleString()}
          sub="SLA impact"
          icon={<IconWarning />}
          iconClass="text-netflix"
        />
        <MetricTile
          label="Lead time gained"
          value={leadSec}
          format={(n) => `${Math.round(n)}s`}
          sub="CAPAS vs reactive"
          icon={<IconClock />}
          iconClass="text-capas"
        />
      </div>

      <RpsChart
        data={chartData.length ? chartData : [{ tick: 0, rps: 800, hype: 0, forecast: 800 }]}
        activeEvent={snap.activeEvent}
        eventStartTick={snap.config?.injectedAtTick}
      />
    </section>
  );
}
