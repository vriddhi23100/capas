/**
 * Black Swan event records.
 */

import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema(
  {
    name: String,
    magnitude: Number,
    triggeredAt: { type: Date, default: Date.now },
    tick: Number,
  },
  { collection: 'events' }
);

export const Event = mongoose.model('Event', eventSchema);
