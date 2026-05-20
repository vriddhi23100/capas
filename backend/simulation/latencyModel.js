/**
 * MovieMafia latency and SLA model.
 */

export const POD_CAPACITY = 500;
export const SLA_P99_MS = 200;
export const BASE_P99_MS = 120;
export const COST_PER_POD_HOUR = 0.05;

/**
 * Compute p99 latency from RPS and active pods.
 * @param {number} rps - Requests per second.
 * @param {number} pods - Active pod count.
 * @returns {number} p99 in milliseconds.
 */
export function computeP99(rps, pods) {
  const capacity = Math.max(1, pods) * POD_CAPACITY;
  const overload = Math.max(1, rps / capacity);
  if (overload <= 1) return BASE_P99_MS;
  return BASE_P99_MS * overload ** 2.8;
}

/**
 * Check SLA violation.
 * @param {number} p99
 * @returns {boolean}
 */
export function isSlaViolated(p99) {
  return p99 > SLA_P99_MS;
}

/**
 * Cost for one 5-minute tick.
 * @param {number} pods
 * @param {number} standby - CAPAS standby pods (half cost).
 * @returns {number}
 */
export function tickCost(pods, standby = 0) {
  return (pods + standby * 0.5) * (COST_PER_POD_HOUR / 12);
}
