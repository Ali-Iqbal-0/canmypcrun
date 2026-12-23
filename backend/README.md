# CanMyPCRun — Backend

Node.js + Express API for CanMyPCRun. Checks whether a PC can run a game,
using real publisher system requirements and a documented scoring engine.

## Run

```bash
cd backend
npm install
node server.js        # or: npm start
```

Server listens on port 5000 (set `PORT` in `.env` to change).

## Database

- With MongoDB: copy `.env.example` to `.env` and set a real `MONGODB_URI`.
  The API then reads games/hardware/benchmarks from MongoDB (Mongoose models
  in `models/`), falling back to seed data when a collection is empty.
- Without MongoDB (default): the server logs
  `Running in seed mode (no DB)` and serves the seed data in `data/seed.js`.
  No Atlas account or credentials are needed to run it.

## Endpoints

| Method | Path | Description |
|---|---|---|
| GET | /api/health | Status + mode (`seed` or `mongo`) |
| GET | /api/games | All games |
| GET | /api/games/:slug | One game by slug |
| GET | /api/hardware/cpus | CPU list |
| GET | /api/hardware/gpus | GPU list |
| POST | /api/analyze | Compatibility check. Body: `{ "gameSlug": "...", "pc": { "cpu": "Intel Core i5-12400F", "gpu": "NVIDIA RTX 2060 6GB", "ram": 16, "vram": 6, "storage": 500, "os": "Windows 10" } }` |
| POST | /api/fps-estimate | Low-confidence FPS estimate. Body adds optional `resolution` (`720p`/`1080p`/`1440p`/`4K`) and `settings` (`Low`/`Medium`/`High`/`Ultra`) |
| GET | /api/benchmarks | Real benchmarks only — starts empty, never seeded with fabricated data |

## Scoring

See `utils/scoring.js` for the documented methodology: component scores
0-100 vs min/rec, weights CPU 30% / GPU 40% / RAM 15% / VRAM 10% /
Storage-OS 5%, tiers Excellent (>=90) / Good (75-89) / Playable (60-74) /
Low Performance (40-59) / Not Recommended (<40). FPS numbers are estimates,
labelled Low confidence — never presented as measured benchmarks.
