const mongoose = require('mongoose');

const pcConfigSchema = new mongoose.Schema({
  cpu: { type: String, required: true },
  gpu: { type: String, required: true },
  ram: { type: Number, required: true }, // GB
  vram: { type: Number }, // GB
  storage: { type: Number }, // GB available
  os: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('PcConfig', pcConfigSchema);
