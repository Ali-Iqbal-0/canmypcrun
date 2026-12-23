import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import GameCard from '../components/GameCard.jsx'
import { fetchGames } from '../api/games.js'
import { GAMES, ALL_GENRES } from '../data/games.js'

export default function Games() {
  const [games, setGames] = useState(GAMES)
  const [params, setParams] = useSearchParams()
  const [genre, setGenre] = useState('All')
  const [year, setYear] = useState('All')
  const [sort, setSort] = useState('popular')
  const q = params.get('q') || ''

  useEffect(() => {
    fetchGames().then(setGames)
  }, [])

  const years = useMemo(
    () => ['All', ...new Set(games.map((g) => new Date(g.releaseDate).getFullYear()))].sort((a, b) => b - a),
    [games],
  )

  const filtered = useMemo(() => {
    let list = games.filter((g) => {
      const matchQ = !q || g.title.toLowerCase().includes(q.toLowerCase())
      const matchGenre = genre === 'All' || g.genre.includes(genre)
      const matchYear = year === 'All' || new Date(g.releaseDate).getFullYear() === Number(year)
      return matchQ && matchGenre && matchYear
    })
    if (sort === 'newest') list = [...list].sort((a, b) => new Date(b.releaseDate) - new Date(a.releaseDate))
    if (sort === 'oldest') list = [...list].sort((a, b) => new Date(a.releaseDate) - new Date(b.releaseDate))
    if (sort === 'az') list = [...list].sort((a, b) => a.title.localeCompare(b.title))
    return list
  }, [games, q, genre, year, sort])

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="text-3xl font-extrabold text-white">All Games</h1>
      <p className="mt-2 text-slate-400">
        Browse every game in the database and check whether your PC can run it.
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        <input
          value={q}
          onChange={(e) => setParams(e.target.value ? { q: e.target.value } : {})}
          placeholder="Search by name…"
          className="min-w-56 flex-1 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2.5 text-white placeholder:text-slate-500 focus:border-green-500 focus:outline-none"
        />
        <select value={genre} onChange={(e) => setGenre(e.target.value)} className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-white focus:border-green-500 focus:outline-none">
          <option value="All">All genres</option>
          {ALL_GENRES.map((g) => <option key={g} value={g}>{g}</option>)}
        </select>
        <select value={year} onChange={(e) => setYear(e.target.value)} className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-white focus:border-green-500 focus:outline-none">
          {years.map((y) => <option key={y} value={y}>{y === 'All' ? 'All years' : y}</option>)}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-white focus:border-green-500 focus:outline-none">
          <option value="popular">Sort: Popular</option>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="az">A–Z</option>
        </select>
      </div>

      <p className="mt-6 text-sm text-slate-500">{filtered.length} game{filtered.length !== 1 && 's'} found</p>
      {filtered.length === 0 ? (
        <p className="mt-8 text-slate-400">No games match your search. Try a different name, genre or year.</p>
      ) : (
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((g) => <GameCard key={g.slug} game={g} />)}
        </div>
      )}
    </div>
  )
}
