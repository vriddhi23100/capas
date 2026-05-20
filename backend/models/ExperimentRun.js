/**
 * Experiment run results for research page.
 */

import mongoose from 'mongoose';

const experimentSchema = new mongoose.Schema(
  {
    scenario: String,
    results: mongoose.Schema.Types.Mixed,
    metrics: mongoose.Schema.Types.Mixed,
    createdAt: { type: Date, default: Date.now },
  },
  { collection: 'experiment_runs' }
);

export const ExperimentRun = mongoose.model('ExperimentRun', experimentSchema);
