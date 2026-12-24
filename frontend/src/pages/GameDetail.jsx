import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import CompatibilityResult from '../components/CompatibilityResult.jsx'
import FpsChart from '../components/FpsChart.jsx'
import AdSlot from '../components/AdSlot.jsx'
import { gradientFor } from '../components/GameCard.jsx'
import { fetchGame } from '../api/games.js'
import { CPUS, GPUS, RAM_OPTIONS, OS_OPTIONS, TEST_PC } from '../data/hardware.js'
import { useCurrentPc } from '../data/currentPc.js'
import { analyzeCompatibility, estimateFps } from '../utils/scoring.js'

function ReqTable({ title, req }) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900/60">
      <h3 className="border-b border-slate-800 bg-slate-800/50 px-4 py-3 font-semibold text-white">{title}</h3>
      <dl className="divide-y divide-slate-800 text-sm">
        {[
          ['CPU', req.cpu],
          ['GPU', req.gpu],
          ['RAM', `${req.ram} GB`],
          ['VRAM', `${req.vram} GB`],
          ['Storage', `${req.storage} GB available space`],
          ['OS', req.os],
          ['DirectX', req.directX],
        ].map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 px-4 py-2.5">
            <dt className="shrink-0 text-slate-400">{k}</dt>
            <dd className="text-right text-slate-100">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

export default function GameDetail() {
  const { slug } = useParams()
  const [game, setGame] = useState(null)
  const [pc, setPc] = useCurrentPc()
  const [resolution, setResolution] = useState('1080p')
  const [settings, setSettings] = useState('Medium')

  useEffect(() => {
    fetchGame(slug).then(setGame)
  }, [slug])

  useEffect(() => {
    if (game) document.title = game.seoTitle || `${game.title} — CanMyPCRun`
    return () => { document.title = 'CanMyPCRun — Can My PC Run It? Check Game Compatibility & FPS' }
  }, [game])

  if (!game) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-white">Game not found</h1>
        <p className="mt-2 text-slate-400">We could not find a game with that address.</p>
        <Link to="/games" className="mt-4 inline-block font-semibold text-green-400">Browse all games →</Link>
      </div>
    )
  }

  const result = analyzeCompatibility(game, pc)
  const fps = estimateFps(game, pc, resolution, settings)
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'VideoGame',
    name: game.title,
    description: game.description,
    genre: game.genre,
    datePublished: game.releaseDate,
    author: { '@type': 'Organization', name: game.developer },
    publisher: { '@type': 'Organization', name: game.publisher },
  }

  const set = (key, value) => setPc((p) => ({ ...p, [key]: value }))
  const selectCls = 'w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-white focus:border-green-500 focus:outline-none'

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>

      <div className={`rounded-2xl bg-gradient-to-br p-8 ${gradientFor(game.slug)}`}>
        <h1 className="text-4xl font-extrabold text-white">{game.title}</h1>
        <p className="mt-2 max-w-2xl text-slate-100/90">{game.description}</p>
      </div>

      <div className="mt-6 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
        {[
          ['Release date', new Date(game.releaseDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })],
          ['Genre', game.genre.join(', ')],
          ['Developer', game.developer],
          ['Publisher', game.publisher],
        ].map(([k, v]) => (
          <div key={k} className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
            <p className="text-slate-500">{k}</p>
            <p className="mt-1 font-semibold text-white">{v}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-10 text-2xl font-bold text-white">System Requirements</h2>
      <div className="mt-4 grid gap-5 lg:grid-cols-2">
        <ReqTable title="Minimum Requirements" req={game.minRequirements} />
        <ReqTable title="Recommended Requirements" req={game.recRequirements} />
      </div>

      <AdSlot slot="game-detail" />

      <h2 className="mt-10 text-2xl font-bold text-white">Can My PC Run {game.title}?</h2>
      <p className="mt-1 text-slate-400">Enter your specs below — or load the Test PC preset.</p>
      <div className="mt-4 grid gap-6 lg:grid-cols-2">
        <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/60 p-6">
          <div>
            <label className="mb-1 block text-sm text-slate-300">CPU</label>
            <select value={pc.cpu} onChange={(e) => set('cpu', e.target.value)} className={selectCls}>
              {CPUS.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm text-slate-300">GPU</label>
            <select value={pc.gpu} onChange={(e) => set('gpu', e.target.value)} className={selectCls}>
              {GPUS.map((g) => <option key={g.name} value={g.name}>{g.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm text-slate-300">RAM (GB)</label>
              <select value={pc.ram} onChange={(e) => set('ram', Number(e.target.value))} className={selectCls}>
                {RAM_OPTIONS.map((r) => <option key={r} value={r}>{r} GB</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm text-slate-300">Storage (GB)</label>
              <input type="number" min="0" value={pc.storage} onChange={(e) => set('storage', Number(e.target.value))} className={selectCls} />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm text-slate-300">Operating system</label>
            <select value={pc.os} onChange={(e) => set('os', e.target.value)} className={selectCls}>
              {OS_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>
          <button onClick={() => setPc({ ...TEST_PC })} className="rounded-lg border border-slate-600 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800">
            Load Test PC
          </button>
        </div>
        <CompatibilityResult game={game} result={result} />
      </div>

      <h2 className="mt-10 text-2xl font-bold text-white">Estimated FPS</h2>
      <div className="mt-4 rounded-xl border border-slate-800 bg-slate-900/60 p-6">
        <div className="flex flex-wrap gap-3">
          <select value={resolution} onChange={(e) => setResolution(e.target.value)} className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-white focus:border-green-500 focus:outline-none">
            {['720p', '1080p', '1440p', '4K'].map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
          <select value={settings} onChange={(e) => setSettings(e.target.value)} className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-white focus:border-green-500 focus:outline-none">
            {['Low', 'Medium', 'High', 'Ultra'].map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <span className="rounded-full bg-amber-500/15 px-3 py-2 text-sm font-semibold text-amber-300">
            {fps.label}
          </span>
        </div>
        <p className="mt-4 text-3xl font-extrabold text-white">
          ~{fps.avgFps} FPS <span className="text-base font-normal text-slate-400">({fps.minFps}–{fps.maxFps} range) at {resolution} {settings}</span>
        </p>
        <FpsChart fps={fps} />
        <p className="mt-2 text-xs text-slate-500">
          These FPS figures are estimates produced by a heuristic model. They are not
          measured benchmarks and no real benchmark data is used.
        </p>
      </div>
    </div>
  )
}
