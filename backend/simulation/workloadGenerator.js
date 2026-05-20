/**
 * MovieMafia workload generator with Black Swan events.
 */

const BASE_RPS = 800;
const TICKS_PER_DAY = 288;
const NOISE_STD = 0.12;
const PEAK_HOUR = 21;

/** @type {import('./workloadGenerator.js').BlackSwanEvent[]} */
export const BLACK_SWAN_EVENTS = [
  { id: 'ipl-final', name: 'BCCI IPL Final Tickets', magnitude: 8, durationTicks: 9, leadTicks: 8 },
  { id: 'hotstar-down', name: 'Hotstar Goes Down', magnitude: 6, durationTicks: 6, leadTicks: 8 },
  { id: 'celebrity', name: 'Celebrity Controversy', magnitude: 5, durationTicks: 12, leadTicks: 8 },
  { id: 'super-over', name: 'IPL Super Over', magnitude: 10, durationTicks: 4, leadTicks: 8 },
];

/**
 * Daily sinusoidal multiplier peaking at 9 PM.
 * @param {number} tick - Simulation tick.
 * @returns {number}
 */
export function dailyMultiplier(tick) {
  const hour = (tick % TICKS_PER_DAY) * (24 / TICKS_PER_DAY);
  const phase = ((hour - PEAK_HOUR) * 2 * Math.PI) / 24;
  return 1.0 + 1.75 * (1 + Math.cos(phase)) / 2;
}

/**
 * Gaussian noise sample (Box-Muller).
 * @returns {number}
 */
function gaussianNoise() {
  const u1 = Math.random() || 1e-6;
  const u2 = Math.random();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

/**
 * Generate base RPS for a tick without active events.
 * @param {number} tick
 * @returns {number}
 */
export function baseRps(tick) {
  const mult = dailyMultiplier(tick);
  const noise = 1 + gaussianNoise() * NOISE_STD;
  return Math.max(50, BASE_RPS * mult * noise);
}

/**
 * Apply active Black Swan multiplier.
 * @param {number} rps
 * @param {{ magnitude: number } | null} activeEvent
 * @returns {number}
 */
export function applyEvent(rps, activeEvent) {
  if (!activeEvent) return rps;
  return rps * activeEvent.magnitude;
}

/**
 * Get event config by id.
 * @param {string} eventId
 * @returns {typeof BLACK_SWAN_EVENTS[0] | undefined}
 */
export function getEventById(eventId) {
  return BLACK_SWAN_EVENTS.find((e) => e.id === eventId);
}
