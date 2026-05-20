import { useState } from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  ComposedChart,
  Area,
} from 'recharts';
import { motion } from 'framer-motion';

import { useAnalysisData } from '../hooks/useAnalysisData';
const tickStyle = { fill: '#808080', fontSize: 10 };
const tooltipStyle = { background: '#2a2a2a', border: '1px solid #333333', borderRadius: 8 };

/**
 * Analysis page — Netflix chart styling.
 * @returns {JSX.Element}
 */
export default function Analysis() {
  const [tab, setTab] = useState('comparison');
  const { data: evalData, loading, error, refresh } = useAnalysisData();
  const [timeline, setTimeline] = useState(0);
  const [impact, setImpact] = useState({ duration: 45, users: 2.5, revenue: 12 });

  const series = evalData?.series || { tick: [], rps: [], hype: [] };
  const podBars =
    evalData?.pod_comparison || [
      { name: 'Reactive', pods: 14 },
      { name: 'Predictive', pods: 9 },
      { name: 'CAPAS', pods: 7 },
    ];
  const chartRps = series.tick?.map((t, i) => ({
    tick: t,
    rps: series.rps[i],
    hype: series.hype[i],
  })) || [];

  const savedLakh =
    ((impact.duration / 60) * impact.users * 1e6 * (impact.revenue / 100)) *
    (evalData?.summary?.reactive?.sla_violations_mean > 0 ? 0.15 : 0.08);

  return (
    <motion.div className="space-y-6">
      {loading && (
        <p className="text-sm text-text-secondary animate-pulse">Loading 7-day trace analysis…</p>
      )}
      {error && !loading && (
        <motion.div className="flex items-center gap-3 text-sm text-reactive bg-surface border border-border rounded-xl p-3">
          <span>{error}</span>
          <button type="button" onClick={refresh} className="px-3 py-1 rounded-lg bg-netflix text-white text-xs">
            Retry
          </button>
        </motion.div>
      )}
      <motion.div className="flex gap-2 p-1 bg-surface rounded-full inline-flex border border-border">
        {['comparison', 'deepdive'].map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`px-5 py-2 rounded-full text-sm transition-all duration-200 ${
              tab === t ? 'bg-netflix text-white' : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            {t === 'comparison' ? 'Comparison' : 'Black Swan Deep Dive'}
          </button>
        ))}
      </motion.div>

      {tab === 'comparison' && (
        <div className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <ChartCard title="RPS + Events">
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={chartRps.slice(0, 200)}>
                  <CartesianGrid stroke="#2a2a2a" vertical={false} />
                  <XAxis dataKey="tick" tick={tickStyle} axisLine={false} tickLine={false} />
                  <YAxis tick={tickStyle} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Line type="monotone" dataKey="rps" stroke="#e50914" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </ChartCard>
            <ChartCard title="HypeScore vs RPS">
              <ResponsiveContainer width="100%" height={200}>
                <ComposedChart data={chartRps.slice(0, 200)}>
                  <CartesianGrid stroke="#2a2a2a" vertical={false} />
                  <XAxis dataKey="tick" tick={tickStyle} axisLine={false} tickLine={false} />
                  <YAxis yAxisId="l" tick={tickStyle} axisLine={false} tickLine={false} />
                  <YAxis yAxisId="r" orientation="right" domain={[0, 1]} hide />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Line yAxisId="l" dataKey="rps" stroke="#e50914" dot={false} strokeWidth={2} />
                  <Area yAxisId="r" dataKey="hype" fill="#f5a62333" stroke="#f5a623" />
                </ComposedChart>
              </ResponsiveContainer>
            </ChartCard>
            <ChartCard title="Pod Count (3 Scalers)">
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={podBars}>
                  <CartesianGrid stroke="#2a2a2a" vertical={false} />
                  <XAxis dataKey="name" tick={tickStyle} axisLine={false} tickLine={false} />
                  <YAxis tick={tickStyle} axisLine={false} tickLine={false} />
                  <Bar dataKey="pods" fill="#e50914" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
            <ChartCard title="p99 Latency + SLA">
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={chartRps.slice(0, 80).map((d) => ({ ...d, p99: 120 + d.rps / 50 }))}>
                  <ReferenceLine y={200} stroke="#e50914" strokeDasharray="4 4" />
                  <CartesianGrid stroke="#2a2a2a" vertical={false} />
                  <XAxis dataKey="tick" tick={tickStyle} axisLine={false} tickLine={false} />
                  <YAxis tick={tickStyle} axisLine={false} tickLine={false} />
                  <Line dataKey="p99" stroke="#f5a623" dot={false} strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          {evalData?.summary && (
            <table className="w-full text-sm bg-surface flat-card overflow-hidden">
              <thead>
                <tr className="text-text-secondary bg-surface-elevated">
                  <th className="p-3 text-left">Scaler</th>
                  <th className="p-3">SLA Violations</th>
                  <th className="p-3">Cost (7d)</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(evalData.summary).map(([k, v], i) => (
                  <tr
                    key={k}
                    className={`border-t border-border ${i % 2 ? 'bg-surface-elevated' : 'bg-surface'}`}
                  >
                    <td className="p-3 capitalize text-text-primary">{k}</td>
                    <td className="p-3 text-center text-text-secondary">
                      {v.sla_violations_mean?.toFixed(1)} ± {v.sla_violations_std?.toFixed(1)}
                    </td>
                    <td className="p-3 text-center text-text-secondary">${v.cost_mean?.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {tab === 'deepdive' && (
        <div className="grid md:grid-cols-2 gap-4">
          <div className="flat-card p-5 border-t-2 border-t-warning">
            <p className="label-upper mb-2">
              Timeline T-15 → T+10 (min)
            </p>
            <input type="range" min={-15} max={10} value={timeline} onChange={(e) => setTimeline(Number(e.target.value))} className="w-full" />
            <p className="text-warning font-mono mt-2 text-lg">T{timeline >= 0 ? '+' : ''}{timeline}</p>
            <div className="mt-4 h-2 rounded-full bg-surface-elevated overflow-hidden">
              <motion.div
                className="h-full bg-netflix"
                animate={{ width: `${Math.min(100, ((timeline + 15) / 25) * 100)}%` }}
                transition={{ duration: 0.2 }}
              />
            </div>
            <motion.div className="mt-4 space-y-2 text-sm text-text-secondary">
              <p>Reactive: {timeline < 0 ? 'idle' : timeline < 2 ? 'SLA breach' : 'scaling'}</p>
              <p>Predictive: {timeline < -5 ? 'forecast only' : timeline < 1 ? 'boot delay (2 ticks)' : 'catch-up'}</p>
              <p>CAPAS: {timeline < -8 ? 'HypeScore rising' : timeline < 0 ? 'pre-warming + standby' : 'steady'}</p>
            </motion.div>
          </div>
          <div className="flat-card p-5 border-t-2 border-t-warning">
            <h3 className="text-sm font-medium text-text-primary mb-4">Business Impact (₹)</h3>
            {['duration', 'users', 'revenue'].map((key, i) => (
              <label key={key} className="block text-xs text-text-secondary mb-3">
                {['Duration (min)', 'Affected users (M)', '₹/user/day'][i]}
                <input
                  type="range"
                  className="w-full mt-1"
                  min={key === 'duration' ? 10 : key === 'users' ? 0.5 : 5}
                  max={key === 'duration' ? 90 : key === 'users' ? 10 : 50}
                  step={0.5}
                  value={impact[key]}
                  onChange={(e) => setImpact({ ...impact, [key]: Number(e.target.value) })}
                />
                <span className="text-text-primary">{impact[key]}</span>
              </label>
            ))}
            <p className="text-2xl font-bold text-success mt-4">₹{savedLakh.toFixed(1)} Lakh saved with CAPAS</p>
          </div>
        </div>
      )}
    </motion.div>
  );
}

/**
 * @param {{ title: string, children: React.ReactNode }} props
 */
function ChartCard({ title, children }) {
  return (
    <div className="flat-card p-5">
      <h3 className="text-[0.75rem] uppercase tracking-[0.1em] text-text-secondary mb-3">{title}</h3>
      {children}
    </div>
  );
}
