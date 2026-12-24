import { useEffect, useMemo, useState } from 'react'
import GameCard from '../components/GameCard.jsx'
import { fetchGames } from '../api/games.js'
import { GAMES } from '../data/games.js'
import { CPUS, GPUS, getCpu, getGpu } from '../data/hardware.js'
import { useCurrentPc } from '../data/currentPc.js'
import { useLocation } from 'react-router-dom'
import { analyzeCompatibility } from '../utils/scoring.js'

const FREE_GAMES = new Set(['fortnite-pc-requirements', 'valorant-pc-requirements', 'counter-strike-2-pc-requirements'])
// AAA filter used to compare game TITLES ('Grand Theft Auto V', 'Elden Ring')
// against the real titles ('Grand Theft Auto V Legacy', 'ELDEN RING') —
// GTA V and Elden Ring never matched. Slugs are the stable key.
const AAA_GAMES = new Set([
  'grand-theft-auto-v-legacy-pc-requirements',
  'red-dead-redemption-2-pc-requirements',
  'cyberpunk-2077-pc-requirements',
  'elden-ring-pc-requirements',
])

export default function Recommendations() {
  const [pc] = useCurrentPc()
  const location = useLocation()
  const [games, setGames] = useState(GAMES)
  const [genre, setGenre] = useState('All')
  const [onlyFree, setOnlyFree] = useState(false)
  const [onlyAaa, setOnlyAaa] = useState(false)
  const [onlyMultiplayer, setOnlyMultiplayer] = useState(false)
  const [onlyLowEnd, setOnlyLowEnd] = useState(false)

  useEffect(() => {
    fetchGames().then(setGames)
  }, [])

  useEffect(() => {
    if (location.hash === '#upgrade-advisor') {
      document.getElementById('upgrade-advisor')?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [location.hash, games])

  const scored = useMemo(
    () => games.map((g) => ({ game: g, result: analyzeCompatibility(g, pc) })),
    [games, pc],
  )

  // Upgrade Advisor: the single most impactful upgrade for the CURRENT pc.
  // Average each component's tier across all games, take the weakest part,
  // and suggest the cheapest part that beats it (next tier up). RAM/VRAM
  // shortfalls point at a RAM stick / GPU upgrade respectively.
  const upgrade = useMemo(() => {
    if (!games.length) return null
    const sums = { cpu: 0, gpu: 0, ram: 0, vram: 0 }
    for (const { result } of scored) {
      sums.cpu += result.breakdown.cpu ?? 0
      sums.gpu += result.breakdown.gpu ?? 0
      sums.ram += result.breakdown.ram ?? 0
      sums.vram += result.breakdown.vram ?? 0
    }
    const avg = Object.fromEntries(Object.entries(sums).map(([k, v]) => [k, Math.round(v / games.length)]))
    const weakest = Object.entries(avg).sort((a, b) => a[1] - b[1])[0][0]
    const cpuEntry = getCpu(pc.cpu)
    const gpuEntry = getGpu(pc.gpu)
    if (weakest === 'cpu' && cpuEntry) {
      const next = [...CPUS].filter((c) => c.score > cpuEntry.score).sort((a, b) => a.score - b.score)[0]
      return next ? { part: 'CPU', from: pc.cpu, to: next.name, why: `Your CPU averages ${avg.cpu}/100 across all games — the lowest of your parts. ${next.name} (tier ${next.score}) is the cheapest meaningful step up.` } : null
    }
    if ((weakest === 'gpu' || weakest === 'vram') && gpuEntry) {
      const next = [...GPUS].filter((g) => g.score > gpuEntry.score).sort((a, b) => a.score - b.score)[0]
      return next ? { part: weakest === 'vram' ? 'GPU (for more VRAM)' : 'GPU', from: pc.gpu, to: next.name, why: `Your GPU${weakest === 'vram' ? ' / VRAM' : ''} averages ${avg[weakest]}/100 across all games — the lowest of your parts. ${next.name} (tier ${next.score}, ${next.vram} GB VRAM) is the cheapest meaningful step up.` } : null
    }
    if (weakest === 'ram') {
      const target = pc.ram < 16 ? 16 : 32
      return pc.ram >= 32 ? null : { part: 'RAM', from: `${pc.ram} GB`, to: `${target} GB`, why: `Your RAM averages ${avg.ram}/100 across all games — the lowest of your parts. ${target} GB is the cheapest meaningful step up.` }
    }
    return null
  }, [games, scored, pc])

  const filtered = scored.filter(({ game, result }) => {
    if (result.score < 60) return false // recommended only if the Test PC scores 60+
    if (genre !== 'All' && !game.genre.includes(genre)) return false
    if (onlyFree && !FREE_GAMES.has(game.slug)) return false
    if (onlyAaa && !AAA_GAMES.has(game.slug)) return false
    if (onlyMultiplayer && !game.genre.some((g) => g.includes('Multiplayer'))) return false
    if (onlyLowEnd && game.minGpuScore > 20) return false
    return true
  }).sort((a, b) => b.result.score - a.result.score)

  const genres = ['All', ...new Set(games.flatMap((g) => g.genre))].sort()

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="text-3xl font-extrabold text-white">Game Recommendations</h1>
      <p className="mt-2 max-w-2xl text-slate-400">
        Games your current PC can actually run — {pc.cpu} · {pc.gpu} · {pc.ram} GB RAM.
        Only games scoring 60/100 or higher are shown. Change your PC in the{' '}
        <a href="/pc-builder" className="font-semibold text-green-400">PC Builder</a>{' '}
        and this list updates instantly.
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <select value={genre} onChange={(e) => setGenre(e.target.value)} className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-white focus:border-green-500 focus:outline-none">
          {genres.map((g) => <option key={g} value={g}>{g === 'All' ? 'All genres' : g}</option>)}
        </select>
        {[
          ['Free to play', onlyFree, setOnlyFree],
          ['AAA', onlyAaa, setOnlyAaa],
          ['Multiplayer', onlyMultiplayer, setOnlyMultiplayer],
          ['Low-end friendly', onlyLowEnd, setOnlyLowEnd],
        ].map(([label, val, setVal]) => (
          <button
            key={label}
            onClick={() => setVal(!val)}
            className={`rounded-full border px-4 py-2 text-sm font-semibold ${val ? 'border-green-500 bg-green-500/15 text-green-300' : 'border-slate-700 text-slate-300 hover:bg-slate-800'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="mt-8 text-slate-400">No games match these filters. Try clearing a filter.</p>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map(({ game, result }) => (
            <div key={game.slug} className="relative">
              <span className="absolute right-3 top-3 z-10 rounded-full bg-black/60 px-2.5 py-1 text-xs font-bold text-green-300">
                {result.score}/100 · {result.tier}
              </span>
              <GameCard game={game} />
            </div>
          ))}
        </div>
      )}

      <section id="upgrade-advisor" className="mt-14 scroll-mt-28 rounded-xl border border-line bg-panel/60 p-6">
        <h2 className="font-display text-2xl font-bold text-white">Upgrade Advisor</h2>
        <p className="mt-1 text-dim">
          The single most impactful upgrade for your current PC ({pc.cpu} · {pc.gpu} · {pc.ram} GB RAM),
          based on the average per-part scores across all {games.length} games.
        </p>
        {upgrade ? (
          <div className="mt-4">
            <p className="text-lg text-ink">
              Upgrade your <strong className="text-white">{upgrade.part}</strong> first:{' '}
              <strong className="text-white">{upgrade.from}</strong> →{' '}
              <strong className="text-lime">{upgrade.to}</strong>
            </p>
            <p className="mt-2 text-dim">{upgrade.why}</p>
            <p className="mt-2 text-sm text-dim">
              Upgrading a stronger part first would help far less — the weakest part is what
              limits performance in most games. FPS figures elsewhere on this site are
              estimates, not benchmarks.
            </p>
          </div>
        ) : (
          <p className="mt-4 text-dim">
            Your current PC has no single weak part standing out across the database —
            it is already well balanced, or already at the top of our hardware lists.
          </p>
        )}
      </section>
    </div>
  )
}
