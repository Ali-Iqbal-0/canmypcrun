const mongoose = require('mongoose');

// Benchmarks are REAL measured data only.
// NEVER seed fabricated benchmark rows; this collection starts empty and is
// populated only from verified real-world sources (e.g. published reviews
// with a sourceUrl). The FPS estimator in utils/scoring.js is a clearly
// labelled low-confidence estimate, not a benchmark.
const benchmarkSchema = new mongoose.Schema({
  gameSlug: { type: String, required: true, index: true },
  cpu: { type: String, required: true },
  gpu: { type: String, required: true },
  ram: { type: Number, required: true }, // GB
  resolution: { type: String, enum: ['720p', '1080p', '1440p', '4K'], required: true },
  settings: { type: String, enum: ['Low', 'Medium', 'High', 'Ultra'], required: true },
  avgFps: { type: Number, required: true },
  minFps: { type: Number },
  maxFps: { type: Number },
  source: { type: String, required: true },
  sourceUrl: { type: String, required: true },
  verified: { type: Boolean, default: false },
  confidence: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' }
}, { timestamps: true });

module.exports = mongoose.model('Benchmark', benchmarkSchema);
