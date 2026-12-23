// Data store: MongoDB when MONGODB_URI is set, otherwise seed JSON.
// Benchmarks are never seeded — the collection starts empty (real data only).
const mongoose = require('mongoose');
const { GAMES, CPUS, GPUS } = require('./data/seed');

let dbMode = 'seed';

function isDbConnected() {
  return mongoose.connection && mongoose.connection.readyState === 1;
}

async function connectDb() {
  const uri = process.env.MONGODB_URI;
  if (!uri || uri.includes('<user>') || uri.includes('<password>') || uri.includes('<cluster>')) {
    console.log('Running in seed mode (no DB)');
    return false;
  }
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    dbMode = 'mongo';
    console.log('Connected to MongoDB');
    return true;
  } catch (err) {
    console.error('MongoDB connection failed, falling back to seed mode:', err.message);
    console.log('Running in seed mode (no DB)');
    return false;
  }
}

function getDbMode() { return dbMode; }

async function getGames() {
  if (isDbConnected()) {
    const Game = require('./models/Game');
    const games = await Game.find({}).lean();
    if (games.length) return games;
  }
  return GAMES;
}

async function getGameBySlug(slug) {
  if (isDbConnected()) {
    const Game = require('./models/Game');
    const game = await Game.findOne({ slug }).lean();
    if (game) return game;
  }
  return GAMES.find(g => g.slug === slug) || null;
}

async function getCpus() {
  if (isDbConnected()) {
    const Cpu = require('./models/Cpu');
    const cpus = await Cpu.find({}).lean();
    if (cpus.length) return cpus;
  }
  return CPUS;
}

async function getGpus() {
  if (isDbConnected()) {
    const Gpu = require('./models/Gpu');
    const gpus = await Gpu.find({}).lean();
    if (gpus.length) return gpus;
  }
  return GPUS;
}

async function getBenchmarks(filter = {}) {
  if (isDbConnected()) {
    const Benchmark = require('./models/Benchmark');
    return Benchmark.find(filter).lean();
  }
  return []; // No fabricated benchmarks — empty until real data is added.
}

module.exports = { connectDb, getDbMode, isDbConnected, getGames, getGameBySlug, getCpus, getGpus, getBenchmarks };
