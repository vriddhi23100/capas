import { AnimatePresence, motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useSimulationContext } from '../context/SimulationContext';

/**
 * Minimal top bar — transient Black Swan alert pill only.
 */
export default function Navbar() {
  const { snap } = useSimulationContext();

  const live = Boolean(snap.activeEvent);
  const scheduled =
    !live &&
    snap.scheduledEvent &&
    (snap.scheduledEvent.fireAt ?? 0) > (snap.tick ?? 0);
  const showAlert = live || scheduled || snap.showFloodAlert;

  const alertText = live
    ? 'Traffic flood: viewers are hitting movieMafia playback'
    : scheduled
      ? `Black Swan inbound — HypeScore rising (${(snap.scheduledEvent.fireAt ?? 0) - (snap.tick ?? 0)} ticks)`
      : 'Traffic flood: viewers are hitting movieMafia playback';

  return (
    <header className="sticky top-0 z-50 bg-bg border-b border-border">
      <motion.div className="max-w-[1400px] mx-auto px-4 md:px-6 h-12 flex items-center gap-4">
        <Link to="/" className="flex items-baseline gap-2 shrink-0">
          <span className="text-netflix font-bold text-lg lowercase tracking-tight">movieMafia</span>
          <span className="text-muted text-[10px] uppercase tracking-label hidden sm:inline">
            CAPAS control room
          </span>
        </Link>

        <AnimatePresence mode="wait">
          {showAlert && (
            <motion.div
              key={live ? 'live' : 'scheduled'}
              initial={{ opacity: 0, y: -8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.96 }}
              transition={{ duration: 0.25 }}
              className="flex-1 flex justify-center min-w-0"
            >
              <p
                className={`text-[11px] sm:text-xs font-semibold px-3 py-1 rounded-full truncate max-w-md sm:max-w-xl text-center ${
                  live ? 'text-bg bg-warning' : 'text-warning bg-warning/15 border border-warning/40'
                }`}
              >
                {alertText}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className={`flex items-center gap-4 shrink-0 ${showAlert ? '' : 'ml-auto'}`}>
          <Link to="/analysis" className="text-xs text-muted hover:text-text-primary transition-colors">
            Analysis
          </Link>
          <Link to="/research" className="text-xs text-muted hover:text-text-primary transition-colors">
            Research
          </Link>
          <span className="text-xs text-success flex items-center gap-1.5">
            <span className="live-dot w-1.5 h-1.5 rounded-full bg-success" />
            LIVE
          </span>
        </div>
      </motion.div>
    </header>
  );
}
