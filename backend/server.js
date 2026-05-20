/**
 * CAPAS backend — Express + Socket.IO + MongoDB.
 */

import axios from 'axios';
import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import http from 'http';
import mongoose from 'mongoose';
import { Server } from 'socket.io';
import path from 'path';
import { fileURLToPath } from 'url';
import { SimulationEngine } from './simulation/engine.js';
import { Telemetry } from './models/Telemetry.js';
import { Event } from './models/Event.js';
import { createApiRouter } from './routes/api.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const PORT = Number(process.env.PORT) || 3001;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/capas';

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.use(cors());
app.use(express.json());

const engine = new SimulationEngine();
engine._lastEmit = null;

app.use('/api', createApiRouter(engine));

/**
 * Persist telemetry document.
 * @param {object} snap
 */
async function persistTelemetry(snap) {
  if (!mongoose.connection.readyState) return;
  try {
    await Telemetry.create({
      tick: snap.tick,
      rps: snap.rps,
      hypeScore: snap.hypeScore,
      reactive: snap.reactive,
      predictive: snap.predictive,
      capas: snap.capas,
      capaState: snap.capaState,
      activeEvent: snap.activeEvent?.name || null,
    });
    if (snap.activeEvent && snap.tick % 5 === 0) {
      await Event.create({
        name: snap.activeEvent.name,
        magnitude: snap.activeEvent.magnitude,
        tick: snap.tick,
      });
    }
  } catch {
    /* non-fatal */
  }
}

io.on('connection', (socket) => {
  socket.emit('simulation', engine.getSnapshot());

  socket.on('start', () => {
    engine._lastEmit = (p) => {
      io.emit('simulation', p);
      persistTelemetry(p);
    };
    engine.start(engine._lastEmit);
  });

  socket.on('pause', () => engine.pause());
  socket.on('reset', async () => {
    await engine.reset((payload) => io.emit('simulation', payload));
  });
  socket.on('inject', ({ eventId }) => engine.injectEvent(eventId));
  socket.on('config', async (cfg) => {
    if (cfg.demoMode !== undefined) {
      engine.config.demoMode = cfg.demoMode;
      try {
        await axios.post(`${process.env.ML_SERVICE_URL || 'http://127.0.0.1:8001'}/reset-signals`);
      } catch {
        /* ignore */
      }
    }
    if (cfg.speed !== undefined) {
      engine.config.speed = cfg.speed;
      if (engine.config.running) {
        engine.pause();
        engine.start((payload) => {
          io.emit('simulation', payload);
          persistTelemetry(payload);
        });
      }
    }
    if (cfg.focusScaler) engine.config.focusScaler = cfg.focusScaler;
    io.emit('simulation', engine.getSnapshot());
  });
});

/**
 * Connect MongoDB with graceful fallback.
 */
async function connectDb() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('MongoDB connected');
  } catch (err) {
    console.warn('MongoDB unavailable — running without persistence:', err.message);
  }
}

connectDb().then(() => {
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(
        `Port ${PORT} is already in use. Stop the old backend (Task Manager or: Get-NetTCPConnection -LocalPort ${PORT} | Select OwningProcess) then run npm run dev again.`
      );
      process.exit(1);
    }
    throw err;
  });
  server.listen(PORT, () => {
    console.log(`CAPAS backend on http://127.0.0.1:${PORT}`);
  });
});
