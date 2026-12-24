import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CPUS, GPUS } from '../data/hardware.js'
import { useCurrentPc } from '../data/currentPc.js'
import { GAMES } from '../data/games.js'
import { analyzeCompatibility, estimateFps } from '../utils/scoring.js'
import AdSlot from '../components/AdSlot.jsx'

function slugify(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

function findBySlug(list, slug) {
  return list.find((x) => slugify(x.name) === slug)
}

const PRESET_COMPARES = [
  { slug: 'rtx-2060-vs-rtx-4060', kind: 'gpu', a: 'NVIDIA RTX 2060 6GB', b: 'NVIDIA RTX 4060 8GB', title: 'RTX 2060 vs RTX 4060' },
  { slug: 'rtx-2060-vs-rtx-3060', kind: 'gpu', a: 'NVIDIA RTX 2060 6GB', b: 'NVIDIA RTX 3060 12GB', title: 'RTX 2060 vs RTX 3060' },
  { slug: 'gtx-1650-vs-rx-6600', kind: 'gpu', a: 'NVIDIA GTX 1650 4GB', b: 'AMD RX 6600 8GB', title: 'GTX 1650 vs RX 6600' },
  { slug: 'i5-12400f-vs-ryzen-5-5600', kind: 'cpu', a: 'Intel Core i5-12400F', b: 'AMD Ryzen 5 5600', title: 'Core i5-12400F vs Ryzen 5 5600' },
  { slug: 'i5-12400f-vs-i7-12700k', kind: 'cpu', a: 'Intel Core i5-12400F', b: 'Intel Core i7-12700K', title: 'Core i5-12400F vs Core i7-12700K' },
]

function parseSlug(slug) {
  if (!slug) return null
  const preset = PRESET_COMPARES.find((p) => p.slug === slug)
  if (preset) return preset
  const parts = slug.split('-vs-')
  if (parts.length !== 2) return null
  const gpuA = findBySlug(GPUS, parts[0])
  const gpuB = findBySlug(GPUS, parts[1])
  if (gpuA && gpuB) return { slug, kind: 'gpu', a: gpuA.name, b: gpuB.name, title: `${gpuA.name} vs ${gpuB.name}` }
  const cpuA = findBySlug(CPUS, parts[0])
  const cpuB = findBySlug(CPUS, parts[1])
  if (cpuA && cpuB) return { slug, kind: 'cpu', a: cpuA.name, b: cpuB.name, title: `${cpuA.name} vs ${cpuB.name}` }
  return null
}

function ScoreBar({ score }) {
  return (
    <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-800">
      <div className="h-full rounded-full bg-green-500" style={{ width: `${score}%` }} />
    </div>
  )
}

export default function Compare() {
  const { slug } = useParams()
  const parsed = parseSlug(slug)
  const [kind, setKind] = useState(parsed?.kind || 'gpu')
  const [nameA, setNameA] = useState(parsed?.a || 'NVIDIA RTX 2060 6GB')
  const [nameB, setNameB] = useState(parsed?.b || 'NVIDIA RTX 4060 8GB')
  // Bottleneck calculator starts from YOUR current PC, not the fixed Test PC.
  const [currentPc] = useCurrentPc()
  const [cpu, setCpu] = useState(currentPc.cpu)
  const [gpu, setGpu] = useState(currentPc.gpu)
  const [resolution, setResolution] = useState('1080p')

  const list = kind === 'gpu' ? GPUS : CPUS
  const a = list.find((x) => x.name === nameA) || list[0]
  const b = list.find((x) => x.name === nameB) || list[1]
  const activeKind = parsed?.kind || kind
  const activeA = parsed ? (activeKind === 'gpu' ? GPUS.find((g) => g.name === parsed.a) : CPUS.find((c) => c.name === parsed.a)) : a
  const activeB = parsed ? (activeKind === 'gpu' ? GPUS.find((g) => g.name === parsed.b) : CPUS.find((c) => c.name === parsed.b)) : b
  const title = parsed?.title || `${activeA?.name} vs ${activeB?.name}`

  // Per-game comparison: same PC except the compared part.
  const rows = useMemo(() => {
    if (!activeA || !activeB) return []
    return GAMES.map((g) => {
      const pcA = activeKind === 'gpu'
        ? { ...currentPc, gpu: activeA.name, vram: activeA.vram }
        : { ...currentPc, cpu: activeA.name }
      const pcB = activeKind === 'gpu'
        ? { ...currentPc, gpu: activeB.name, vram: activeB.vram }
        : { ...currentPc, cpu: activeB.name }
      return {
        game: g,
        scoreA: analyzeCompatibility(g, pcA).score,
        scoreB: analyzeCompatibility(g, pcB).score,
        fpsA: estimateFps(g, pcA, '1080p', 'High').avgFps,
        fpsB: estimateFps(g, pcB, '1080p', 'High').avgFps,
      }
    })
  }, [activeA, activeB, activeKind, currentPc])

  const avgA = rows.length ? Math.round(rows.reduce((s, r) => s + r.scoreA, 0) / rows.length) : 0
  const avgB = rows.length ? Math.round(rows.reduce((s, r) => s + r.scoreB, 0) / rows.length) : 0

  // Bottleneck calculator: any CPU + GPU pairing, any resolution.
  const bottleneckGame = GAMES.find((g) => g.slug === 'red-dead-redemption-2-pc-requirements') || GAMES[0] // RDR2 — demanding, shows bottlenecks clearly
  const bottleneckPc = { cpu, gpu, ram: currentPc.ram, vram: GPUS.find((g) => g.name === gpu)?.vram ?? 6, storage: currentPc.storage, os: currentPc.os }
  const bottleneckResult = analyzeCompatibility(bottleneckGame, bottleneckPc)
  const bottleneckFps = estimateFps(bottleneckGame, bottleneckPc, resolution, 'High')
  const cpuEntry = CPUS.find((c) => c.name === cpu)
  const gpuEntry = GPUS.find((g) => g.name === gpu)
  const gap = cpuEntry && gpuEntry ? Math.abs(cpuEntry.score - gpuEntry.score) : 0
  const bottleneckPct = Math.min(100, Math.round((gap / Math.max(cpuEntry?.score ?? 1, gpuEntry?.score ?? 1)) * 100))
  const weaker = cpuEntry && gpuEntry ? (cpuEntry.score < gpuEntry.score ? 'CPU' : 'GPU') : '—'
  const upgradeSuggestion = weaker === 'CPU'
    ? [...CPUS].filter((c) => c.score > (cpuEntry?.score ?? 0)).sort((x, y) => x.score - y.score)[0]
    : [...GPUS].filter((g) => g.score > (gpuEntry?.score ?? 0)).sort((x, y) => x.score - y.score)[0]

  const selectCls = 'w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-white focus:border-green-500 focus:outline-none'

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="text-3xl font-extrabold text-white">{title}</h1>
      <p className="mt-2 max-w-3xl text-slate-400">
        Side-by-side hardware comparison on our 0–100 tier scale, plus the average
        compatibility score across all {GAMES.length} games in the database and
        estimated FPS at 1080p High. FPS figures are estimates, not benchmarks.
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        {PRESET_COMPARES.map((p) => (
          <Link key={p.slug} to={`/compare/${p.slug}`} className={`rounded-full border px-4 py-2 text-sm font-semibold ${slug === p.slug ? 'border-green-500 bg-green-500/15 text-green-300' : 'border-slate-700 text-slate-300 hover:bg-slate-800'}`}>
            {p.title}
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-4 rounded-xl border border-slate-800 bg-slate-900/60 p-6 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-300">Compare</label>
          <select value={kind} onChange={(e) => { setKind(e.target.value); setNameA(e.target.value === 'gpu' ? 'NVIDIA RTX 2060 6GB' : 'Intel Core i5-12400F'); setNameB(e.target.value === 'gpu' ? 'NVIDIA RTX 4060 8GB' : 'AMD Ryzen 5 5600') }} className={selectCls}>
            <option value="gpu">GPUs</option>
            <option value="cpu">CPUs</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-300">First</label>
          <select value={nameA} onChange={(e) => setNameA(e.target.value)} className={selectCls}>
            {list.map((x) => <option key={x.name} value={x.name}>{x.name}</option>)}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-300">Second</label>
          <select value={nameB} onChange={(e) => setNameB(e.target.value)} className={selectCls}>
            {list.map((x) => <option key={x.name} value={x.name}>{x.name}</option>)}
          </select>
        </div>
      </div>

      {activeA && activeB && (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {[activeA, activeB].map((x) => (
            <div key={x.name} className="rounded-xl border border-slate-800 bg-slate-900/60 p-6">
              <p className="font-semibold text-white">{x.name}</p>
              <p className="mt-1 text-sm text-slate-400">
                {activeKind === 'gpu' ? `${x.brand} · ${x.vram} GB VRAM` : `${x.brand} · ${x.cores} cores / ${x.threads} threads`}
              </p>
              <p className="mt-3 text-3xl font-extrabold text-green-400">{x.score}<span className="text-base text-slate-500">/100 tier score</span></p>
              <ScoreBar score={x.score} />
            </div>
          ))}
        </div>
      )}

      <p className="mt-6 text-lg text-slate-200">
        Average compatibility across {GAMES.length} games (your current PC, only the compared part swapped):{' '}
        <strong className="text-white">{activeA?.name} {avgA}/100</strong> vs{' '}
        <strong className="text-white">{activeB?.name} {avgB}/100</strong>
        {avgA !== avgB && (
          <> — {avgB > avgA ? activeB.name : activeA.name} averages {Math.abs(avgB - avgA)} points higher.</>
        )}
      </p>

      <h2 className="mt-10 text-2xl font-bold text-white">Per-game comparison — estimated FPS at 1080p High</h2>
      <div className="mt-4 overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/60">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="text-slate-400">
              <th className="px-4 py-3 font-medium">Game</th>
              <th className="px-4 py-3 font-medium">{activeA?.name} — score / FPS*</th>
              <th className="px-4 py-3 font-medium">{activeB?.name} — score / FPS*</th>
              <th className="px-4 py-3 font-medium">Difference</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {rows.map((r) => (
              <tr key={r.game.slug} className="text-slate-200">
                <td className="px-4 py-2.5 font-medium text-white"><Link to={`/game/${r.game.slug}`} className="hover:text-green-400">{r.game.title}</Link></td>
                <td className="px-4 py-2.5">{r.scoreA}/100 · ~{r.fpsA} FPS</td>
                <td className="px-4 py-2.5">{r.scoreB}/100 · ~{r.fpsB} FPS</td>
                <td className="px-4 py-2.5">{r.fpsB - r.fpsA >= 0 ? '+' : ''}{r.fpsB - r.fpsA} FPS</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-slate-500">* FPS is estimated (Low confidence), not measured. See the methodology on the About page.</p>

      <AdSlot slot="compare-mid" />

      <h2 className="mt-10 text-2xl font-bold text-white">Bottleneck Calculator</h2>
      <p className="mt-1 text-slate-400">
        Pick any CPU and GPU. We compare their tier scores and test them in {bottleneckGame.title} (a demanding game, so bottlenecks show up clearly).
      </p>
      <div className="mt-4 grid gap-4 rounded-xl border border-slate-800 bg-slate-900/60 p-6 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-300">CPU</label>
          <select value={cpu} onChange={(e) => setCpu(e.target.value)} className={selectCls}>
            {CPUS.map((c) => <option key={c.name} value={c.name}>{c.name} ({c.score})</option>)}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-300">GPU</label>
          <select value={gpu} onChange={(e) => setGpu(e.target.value)} className={selectCls}>
            {GPUS.map((g) => <option key={g.name} value={g.name}>{g.name} ({g.score})</option>)}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-300">Resolution</label>
          <select value={resolution} onChange={(e) => setResolution(e.target.value)} className={selectCls}>
            {['720p', '1080p', '1440p', '4K'].map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>
      </div>
      <div className="mt-4 rounded-xl border border-slate-800 bg-slate-900/60 p-6">
        <p className="text-2xl font-extrabold text-white">
          Bottleneck: {bottleneckPct}% · {weaker} is the limiting part
        </p>
        <p className="mt-2 text-slate-300">
          In {bottleneckGame.title} this pairing scores <strong className="text-white">{bottleneckResult.score}/100 ({bottleneckResult.tier})</strong> with
          an estimated <strong className="text-white">~{bottleneckFps.avgFps} FPS at {resolution} High</strong> ({bottleneckFps.minFps}–{bottleneckFps.maxFps} range, Low confidence).
          Bottleneck % is the gap between the CPU and GPU tier scores relative to the faster part — a rough guide, not a measured utilisation figure.
        </p>
        {upgradeSuggestion && (
          <p className="mt-3 text-slate-300">
            Cheapest meaningful upgrade for the weaker part: <strong className="text-green-400">{upgradeSuggestion.name}</strong> (tier {upgradeSuggestion.score}).
            Upgrading the stronger part first would help far less, because the {weaker} would still limit performance.
          </p>
        )}
        {bottleneckPct < 10 && <p className="mt-3 text-green-400">This is a well-balanced pairing — neither part is holding the other back much.</p>}
      </div>
    </div>
  )
}
