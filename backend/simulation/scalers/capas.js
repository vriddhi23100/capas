/**
 * CAPAS autoscaler — HypeScore + predictive + four pillars.
 */

import { POD_CAPACITY } from '../latencyModel.js';

/**
 * Create CAPAS scaler state.
 * @returns {object}
 */
export function createCapasScaler() {
  return {
    pods: 2,
    warming: 0,
    standby: 0,
    idle: 0,
    pendingBoot: 0,
    cooldown: 0,
    capaState: 'NORMAL',
    totalCost: 0,
    slaViolations: 0,
    forecastPeak: 800,
  };
}

/**
 * Resolve CAPAS state from HypeScore.
 * @param {number} hype
 * @returns {string}
 */
export function hypeToState(hype) {
  if (hype > 0.75) return 'IMMINENT';
  if (hype > 0.55) return 'PREWARMING';
  if (hype > 0.3) return 'ALERT';
  return 'NORMAL';
}

/**
 * Advance CAPAS scaler one tick.
 * @param {object} state
 * @param {number} rps
 * @param {number} forecastPeak
 * @param {number} hypeScore
 * @param {number[]} rpsHistory
 * @returns {object}
 */
export function tickCapas(state, rps, forecastPeak, hypeScore, rpsHistory) {
  const next = { ...state, warming: 0, forecastPeak };
  next.capaState = hypeToState(hypeScore);
  const hypeMult = 1 + hypeScore * 1.0;
  let needed = Math.ceil((forecastPeak * hypeMult) / POD_CAPACITY);
  if (next.capaState === 'PREWARMING' || next.capaState === 'IMMINENT') {
    needed = Math.max(needed, Math.ceil((forecastPeak * 1.15) / POD_CAPACITY));
  }

  let emergency = false;
  if (rpsHistory.length >= 5) {
    const old = rpsHistory[rpsHistory.length - 5];
    if (old > 0 && (rps - old) / old > 0.4) emergency = true;
  }

  if (next.pendingBoot > 0) {
    const instant = next.capaState === 'PREWARMING' || next.capaState === 'IMMINENT';
    if (instant || next.pendingBoot === 1) {
      const add = Math.max(needed - next.pods, 1);
      next.pods += add;
      next.pendingBoot = 0;
    } else {
      next.pendingBoot -= 1;
      next.warming = 1;
    }
    return next;
  }

  if (next.capaState === 'PREWARMING' && next.standby < 2) {
    next.standby += 1;
  }
  if (
    (next.capaState === 'PREWARMING' || next.capaState === 'ALERT') &&
    needed > next.pods &&
    next.pendingBoot === 0
  ) {
    next.pods = Math.max(next.pods, needed - 1);
  }

  if (next.capaState === 'IMMINENT' && next.standby > 0) {
    next.pods += next.standby;
    next.standby = 0;
  }

  if (needed > next.pods && (next.cooldown === 0 || emergency)) {
    const instant = next.capaState === 'PREWARMING' || next.capaState === 'IMMINENT';
    if (instant && next.standby > 0) {
      next.pods += next.standby;
      next.standby = 0;
    } else {
      next.pendingBoot = instant ? 0 : 1;
      if (!instant) next.warming = needed - next.pods;
      else next.pods = needed;
    }
    if (!emergency) next.cooldown = 5;
  }

  if (next.cooldown > 0) next.cooldown -= 1;

  return next;
}
