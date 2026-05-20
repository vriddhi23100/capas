import { IconRefresh } from './ui/Icons';

const EVENTS = [
  {
    id: 'hotstar-down',
    title: 'Competitor outage: Hotstar goes down',
    desc: 'Users flood MovieMafia live streams when rival CDN fails',
  },
  {
    id: 'ipl-final',
    title: 'BCCI IPL Final tickets',
    desc: 'Ticket surge + simultaneous live stream spike',
  },
  {
    id: 'super-over',
    title: 'IPL Super Over',
    desc: 'Short intense burst — tests emergency scale path',
  },
  {
    id: 'celebrity',
    title: 'Celebrity controversy',
    desc: 'Sustained news + social chatter over multiple ticks',
  },
];

/**
 * Right sidebar — inject Black Swan events (full row clickable).
 */
export default function BlackSwanTriggers({ onInject, onReset, pendingEventId }) {
  return (
    <aside className="flat-card p-4 h-full flex flex-col min-h-[320px]">
      <div className="flex items-start justify-between gap-2 mb-1">
        <p className="label-upper text-warning">Black Swan triggers</p>
        <button
          type="button"
          onClick={onReset}
          className="text-muted hover:text-text-primary p-1"
          title="Reset simulation"
          aria-label="Reset"
        >
          <IconRefresh />
        </button>
      </div>
      <h2 className="text-base font-bold text-text-primary mb-4">Inject external event</h2>
      <ul className="flex-1 overflow-y-auto divide-y divide-border -mx-1">
        {EVENTS.map((ev) => (
          <li key={ev.id}>
            <button
              type="button"
              onClick={() => onInject(ev.id)}
              className={`w-full text-left px-2 py-3 transition-colors hover:bg-tile rounded ${
                pendingEventId === ev.id ? 'bg-tile' : ''
              }`}
            >
              <p className="text-sm font-semibold text-text-primary leading-snug">{ev.title}</p>
              <p className="text-xs text-muted mt-1 leading-relaxed">{ev.desc}</p>
            </button>
          </li>
        ))}
      </ul>
    </aside>
  );
}
