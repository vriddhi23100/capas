/**
 * Mongoose Telemetry schema — one doc per simulation tick.
 */

import mongoose from 'mongoose';

const scalerSchema = new mongoose.Schema(
  {
    pods: Number,
    p99: Number,
    slaViolated: Boolean,
    cost: Number,
    warming: Number,
    standby: Number,
  },
  { _id: false }
);

const telemetrySchema = new mongoose.Schema(
  {
    tick: { type: Number, index: true },
    timestamp: { type: Date, default: Date.now },
    rps: Number,
    hypeScore: Number,
    reactive: scalerSchema,
    predictive: scalerSchema,
    capas: scalerSchema,
    capaState: String,
    activeEvent: String,
  },
  { collection: 'telemetry' }
);

telemetrySchema.index({ timestamp: 1 }, { expireAfterSeconds: 86400 });

export const Telemetry = mongoose.model('Telemetry', telemetrySchema);
