/**
 * CAPAS simulation engine — runs all three scalers in parallel.
 */

import axios from 'axios';
import { tickCost, computeP99, isSlaViolated } from './latencyModel.js';
import { baseRps, applyEvent, getEventById } from './workloadGenerator.js';
import { createReactiveScaler, tickReactive } from './scalers/reactive.js';
import { createPredictiveScaler, tickPredictive } from './scalers/predictive.js';
import { createCapasScaler, tickCapas } from './scalers/capas.js';

const ML_URL = process.env.ML_SERVICE_URL || 'http://127.0.0.1:8001';
const HYPE_DECAY_TICKS = 14;

/**
 * Simulation engine orchestrating workload + scalers.
 */
export class SimulationEngine {
  constructor() {
    this.tick = 0;
    this.rpsHistory = [];
    this.log = [];
    this.config = {
      running: false,
      demoMode: process.env.DEMO_MODE !== 'false' && process.env.DEMO_MODE !== '0',
      speed: 1,
      injectedEventId: null,
      injectedAtTick: null,
    };
    this.activeEvent = null;
    this.eventRemaining = 0;
    /** @type {{ eventId: string, fireAt: number, ev: object }|null} */
    this.pendingInjection = null;
    this.reactive = createReactiveScaler();
    this.predictive = createPredictiveScaler();
    this.capas = createCapasScaler();
    this.hypeScore = 0.04;
    this.signals = { reddit_score: 0, gtrends_score: 0, news_score: 0 };
    this.forecast = { ensemble: [], peak: 800 };
    this.interval = null;
    this.demoHypeLead = 0;
    this.hypeDecayTicks = 0;
    this.swawnBaselineRps = 800;
    this.floodAlertUntilTick = 0;
  }

  addLog(message, level = 'ok') {
    this.log.unshift({
      ts: new Date().toISOString(),
      tick: this.tick,
      message,
      level,
    });
    if (this.log.length > 100) this.log.pop();
  }

  /**
   * Hype lifecycle: ramp before BS → peak during → decay after (not stuck high).
   */
  _applyHypeLifecycle(fetchedHype) {
    if (this.demoHypeLead > 0) {
      const step = 9 - this.demoHypeLead;
      return Math.min(0.95, 0.35 + step * 0.08);
    }
    if (this.activeEvent) {
      return Math.max(fetchedHype, 0.72);
    }
    if (this.hypeDecayTicks > 0) {
      this.hypeDecayTicks -= 1;
      return Math.max(0.04, this.hypeScore * 0.86);
    }
    if (this.pendingInjection) {
      return Math.max(fetchedHype, this.hypeScore);
    }
    return Math.min(fetchedHype, 0.12);
  }

  async refreshMl() {
    let fetched = this.hypeScore;
    try {
      const sigRes = await axios.get(`${ML_URL}/signals`, {
        params: {
          tick: this.tick,
          demo_mode: String(this.config.demoMode),
        },
        timeout: 8000,
      });
      this.signals = sigRes.data;
      fetched = sigRes.data.hype_score ?? fetched;
    } catch {
      fetched = Math.max(0.04, this._demoHypeFallback());
    }

    this.hypeScore = this._applyHypeLifecycle(fetched);

    const historyForPredict = this.activeEvent
      ? this.rpsHistory.slice(0, -1).slice(-60)
      : this.rpsHistory.slice(-60);

    try {
      const predRes = await axios.post(
        `${ML_URL}/predict`,
        { history: historyForPredict.length ? historyForPredict : [800], hype_score: this.hypeScore, horizon: 3 },
        { timeout: 8000 }
      );
      this.forecast = predRes.data;
    } catch {
      const last = this.rpsHistory[this.rpsHistory.length - 1] || 800;
      this.forecast = { ensemble: [last, last, last], peak: last };
    }

    if (this.activeEvent) {
      this.forecast = {
        ...this.forecast,
        peak: this.swawnBaselineRps * 1.05,
      };
    }
  }

  _demoHypeFallback() {
    if (this.demoHypeLead > 0) {
      const step = 9 - this.demoHypeLead;
      return Math.min(0.95, 0.35 + step * 0.08);
    }
    return this.hypeScore;
  }

  _baselineRps() {
    if (this.rpsHistory.length < 3) return baseRps(this.tick);
    const slice = this.rpsHistory.slice(-8, -1);
    return slice.reduce((a, b) => a + b, 0) / slice.length;
  }

  start(emit) {
    if (this.config.running) return;
    this.config.running = true;
    this._emit = emit;
    const tickMs = () => Math.max(200, 1000 / this.config.speed);
    if (this.interval) clearInterval(this.interval);
    this.interval = setInterval(() => this.step(emit), tickMs());
    this.addLog('MovieMafia simulation started', 'ok');
  }

  pause() {
    this.config.running = false;
    if (this.interval) clearInterval(this.interval);
    this.interval = null;
  }

  async reset(emit) {
    this.pause();
    this.tick = 0;
    this.rpsHistory = [];
    this.log = [];
    this.activeEvent = null;
    this.eventRemaining = 0;
    this.pendingInjection = null;
    this.demoHypeLead = 0;
    this.hypeDecayTicks = 0;
    this.floodAlertUntilTick = 0;
    this.hypeScore = 0.04;
    this.reactive = createReactiveScaler();
    this.predictive = createPredictiveScaler();
    this.capas = createCapasScaler();
    this.config.injectedEventId = null;
    this.config.injectedAtTick = null;
    try {
      await axios.post(`${ML_URL}/reset-signals`);
    } catch {
      /* graceful */
    }
    emit(this.getSnapshot());
    this.addLog('Simulation reset', 'ok');
  }

  injectEvent(eventId) {
    const ev = getEventById(eventId);
    if (!ev) return;
    const fireAt = this.tick + ev.leadTicks;
    this.pendingInjection = { eventId, fireAt, ev };
    this.config.injectedEventId = eventId;
    this.config.injectedAtTick = fireAt;
    this.demoHypeLead = ev.leadTicks;
    this.floodAlertUntilTick = fireAt + ev.durationTicks + 4;
    this.addLog(`Black Swan scheduled: ${ev.name} (T+${ev.leadTicks})`, 'alert');
  }

  async step(emit) {
    if (this.demoHypeLead > 0) this.demoHypeLead -= 1;

    if (this.pendingInjection && this.tick >= this.pendingInjection.fireAt && !this.activeEvent) {
      this.activeEvent = this.pendingInjection.ev;
      this.eventRemaining = this.activeEvent.durationTicks;
      this.swawnBaselineRps = this._baselineRps();
      this.pendingInjection = null;
      this.floodAlertUntilTick = this.tick + this.activeEvent.durationTicks + 4;
      this.addLog(`Black Swan LIVE: ${this.activeEvent.name}`, 'alert');
    }

    await this.refreshMl();

    let rps = baseRps(this.tick);
    if (this.activeEvent) {
      rps = applyEvent(rps, this.activeEvent);
      this.eventRemaining -= 1;
      if (this.eventRemaining <= 0) {
        this.addLog(`Event ended: ${this.activeEvent.name}`, 'ok');
        this.activeEvent = null;
        this.hypeDecayTicks = HYPE_DECAY_TICKS;
        this.floodAlertUntilTick = this.tick + 5;
        if (!this.pendingInjection) {
          this.config.injectedEventId = null;
          this.config.injectedAtTick = null;
        }
      }
    }

    this.rpsHistory.push(rps);
    if (this.rpsHistory.length > 120) this.rpsHistory.shift();

    const blackSwanLive = Boolean(this.activeEvent);
    const ctx = { blackSwanLive };

    const mlPeak = this.forecast.peak ?? rps;
    const predictivePeak = blackSwanLive
      ? this.swawnBaselineRps * 1.02
      : mlPeak * 0.88;
    const capasPeak = blackSwanLive
      ? Math.max(rps * 1.05, mlPeak * (1 + this.hypeScore * 0.45))
      : Math.max(rps, mlPeak * (1 + this.hypeScore * 0.25));

    this.reactive = tickReactive(this.reactive, rps, ctx);
    this.predictive = tickPredictive(this.predictive, rps, predictivePeak, ctx);
    this.capas = tickCapas(this.capas, rps, capasPeak, this.hypeScore, this.rpsHistory);

    const snap = this._buildMetrics(rps);
    this.tick += 1;
    emit(snap);
  }

  _buildMetrics(rps) {
    const build = (scaler, name) => {
      const p99 = computeP99(rps, scaler.pods);
      const violated = isSlaViolated(p99);
      if (violated) {
        scaler.slaViolations += 1;
        this.addLog(`${name} SLA violation p99=${p99.toFixed(0)}ms`, 'violation');
      }
      const emergency = scaler.emergencyCost || 0;
      const cost = tickCost(scaler.pods, scaler.standby || 0) + emergency;
      scaler.totalCost += cost;

      return {
        pods: scaler.pods,
        warming: scaler.warming || 0,
        standby: scaler.standby || 0,
        pendingBoot: scaler.pendingBoot || 0,
        phase: scaler.phase || 'normal',
        p99: Math.round(p99),
        slaViolated: violated,
        cost: Number(scaler.totalCost.toFixed(4)),
        totalViolations: scaler.slaViolations,
      };
    };

    if (this.capas.capaState !== 'NORMAL' && this.tick % 3 === 0) {
      this.addLog(`CAPAS ${this.capas.capaState} — HypeScore ${this.hypeScore.toFixed(2)}`, 'alert');
    }

    return this.getSnapshot(rps, {
      reactive: build(this.reactive, 'Reactive'),
      predictive: build(this.predictive, 'Predictive'),
      capas: build(this.capas, 'CAPAS'),
    });
  }

  getSnapshot(rps, scalerMetrics) {
    const currentRps = rps ?? this.rpsHistory[this.rpsHistory.length - 1] ?? 800;
    const scheduled =
      this.pendingInjection ||
      (this.config.injectedEventId &&
        this.config.injectedAtTick != null &&
        this.tick < this.config.injectedAtTick);

    return {
      tick: this.tick,
      rps: Math.round(currentRps),
      hypeScore: this.hypeScore,
      signals: this.signals,
      forecast: this.forecast.ensemble || [],
      forecastPeak: this.forecast.peak ?? currentRps,
      activeEvent: this.activeEvent,
      scheduledEvent: scheduled
        ? {
            id: this.pendingInjection?.eventId || this.config.injectedEventId,
            fireAt: this.pendingInjection?.fireAt ?? this.config.injectedAtTick,
          }
        : null,
      showFloodAlert:
        Boolean(this.activeEvent) ||
        (this.floodAlertUntilTick > 0 && this.tick <= this.floodAlertUntilTick),
      capaState: this.capas.capaState,
      config: { ...this.config },
      reactive: scalerMetrics?.reactive,
      predictive: scalerMetrics?.predictive,
      capas: scalerMetrics?.capas,
      log: this.log,
      history: this.rpsHistory.slice(-120).map((v, i) => ({
        tick: this.tick - this.rpsHistory.length + i,
        rps: Math.round(v),
      })),
    };
  }
}
