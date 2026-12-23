const mongoose = require('mongoose');

const requirementSchema = new mongoose.Schema({
  cpu: { type: String, required: true },
  gpu: { type: String, required: true },
  ram: { type: Number, required: true }, // GB
  vram: { type: Number, required: true }, // GB
  storage: { type: Number, required: true }, // GB
  os: { type: String, required: true },
  directX: { type: String }
}, { _id: false });

const gameSchema = new mongoose.Schema({
  slug: { type: String, required: true, unique: true, index: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  releaseDate: { type: Date, required: true },
  genre: [{ type: String }],
  developer: { type: String, required: true },
  publisher: { type: String, required: true },
  coverImage: { type: String, default: '' },
  minRequirements: { type: requirementSchema, required: true },
  recRequirements: { type: requirementSchema, required: true },
  // Tier scores (0-100) for the min/rec CPUs and GPUs, used by the scoring engine.
  minCpuScore: { type: Number, required: true },
  recCpuScore: { type: Number, required: true },
  minGpuScore: { type: Number, required: true },
  recGpuScore: { type: Number, required: true },
  seoTitle: { type: String },
  seoDescription: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Game', gameSchema);
