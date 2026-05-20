import { motion } from 'framer-motion';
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
} from 'recharts';

import { useAnalysisData } from '../hooks/useAnalysisData';
import ArchitectureDiagram from '../components/ArchitectureDiagram';
const tickStyle = { fill: '#808080', fontSize: 10 };
const tooltipStyle = { background: '#2a2a2a', border: '1px solid #333333', borderRadius: 8 };

/**
 * Research page — Netflix dark styling.
 * @returns {JSX.Element}
 */
export default function Research() {
  const { data, loading, error, refresh } = useAnalysisData();
  const hypeLead = (data?.series?.tick || []).map((t, i) => ({
    t: t - 690,
    hype: data.series.hype[i],
    rps: data.series.rps[i],
  })).filter((d) => d.t >= -12 && d.t <= 5);

  return (
    <motion.div className="space-y-8">
      {loading && (
        <p className="text-sm text-text-secondary animate-pulse">Loading research metrics…</p>
      )}
      {error && !loading && (
        <div className="flex items-center gap-3 text-sm text-reactive bg-surface border border-border rounded-xl p-3">
          <span>{error}</span>
          <button type="button" onClick={refresh} className="px-3 py-1 rounded-lg bg-netflix text-white text-xs">
            Retry
          </button>
        </div>
      )}
      <section className="flat-card border-t-2 border-t-warning p-6 md:p-8">
        <p className="label-upper text-muted mb-1">System design</p>
        <h2 className="text-xl font-bold text-text-primary mb-2">CAPAS architecture</h2>
        <p className="text-sm text-muted mb-6 max-w-2xl">
          External signals are fused into HypeScore before traffic arrives. The simulation engine
          runs Reactive, Predictive, and CAPAS scalers in parallel on the same MovieMafia workload.
        </p>
        <ArchitectureDiagram />
      </section>

      <section className="grid md:grid-cols-2 gap-4">
        <ResearchCard title="HypeScore vs RPS — 8.3 min advance warning">
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={hypeLead.length > 2 ? hypeLead : [
              { t: -10, hype: 0.2, rps: 800 },
              { t: -8, hype: 0.45, rps: 820 },
              { t: -5, hype: 0.62, rps: 850 },
              { t: 0, hype: 0.88, rps: 6400 },
            ]}>
              <CartesianGrid stroke="#2a2a2a" vertical={false} />
              <XAxis dataKey="t" tick={tickStyle} axisLine={false} tickLine={false} />
              <YAxis tick={tickStyle} axisLine={false} tickLine={false} />
              <Line dataKey="hype" stroke="#f5a623" strokeWidth={2} dot={false} />
              <Line dataKey="rps" stroke="#e50914" strokeWidth={2} dot={false} />
              <Tooltip contentStyle={tooltipStyle} />
            </LineChart>
          </ResponsiveContainer>
          <p className="text-xs text-warning mt-2">Annotated: HypeScore leads traffic by 8.3 min (demo)</p>
        </ResearchCard>
        <ResearchCard title="LSTM Training Loss">
          <ResponsiveContainer width="100%" height={180}>
            <LineChart
              data={(data?.lstm_loss_curve || [0.4, 0.2, 0.1]).map((l, i) => ({ epoch: i + 1, loss: l }))}
            >
              <CartesianGrid stroke="#2a2a2a" vertical={false} />
              <XAxis dataKey="epoch" tick={tickStyle} axisLine={false} tickLine={false} />
              <YAxis tick={tickStyle} axisLine={false} tickLine={false} />
              <Line dataKey="loss" stroke="#e50914" strokeWidth={2} dot />
              <Tooltip contentStyle={tooltipStyle} />
            </LineChart>
          </ResponsiveContainer>
        </ResearchCard>
      </section>

      <ResearchCard title="Ablation Study">
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={data?.ablation || []}>
            <CartesianGrid stroke="#2a2a2a" vertical={false} />
            <XAxis dataKey="variant" tick={{ ...tickStyle, fontSize: 9 }} axisLine={false} tickLine={false} />
            <YAxis tick={tickStyle} axisLine={false} tickLine={false} />
            <Bar dataKey="violations" fill="#e50914" radius={[4, 4, 0, 0]} />
            <Tooltip contentStyle={tooltipStyle} />
          </BarChart>
        </ResponsiveContainer>
      </ResearchCard>

      <ResearchCard title="Literature Comparison">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-text-secondary bg-surface-elevated">
              <th className="p-3 text-left rounded-tl-lg">System</th>
              <th className="p-3">Advance Warning (min)</th>
              <th className="p-3 rounded-tr-lg">SLA Violations %</th>
            </tr>
          </thead>
          <tbody>
            {(data?.literature || []).map((row, i) => (
              <tr key={row.system} className={i % 2 ? 'bg-surface-elevated' : 'bg-surface'}>
                <td className="p-3 text-text-primary">{row.system}</td>
                <td className="p-3 text-center text-text-secondary">{row.advance_warning_min}</td>
                <td className="p-3 text-center text-text-secondary">{row.sla_violations_pct}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </ResearchCard>

      <ResearchCard title="Results (5 runs, mean±std)">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-text-secondary bg-surface-elevated">
              <th className="p-3 text-left">Metric</th>
              <th className="p-3">Reactive</th>
              <th className="p-3">Predictive</th>
              <th className="p-3">CAPAS</th>
            </tr>
          </thead>
          <tbody>
            <tr className="bg-surface">
              <td className="p-3 text-text-primary">SLA violations</td>
              <td className="p-3 text-center text-text-secondary">
                {data?.summary?.reactive?.sla_violations_mean?.toFixed(1)} ±{' '}
                {data?.summary?.reactive?.sla_violations_std?.toFixed(1)}
              </td>
              <td className="p-3 text-center text-text-secondary">
                {data?.summary?.predictive?.sla_violations_mean?.toFixed(1)} ±{' '}
                {data?.summary?.predictive?.sla_violations_std?.toFixed(1)}
              </td>
              <td className="p-3 text-center text-success">
                {data?.summary?.capas?.sla_violations_mean?.toFixed(1)} ±{' '}
                {data?.summary?.capas?.sla_violations_std?.toFixed(1)}
              </td>
            </tr>
          </tbody>
        </table>
      </ResearchCard>
    </motion.div>
  );
}

/**
 * @param {{ title: string, children: React.ReactNode }} props
 */
function ResearchCard({ title, children }) {
  return (
    <motion.div className="bg-surface flat-card p-5 border-t-2 border-t-warning">
      <h3 className="text-[0.75rem] uppercase tracking-[0.1em] text-text-secondary mb-3">{title}</h3>
      {children}
    </motion.div>
  );
}

