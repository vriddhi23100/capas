import { motion } from 'framer-motion';

const FALLBACK = [
  {
    title: 'MovieMafia traffic steady — CAPAS monitoring OTT and ticket demand',
    source: 'Demo',
    url: '#',
  },
  {
    title: 'Weekend streaming releases expected to lift sign-ups',
    source: 'Demo',
    url: '#',
  },
];

/**
 * Latest headlines driving hype (live NewsAPI or demo fallback).
 * @param {{ headlines?: object[], mode?: string }} props
 * @returns {JSX.Element}
 */
export default function NewsHeadlines({ headlines, mode = 'demo' }) {
  const items = headlines?.length ? headlines : FALLBACK;

  return (
    <motion.div className="flat-card p-5 border-t-2 border-t-warning">
      <motion.div className="flex items-center justify-between mb-3">
        <h3 className="text-[0.75rem] uppercase tracking-[0.1em] text-text-secondary">
          Signals in the news
        </h3>
        <span className="text-[10px] text-muted uppercase">{mode === 'live' ? 'Live' : 'Demo'}</span>
      </motion.div>
      <ul className="space-y-3 max-h-48 overflow-y-auto">
        {items.slice(0, 6).map((item, i) => (
          <motion.li
            key={`${item.title}-${i}`}
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className="border-b border-border/50 pb-2 last:border-0"
          >
            <a
              href={item.url || '#'}
              target="_blank"
              rel="noreferrer"
              className="text-sm text-text-primary hover:text-warning line-clamp-2 transition-colors"
            >
              {item.title}
            </a>
            <p className="text-[10px] text-muted mt-1">{item.source}</p>
          </motion.li>
        ))}
      </ul>
    </motion.div>
  );
}
