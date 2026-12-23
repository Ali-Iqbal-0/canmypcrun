import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import GameCard from '../components/GameCard.jsx'
import { GAMES } from '../data/games.js'
import { analyzeCompatibility, estimateFps } from '../utils/scoring.js'

// A genuinely low-end PC: 4-core budget CPU, entry 4 GB GPU, 8 GB RAM.
// Every score on this page is computed live from that PC — not hand-written.
export const LOW_END_PC = { cpu: 'Intel Core i3-12100F', gpu: 'NVIDIA GTX 1650 4GB', ram: 8, vram: 4, storage: 256, os: 'Windows 10' }

const FREE_GAMES = new Set(['fortnite-pc-requirements', 'valorant-pc-requirements', 'counter-strike-2-pc-requirements'])

export default function LowEnd() {
  const [onlyFree, setOnlyFree] = useState(false)
  const [onlyPlayable, setOnlyPlayable] = useState(true)

  const rows = useMemo(
    () => GAMES.map((g) => ({ game: g, result: analyzeCompatibility(g, LOW_END_PC), fps: estimateFps(g, LOW_END_PC, '1080p', 'Medium') }))
      .sort((a, b) => b.result.score - a.result.score),
    [],
  )

  const filtered = rows.filter(({ game, result }) => {
    if (onlyPlayable && result.score < 60) return false
    if (onlyFree && !FREE_GAMES.has(game.slug)) return false
    return true
  })

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="text-3xl font-extrabold text-white">Best Games for Low-End PCs</h1>
      <p className="mt-2 max-w-3xl text-slate-400">
        Checked on a real low-end PC — Intel Core i3-12100F, GTX 1650 4 GB, 8 GB
        RAM — using the same compatibility model as the rest of the site. Only
        games scoring 60/100 (Playable) or higher are shown by default. FPS
        figures are estimates, not benchmarks.
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        <button onClick={() => setOnlyPlayable(!onlyPlayable)} className={`rounded-full border px-4 py-2 text-sm font-semibold ${onlyPlayable ? 'border-green-500 bg-green-500/15 text-green-300' : 'border-slate-700 text-slate-300 hover:bg-slate-800'}`}>
          Playable only (60+)
        </button>
        <button onClick={() => setOnlyFree(!onlyFree)} className={`rounded-full border px-4 py-2 text-sm font-semibold ${onlyFree ? 'border-green-500 bg-green-500/15 text-green-300' : 'border-slate-700 text-slate-300 hover:bg-slate-800'}`}>
          Free to play
        </button>
        <Link to="/guides/best-games-low-end-pc" className="rounded-full border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-300 hover:bg-slate-800">
          Read the low-end guide →
        </Link>
      </div>

      <div className="mt-8 overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/60">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="text-slate-400">
              <th className="px-4 py-3 font-medium">Game</th>
              <th className="px-4 py-3 font-medium">Score on low-end PC</th>
              <th className="px-4 py-3 font-medium">Estimated FPS — 1080p Medium*</th>
              <th className="px-4 py-3 font-medium">Bottleneck</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {filtered.map(({ game, result, fps }) => (
              <tr key={game.slug} className="text-slate-200">
                <td className="px-4 py-2.5 font-medium text-white"><Link to={`/game/${game.slug}`} className="hover:text-green-400">{game.title}</Link></td>
                <td className="px-4 py-2.5">{result.score}/100 · {result.tier}</td>
                <td className="px-4 py-2.5">~{fps.avgFps} FPS ({fps.minFps}–{fps.maxFps})</td>
                <td className="px-4 py-2.5">{result.bottleneck}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-slate-500">* FPS is estimated (Low confidence), not measured.</p>

      {filtered.length > 0 && (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map(({ game }) => <GameCard key={game.slug} game={game} />)}
        </div>
      )}

      <section className="mt-10 rounded-xl border border-slate-800 bg-slate-900/60 p-6">
        <h2 className="text-xl font-bold text-white">What will not run well on this PC?</h2>
        <p className="mt-2 leading-relaxed text-slate-300">
          {rows.filter((r) => r.result.score < 60).map((r) => `${r.game.title} (${r.result.score}/100, ${r.result.tier})`).join(', ') || 'Nothing in the database scores below Playable on this PC.'}{' '}
          These games need at least a GTX 1060-class GPU and 12 GB RAM to be
          playable. Dropping to 720p Low helps a little, but it does not close
          the hardware gap — the cheapest real fix is a GPU upgrade, which the
          Compare page’s bottleneck calculator can confirm for your exact parts.
        </p>
      </section>
    </div>
  )
}
