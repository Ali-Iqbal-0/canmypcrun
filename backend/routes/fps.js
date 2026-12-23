const express = require('express');
const router = express.Router();
const { getGameBySlug } = require('../store');
const { estimateFps } = require('../utils/scoring');

router.post('/', async (req, res) => {
  const { gameSlug, slug, pc, cpu, gpu, ram, resolution, settings } = req.body || {};
  const id = gameSlug || slug;
  if (!id) return res.status(400).json({ error: 'gameSlug is required' });
  const game = await getGameBySlug(id);
  if (!game) return res.status(404).json({ error: 'Game not found' });
  const pcConfig = pc || { cpu, gpu, ram };
  if (!pcConfig.gpu) return res.status(400).json({ error: 'pc.gpu is required' });
  res.json(estimateFps(game, pcConfig, resolution || '1080p', settings || 'Medium'));
});

module.exports = router;
