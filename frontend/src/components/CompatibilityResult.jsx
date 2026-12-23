function tierClasses(tier) {
  const t = String(tier || '')
  if (t.startsWith('Excellent')) return { badge: 'bg-lime text-night', text: 'text-lime', bar: 'bg-lime' }
  if (t.startsWith('Good')) return { badge: 'bg-accent text-night', text: 'text-accent', bar: 'bg-accent' }
  if (t.startsWith('Playable')) return { badge: 'bg-amber text-night', text: 'text-amber', bar: 'bg-amber' }
  if (t.startsWith('Low')) return { badge: 'bg-orange-500 text-night', text: 'text-orange-400', bar: 'bg-orange-500' }
  return { badge: 'bg-danger text-night', text: 'text-danger', bar: 'bg-danger' }
}

function Bar({ label, value }) {
  const v = Math.min(100, Math.max(0, value ?? 0))
  return (
    <div>
      <div className="mb-1 flex justify-between text-sm">
        <span className="text-dim">{label}</span>
        <span className="font-semibold text-ink">{v}/100</span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-panel2">
        <div
          className={`h-full rounded-full ${v >= 75 ? 'bg-lime' : v >= 60 ? 'bg-amber' : v >= 40 ? 'bg-orange-500' : 'bg-danger'}`}
          style={{ width: `${v}%` }}
        />
      </div>
    </div>
  )
}

export default function CompatibilityResult({ game, result }) {
  if (!result) return null
  const tier = tierClasses(result.tier)
  const storageOs = result.breakdown.storageOs ?? result.breakdown.storage
  return (
    <div className="notch border border-line bg-panel/60 p-6">
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex-1">
          <p className="text-sm text-dim">Compatibility score for {game.title}</p>
          <p className="font-display text-5xl font-extrabold text-white">
            {result.score}
            <span className="text-2xl text-dim">/100</span>
          </p>
        </div>
        <span className={`rounded-full px-4 py-2 text-sm font-bold ${tier.badge}`}>
          {result.tier}
        </span>
      </div>

      <div className="mt-4 h-3 overflow-hidden rounded-full bg-panel2">
        <div className={`h-full rounded-full ${tier.bar}`} style={{ width: `${result.score}%` }} />
      </div>

      <p className={`mt-3 text-sm font-medium ${tier.text}`}>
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
        <Bar label="Storage & OS" value={storageOs} />
      </div>

      {result.bottleneck && (
        <div className="mt-6 rounded-lg border border-amber/40 bg-amber/10 p-4 text-sm text-amber-200">
          <strong>Bottleneck: {result.bottleneck}.</strong>{' '}
          {String(result.bottleneck).includes('CPU')
            ? 'Your processor is holding back your graphics card in this game.'
            : String(result.bottleneck).includes('GPU')
              ? 'Your graphics card is the weakest link for this game.'
              : 'This component is the weakest link for this game.'}
        </div>
      )}

      <ul className="mt-4 space-y-2 text-sm text-dim">
        {result.reasons.map((r, i) => (
          <li key={i} className="flex gap-2">
            <span className="text-accent">•</span>
            <span>{r}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
