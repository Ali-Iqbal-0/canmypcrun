const express = require('express');
const router = express.Router();
const { getGameBySlug } = require('../store');
const { analyzeCompatibility } = require('../utils/scoring');

router.post('/', async (req, res) => {
  const { gameSlug, slug, pc, cpu, gpu, ram, vram, storage, os } = req.body || {};
  const id = gameSlug || slug;
  if (!id) return res.status(400).json({ error: 'gameSlug is required' });
  const game = await getGameBySlug(id);
  if (!game) return res.status(404).json({ error: 'Game not found' });
  const pcConfig = pc || { cpu, gpu, ram, vram, storage, os };
  if (!pcConfig.cpu || !pcConfig.gpu) {
    return res.status(400).json({ error: 'pc.cpu and pc.gpu are required' });
  }
  const result = analyzeCompatibility(game, pcConfig);
  res.json({ game: game.slug, title: game.title, pc: pcConfig, ...result });
});

module.exports = router;
