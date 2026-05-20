import { motion, AnimatePresence } from 'framer-motion';

const DOT = {
  ok: 'bg-success',
  alert: 'bg-warning',
  violation: 'bg-netflix',
  capas: 'bg-success',
};

/**
 * Event log with slide-in entries.
 * @param {{ log: object[] }} props
 * @returns {JSX.Element}
 */
export default function EventLog({ log }) {
  const entries = (log || []).slice(0, 12);

  return (
    <motion.div className="flat-card p-4 max-h-48 overflow-hidden flex flex-col">
      <p className="label-upper text-muted mb-2">Event log</p>
      <ul className="space-y-2 overflow-y-auto flex-1">
        <AnimatePresence initial={false}>
          {entries.map((e, i) => {
            const dot =
              e.message?.includes('CAPAS') && e.level === 'alert'
                ? DOT.capas
                : DOT[e.level] || 'bg-muted';
            return (
              <motion.li
                key={`${e.tick}-${e.ts}-${i}`}
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="flex gap-3 text-xs"
              >
                <span className={`w-2 h-2 rounded-full mt-1 flex-shrink-0 ${dot}`} />
                <div>
                  <span className="text-muted font-mono">T{e.tick} · </span>
                  <span
                    className={
                      e.level === 'violation'
                        ? 'text-netflix'
                        : e.level === 'alert'
                          ? 'text-warning'
                          : 'text-text-secondary'
                    }
                  >
                    {e.message}
                  </span>
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
    </motion.div>
  );
}
