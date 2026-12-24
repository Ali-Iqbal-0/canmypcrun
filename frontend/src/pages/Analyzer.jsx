import { useEffect, useState } from 'react'
import CompatibilityResult from '../components/CompatibilityResult.jsx'
import { fetchGames } from '../api/games.js'
import { GAMES } from '../data/games.js'
import { CPUS, GPUS, RAM_OPTIONS, OS_OPTIONS, TEST_PC, getGpu } from '../data/hardware.js'
import { useCurrentPc } from '../data/currentPc.js'
import { analyzeCompatibility } from '../utils/scoring.js'

export default function Analyzer() {
  const [games, setGames] = useState(GAMES)
  const [slug, setSlug] = useState(GAMES[0].slug)
  // Was: { cpu: CPUS[1].name, gpu: GPUS[3].name, ... } — fragile indices that
  // silently picked whatever hardware happened to sit at those positions.
  // Now the analyzer starts from (and edits) the site-wide current PC.
  const [pc, setCurrentPc] = useCurrentPc()
  const setPc = (next) => setCurrentPc(typeof next === 'function' ? next(pc) : next)
  const [checked, setChecked] = useState(false)

  useEffect(() => {
    fetchGames().then(setGames)
  }, [])

  const game = games.find((g) => g.slug === slug) || games[0]
  const result = checked && game ? analyzeCompatibility(game, pc) : null
  const set = (key, value) => { setChecked(false); setPc((p) => ({ ...p, [key]: value })) }
  const selectCls = 'w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-white focus:border-green-500 focus:outline-none'

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="text-3xl font-extrabold text-white">Can My PC Run It?</h1>
      <p className="mt-2 max-w-2xl text-slate-400">
        Pick a game and your hardware. We compare your specs against the official
        minimum and recommended requirements and give you a compatibility score.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/60 p-6">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-300">Game</label>
            <select value={slug} onChange={(e) => { setSlug(e.target.value); setChecked(false) }} className={selectCls}>
              {games.map((g) => <option key={g.slug} value={g.slug}>{g.title}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-300">CPU</label>
            <select value={pc.cpu} onChange={(e) => set('cpu', e.target.value)} className={selectCls}>
              {CPUS.map((c) => <option key={c.name} value={c.name}>{c.name} — {c.cores} cores</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-300">GPU</label>
            <select
              value={pc.gpu}
              onChange={(e) => { set('gpu', e.target.value); set('vram', getGpu(e.target.value)?.vram ?? pc.vram) }}
              className={selectCls}
            >
              {GPUS.map((g) => <option key={g.name} value={g.name}>{g.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-300">RAM (GB)</label>
              <select value={pc.ram} onChange={(e) => set('ram', Number(e.target.value))} className={selectCls}>
                {RAM_OPTIONS.map((r) => <option key={r} value={r}>{r} GB</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-300">VRAM (GB)</label>
              <select value={pc.vram} onChange={(e) => set('vram', Number(e.target.value))} className={selectCls}>
                {[1, 2, 3, 4, 6, 8, 12, 16, 24].map((v) => <option key={v} value={v}>{v} GB</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-300">Free storage (GB)</label>
              <input type="number" min="0" value={pc.storage} onChange={(e) => set('storage', Number(e.target.value))} className={selectCls} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-300">Operating system</label>
              <select value={pc.os} onChange={(e) => set('os', e.target.value)} className={selectCls}>
                {OS_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <button onClick={() => setChecked(true)} className="rounded-lg bg-green-500 px-6 py-3 font-semibold text-[#052e16] hover:bg-green-400">
              Check Compatibility
            </button>
            <button onClick={() => { setCurrentPc({ ...TEST_PC }); setChecked(true) }} className="rounded-lg border border-slate-600 px-6 py-3 font-semibold text-white hover:bg-slate-800">
              Test PC
            </button>
          </div>
        </div>

        <div>
          {result ? (
            <CompatibilityResult game={game} result={result} />
          ) : (
            <div className="flex h-full min-h-64 items-center justify-center rounded-xl border border-dashed border-slate-700 p-6 text-center text-slate-400">
              Fill in your specs and press “Check Compatibility” to see your score,
              tier, bottleneck and upgrade advice.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
