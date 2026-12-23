import { Link } from 'react-router-dom'

const GRADIENTS = [
  'from-emerald-600 to-slate-900',
  'from-red-700 to-slate-900',
  'from-sky-600 to-slate-900',
  'from-amber-500 to-slate-900',
  'from-violet-600 to-slate-900',
  'from-lime-600 to-slate-900',
  'from-yellow-600 to-slate-900',
  'from-orange-600 to-slate-900',
]

export function gradientFor(slug) {
  let h = 0
  for (const ch of slug) h = (h * 31 + ch.charCodeAt(0)) % 997
  return GRADIENTS[h % GRADIENTS.length]
}

export default function GameCard({ game }) {
  return (
    <Link
      to={`/game/${game.slug}`}
      className="group overflow-hidden rounded-xl border border-slate-800 bg-slate-900/60 transition hover:border-green-500/60 hover:shadow-lg hover:shadow-green-500/10"
    >
      <div className={`flex h-36 items-end bg-gradient-to-br p-4 ${gradientFor(game.slug)}`}>
        <span className="text-2xl font-extrabold text-white drop-shadow">{game.title}</span>
      </div>
      <div className="p-4">
        <div className="mb-2 flex flex-wrap gap-1">
          {game.genre.map((g) => (
            <span key={g} className="rounded-full bg-slate-800 px-2 py-0.5 text-xs text-slate-300">
              {g}
            </span>
          ))}
        </div>
        <p className="line-clamp-2 text-sm text-slate-400">{game.description}</p>
        <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
          <span>{game.developer}</span>
          <span>{new Date(game.releaseDate).getFullYear()}</span>
        </div>
        <p className="mt-3 text-sm font-semibold text-green-400 group-hover:text-green-300">
          Can I run it? →
        </p>
      </div>
    </Link>
  )
}
