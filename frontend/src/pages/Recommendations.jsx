import { useEffect, useMemo, useState } from 'react'
import GameCard from '../components/GameCard.jsx'
import { fetchGames } from '../api/games.js'
import { GAMES } from '../data/games.js'
import { TEST_PC } from '../data/hardware.js'
import { analyzeCompatibility } from '../utils/scoring.js'

const FREE_GAMES = new Set(['fortnite-pc-requirements', 'valorant-pc-requirements', 'counter-strike-2-pc-requirements'])

export default function Recommendations() {
  const [games, setGames] = useState(GAMES)
  const [genre, setGenre] = useState('All')
  const [onlyFree, setOnlyFree] = useState(false)
  const [onlyAaa, setOnlyAaa] = useState(false)
  const [onlyMultiplayer, setOnlyMultiplayer] = useState(false)
  const [onlyLowEnd, setOnlyLowEnd] = useState(false)

  useEffect(() => {
    fetchGames().then(setGames)
  }, [])

  const scored = useMemo(
    () => games.map((g) => ({ game: g, result: analyzeCompatibility(g, TEST_PC) })),
    [games],
  )

  const filtered = scored.filter(({ game, result }) => {
    if (result.score < 60) return false // recommended only if the Test PC scores 60+
    if (genre !== 'All' && !game.genre.includes(genre)) return false
    if (onlyFree && !FREE_GAMES.has(game.slug)) return false
    if (onlyAaa && !['Grand Theft Auto V', 'Red Dead Redemption 2', 'Cyberpunk 2077', 'Elden Ring'].includes(game.title)) return false
    if (onlyMultiplayer && !game.genre.includes('Multiplayer')) return false
    if (onlyLowEnd && game.minGpuScore > 20) return false
    return true
  }).sort((a, b) => b.result.score - a.result.score)

  const genres = ['All', ...new Set(games.flatMap((g) => g.genre))].sort()

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="text-3xl font-extrabold text-white">Game Recommendations</h1>
      <p className="mt-2 max-w-2xl text-slate-400">
        Games your PC can actually run. Based on the Test PC (Intel Core i5-12400F,
        RTX 2060 6GB, 16 GB RAM) — only games scoring 60/100 or higher are shown.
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
    </div>
  )
}
