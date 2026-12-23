# Deploy CanMyPCRun on Vercel — free, $0/month

No money is spent by following this guide. Nothing here deploys anything
by itself: **Ali must connect Vercel** (step 2) — until then the site only
runs locally.

## What you get for free

| Service | Free tier | Used for |
|---|---|---|
| Vercel Hobby | Free, no card required for Hobby | Frontend hosting + serverless API (`/api/*`) |
| MongoDB Atlas M0 | Free, 512 MB | Optional database — **not required** |
| GitHub | Free | Code hosting, so Vercel can auto-deploy on push |

Free Vercel Hobby limits (generous for this MVP): 100 GB bandwidth/month,
serverless functions included. A custom domain is optional — the free
`*.vercel.app` address works, and a custom domain only costs the domain
registration itself (buy it later, only if wanted).

## Architecture on Vercel

- **Frontend** (React + Vite) builds to static files — `vercel.json` at the
  repo root builds `frontend/` and serves `frontend/dist`.
- **Backend** (Express) runs as a Vercel serverless function via
  `api/index.js`, which re-exports `backend/app.js`. `/api/*` requests are
  rewritten to it. No separate backend host is needed.
- **No database required:** without `MONGODB_URI` the backend runs in
  **seed mode** — the 8 games, 5 CPUs and 6 GPUs bundled in the repo are
  served from `backend/data/seed.js`, and the frontend falls back to its
  own bundled copy if the API is unreachable. The site is fully usable
  with zero environment variables.

## Step 1 — Push the code to GitHub (once)

```bash
cd ~/workspace/canmypcrun
git init
git add .
git commit -m "CanMyPCRun — Vercel-ready MVP"
# Create an EMPTY repo on github.com first (no README), then:
git remote add origin https://github.com/<your-username>/canmypcrun.git
git branch -M main
git push -u origin main
```

## Step 2 — Connect Vercel (Ali does this)

1. Go to https://vercel.com and sign up / sign in — use **Continue with
   GitHub** (free Hobby plan, no card needed).
2. Click **Add New → Project → Import** the `canmypcrun` GitHub repo.
3. Leave **Root Directory** as the repo root (`.`). Vercel reads the root
   `vercel.json`: Build Command `cd frontend && npm install && npm run build`,
   Output Directory `frontend/dist`, Framework `Vite`.
4. **Environment variables: none required.** Leave them empty for seed mode.
   Optional, only if you want a real database later — see below.
5. Click **Deploy**. Vercel gives you a free `https://canmypcrun-*.vercel.app`
   URL. Every future `git push` to `main` redeploys automatically.

### Simpler alternative (frontend only, no GitHub needed)

```bash
cd frontend
npx vercel        # log in when asked, accept defaults; `npx vercel --prod` for production
```

This deploys the frontend alone (seed mode). The API is not needed for
the frontend to work.

## Optional environment variables

| Variable | Where | Required? | Notes |
|---|---|---|---|
| `VITE_API_URL` | Frontend (Vercel) | No | Set to `https://<your-app>.vercel.app/api` only if the API lives on a different project/domain. Same-project deploys use the relative `/api` rewrite automatically; leave unset. |
| `MONGODB_URI` | Backend (Vercel) | No | MongoDB Atlas M0 connection string. Only set after creating a free Atlas cluster and a database user. Without it, seed mode is used. |
| `FRONTEND_URL` | Backend (Vercel) | No | CORS origin. Defaults to `http://localhost:5173`; on Vercel set it to your `https://<your-app>.vercel.app` URL. |

## Optional — free MongoDB Atlas M0 (only if you want a real DB)

1. Create a free account at https://www.mongodb.com/cloud/atlas, create a
   free **M0** cluster (512 MB, shared, $0).
2. Create a database user + allow network access from anywhere
   (`0.0.0.0/0`) — this is the standard free-tier setup for a serverless app.
3. Copy the connection string into Vercel → Project → Settings →
   Environment Variables as `MONGODB_URI`, then redeploy.
4. Verify: `https://<your-app>.vercel.app/api/health` should return
   `{"status":"ok","mode":"mongo"}` (seed mode returns `"mode":"seed"`).

## After deploying — checklist

- [ ] Home page loads, game search works
- [ ] `/game/gta-5-pc-requirements` shows the analyzer; Test PC scores **100/100**
- [ ] `/api/health` returns `{"status":"ok", ...}` (only when the API is deployed)
- [ ] `/sitemap.xml` and `/robots.txt` load
- [ ] `/compare/rtx-2060-vs-rtx-4060` and `/guides/best-pc-under-500` load
- [ ] Submit the sitemap in Google Search Console (free) after the first deploy

## Later (not needed for launch, all free to apply for)

- **Google AdSense:** apply only after the site has real content and some
  traffic. When approved, paste your AdSense code into
  `frontend/src/components/AdSlot.jsx` (the placeholders are marked).
- **Affiliate links:** join Amazon Associates (free) and replace the
  placeholders in `frontend/src/components/AdSlot.jsx` (`AffiliatePlaceholder`).
- **Real accounts:** Phase 4 — free Clerk or Auth.js, plus a protected
  backend admin route. The current Admin (`/admin`) and Account
  (`/account`) pages are local-only (localStorage + local PIN) and are
  `Disallow`ed in `robots.txt`; do not treat them as secure.

## What still needs Ali (nothing is deployed yet)

1. Create the GitHub repo and push (Step 1) — or say the word and the
   Vercel CLI route can be run from this machine once Vercel is connected.
2. Connect Vercel to GitHub and click Deploy (Step 2).
3. Optional: Atlas M0 + `MONGODB_URI`, custom domain, AdSense application.
