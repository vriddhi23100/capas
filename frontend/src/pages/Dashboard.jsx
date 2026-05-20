import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSimulationContext } from '../context/SimulationContext';
import DashboardHeader from '../components/DashboardHeader';
import BlackSwanEventGrid from '../components/BlackSwanEventGrid';
import ScalerComparisonPanel from '../components/ScalerComparisonPanel';
import LiveSignalsPanel from '../components/LiveSignalsPanel';
import EventLog from '../components/EventLog';

/**
 * CAPAS control room — focused dashboard.
 */
export default function Dashboard() {
  const { snap, start, pause, reset, inject, setConfig } = useSimulationContext();
  const [flash, setFlash] = useState(false);

  const chartData = useMemo(() => {
    const hist = snap.history || [];
    return hist.map((h, i) => ({
      tick: h.tick,
      rps: h.rps,
      hype: snap.hypeScore,
      forecast: snap.forecast?.[i % 3] ?? h.rps,
    }));
  }, [snap.history, snap.hypeScore, snap.forecast]);

  const handleInject = (id) => {
    setFlash(true);
    inject(id);
    setTimeout(() => setFlash(false), 600);
  };

  const config = snap.config || { demoMode: true, speed: 1 };

  return (
    <div className="space-y-8 pb-8">
      <AnimatePresence>
        {flash && (
          <motion.div
            className="fixed inset-0 z-[100] swan-flash-overlay pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
        )}
      </AnimatePresence>

      <DashboardHeader
        snap={snap}
        onStart={start}
        onPause={pause}
        onReset={reset}
        config={config}
        setConfig={setConfig}
      />

      <BlackSwanEventGrid snap={snap} onInject={handleInject} onStart={start} />

      <ScalerComparisonPanel snap={snap} />

      <LiveSignalsPanel snap={snap} chartData={chartData} />

      <EventLog log={snap.log} />
    </div>
  );
}
