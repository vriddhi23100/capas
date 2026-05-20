/**
 * Reactive autoscaler — CPU threshold; blindsided on Black Swan (slow boot).
 */

import { POD_CAPACITY } from '../latencyModel.js';

const CPU_THRESHOLD = 70;
const NORMAL_BOOT = 3;
const BLACK_SWAN_BOOT = 5;
const COOLDOWN = 5;
const SCALE_STEP = 2;

/**
 * Create reactive scaler state.
 * @returns {object}
 */
export function createReactiveScaler() {
  return {
    pods: 2,
    warming: 0,
    pendingBoot: 0,
    cooldown: 0,
    totalCost: 0,
    slaViolations: 0,
    phase: 'normal',
    bsPainTicks: 0,
  };
}

/**
 * Advance reactive scaler one tick.
 * @param {object} state
 * @param {number} rps
 * @param {{ blackSwanLive?: boolean }} ctx
 * @returns {object}
 */
export function tickReactive(state, rps, ctx = {}) {
  const { blackSwanLive = false } = ctx;
  const next = { ...state, warming: 0 };
  const cpuPct = Math.min(100, (rps / Math.max(1, next.pods * POD_CAPACITY)) * 100);
  const bootDelay = blackSwanLive ? BLACK_SWAN_BOOT : NORMAL_BOOT;
  const actualNeeded = Math.ceil(rps / POD_CAPACITY);

  if (next.pendingBoot > 0) {
    next.pendingBoot -= 1;
    next.warming = Math.max(SCALE_STEP, actualNeeded - next.pods);
    if (next.pendingBoot === 0) {
      next.pods += Math.min(SCALE_STEP + 1, Math.max(SCALE_STEP, actualNeeded - next.pods));
    }
    next.phase = blackSwanLive ? 'booting' : 'scaling';
    return next;
  }

  if (next.cooldown > 0) {
    next.cooldown -= 1;
    if (!blackSwanLive) next.phase = 'normal';
    return next;
  }

  if (blackSwanLive) {
    next.bsPainTicks = (next.bsPainTicks || 0) + 1;
    next.phase = 'overloaded';
    if (cpuPct > CPU_THRESHOLD || actualNeeded > next.pods) {
      if (next.bsPainTicks >= 1) {
        next.pendingBoot = bootDelay;
        next.warming = Math.max(SCALE_STEP, actualNeeded - next.pods);
        next.cooldown = COOLDOWN;
      }
    }
    return next;
  }

  next.bsPainTicks = 0;
  next.phase = cpuPct > CPU_THRESHOLD ? 'scaling' : 'normal';

  if (cpuPct > CPU_THRESHOLD) {
    next.pendingBoot = bootDelay;
    next.warming = SCALE_STEP;
    next.cooldown = COOLDOWN;
  }

  return next;
}
