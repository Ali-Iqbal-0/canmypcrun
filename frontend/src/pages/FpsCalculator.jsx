import { useEffect, useState } from 'react'
import FpsChart from '../components/FpsChart.jsx'
import { fetchGames } from '../api/games.js'
import { GAMES } from '../data/games.js'
import { CPUS, GPUS, RAM_OPTIONS } from '../data/hardware.js'
import { useCurrentPc } from '../data/currentPc.js'
import { estimateFps } from '../utils/scoring.js'

export default function FpsCalculator() {
  const [games, setGames] = useState(GAMES)
  const [slug, setSlug] = useState(GAMES[0].slug)
  // CPU/GPU/RAM come from the site-wide current PC (Navbar chip follows).
  const [currentPc, setCurrentPc] = useCurrentPc()
  const { cpu, gpu, ram } = currentPc
  const setCpu = (v) => setCurrentPc({ ...currentPc, cpu: v })
  const setGpu = (v) => setCurrentPc({ ...currentPc, gpu: v })
  const setRam = (v) => setCurrentPc({ ...currentPc, ram: v })
  const [resolution, setResolution] = useState('1080p')
  const [settings, setSettings] = useState('Medium')

  useEffect(() => {
    fetchGames().then(setGames)
  }, [])

  const game = games.find((g) => g.slug === slug) || games[0]
  const fps = game ? estimateFps(game, { cpu, gpu, ram }, resolution, settings) : null
  const selectCls = 'w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-white focus:border-green-500 focus:outline-none'

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="text-3xl font-extrabold text-white">FPS Calculator</h1>
      <p className="mt-2 max-w-2xl text-slate-400">
        Estimate how many frames per second your PC will get in a game at your
        chosen resolution and quality preset.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/60 p-6">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-300">Game</label>
            <select value={slug} onChange={(e) => setSlug(e.target.value)} className={selectCls}>
              {games.map((g) => <option key={g.slug} value={g.slug}>{g.title}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-300">CPU</label>
            <select value={cpu} onChange={(e) => setCpu(e.target.value)} className={selectCls}>
              {CPUS.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-300">GPU</label>
            <select value={gpu} onChange={(e) => setGpu(e.target.value)} className={selectCls}>
              {GPUS.map((g) => <option key={g.name} value={g.name}>{g.name}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-300">RAM (GB)</label>
            <select value={ram} onChange={(e) => setRam(Number(e.target.value))} className={selectCls}>
              {RAM_OPTIONS.map((r) => <option key={r} value={r}>{r} GB</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-300">Resolution</label>
              <select value={resolution} onChange={(e) => setResolution(e.target.value)} className={selectCls}>
                {['720p', '1080p', '1440p', '4K'].map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-300">Quality preset</label>
              <select value={settings} onChange={(e) => setSettings(e.target.value)} className={selectCls}>
                {['Low', 'Medium', 'High', 'Ultra'].map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
        </div>

        {fps && (
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-xl font-bold text-white">Estimated FPS — {game.title}</h2>
              <span className="rounded-full bg-amber-500/15 px-3 py-1 text-sm font-semibold text-amber-300">
                {fps.label}
              </span>
            </div>
            <p className="mt-4 text-5xl font-extrabold text-white">
              ~{fps.avgFps} <span className="text-2xl text-slate-400">FPS</span>
            </p>
            <p className="mt-1 text-slate-400">
              Range {fps.minFps}–{fps.maxFps} FPS at {resolution} · {settings} · Compatibility: {fps.tier} ({fps.compatibilityScore}/100)
            </p>
            <div className="mt-4">
              <FpsChart fps={fps} />
            </div>
            <div className="mt-4 rounded-lg border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-200">
              <strong>How this estimate works:</strong> the figure comes from a heuristic
              model based on your GPU tier, resolution and quality preset, with penalties
              for a CPU bottleneck and for less than 8 GB RAM. No real benchmark data is
              seeded or used yet — so treat this as a rough guide, not a measured result.
              Actual FPS depends on drivers, background apps, in-game settings and the
              specific scene being rendered.
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
