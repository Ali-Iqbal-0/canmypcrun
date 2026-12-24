import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCurrentPc } from '../data/currentPc.js'
import { analyzeCompatibility } from '../utils/scoring.js'

const GRADIENTS = [
  'from-cyan-600 to-panel',
  'from-red-700 to-panel',
  'from-sky-600 to-panel',
  'from-amber-500 to-panel',
  'from-violet-600 to-panel',
  'from-lime-600 to-panel',
  'from-yellow-600 to-panel',
  'from-orange-600 to-panel',
]

export function gradientFor(slug) {
  let h = 0
  for (const ch of slug) h = (h * 31 + ch.charCodeAt(0)) % 997
  return GRADIENTS[h % GRADIENTS.length]
}

function scoreColor(score) {
  if (score >= 90) return 'text-lime'
  if (score >= 75) return 'text-accent'
  if (score >= 60) return 'text-amber'
  return 'text-danger'
}

export default function GameCard({ game }) {
  const [currentPc] = useCurrentPc()
  const [imgHidden, setImgHidden] = useState(false)
  const year = game.releaseDate ? new Date(game.releaseDate).getFullYear() : null
  const priceLabel = game.priceLabel ?? (game.isFree ? 'Free to Play' : null)
  let compat = null
  try {
    compat = analyzeCompatibility(game, currentPc).score
  } catch {
    compat = null
  }
  const showCover = game.coverImage && !imgHidden

  return (
    <Link
      to={`/game/${game.slug}`}
      className="notch group flex flex-col overflow-hidden border border-line bg-panel/60 transition hover:border-accent/60 hover:shadow-lg hover:shadow-accent/10"
    >
      <div className={`relative h-36 shrink-0 overflow-hidden ${showCover ? '' : `bg-gradient-to-br ${gradientFor(game.slug)}`}`}>
        {showCover ? (
          <img
            src={game.coverImage}
            alt={`${game.title} cover art`}
            loading="lazy"
            onError={() => setImgHidden(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="flex h-full items-center justify-center font-display text-5xl font-bold text-white/80">
            {game.title.charAt(0)}
          </span>
        )}
        {game.metascore != null && (
          <span className="absolute right-2 top-2 rounded-md bg-night/80 px-2 py-1 text-xs font-bold text-lime">
            {game.metascore} Metascore
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="break-words text-base font-bold leading-snug text-ink line-clamp-2">
          {game.title}
        </h3>
        <div className="mb-2 mt-2 flex flex-wrap gap-1">
          {(game.genre || []).map((g) => (
            <span key={g} className="rounded-full bg-panel2 px-2 py-0.5 text-xs text-dim">
              {g}
            </span>
          ))}
        </div>
        <p className="line-clamp-2 break-words text-sm text-dim">{game.description}</p>
        <div className="mt-3 flex items-center justify-between gap-2 text-xs text-dim">
          <span className="break-words">{game.developer}</span>
          <span className="shrink-0">{year || ''}</span>
        </div>
        <div className="mt-3 flex items-center justify-between gap-2 text-sm">
          <span className="font-semibold text-accent">{priceLabel || ''}</span>
          {compat != null && (
            <span className={`font-bold ${scoreColor(compat)}`}>{compat}% compatible</span>
          )}
        </div>
        <p className="mt-3 text-sm font-semibold text-accent group-hover:text-white">
          Can I run it? →
        </p>
      </div>
    </Link>
  )
}
