/**
 * REST API routes for CAPAS backend.
 */

import { Router } from 'express';
import axios from 'axios';
import { ExperimentRun } from '../models/ExperimentRun.js';
import { Telemetry } from '../models/Telemetry.js';
import { loadAnalysisBundle } from '../analysis/loadBundle.js';

const ML_URL = process.env.ML_SERVICE_URL || 'http://127.0.0.1:8001';

/**
 * Create API router bound to simulation engine.
 * @param {import('../simulation/engine.js').SimulationEngine} engine
 * @returns {import('express').Router}
 */
export function createApiRouter(engine) {
  const router = Router();

  router.get('/health', (_req, res) => {
    res.json({ status: 'ok', service: 'capas-backend' });
  });

  router.get('/state', (_req, res) => {
    res.json(engine.getSnapshot());
  });

  router.post('/control/start', (_req, res) => {
    engine.start((payload) => engine._lastEmit?.(payload));
    res.json({ running: true });
  });

  router.post('/control/pause', (_req, res) => {
    engine.pause();
    res.json({ running: false });
  });

  router.post('/control/reset', async (_req, res) => {
    await engine.reset((payload) => engine._lastEmit?.(payload));
    res.json(engine.getSnapshot());
  });

  router.post('/control/inject', (req, res) => {
    const { eventId } = req.body;
    engine.injectEvent(eventId);
    res.json({ ok: true, eventId });
  });

  router.post('/config', (req, res) => {
    const { demoMode, speed, focusScaler } = req.body;
    if (demoMode !== undefined) engine.config.demoMode = demoMode;
    if (speed !== undefined) engine.config.speed = speed;
    if (focusScaler !== undefined) engine.config.focusScaler = focusScaler;
    res.json(engine.config);
  });

  router.get('/telemetry', async (req, res) => {
    const limit = Math.min(Number(req.query.limit) || 500, 2000);
    const docs = await Telemetry.find().sort({ tick: -1 }).limit(limit).lean();
    res.json(docs.reverse());
  });

  router.get('/analysis', (_req, res) => {
    try {
      res.json(loadAnalysisBundle());
    } catch (err) {
      res.status(500).json({ error: 'analysis bundle failed', detail: String(err.message) });
    }
  });

  router.get('/evaluate', async (_req, res) => {
    try {
      const { data } = await axios.post(`${ML_URL}/evaluate`, { runs: 5 }, { timeout: 120000 });
      try {
        await ExperimentRun.create({ scenario: '7-day-trace', results: data, metrics: data.summary });
      } catch {
        /* Mongo optional */
      }
      res.json(data);
    } catch (err) {
      res.json(loadAnalysisBundle());
    }
  });

  router.get('/signals', async (req, res) => {
    try {
      const demoMode = req.query.demo_mode === 'true' || req.query.demo_mode === true;
      const { data } = await axios.get(`${ML_URL}/signals`, {
        params: { tick: req.query.tick, demo_mode: demoMode },
        timeout: demoMode ? 10000 : 90000,
      });
      res.json(data);
    } catch {
      res.json({ reddit_score: 0, gtrends_score: 0, news_score: 0, hype_score: 0, mode: 'error' });
    }
  });

  return router;
}
