# CanMyPCRun — PC Gaming Analyzer & Compatibility Platform

> **Preview parity — complete and verified 23 Dec 2026.** The live site now
> matches the preview Space Ali saw: same dark theme, same homepage analyzer,
> 70 games (42 Steam titles from the preview catalog + 25 more from Steam's
> public API + Fortnite / Valorant / Minecraft), 108 CPUs, 120 GPUs.
> Deploy guide: `DEPLOY.md` (free Vercel Hobby, $0). Live: https://canmypcrun-lac.vercel.app
> Deploy guide: `DEPLOY.md` (free Vercel Hobby, $0 — nothing is deployed yet; Ali connects Vercel).
> Frontend: React.js + Vite + Tailwind CSS · Backend: Node.js + Express.js · DB: MongoDB Atlas (Mongoose, seed-mode fallback) · Axios · Recharts

## What is built

| Area | Status |
|---|---|
| Frontend (`frontend/`) | Vite React app, dark gaming theme, pages: Home, Game Database, Game Detail (`/game/:slug`), Analyzer, FPS Calculator, PC Builder, Recommendations, Hardware Database, Compare & Bottleneck (`/compare`), Guides (`/guides`), Low-End PCs (`/low-end-pcs`), About, Privacy/Terms/Disclaimer/Contact, Account (local), Admin (local) |
| Backend (`backend/`) | Express API (`backend/app.js`, also served as a Vercel serverless function via `api/index.js`), runs with or without MongoDB (seed mode) |
| Deploy | `vercel.json` (root) + `frontend/vercel.json`, `.vercelignore`, `DEPLOY.md` — free Vercel Hobby, no env vars required |
| Game data | 70 games — 42 from the preview's Steam catalog, 25 more fetched live from Steam's public appdetails API, plus Fortnite / Valorant / Minecraft (publisher specs). Requirements are the publishers' own (via Steam); cover art is the Steam CDN header image. |
| Hardware DB | 108 CPUs (Core 2 Quad Q6600 → Ryzen 9 9950X / Core Ultra 9 285K) and 120 GPUs (GeForce 9800 GT → RTX 5090, RX 400–9070 XT, Intel Arc/Iris/UHD), tier scores 0–100. Baselines unchanged: i5-12400F = 72, RTX 2060 6GB = 65. |
| Compatibility engine | Documented scoring — CPU 30%, GPU 40%, RAM 15%, VRAM 10%, Storage/OS 5% |
| FPS estimator | Estimates only, always labelled `Estimated — Low confidence`. No fabricated benchmarks. Benchmark collection starts empty by design. |
| SEO | `robots.txt`, `sitemap.xml`, per-game meta titles/descriptions, JSON-LD VideoGame schema, canonical slugs |

## How to run (local, $0)

```bash
# Backend — terminal 1
cd backend
npm install
node server.js          # http://localhost:5000 — "Running in seed mode (no DB)" if no MONGODB_URI

# Frontend — terminal 2
cd frontend
npm install
npm run dev             # http://localhost:5173
npm run build           # production build
```

To use a real database, copy `backend/.env.example` to `backend/.env` and set `MONGODB_URI`
(MongoDB Atlas M0 free tier). No Atlas account was created and no money was spent.

## API

| Endpoint | Description |
|---|---|
| `GET /api/health` | Status + mode (`seed` / `db`) |
| `GET /api/games` | All games |
| `GET /api/games/:slug` | One game, e.g. `grand-theft-auto-v-legacy-pc-requirements` |
| `GET /api/hardware/cpus` / `/api/hardware/gpus` | Hardware DB |
| `POST /api/analyze` | `{slug, pc:{cpu,gpu,ram,vram,storage,os}}` → score, tier, breakdown, bottleneck, reasons |
| `POST /api/fps-estimate` | `{slug, pc, resolution, settings}` → estimated FPS range |
| `GET /api/benchmarks` | Real benchmark rows only — currently `[]` by design |

## Scoring methodology (documented, not arbitrary)

Per component, `scoreComponent(userTier, minTier, recTier)`:
below minimum → 0–50 · minimum→recommended → 50–85 · above recommended → **saturates** 85–100:
`85 + 15 × (1 − e^(−15 × (user−rec)/rec))`. Recommended already means the game
runs well, so a small headroom above it quickly approaches 100 (diminishing
returns); the score can never exceed 100. The formula uses relative headroom,
so the backend (RAM/VRAM as tier scores, GB×6 / GB×12) and the frontend
(raw GB) produce identical scores — verified by the parity script.
This is the **canonical unified model (23 Dec 2026, matching the Space audit)**:
frontend `src/utils/scoring.js` and backend `utils/scoring.js` are identical.

Weighted total: CPU 30% + GPU 40% + RAM 15% + VRAM 10% + Storage/OS 5%.

Tiers: **≥90 Excellent · 75–89 Good · 60–74 Playable · 40–59 Low Performance · <40 Not Recommended**.
Bottleneck = lowest raw component score (CPU / GPU / RAM / VRAM). Every result lists
a reason per component explaining why it passes or fails vs minimum / recommended.

## FPS estimator — honesty rule

Every number is an **estimate**, never presented as a benchmark.
Canonical saturating model (identical in frontend and backend):
`base FPS (1080p Medium) = 180 × (1 − e^(−GPU tier / 50)) × √(45 / recommended GPU tier)`.
The GPU term saturates (diminishing returns — a much faster GPU does not
proportionally raise FPS), and the game term makes lighter games (low
recommended-GPU score, e.g. GTA V rec 35) faster than demanding games
(e.g. RDR2 rec 62) on the same hardware — the old linear model wrongly gave
every game the same FPS. Resolution × 720p 1.45 / 1080p 1.0 / 1440p 0.68 / 4K 0.42;
settings × Low 1.35 / Medium 1.0 / High 0.78 / Ultra 0.60; −15% if CPU tier < GPU tier − 20;
−10% if RAM < 8 GB. Range: min = avg × 0.80, max = avg × 1.20 (±20% uncertainty),
returned as avg/min/max with `confidence: 'Low'`.

## Test PC — verified 23 Dec 2026

Preset: **Intel Core i5-12400F + NVIDIA RTX 2060 6GB + 16 GB RAM + 512 GB + Windows 11**

| Game | Score | Tier |
|---|---|---|
| GTA 5 | **100** | Excellent Compatibility — FPS est. 1080p High **116 avg (93–139)**, 1080p Medium 148 avg, Low confidence |
| Red Dead Redemption 2 | **95** | Excellent Compatibility — FPS est. 1080p High **87 avg (70–104)**, 1080p Medium 112 avg, Low confidence |
| Elden Ring | **75** | Good Compatibility — FPS est. 1080p High 81 avg (65–97), Low confidence |

Verified 23 Dec 2026 by the parity script (`/tmp/parity.mjs`): frontend and
backend produce **identical** scores, tiers, bottlenecks and FPS for all 70
games × all resolutions × all settings (1,120 checks, 0 mismatches). GTA 5 breakdown now:
CPU 100, GPU 100, RAM 100, VRAM 100, Storage/OS 100 (saturating model — the
Test PC is far above GTA 5's recommended specs). RDR2 breakdown: CPU 94,
GPU 93, RAM 100, VRAM 100, Storage/OS 100. Bottleneck is the lowest raw
component score (GTA 5: CPU at 100 — effectively no bottleneck; RDR2: GPU).

## How game scores are derived (preview-parity data notes)

- Game min/rec tier scores are derived by fuzzy-matching the requirement text
  against the hardware DB (first listed alternative wins; Steam's current
  text is used, so Cyberpunk 2077 now uses its updated requirements:
  min i7-6700 / Ryzen 5 1600, rec i7-12700 / RTX 2060 Super).
- VRAM uses the **lowest** VRAM among the listed alternatives (conservative:
  RDR2 rec lists GTX 1060 6GB / RX 480 4GB, so rec VRAM is 4GB).
- Where Steam lists no recommended requirements (11 titles, e.g. CS2, Dota 2,
  Portal 2), rec = min and `recAvailable` is false — nothing is invented.
- For very old games Steam states requirements only in prose
  (e.g. '1.7 GHz Processor, 512MB RAM, DirectX 8.1 level Graphics Card');
  those are parsed heuristically and flagged in the conversion script
  (`/tmp/convert.py`, fallback log). CS: Source and Portal have no storage
  figure on Steam, so 20GB is used and flagged here.
- Sitemap covers all 70 game pages + compare routes + guides + low-end hub
  (98 URLs total). Theme: bg #060a13, cyan #22d3ee, lime #a3e635,
  Chakra Petch display font, notched corners, blueprint-grid hero.

## MVP cost — $0/month

Vercel Hobby (frontend + serverless API, free) + MongoDB Atlas M0 (free, 512 MB,
optional — seed mode works without it). No paid service is required to launch
the MVP. See `DEPLOY.md` for the exact free steps.

## AdSense / affiliate readiness (no live ads)

`frontend/src/components/AdSlot.jsx` renders clearly labelled placeholder
slots (no ad is loaded, tracked or paid for). Paste your AdSense code there
after approval; replace `AffiliatePlaceholder` with a real affiliate URL
only after joining a programme. No fake affiliate links exist anywhere.

## Admin & accounts (local-only for now)

- **Admin (`/admin`)**: PIN-gated (local PIN, not real security), add/edit/delete
  games (incl. SEO title/description), add CPUs/GPUs, add benchmark rows
  (always “Unverified”, never used by the FPS estimator). Stored in
  `localStorage` (`frontend/src/data/adminStore.js`), merged over seed data.
  `robots.txt` disallows `/admin` and `/account`.
- **Account (`/account`)**: local profile (name/email in this browser only)
  + saved PC builds. No password, no server. Real auth is Phase 4
  (free Clerk or Auth.js + a protected backend admin route).

## Roadmap

- **Phase 3 — FPS System:** real benchmark ingestion (sourced, verified rows only; Admin can already collect rows as Unverified), resolution/settings charts, per-GPU pages. *(Saturating FPS model + Compare/Bottleneck tool + Guides + Low-End hub already done 23 Dec 2026.)*
- **Phase 4 — Advanced:** browser detection (honest limits: `navigator.hardwareConcurrency`, `deviceMemory`, WebGL GPU string only — full specs need the optional Windows scanner app), recommendations engine v2, upgrade advisor, **real user accounts (free Clerk/Auth.js), saved PC configs in DB, real admin auth**.
- **Phase 5 — SEO & Monetization:** game/GPU/CPU indexable pages, guides/articles, sitemap automation, AdSense readiness, affiliate links (labelled, UX-first). *(Compare/guide/low-end SEO pages, expanded sitemap, AdSense placeholders already done 23 Dec 2026.)*
- **Phase 6 — Testing & Launch:** functional/API/security/performance/mobile testing, production deploy. *(Vercel deploy files ready — see `DEPLOY.md`. Nothing deployed yet; Ali connects Vercel.)*

## Project layout

```
canmypcrun/
├── README.md            # this file
├── frontend/            # Vite + React + Tailwind (see frontend/README if present)
│   ├── src/data/        # games.js, hardware.js (offline seed mirror)
│   ├── src/utils/scoring.js   # canonical saturating model (identical to backend)
│   ├── src/data/adminStore.js   # local-only admin/account storage
│   ├── src/components/  # Navbar, GameCard, CompatibilityResult, FpsChart, AdSlot
│   ├── src/pages/       # Home, Games, GameDetail, Analyzer, FpsCalculator,
│   │                    # PcBuilder, Recommendations, Hardware, About,
│   │                    # Compare, Guides, LowEnd, Legal, Account, Admin
│   ├── vercel.json      # SPA rewrites (when Root Directory = frontend)
│   └── public/          # robots.txt, sitemap.xml (all pages incl. compare/guides)
├── vercel.json  .vercelignore  DEPLOY.md  api/index.js  # Vercel serverless API
└── backend/
    ├── app.js  server.js  store.js   # app.js = Express app (shared by server + Vercel)
    ├── models/    # Game, Cpu, Gpu, Benchmark, PcConfig
    ├── routes/    # games, hardware, analyze, fps
    ├── data/seed.js
    └── utils/scoring.js   # canonical saturating model (identical to frontend)
```

## Current PC (shared store) — added 24 Dec 2026

One PC is the single source of truth for the whole site:
`frontend/src/data/currentPc.js` (`canmypcrun.currentPc` in localStorage).
`useCurrentPc()` returns `[pc, setPc]` and subscribes to the
`canmypcrun:current-pc-changed` event + the `storage` event, so the Navbar
chip, Home hero, Analyzer, FPS Calculator, Game Detail, Recommendations,
Game Cards and Compare all follow a PC change instantly — including
changes made in the PC Builder ("Set as my PC" / "Load" / "Load Test PC").
Unknown CPU/GPU/RAM/OS values fall back to the Test PC (i5-12400F +
RTX 2060 6GB + 16 GB); corrupted stored JSON also falls back.
Tests: `node frontend/src/data/currentPc.test.mjs` (5 checks).

Bug audit fixed the same day: Navbar chip was hardcoded; Builder Load only
filled its own form; Analyzer started from fragile CPUS[1]/GPUS[3] indices;
Compare's bottleneck game was GAMES[1] (Counter-Strike 2, not RDR2);
Recommendations' AAA filter compared titles that never matched
('Grand Theft Auto V' vs 'Grand Theft Auto V Legacy', 'Elden Ring' vs
'ELDEN RING'); the live API base defaulted to http://localhost:5000/api
(4 s timeout on the live site before falling back to bundled data) — now
same-origin /api except on localhost; /game/gta-5-pc-requirements redirects
to the canonical Steam slug (vercel.json + in-app route); sitemap now uses
the live canmypcrun-lac.vercel.app domain.
