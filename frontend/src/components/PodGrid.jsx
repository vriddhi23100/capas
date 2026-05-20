import { motion, AnimatePresence } from 'framer-motion';

/**
 * Netflix-style pod circles (28px).
 * @param {{ scaler: object, focus: string, name: string }} props
 * @returns {JSX.Element}
 */
export default function PodGrid({ scaler, focus, name }) {
  const pods = [];
  const active = scaler?.pods || 0;
  const warming = scaler?.warming || 0;
  const standby = name === 'CAPAS' ? scaler?.standby || 0 : 0;
  const total = Math.min(30, Math.max(10, active + warming + standby + 4));

  for (let i = 0; i < total; i++) {
    if (i < active) pods.push({ id: `a-${i}`, status: 'active' });
    else if (i < active + warming) pods.push({ id: `w-${i}`, status: 'warming' });
    else if (i < active + warming + standby) pods.push({ id: `s-${i}`, status: 'standby' });
    else pods.push({ id: `i-${i}`, status: 'idle' });
  }

  const highlighted = focus === name;
  const borderAccent =
    name === 'Reactive'
      ? 'border-l-netflix'
      : name === 'Predictive'
        ? 'border-l-warning'
        : 'border-l-success';

  return (
    <motion.div
      className={`flat-card p-4 transition-colors hover:bg-tile/50 ${
        highlighted ? 'ring-1 ring-success/30' : ''
      } ${borderAccent} border-l-4`}
    >
      <p className="text-[0.75rem] uppercase tracking-[0.1em] text-text-secondary mb-3">{name}</p>
      <div className="flex flex-wrap gap-2 max-w-full">
        <AnimatePresence mode="popLayout">
          {pods.map((pod) => (
            <PodCircle key={pod.id} status={pod.status} />
          ))}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

/**
 * Single pod circle.
 * @param {{ status: string }} props
 */
function PodCircle({ status }) {
  const base = 'w-7 h-7 rounded-full flex-shrink-0';

  if (status === 'active') {
    return (
      <motion.div
        layout
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        exit={{ scale: 0 }}
        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
        className={`${base} bg-success`}
        style={{ boxShadow: '0 0 8px #46d369' }}
        title="active"
      />
    );
  }
  if (status === 'warming') {
    return (
      <motion.div
        layout
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        exit={{ scale: 0 }}
        className={`${base} bg-warning/30 pod-warming`}
        title="warming"
      />
    );
  }
  if (status === 'standby') {
    return (
      <motion.div
        layout
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        exit={{ scale: 0 }}
        className={`${base} bg-success pod-standby`}
        style={{ boxShadow: '0 0 6px rgba(0,113,235,0.5)' }}
        title="standby"
      />
    );
  }
  return (
    <motion.div
      layout
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      exit={{ scale: 0 }}
      className={`${base} bg-[#333333]`}
      title="idle"
    />
  );
}
