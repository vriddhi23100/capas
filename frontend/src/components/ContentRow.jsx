/**
 * Three content-style cards — map to demo scenarios / inject actions.
 */
const CARDS = [
  {
    id: 'super-over',
    tag: 'Streaming now',
    tagClass: 'text-netflix',
    badge: 'Surging',
    badgeClass: 'bg-netflix text-white',
    title: 'Final Over: Live Now',
    subtitle: 'IPL Super Over · live edge traffic',
    pills: [{ t: 'LIVE', c: 'bg-netflix text-white' }, { t: '4K', c: 'bg-tile text-muted' }],
    slots: (snap) => Math.round((snap.rps ?? 800) * 15.9).toLocaleString(),
    primary: true,
  },
  {
    id: 'ipl-final',
    tag: 'Tonight, 9:00 PM',
    tagClass: 'text-warning',
    badge: 'High',
    badgeClass: 'bg-warning text-bg',
    title: 'Delhi Heist — S1 Premiere',
    subtitle: 'IPL Final tickets + premiere stream',
    pills: [{ t: 'NEW', c: 'bg-tile text-muted' }, { t: 'HD', c: 'bg-tile text-muted' }],
    slots: (snap) => Math.round((snap.predictive?.pods ?? 2) * 1240).toLocaleString(),
    primary: false,
  },
  {
    id: 'celebrity',
    tag: 'Weekend drop',
    tagClass: 'text-muted',
    badge: 'Rising',
    badgeClass: 'bg-tile text-muted border border-border',
    title: 'Monsoon Case Files',
    subtitle: 'Celebrity buzz · sustained hype curve',
    pills: [
      { t: 'FILM', c: 'bg-tile text-muted' },
      { t: 'HDR', c: 'bg-tile text-muted' },
    ],
    slots: (snap) => Math.round((snap.reactive?.pods ?? 2) * 980).toLocaleString(),
    primary: false,
  },
];

export default function ContentRow({ snap, onInject, onStart }) {
  return (
    <section className="grid md:grid-cols-3 gap-4">
      {CARDS.map((card) => (
        <article key={card.id} className="flat-card p-4 flex flex-col relative">
          <span
            className={`absolute top-4 right-4 text-[10px] font-bold uppercase px-2 py-0.5 rounded ${card.badgeClass}`}
          >
            {card.badge}
          </span>
          <p className={`label-upper ${card.tagClass}`}>{card.tag}</p>
          <h3 className="text-lg font-bold text-text-primary mt-2 pr-16">{card.title}</h3>
          <p className="text-xs text-muted mt-1">{card.subtitle}</p>
          <div className="flex flex-wrap gap-1.5 mt-3">
            {card.pills.map((p) => (
              <span key={p.t} className={`text-[10px] font-bold px-2 py-0.5 rounded ${p.c}`}>
                {p.t}
              </span>
            ))}
          </div>
          <div className="mt-auto pt-4 flex items-center justify-between gap-2 border-t border-border mt-4">
            <span className="text-xs text-muted">{card.slots(snap)} slots</span>
            <button
              type="button"
              onClick={() => (card.primary ? onStart() : onInject(card.id))}
              className={`text-xs font-bold px-3 py-1.5 rounded ${
                card.primary
                  ? 'bg-netflix text-white'
                  : 'bg-tile text-muted hover:text-text-primary'
              }`}
            >
              ▶ Watch Now
            </button>
          </div>
        </article>
      ))}
    </section>
  );
}
