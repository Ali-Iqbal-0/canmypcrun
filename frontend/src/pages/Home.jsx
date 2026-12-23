import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import GameCard from '../components/GameCard.jsx'
import CompatibilityResult from '../components/CompatibilityResult.jsx'
import AdSlot from '../components/AdSlot.jsx'
import { fetchGames } from '../api/games.js'
import { GAMES } from '../data/games.js'
import { TEST_PC } from '../data/hardware.js'
import { analyzeCompatibility, estimateFps } from '../utils/scoring.js'

const FAQS = [
  {
    q: 'Is CanMyPCRun free?',
    a: 'Yes. Checking your PC against any game, the FPS calculator and the PC builder are all completely free — no download, no account, no sign-up.',
  },
  {
    q: 'How accurate is the compatibility score?',
    a: 'The score compares your CPU, GPU, RAM, VRAM and storage against the publisher’s official minimum and recommended requirements. It is a guide, not a guarantee — drivers, background apps and in-game settings also affect performance.',
  },
  {
    q: 'Are the FPS numbers real benchmarks?',
    a: 'No. Every FPS figure on this site is a heuristic estimate labelled “Estimated — Low confidence”. We do not seed or display real benchmark data. Treat the numbers as a rough guide only.',
  },
  {
    q: 'Do you detect my hardware automatically?',
    a: 'Browsers cannot read your CPU or GPU model for privacy reasons. You pick your parts from the lists — it takes about 30 seconds — or use the Test PC preset to try the checker instantly.',
  },
  {
    q: 'What does the bottleneck warning mean?',
    a: 'It tells you which part of your PC limits performance most in that game. If your CPU is the bottleneck, a faster GPU alone will not help much, and vice versa.',
  },
]

export default function Home() {
  const [games, setGames] = useState(GAMES)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(GAMES[0].slug)
  const [openFaq, setOpenFaq] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    fetchGames().then(setGames)
  }, [])

  const game = games.find((g) => g.slug === selected) || games[0]
  const preview = game ? analyzeCompatibility(game, TEST_PC) : null
  const fps = game ? estimateFps(game, TEST_PC, '1080p', 'Medium') : null
  const lowEnd = games.filter((g) => analyzeCompatibility(g, TEST_PC).score >= 60 && g.minGpuScore <= 20)

  function search(e) {
    e.preventDefault()
    if (query.trim()) navigate(`/games?q=${encodeURIComponent(query.trim())}`)
  }

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-b from-slate-900 to-[#0a0f1e] px-4 py-16 text-center">
        <h1 className="mx-auto max-w-3xl text-4xl font-extrabold text-white sm:text-5xl">
          Can My PC Run It?
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-300">
          Check any game against your PC in seconds. Compatibility score, bottleneck
          analysis and estimated FPS — free, no download, no sign-up.
        </p>
        <form onSubmit={search} className="mx-auto mt-8 flex max-w-xl gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search a game — e.g. GTA 5, Elden Ring…"
            className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-white placeholder:text-slate-500 focus:border-green-500 focus:outline-none"
          />
          <button className="rounded-lg bg-green-500 px-5 py-3 font-semibold text-[#052e16] hover:bg-green-400">
            Search
          </button>
        </form>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/analyzer" className="rounded-lg bg-green-500 px-5 py-3 font-semibold text-[#052e16] hover:bg-green-400">
            Check My PC →
          </Link>
          <Link to="/fps-calculator" className="rounded-lg border border-slate-600 px-5 py-3 font-semibold text-white hover:bg-slate-800">
            FPS Calculator
          </Link>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12">
        {/* Compatibility checker preview (Test PC preset) */}
        <section>
          <h2 className="text-2xl font-bold text-white">Try it instantly — Test PC</h2>
          <p className="mt-1 text-slate-400">
            A sample PC (Intel Core i5-12400F, RTX 2060 6GB, 16 GB RAM). Pick a game to see its score.
          </p>
          <div className="mt-4 grid gap-6 lg:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">Game</label>
              <select
                value={selected}
                onChange={(e) => setSelected(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-white focus:border-green-500 focus:outline-none"
              >
                {games.map((g) => (
                  <option key={g.slug} value={g.slug}>{g.title}</option>
                ))}
              </select>
              {fps && (
                <div className="mt-4 rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-sm text-slate-300">
                  <p>
                    Estimated FPS at <strong className="text-white">1080p Medium</strong>:{' '}
                    <strong className="text-green-400">{fps.avgFps} FPS</strong>{' '}
                    ({fps.minFps}–{fps.maxFps} range)
                  </p>
                  <p className="mt-1 text-xs text-amber-400">{fps.label} — not a benchmark.</p>
                  <Link to={`/game/${game.slug}`} className="mt-2 inline-block font-semibold text-green-400 hover:text-green-300">
                    Full details for {game.title} →
                  </Link>
                </div>
              )}
            </div>
            {game && preview && <CompatibilityResult game={game} result={preview} />}
          </div>
        </section>

        {/* Popular games */}
        <section className="mt-14">
          <div className="flex items-end justify-between">
            <h2 className="text-2xl font-bold text-white">Popular Games</h2>
            <Link to="/games" className="text-sm font-semibold text-green-400 hover:text-green-300">View all →</Link>
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {games.slice(0, 8).map((g) => (
              <GameCard key={g.slug} game={g} />
            ))}
          </div>
        </section>

        {/* Best for low-end PCs */}
        <section className="mt-14">
          <h2 className="text-2xl font-bold text-white">Best for Low-End PCs</h2>
          <p className="mt-1 text-slate-400">
            Games with light minimum requirements that the Test PC runs comfortably.
          </p>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {lowEnd.map((g) => (
              <GameCard key={g.slug} game={g} />
            ))}
            {lowEnd.length === 0 && <p className="text-slate-400">No games in this category yet.</p>}
          </div>
        </section>

        {/* FPS calculator teaser */}
        <section className="mt-14 rounded-2xl border border-slate-800 bg-slate-900/60 p-8 text-center">
          <h2 className="text-2xl font-bold text-white">How many FPS will you get?</h2>
          <p className="mx-auto mt-2 max-w-xl text-slate-400">
            Pick a game, your CPU and GPU, a resolution and quality preset — and get an
            estimated FPS range in seconds.
          </p>
          <Link to="/fps-calculator" className="mt-5 inline-block rounded-lg bg-green-500 px-6 py-3 font-semibold text-[#052e16] hover:bg-green-400">
            Open FPS Calculator →
          </Link>
        </section>

        <AdSlot slot="home-mid" />

        {/* FAQ */}
        <section className="mx-auto mt-14 max-w-3xl">
          <h2 className="text-center text-2xl font-bold text-white">Frequently Asked Questions</h2>
          <div className="mt-6 space-y-3">
            {FAQS.map((f, i) => (
              <div key={i} className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900/60">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="flex w-full items-center justify-between px-5 py-4 text-left font-semibold text-white"
                >
                  {f.q}
                  <span className="text-green-400">{openFaq === i ? '−' : '+'}</span>
                </button>
                {openFaq === i && <p className="px-5 pb-4 text-sm leading-relaxed text-slate-300">{f.a}</p>}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
