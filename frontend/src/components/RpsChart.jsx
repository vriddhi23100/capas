import { useMemo } from 'react';
import {
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  ReferenceArea,
} from 'recharts';

const tickStyle = { fontSize: 11, fill: '#808080' };
const tooltipStyle = {
  background: '#2a2a2a',
  border: '1px solid #333333',
  borderRadius: 8,
  color: '#ffffff',
};

/**
 * Live RPS chart — Netflix dark styling.
 * @param {{ data: object[], activeEvent?: object, eventStartTick?: number }} props
 * @returns {JSX.Element}
 */
export default function RpsChart({ data, activeEvent, eventStartTick }) {
  const maxRps = useMemo(() => Math.max(...data.map((d) => d.rps || 0), 1000), [data]);

  const enriched = useMemo(
    () =>
      data.map((d) => ({
        ...d,
        hypeScaled: (d.hype ?? 0) * maxRps,
      })),
    [data, maxRps]
  );

  const spikeStart = eventStartTick ?? (activeEvent ? data[data.length - 1]?.tick : null);
  const spikeEnd = spikeStart != null ? spikeStart + 12 : null;

  return (
    <div className="h-72">
      <p className="label-upper mb-2">Live traffic — RPS</p>
      <ResponsiveContainer width="100%" height="92%">
        <ComposedChart data={enriched}>
          <CartesianGrid stroke="#2a2a2a" strokeDasharray="3 3" vertical={false} />
          {spikeStart != null && spikeEnd != null && (
            <ReferenceArea
              x1={spikeStart}
              x2={spikeEnd}
              fill="#e50914"
              fillOpacity={0.08}
            />
          )}
          <XAxis dataKey="tick" tick={tickStyle} axisLine={false} tickLine={false} />
          <YAxis
            yAxisId="left"
            tick={tickStyle}
            axisLine={false}
            tickLine={false}
            domain={[0, 'auto']}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            tick={tickStyle}
            axisLine={false}
            tickLine={false}
            domain={[0, maxRps]}
            hide
          />
          <Tooltip contentStyle={tooltipStyle} />
          <Legend wrapperStyle={{ color: '#b3b3b3', fontSize: 12 }} />
          <Line
            yAxisId="left"
            type="monotone"
            dataKey="rps"
            stroke="#e50914"
            strokeWidth={2.5}
            dot={false}
            name="Actual RPS"
          />
          <Line
            yAxisId="left"
            type="monotone"
            dataKey="forecast"
            stroke="#8b5cf6"
            strokeWidth={1.5}
            strokeDasharray="6 4"
            opacity={0.7}
            dot={false}
            name="Forecast"
          />
          <Line
            yAxisId="left"
            type="monotone"
            dataKey="hypeScaled"
            stroke="#f5a623"
            strokeWidth={1.5}
            dot={false}
            name="HypeScore × max"
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
