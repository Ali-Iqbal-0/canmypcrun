import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import GameCard from '../components/GameCard.jsx'
import AdSlot from '../components/AdSlot.jsx'
import { fetchGames } from '../api/games.js'
import { GAMES } from '../data/games.js'
import { CPUS, GPUS, OS_OPTIONS, RAM_OPTIONS, STORAGE_OPTIONS, getGpu } from '../data/hardware.js'
import { useCurrentPc } from '../data/currentPc.js'
import { analyzeCompatibility, estimateFps } from '../utils/scoring.js'

const GTA_DEFAULT_SLUG = 'grand-theft-auto-v-legacy-pc-requirements'
function defaultSlug(list) {
  return (
    list.find((g) => g.slug === GTA_DEFAULT_SLUG)?.slug ||
    list.find((g) => /gta|grand-theft-auto/i.test(g.slug))?.slug ||
    list[0]?.slug
  )
}

const FAQS = [
  {
    q: 'What does the compatibility % mean?',
    a: 'It is a 0–100 score for how your PC compares with the publisher’s minimum and recommended requirements for that game. 90+ is Excellent Compatibility, 75–89 Good, 60–74 Playable, 40–59 Low Performance, and below 40 Not Recommended. It is a guide, not a guarantee — drivers, background apps and in-game settings also affect performance.',
  },
  {
    q: 'Are the FPS numbers real benchmarks?',
    a: 'No. Every FPS figure on this site is a modelled estimate labelled “Estimated — Low confidence”. We do not seed or display real benchmark data. Treat the numbers as a rough guide only.',
  },
  {
    q: 'Can the site detect my hardware automatically?',
    a: 'No — browsers cannot read your CPU or GPU model for privacy reasons, so automatic detection is limited to what the browser exposes (which does not include your exact parts). You pick your parts from the lists — it takes about 30 seconds — or use the Test PC preset to try the checker instantly.',
  },
  {
    q: 'Where do the requirements come from?',
    a: 'The minimum and recommended requirements are the publishers’ own, via Steam. We compare your CPU, GPU, RAM, VRAM, storage and OS against those published figures.',
  },
  {
    q: 'What happens if my PC is below the minimum requirements?',
    a: 'Below minimum, the game may not launch at all, or it may launch and run very poorly — crashes, stuttering and missing textures are common. The compatibility score will fall into Low Performance or Not Recommended, and the per-part bars show exactly which part is holding you back, so you can see what to upgrade first.',
  },
]

const GUIDE_CARDS = [
  {
    slug: 'best-pc-under-500',
    title: 'Best PC Under $500 in 2026 — Budget 1080p Build',
    description:
      'A realistic $500-class budget gaming PC that plays Fortnite, Valorant, Minecraft and GTA 5 at 1080p — with the parts, the expected performance and what to upgrade first.',
    tag: 'Budget build',
  },
  {
    slug: 'best-pc-under-1000',
    title: 'Best PC Under $1000 in 2026 — 1440p-Ready Build',
    description:
      'The sweet-spot $1000-class build: a modern 6–8 core CPU, an RTX 4060-class GPU, 16 GB RAM and a 1 TB SSD, and what it can and cannot do at 1440p.',
    tag: 'Mid-range build',
  },
  {
    slug: 'best-gpu-for-gta-5',
    title: 'Best GPU for GTA 5 in 2026',
    description:
      'GTA 5 is a 2015 game — you do not need a new GPU for it. Here is which GPUs make sense, which are overkill, and what our Test PC (RTX 2060) actually scores.',
    tag: 'GPU guide',
  },
]

const RESOLUTIONS = ['720p', '1080p', '1440p', '4K']

function PartBar({ label, value }) {
  const v = Math.min(100, Math.max(0, value ?? 0))
  return (
    <div>
      <div className="mb-1 flex justify-between text-sm">
        <span className="text-dim">{label}</span>
        <span className="font-semibold text-ink">{v}/100</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-panel2">
        <div
          className={`h-full rounded-full ${v >= 75 ? 'bg-lime' : v >= 60 ? 'bg-amber' : v >= 40 ? 'bg-orange-500' : 'bg-danger'}`}
          style={{ width: `${v}%` }}
        />
      </div>
    </div>
  )
}

function CompatibilityRing({ score }) {
  const r = 52
  const c = 2 * Math.PI * r
  const pct = Math.min(100, Math.max(0, score ?? 0))
  return (
    <div className="relative h-32 w-32 shrink-0">
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
        <circle cx="60" cy="60" r={r} fill="none" stroke="#101a2e" strokeWidth="10" />
        <circle
          cx="60" cy="60" r={r} fill="none" stroke="#a3e635" strokeWidth="10"
          strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-3xl font-bold text-white">{pct}%</span>
        <span className="text-[11px] uppercase tracking-widest text-dim">compatible</span>
      </div>
    </div>
  )
}

export default function Home() {
  const [games, setGames] = useState(GAMES)
  const [selected, setSelected] = useState(() => defaultSlug(GAMES))
  // The hero pickers edit the site-wide current PC (Navbar chip, Analyzer,
  // FPS Calculator, Recommendations all follow). No local copy here.
  const [pc, setCurrentPc] = useCurrentPc()
  const { cpu, gpu, ram, storage, os } = pc
  const setCpu = (v) => setCurrentPc({ ...pc, cpu: v, vram: getGpu(v)?.vram ?? pc.vram })
  const setGpu = (v) => setCurrentPc({ ...pc, gpu: v, vram: getGpu(v)?.vram ?? pc.vram })
  const setRam = (v) => setCurrentPc({ ...pc, ram: v })
  const setStorage = (v) => setCurrentPc({ ...pc, storage: v })
  const setOs = (v) => setCurrentPc({ ...pc, os: v })
  const [openFaq, setOpenFaq] = useState(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    fetchGames()
      .then((fetched) => {
        if (Array.isArray(fetched) && fetched.length > 0) setGames(fetched)
      })
      .catch(() => {})
  }, [])

  const game = games.find((g) => g.slug === selected) || games[0]
  const result = game ? analyzeCompatibility(game, pc) : null
  const fpsHigh1080 = game ? estimateFps(game, pc, '1080p', 'High') : null
  const fpsByRes = useMemo(
    () => (game ? RESOLUTIONS.map((res) => ({ res, fps: estimateFps(game, pc, res, 'High') })) : []),
    [game, pc],
  )

  const popular = games.slice(0, 8)
  const recent = useMemo(
    () =>
      [...games]
        .filter((g) => g.releaseDate)
        .sort((a, b) => new Date(b.releaseDate) - new Date(a.releaseDate))
        .slice(0, 4),
    [games],
  )
  const lowEnd = useMemo(
    () =>
      games.filter((g) => {
        try {
          return analyzeCompatibility(g, pc).score >= 60 && (g.minGpuScore ?? 99) <= 20
        } catch {
          return false
        }
      }),
    [games, pc],
  )

  const rtx2060 = GPUS.find((g) => g.name === 'NVIDIA RTX 2060 6GB')
  const rtx4060 = GPUS.find((g) => g.name === 'NVIDIA RTX 4060 8GB')

  const shareText = useMemo(() => {
    if (!game || !result || !fpsHigh1080) return ''
    return [
      `CanMyPCRun — ${game.title}`,
      `Compatibility: ${result.score}/100 — ${result.tier}`,
      `PC: ${pc.cpu} · ${pc.gpu} · ${pc.ram}GB RAM · ${pc.storage}GB · ${pc.os}`,
      `Est. FPS @ 1080p High: ${fpsHigh1080.minFps}–${fpsHigh1080.maxFps} (avg ${fpsHigh1080.avgFps}) — ${fpsHigh1080.label}`,
      `Bottleneck: ${result.bottleneck || 'none'}`,
      `FPS figures are modelled estimates, not benchmarks. Requirements are the publishers' own, via Steam.`,
      `Check it yourself: canmypcrun — /game/${game.slug}`,
    ].join('\n')
  }, [game, result, fpsHigh1080, pc])

  async function copyShareCard() {
    if (!shareText) return
    try {
      await navigator.clipboard.writeText(shareText)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = shareText
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2500)
  }

  const selectCls =
    'w-full rounded-lg border border-line bg-panel px-3 py-2.5 text-sm text-ink focus:border-accent focus:outline-none'
  const labelCls = 'mb-1.5 block text-xs font-bold uppercase tracking-widest text-dim'

  return (
    <div>
      {/* 1. Analyzer hero */}
      <section className="hero-grid border-b border-line bg-night px-4 py-12 sm:py-16">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-2 lg:items-start">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-accent">
              Free · No download · No sign-up
            </p>
            <h1 className="mt-3 font-display text-4xl font-bold leading-tight text-white sm:text-5xl">
              Can my PC run this game?
            </h1>
            <p className="mt-3 max-w-xl text-lg text-dim">
              Pick a game and your parts. Get a compatibility score, per-part breakdown,
              bottleneck and an estimated FPS range in seconds.
            </p>

            <div className="mt-6 space-y-4">
              <div>
                <label htmlFor="hero-game" className={labelCls}>Game</label>
                <select id="hero-game" value={selected} onChange={(e) => setSelected(e.target.value)} className={selectCls}>
                  {games.map((g) => (
                    <option key={g.slug} value={g.slug}>{g.title}</option>
                  ))}
                </select>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="hero-cpu" className={labelCls}>CPU</label>
                  <select id="hero-cpu" value={cpu} onChange={(e) => setCpu(e.target.value)} className={selectCls}>
                    {CPUS.map((c) => (
                      <option key={c.name} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="hero-gpu" className={labelCls}>GPU</label>
                  <select id="hero-gpu" value={gpu} onChange={(e) => setGpu(e.target.value)} className={selectCls}>
                    {GPUS.map((g) => (
                      <option key={g.name} value={g.name}>{g.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="hero-ram" className={labelCls}>RAM</label>
                  <select id="hero-ram" value={ram} onChange={(e) => setRam(Number(e.target.value))} className={selectCls}>
                    {RAM_OPTIONS.map((r) => (
                      <option key={r} value={r}>{r} GB</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="hero-storage" className={labelCls}>Storage (free space)</label>
                  <select id="hero-storage" value={storage} onChange={(e) => setStorage(Number(e.target.value))} className={selectCls}>
                    {(STORAGE_OPTIONS.includes(storage) ? STORAGE_OPTIONS : [...STORAGE_OPTIONS, storage].sort((a, b) => a - b)).map((s) => (
                      <option key={s} value={s}>{s} GB</option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="hero-os" className={labelCls}>Operating system</label>
                  <select id="hero-os" value={os} onChange={(e) => setOs(e.target.value)} className={selectCls}>
                    {OS_OPTIONS.map((o) => (
                      <option key={o} value={o}>{o}</option>
                    ))}
                  </select>
                </div>
              </div>
              {game && (
                <Link
                  to={`/game/${game.slug}`}
                  className="notch inline-block bg-accent px-6 py-3 font-display font-bold text-night hover:bg-cyan-300"
                >
                  Full compatibility report →
                </Link>
              )}
            </div>
          </div>

          {/* Result panel */}
          {game && result && (
            <div className="notch border border-line bg-panel/80 p-6">
              <div className="flex flex-wrap items-center gap-5">
                <CompatibilityRing score={result.score} />
                <div className="min-w-0 flex-1">
                  <p className="break-words font-display text-xl font-bold text-white">{game.title}</p>
                  <p className="mt-1 font-semibold text-lime">{result.tier}</p>
                  <p className="mt-1 break-words text-sm text-dim">
                    {cpu} · {gpu} · {ram}GB RAM · {storage}GB · {os}
                  </p>
                  {result.bottleneck && (
                    <p className="mt-2 text-sm text-amber">Bottleneck: {result.bottleneck}</p>
                  )}
                </div>
              </div>
              <div className="mt-6 space-y-3">
                <PartBar label="GPU" value={result.breakdown.gpu} />
                <PartBar label="CPU" value={result.breakdown.cpu} />
                <PartBar label="RAM" value={result.breakdown.ram} />
                <PartBar label="VRAM" value={result.breakdown.vram} />
                <PartBar label="Storage & OS" value={result.breakdown.storageOs ?? result.breakdown.storage} />
              </div>
              {fpsHigh1080 && (
                <p className="mt-5 text-sm text-dim">
                  Est.{' '}
                  <strong className="text-white">
                    {fpsHigh1080.minFps}–{fpsHigh1080.maxFps} FPS @ 1080p High
                  </strong>
                  {' '}· confidence {fpsHigh1080.confidence} · estimate, not a benchmark
                </p>
              )}
              <p className="mt-2 text-xs leading-relaxed text-dim">
                How the score is calculated: GPU 40%, CPU 30%, RAM 15%, VRAM 10%, storage/OS 5%.
                Each part is scored against the publisher’s minimum and recommended requirements.
              </p>
              <button
                type="button"
                onClick={copyShareCard}
                className="notch-sm mt-5 w-full border border-accent/60 bg-accent/10 px-4 py-3 font-display font-bold text-accent hover:bg-accent/20"
              >
                {copied ? '✓ Copied to clipboard' : 'Create shareable result card'}
              </button>
              <p className="mt-2 text-center text-xs text-dim">
                Copies a text summary you can paste anywhere — no file download.
              </p>
            </div>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12">
        {/* 2. Popular games */}
        <section>
          <div className="flex flex-wrap items-end justify-between gap-2">
            <h2 className="font-display text-2xl font-bold text-white">Popular Games</h2>
            <Link to="/games" className="text-sm font-semibold text-accent hover:text-white">View all →</Link>
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {popular.map((g) => (
              <GameCard key={g.slug} game={g} />
            ))}
          </div>
        </section>

        {/* 3. Recently released */}
        <section className="mt-14">
          <h2 className="font-display text-2xl font-bold text-white">Recently Released</h2>
          <p className="mt-1 text-dim">The newest games in the database, newest first.</p>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {recent.map((g) => (
              <GameCard key={g.slug} game={g} />
            ))}
            {recent.length === 0 && <p className="text-dim">No release dates in the database yet.</p>}
          </div>
        </section>

        {/* 4. Best games for low-end PCs */}
        <section className="mt-14">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <h2 className="font-display text-2xl font-bold text-white">Best Games for Low-End PCs</h2>
            <Link to="/low-end-pcs" className="text-sm font-semibold text-accent hover:text-white">See all low-end picks →</Link>
          </div>
          <p className="mt-1 text-dim">
            Light minimum requirements — your current PC scores 60% or better on these.
          </p>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {lowEnd.slice(0, 8).map((g) => (
              <GameCard key={g.slug} game={g} />
            ))}
            {lowEnd.length === 0 && <p className="text-dim">No games in this category yet.</p>}
          </div>
        </section>

        {/* 5. FPS calculator preview */}
        <section className="mt-14">
          <h2 className="font-display text-2xl font-bold text-white">FPS Calculator Preview</h2>
          {game && (
            <p className="mt-1 text-dim">
              Estimated FPS for <strong className="text-white">{game.title}</strong> on your selected PC at High settings.
              All figures are estimates (±20% range), not benchmarks.
            </p>
          )}
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {fpsByRes.map(({ res, fps }) => (
              <div key={res} className="notch border border-line bg-panel/60 p-5">
                <p className="text-xs font-bold uppercase tracking-widest text-accent">{res} · High</p>
                <p className="mt-2 font-display text-3xl font-bold text-white">
                  {fps.minFps}–{fps.maxFps} <span className="text-base text-dim">FPS</span>
                </p>
                <p className="mt-1 text-sm text-dim">avg {fps.avgFps} FPS · {fps.label}</p>
              </div>
            ))}
          </div>
          <Link
            to="/fps-calculator"
            className="notch mt-5 inline-block bg-accent px-6 py-3 font-display font-bold text-night hover:bg-cyan-300"
          >
            Open FPS Calculator →
          </Link>
        </section>

        {/* 6. Compare & Bottleneck preview */}
        <section className="mt-14">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <h2 className="font-display text-2xl font-bold text-white">Compare &amp; Bottleneck</h2>
            <Link to="/compare" className="text-sm font-semibold text-accent hover:text-white">Compare GPUs →</Link>
          </div>
          <p className="mt-1 text-dim">
            Which card is actually faster? A quick index from our hardware tier scores.
          </p>
          <div className="notch mt-6 border border-line bg-panel/60 p-6">
            {[
              { name: 'NVIDIA RTX 2060 6GB', score: rtx2060?.score ?? 65, color: 'bg-accent' },
              { name: 'NVIDIA RTX 4060 8GB', score: rtx4060?.score ?? 80, color: 'bg-lime' },
            ].map((row) => (
              <div key={row.name} className="mb-4 last:mb-0">
                <div className="mb-1 flex justify-between text-sm">
                  <span className="text-ink">{row.name}</span>
                  <span className="font-semibold text-white">{row.score}/100</span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-panel2">
                  <div className={`h-full rounded-full ${row.color}`} style={{ width: `${row.score}%` }} />
                </div>
              </div>
            ))}
            <p className="mt-4 text-sm text-dim">
              The RTX 4060 scores higher on our tier scale — run both cards against your game on the{' '}
              <Link to="/compare" className="font-semibold text-accent hover:text-white">Compare page</Link>{' '}
              to see the bottleneck for each.
            </p>
          </div>
        </section>

        {/* 7. Best PC builds & guides */}
        <section className="mt-14">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <h2 className="font-display text-2xl font-bold text-white">Best PC Builds &amp; Guides</h2>
            <Link to="/guides" className="text-sm font-semibold text-accent hover:text-white">All guides →</Link>
          </div>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {GUIDE_CARDS.map((g) => (
              <Link
                key={g.slug}
                to={`/guides/${g.slug}`}
                className="notch border border-line bg-panel/60 p-6 transition hover:border-accent/60"
              >
                <span className="rounded-full bg-panel2 px-2.5 py-1 text-xs font-bold text-accent">{g.tag}</span>
                <h3 className="mt-3 break-words font-display text-lg font-bold leading-snug text-white">{g.title}</h3>
                <p className="mt-2 break-words text-sm text-dim">{g.description}</p>
                <span className="mt-3 inline-block font-semibold text-accent">Read guide →</span>
              </Link>
            ))}
          </div>
        </section>

        <AdSlot slot="home-mid" />

        {/* 8. Shareable result card */}
        {game && result && fpsHigh1080 && (
          <section className="mt-14">
            <h2 className="font-display text-2xl font-bold text-white">Shareable Result Card</h2>
            <p className="mt-1 text-dim">
              Your result for {game.title} on the selected PC — copy it as text and paste it anywhere.
              There is no PNG download: the card is a text summary copied to your clipboard, not a fake file.
            </p>
            <div className="notch mx-auto mt-6 max-w-xl border border-line bg-panel p-6">
              <p className="text-xs font-bold uppercase tracking-widest text-accent">CanMyPCRun result</p>
              <p className="mt-2 break-words font-display text-2xl font-bold text-white">{game.title}</p>
              <div className="mt-4 flex items-center gap-4">
                <CompatibilityRing score={result.score} />
                <div>
                  <p className="font-semibold text-lime">{result.tier}</p>
                  <p className="mt-1 text-sm text-dim">
                    Est. {fpsHigh1080.minFps}–{fpsHigh1080.maxFps} FPS @ 1080p High · {fpsHigh1080.label}
                  </p>
                  <p className="mt-1 break-words text-sm text-dim">
                    {pc.cpu} · {pc.gpu} · {pc.ram}GB RAM
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={copyShareCard}
                className="notch-sm mt-5 w-full bg-lime px-4 py-3 font-display font-bold text-night hover:bg-lime-300"
              >
                {copied ? '✓ Copied to clipboard' : 'Copy result card as text'}
              </button>
            </div>
          </section>
        )}

        {/* 9. FAQ */}
        <section className="mx-auto mt-14 max-w-3xl">
          <h2 className="text-center font-display text-2xl font-bold text-white">Frequently Asked Questions</h2>
          <div className="mt-6 space-y-3">
            {FAQS.map((f, i) => (
              <div key={i} className="notch-sm overflow-hidden border border-line bg-panel/60">
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left font-semibold text-white"
                >
                  <span className="break-words">{f.q}</span>
                  <span className="shrink-0 text-accent">{openFaq === i ? '−' : '+'}</span>
                </button>
                {openFaq === i && <p className="px-5 pb-4 text-sm leading-relaxed text-dim">{f.a}</p>}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
