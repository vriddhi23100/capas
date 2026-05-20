import RpsChart from './RpsChart';
import HypeGauge from './HypeGauge';
import SignalFeed from './SignalFeed';

/**
 * Live traffic chart + HypeScore + external signals.
 */
export default function LiveSignalsPanel({ snap, chartData }) {
  const signals = { ...snap.signals, hype_score: snap.hypeScore, mode: snap.signals?.mode };

  return (
    <section className="grid lg:grid-cols-[1.6fr_1fr] gap-4">
      <div className="flat-card p-4">
        <p className="label-upper text-muted mb-1">Live traffic</p>
        <h2 className="text-base font-bold text-text-primary mb-3">RPS · forecast · hype</h2>
        <RpsChart
          data={chartData.length ? chartData : [{ tick: 0, rps: 800, hype: 0, forecast: 800 }]}
          activeEvent={snap.activeEvent}
          eventStartTick={snap.config?.injectedAtTick}
        />
      </div>
      <div className="space-y-4">
        <HypeGauge score={snap.hypeScore ?? 0} state={snap.capaState || 'NORMAL'} />
        <SignalFeed signals={signals} />
      </div>
    </section>
  );
}
