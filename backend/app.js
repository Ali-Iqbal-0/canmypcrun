// Express app factory (no listen here) so the same app runs both ways:
//  - locally via backend/server.js (node server.js, port 5000)
//  - on Vercel as a serverless function via api/index.js (free Hobby tier)
// Nothing here requires a database: without MONGODB_URI the store runs in
// seed mode and every route still works.
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { getDbMode, getBenchmarks } = require('./store');

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }));
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', mode: getDbMode(), uptime: process.uptime() });
});

app.use('/api/games', require('./routes/games'));
app.use('/api/hardware', require('./routes/hardware'));
app.use('/api/analyze', require('./routes/analyze'));
app.use('/api/fps-estimate', require('./routes/fps'));

app.get('/api/benchmarks', async (req, res) => {
  const filter = {};
  if (req.query.gameSlug) filter.gameSlug = req.query.gameSlug;
  const benchmarks = await getBenchmarks(filter);
  res.json(benchmarks);
});

app.use((req, res) => res.status(404).json({ error: 'Not found' }));

module.exports = app;
