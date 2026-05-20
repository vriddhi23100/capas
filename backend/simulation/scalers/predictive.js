/**
 * Predictive autoscaler — forecast-driven; blind to Black Swan spikes (slow recovery).
 */

import { POD_CAPACITY } from '../latencyModel.js';

const NORMAL_BOOT = 2;
/** ~35 min at 5-min ticks — users wait while pods boot */
const BLACK_SWAN_BOOT = 7;

/**
 * Create predictive scaler state.
 * @returns {object}
 */
export function createPredictiveScaler() {
  return {
    pods: 2,
    warming: 0,
    pendingBoot: 0,
    totalCost: 0,
    slaViolations: 0,
    forecastPeak: 800,
    phase: 'normal',
    bsPainTicks: 0,
    emergencyCost: 0,
  };
}

/**
 * Advance predictive scaler.
 * @param {object} state
 * @param {number} rps
 * @param {number} forecastPeak - Stale / blind forecast during Black Swan.
 * @param {{ blackSwanLive?: boolean }} ctx
 * @returns {object}
 */
export function tickPredictive(state, rps, forecastPeak, ctx = {}) {
  const { blackSwanLive = false } = ctx;
  const next = { ...state, warming: 0, forecastPeak };
  const bootDelay = blackSwanLive ? BLACK_SWAN_BOOT : NORMAL_BOOT;

  const forecastNeeded = Math.ceil((forecastPeak * 0.92) / POD_CAPACITY);
  const actualNeeded = Math.ceil(rps / POD_CAPACITY);

  if (next.pendingBoot > 0) {
    next.pendingBoot -= 1;
    next.warming = Math.max(1, actualNeeded - next.pods);
    if (next.pendingBoot === 0) {
      if (blackSwanLive) {
        next.pods += Math.max(1, Math.floor((actualNeeded - next.pods) * 0.35));
        next.phase = 'recovering';
      } else {
        next.pods = Math.max(next.pods, forecastNeeded);
      }
    } else {
      next.phase = 'booting';
    }
    return next;
  }

  if (blackSwanLive) {
    next.bsPainTicks = (next.bsPainTicks || 0) + 1;
    next.phase = 'blindsided';
    next.emergencyCost += 0.14;

    if (next.bsPainTicks >= 2 && actualNeeded > next.pods) {
      next.pendingBoot = bootDelay;
      next.warming = actualNeeded - next.pods;
    }
    return next;
  }

  if (next.phase === 'recovering' && actualNeeded > next.pods) {
    next.pendingBoot = NORMAL_BOOT;
    next.warming = actualNeeded - next.pods;
    next.phase = 'catch-up';
    return next;
  }

  next.bsPainTicks = 0;
  next.emergencyCost = Math.max(0, next.emergencyCost - 0.02);
  next.phase = 'forecasting';

  if (forecastNeeded > next.pods) {
    next.pendingBoot = NORMAL_BOOT;
    next.warming = forecastNeeded - next.pods;
  }

  return next;
}
