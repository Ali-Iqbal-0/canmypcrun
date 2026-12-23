const mongoose = require('mongoose');

const gpuSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  brand: { type: String, enum: ['NVIDIA', 'AMD', 'Intel'], required: true },
  vram: { type: Number, required: true }, // GB
  tierScore: { type: Number, required: true, min: 0, max: 100 }
}, { timestamps: true });

module.exports = mongoose.model('Gpu', gpuSchema);
