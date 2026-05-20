import { motion } from 'framer-motion';

/** @type {import('./BlackSwanEventGrid.jsx').EventTheme[]} */
export const EVENT_THEMES = [
  {
    id: 'ipl-final',
    name: 'BCCI IPL Final Tickets',
    desc: 'Match-day ticket rush plus live stream load on the same edge.',
    site: 'sports.moviemafia.in/ipl',
    siteLabel: 'Sports Hub',
    category: 'Cricket · Tickets',
    leadTicks: 8,
    magnitude: 8,
    theme: 'sport',
    chips: ['IPL', 'Final'],
  },
  {
    id: 'hotstar-down',
    name: 'Hotstar Goes Down',
    desc: 'Competitor CDN fails — audiences fail over to MovieMafia playback.',
    site: 'status.cdnwatch.io/hotstar',
    siteLabel: 'CDN Monitor',
    category: 'Streaming · Outage',
    leadTicks: 8,
    magnitude: 6,
    theme: 'streaming',
    chips: ['OUTAGE', 'Failover'],
  },
  {
    id: 'celebrity',
    name: 'Celebrity Controversy',
    desc: 'Tabloid cycle on Reddit and NewsAPI — sustained hype, not a single spike.',
    site: 'buzz.entertainmentdaily.in',
    siteLabel: 'Entertainment',
    category: 'News · Social',
    leadTicks: 8,
    magnitude: 5,
    theme: 'entertainment',
    chips: ['Trending', 'Viral'],
  },
  {
    id: 'super-over',
    name: 'IPL Super Over',
    desc: 'Ultra-short live burst — tests CAPAS emergency path and instant scale.',
    site: 'live.moviemafia.in/super-over',
    siteLabel: 'Live Center',
    category: 'Live · Cricket',
    leadTicks: 8,
    magnitude: 10,
    theme: 'live',
    chips: ['LIVE', 'T20'],
  },
];

const THEME_STYLES = {
  sport: {
    chrome: 'bg-[#0f2e1a] border-[#2d6a4f]/40',
    accent: 'text-[#52b788]',
    badge: 'bg-[#2d6a4f] text-[#d8f3dc]',
    glow: 'hover:ring-[#2d6a4f]/50',
    pattern: 'from-[#0f2e1a]/80 to-transparent',
    icon: '🏏',
  },
  streaming: {
    chrome: 'bg-[#1a1030] border-[#6c3fc5]/40',
    accent: 'text-[#b794f6]',
    badge: 'bg-[#6c3fc5] text-white',
    glow: 'hover:ring-[#6c3fc5]/50',
    pattern: 'from-[#1a1030]/90 to-transparent',
    icon: '📺',
  },
  entertainment: {
    chrome: 'bg-[#2a1520] border-[#c9184a]/40',
    accent: 'text-[#ff8fab]',
    badge: 'bg-[#c9184a] text-white',
    glow: 'hover:ring-[#c9184a]/50',
    pattern: 'from-[#2a1520]/90 to-transparent',
    icon: '✦',
  },
  live: {
    chrome: 'bg-[#1a0a0a] border-netflix/50',
    accent: 'text-netflix',
    badge: 'bg-netflix text-white',
    glow: 'hover:ring-netflix/50',
    pattern: 'from-netflix/20 to-transparent',
    icon: '🔴',
  },
};

/**
 * @param {string} eventId
 * @param {object} snap
 * @returns {'idle'|'scheduled'|'live'}
 */
function eventStatus(eventId, snap) {
  if (snap.activeEvent?.id === eventId) return 'live';
  if (snap.config?.injectedEventId === eventId) return 'scheduled';
  return 'idle';
}

const STATUS_LABEL = {
  idle: { text: 'Ready', className: 'bg-tile text-muted' },
  scheduled: { text: 'Scheduled', className: 'bg-warning/20 text-warning' },
  live: { text: 'LIVE', className: 'bg-netflix text-white animate-pulse' },
};

/**
 * Four themed Black Swan event cards — click to inject.
 */
export default function BlackSwanEventGrid({ snap, onInject, onStart }) {
  return (
    <section>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-4">
        <div>
          <p className="label-upper text-warning">Black Swan triggers</p>
          <h2 className="text-xl font-bold text-text-primary mt-1">
            Inject an external shock
          </h2>
          <p className="text-xs text-muted mt-1 max-w-lg">
            Each card mirrors a real signal source. HypeScore ramps ~8 ticks before traffic hits.
            Start the simulation first, then click an event.
          </p>
        </div>
        <button
          type="button"
          onClick={onStart}
          className="text-xs font-bold px-4 py-2 bg-success text-bg rounded shrink-0"
        >
          Start simulation
        </button>
      </div>

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {EVENT_THEMES.map((ev) => {
          const style = THEME_STYLES[ev.theme];
          const status = eventStatus(ev.id, snap);
          const st = STATUS_LABEL[status];

          return (
            <motion.button
              key={ev.id}
              type="button"
              onClick={() => onInject(ev.id)}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.99 }}
              className={`text-left flat-card overflow-hidden ring-1 ring-transparent transition-shadow ${style.glow} focus:outline-none focus:ring-2 focus:ring-white/20`}
            >
              {/* Themed browser chrome */}
              <div className={`px-3 py-2 border-b ${style.chrome} flex items-center gap-2`}>
                <span className="flex gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#ff5f57]" />
                  <span className="w-2 h-2 rounded-full bg-[#febc2e]" />
                  <span className="w-2 h-2 rounded-full bg-[#28c840]" />
                </span>
                <span className={`text-[10px] truncate flex-1 font-mono opacity-80 ${style.accent}`}>
                  {ev.site}
                </span>
                <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded ${style.badge}`}>
                  {ev.siteLabel}
                </span>
              </div>

              {/* Content */}
              <div className="p-4 relative">
                <div
                  className={`absolute inset-0 bg-gradient-to-b ${style.pattern} pointer-events-none`}
                  aria-hidden
                />
                <div className="relative">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="text-2xl leading-none" aria-hidden>
                      {style.icon}
                    </span>
                    <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${st.className}`}>
                      {st.text}
                    </span>
                  </div>
                  <p className={`text-[10px] font-semibold uppercase tracking-wide ${style.accent}`}>
                    {ev.category}
                  </p>
                  <h3 className="text-sm font-bold text-text-primary mt-1 leading-snug">{ev.name}</h3>
                  <p className="text-[11px] text-muted mt-1.5 leading-relaxed line-clamp-2">{ev.desc}</p>
                  <div className="flex flex-wrap gap-1 mt-3">
                    {ev.chips.map((c) => (
                      <span key={c} className="text-[9px] font-bold px-1.5 py-0.5 bg-tile text-muted rounded">
                        {c}
                      </span>
                    ))}
                    <span className="text-[9px] text-muted ml-auto">
                      ×{ev.magnitude} · T−{ev.leadTicks}
                    </span>
                  </div>
                  <p className="text-[10px] text-muted mt-3 pt-3 border-t border-border">
                    Click to inject →
                  </p>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}
