import { tierColor, tierTextColor } from '../utils/scoring.js'

function Bar({ label, value }) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-sm">
        <span className="text-slate-300">{label}</span>
        <span className="font-semibold text-slate-100">{value}/100</span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-slate-800">
        <div
          className={`h-full rounded-full ${value >= 75 ? 'bg-green-500' : value >= 60 ? 'bg-amber-400' : value >= 40 ? 'bg-orange-500' : 'bg-red-500'}`}
          style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        />
      </div>
    </div>
  )
}

export default function CompatibilityResult({ game, result }) {
  if (!result) return null
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6">
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex-1">
          <p className="text-sm text-slate-400">Compatibility score for {game.title}</p>
          <p className="text-5xl font-extrabold text-white">
            {result.score}
            <span className="text-2xl text-slate-500">/100</span>
          </p>
        </div>
        <span className={`rounded-full px-4 py-2 text-sm font-bold text-white ${tierColor(result.tier)}`}>
          {result.tier}
        </span>
      </div>

      <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-800">
        <div
          className={`h-full rounded-full ${tierColor(result.tier)}`}
          style={{ width: `${result.score}%` }}
        />
      </div>

      <p className={`mt-3 text-sm font-medium ${tierTextColor(result.tier)}`}>
        {result.tier === 'Excellent Compatibility' && 'Your PC runs this game beautifully — max settings, smooth frame rates.'}
        {result.tier === 'Good' && 'Your PC runs this game well — high settings should be smooth.'}
        {result.tier === 'Playable' && 'Your PC can run this game, but expect medium settings and some compromises.'}
        {result.tier === 'Low Performance' && 'Your PC can barely run this game — low settings, and an upgrade is recommended.'}
        {result.tier === 'Not Recommended' && 'Your PC is below the minimum requirements — this game is not recommended.'}
      </p>

      <div className="mt-6 space-y-3">
        <Bar label="CPU" value={result.breakdown.cpu} />
        <Bar label="GPU" value={result.breakdown.gpu} />
        <Bar label="RAM" value={result.breakdown.ram} />
        <Bar label="VRAM" value={result.breakdown.vram} />
        <Bar label="Storage" value={result.breakdown.storage} />
      </div>

      {result.bottleneck && (
        <div className="mt-6 rounded-lg border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-200">
          <strong>Bottleneck: {result.bottleneck}.</strong>{' '}
          {String(result.bottleneck).includes('CPU')
            ? 'Your processor is holding back your graphics card in this game.'
            : String(result.bottleneck).includes('GPU')
              ? 'Your graphics card is the weakest link for this game.'
              : 'This component is the weakest link for this game.'}
        </div>
      )}

      <ul className="mt-4 space-y-2 text-sm text-slate-300">
        {result.reasons.map((r, i) => (
          <li key={i} className="flex gap-2">
            <span className="text-green-400">•</span>
            <span>{r}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
