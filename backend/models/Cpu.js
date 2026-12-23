const mongoose = require('mongoose');

const cpuSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  brand: { type: String, enum: ['Intel', 'AMD'], required: true },
  cores: { type: Number, required: true },
  threads: { type: Number, required: true },
  tierScore: { type: Number, required: true, min: 0, max: 100 }
}, { timestamps: true });

module.exports = mongoose.model('Cpu', cpuSchema);
