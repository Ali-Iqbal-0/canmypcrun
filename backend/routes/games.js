const express = require('express');
const router = express.Router();
const { getGames, getGameBySlug } = require('../store');

router.get('/', async (req, res) => {
  const games = await getGames();
  res.json(games);
});

router.get('/:slug', async (req, res) => {
  const game = await getGameBySlug(req.params.slug);
  if (!game) return res.status(404).json({ error: 'Game not found' });
  res.json(game);
});

module.exports = router;
