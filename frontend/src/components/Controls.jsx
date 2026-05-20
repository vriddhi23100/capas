/**
 * Simulation transport controls.
 */
export default function Controls({ onStart, onPause, onReset, config, setConfig }) {
  return (
    <div className="flat-card px-4 py-3 flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={onStart}
        className="px-4 py-1.5 bg-success text-bg text-xs font-bold rounded"
      >
        Start
      </button>
      <button
        type="button"
        onClick={onPause}
        className="px-4 py-1.5 bg-tile text-text-primary text-xs font-medium rounded"
      >
        Pause
      </button>
      <button
        type="button"
        onClick={onReset}
        className="px-4 py-1.5 bg-tile text-muted text-xs font-medium rounded hover:text-text-primary"
      >
        Reset
      </button>

      <div className="h-4 w-px bg-border hidden sm:block" />

      <label className="flex items-center gap-2 text-xs text-muted cursor-pointer">
        <input
          type="checkbox"
          checked={config.demoMode}
          onChange={(e) => setConfig({ demoMode: e.target.checked })}
        />
        Demo mode
      </label>

      <select
        className="bg-tile border border-border rounded px-2 py-1 text-xs text-text-primary ml-auto"
        value={config.speed}
        onChange={(e) => setConfig({ speed: Number(e.target.value) })}
      >
        <option value={1}>1× speed</option>
        <option value={2}>2× speed</option>
        <option value={5}>5× speed</option>
      </select>
    </div>
  );
}
