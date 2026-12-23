import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { GAMES } from '../data/games.js'
import { CPUS, GPUS, TEST_PC } from '../data/hardware.js'
import { analyzeCompatibility, estimateFps } from '../utils/scoring.js'
import AdSlot, { AffiliatePlaceholder } from '../components/AdSlot.jsx'

// Every guide has real, specific content — no thin pages. FPS numbers are
// computed live from the scoring model (labelled estimates); build prices
// are target price classes, never presented as live store prices.
const GUIDES = [
  {
    slug: 'best-pc-under-500',
    title: 'Best PC Under $500 in 2026 — Budget 1080p Build',
    description: 'A realistic $500-class budget gaming PC that plays Fortnite, Valorant, Minecraft and GTA 5 at 1080p — with the parts, the expected performance and what to upgrade first.',
    body: [
      { h: 'The build', p: 'At this budget the sensible pairing is a 6-core budget CPU with a used or entry-level 8 GB GPU. Our reference budget build is the AMD Ryzen 5 5500 (tier 70 in our database scale — comparable to the Ryzen 5 5600) with an AMD RX 6600 8 GB (tier 62), 16 GB RAM and a 500 GB NVMe SSD. 16 GB RAM matters more than a faster CPU here: 8 GB is the minimum for most modern games and leaves no headroom for background apps.' },
      { h: 'What it actually plays', p: 'Use the table below — these are live estimates from our compatibility model for this exact build at 1080p High, labelled as estimates, not benchmarks. Light competitive games run excellently; heavy open-world games are playable at Medium rather than High.' },
      { h: 'What to upgrade first', p: 'Upgrade the GPU first. The RX 6600 is the limiting part in demanding games, and a jump to an RTX 3060-class card (tier 74) is the cheapest meaningful step. Do not spend the same money on a faster CPU — the Ryzen 5 5500 is not the bottleneck in most games at 1080p.' },
      { h: 'What not to buy', p: 'Avoid 4 GB VRAM cards at this budget. Several 2023–2026 games list 4 GB as a minimum and 6–8 GB as recommended; a 4 GB card will force texture settings down even when the GPU core is fast enough. Also avoid a single 8 GB stick of RAM — two 8 GB sticks in dual channel are measurably faster for the same money.' },
    ],
    build: { cpu: 'AMD Ryzen 5 5600', gpu: 'AMD RX 6600 8GB', ram: 16, vram: 8, storage: 500, os: 'Windows 10' },
  },
  {
    slug: 'best-gpu-for-gta-5',
    title: 'Best GPU for GTA 5 in 2026',
    description: 'GTA 5 is a 2015 game — you do not need a new GPU for it. Here is which GPUs make sense, which are overkill, and what our Test PC (RTX 2060) actually scores.',
    body: [
      { h: 'The short answer', p: 'Anything from a GTX 1650 (tier 38) upward runs GTA 5. The recommended GPU in Rockstar’s own requirements is a GTX 660 / HD 7870 — hardware from 2012. On our Test PC (RTX 2060 6 GB, tier 65) GTA 5 scores 100/100, Excellent Compatibility, with an estimated ~116 FPS at 1080p High (93–139 range, Low confidence estimate).' },
      { h: 'Best value picks', p: 'For a new purchase, an RX 6600 (tier 62) is the value pick: it comfortably exceeds the recommended requirements and handles newer games too. An RTX 3060 (tier 74) only makes sense if you also play demanding newer titles. An RTX 4060 (tier 80) for GTA 5 alone is overkill — the game is CPU- and engine-limited long before that GPU is fully used at 1080p.' },
      { h: 'Check before you buy', p: 'Run your own CPU and GPU through the analyzer on the GTA 5 page before spending money. If your CPU is below the recommended Core i5-3470 class, a GPU upgrade alone will not fix low FPS — the bottleneck calculator on the Compare page will show you which part is actually limiting you.' },
    ],
    build: null,
  },
  {
    slug: 'best-games-low-end-pc',
    title: 'Best Games for a Low-End PC (4 GB / 8 GB RAM)',
    description: 'The best games that actually run well on a low-end PC — 8 GB RAM, a GTX 1650-class GPU or integrated graphics — checked against real system requirements.',
    body: [
      { h: 'How we picked them', p: 'A game qualifies here only if its minimum GPU tier is 20 or below and its minimum RAM is 8 GB or less. That is a checkable rule from the publisher requirements, not an opinion list. The table below scores each game on a genuinely low-end PC (Core i3-12100F, GTX 1650 4 GB, 8 GB RAM) using the same compatibility model as the rest of the site.' },
      { h: 'Free games first', p: 'Valorant, Fortnite and Counter-Strike 2 are free and all score Good or better on the low-end PC, which is why they top the list. Minecraft also runs well and is the best pick if you want a single-player sandbox rather than a competitive shooter.' },
      { h: 'What will not run well', p: 'Red Dead Redemption 2 scores Low Performance (56/100) on this low-end PC and Cyberpunk 2077 is in the same bracket — both need at least a GTX 1060-class GPU and 12 GB RAM to be playable. Lowering settings to Low at 720p helps, but it does not change the underlying hardware gap.' },
    ],
    build: null,
  },
  {
    slug: 'best-pc-under-1000',
    title: 'Best PC Under $1000 in 2026 — 1440p-Ready Build',
    description: 'The sweet-spot $1000-class build: a modern 6–8 core CPU, an RTX 4060-class GPU, 16 GB RAM and a 1 TB SSD, and what it can and cannot do at 1440p.',
    body: [
      { h: 'The build', p: 'Our reference is an Intel Core i5-12400F (tier 72) with an NVIDIA RTX 4060 8 GB (tier 80), 16 GB RAM and a 1 TB NVMe SSD. This is the first budget where 1440p High becomes realistic in most games, and where ray tracing is at least worth trying in lighter titles.' },
      { h: '1440p expectations', p: 'At 1440p High the model estimates roughly 68% of the 1080p High FPS (the 1440p multiplier is 0.68). For GTA 5 that still means well over 60 FPS estimated; for Red Dead Redemption 2 it means High settings at 1440p are borderline and Medium is the comfortable choice. Check any specific game on its own page before deciding.' },
      { h: 'Where the money goes', p: 'At this budget the GPU should be about 40–45% of the total build cost. Spending more on the CPU (for example an i7-12700K, tier 88) instead of the GPU buys almost nothing for gaming at 1440p, where the GPU is the limiting part in nearly every title.' },
    ],
    build: { cpu: 'Intel Core i5-12400F', gpu: 'NVIDIA RTX 4060 8GB', ram: 16, vram: 8, storage: 1000, os: 'Windows 11' },
  },
  {
    slug: 'rtx-2060-gaming-performance',
    title: 'RTX 2060 Gaming Performance in 2026 — Still Worth It?',
    description: 'The RTX 2060 6 GB is our Test PC GPU. Here is what it still runs well in 2026, where it struggles, and whether it is worth buying second-hand.',
    body: [
      { h: 'What it still does well', p: 'On the Test PC the RTX 2060 (tier 65) scores 100/100 in GTA 5, Fortnite, Valorant and Minecraft, and 95/100 in Red Dead Redemption 2. Estimated FPS at 1080p High is ~116 in GTA 5 (93–139) and ~87 in RDR2 (70–104) — both estimates, Low confidence. For 1080p gaming it remains a capable card.' },
      { h: 'Where it struggles', p: 'Elden Ring scores 75/100 (Good, GPU bottleneck) and Cyberpunk 2077 with ray tracing is not realistic on this card — the 6 GB VRAM is the hard limit at higher texture settings. At 1440p the 0.68 resolution multiplier cuts estimated FPS by about a third, so 1440p High in demanding games is borderline.' },
      { h: 'Buy it second-hand?', p: 'Only at a clear discount to an RX 6600 (tier 62, 8 GB VRAM). The RX 6600 is slightly slower on our tier scale but has 2 GB more VRAM, which matters more than the small speed gap in newer games. Do not pay a premium for the RTX name alone.' },
    ],
    build: null,
  },
  {
    slug: 'how-much-ram-for-gaming',
    title: 'How Much RAM Do You Need for Gaming in 2026?',
    description: '8 GB vs 16 GB vs 32 GB for gaming, with the actual minimum and recommended RAM figures from real games — not a guess.',
    body: [
      { h: 'The numbers from real games', p: 'In our database, GTA 5 lists 4 GB minimum / 8 GB recommended, Fortnite 8 GB / 8 GB, Red Dead Redemption 2 8 GB / 12 GB, Cyberpunk 2077 8 GB / 12 GB, Elden Ring 12 GB / 16 GB and Counter-Strike 2 8 GB / 16 GB. The trend is clear: 8 GB is the floor, 12–16 GB is the recommended band for anything from 2019 onward.' },
      { h: 'Our recommendation', p: '16 GB is the sensible buy for a new PC in 2026. It covers every recommended figure in our database and leaves headroom for a browser, Discord and background apps. 32 GB buys nothing for gaming today unless you also stream, edit video or run heavy modpacks — spend that money on the GPU instead.' },
      { h: '8 GB in 2026', p: 'An 8 GB PC can still play Fortnite, Valorant, Minecraft and CS2 comfortably, but expect stutter in open-world games when Windows and background apps compete for memory. Our model applies a −10% FPS penalty below 8 GB and treats 8 GB as the line where the penalty stops.' },
    ],
    build: null,
  },
  {
    slug: 'can-my-laptop-run-fortnite',
    title: 'Can My Laptop Run Fortnite?',
    description: 'Laptop GPUs are weaker than desktop GPUs with the same name. Here is how to check properly, and what to expect from common laptop GPUs.',
    body: [
      { h: 'The trap', p: 'A laptop RTX 4050 is not a desktop RTX 4050 — laptop GPUs run at lower power and clock speeds, typically 15–30% slower than the desktop card with the same name. If you enter the desktop card in the analyzer, the result will be optimistic. Our hardware database lists desktop cards; for a laptop, pick the next card down as a rough guide.' },
      { h: 'Fortnite specifically', p: 'Fortnite’s recommended GPU is a GTX 960 / R9 280 — modest by 2026 standards. Even a laptop GTX 1650 or an RTX 3050 Laptop clears it comfortably at 1080p Medium. The bigger laptop problem is usually thermals: a thin laptop that throttles after 20 minutes will lose FPS that no spec sheet predicts.' },
      { h: 'How to check', p: 'Use the Fortnite game page, enter your closest desktop-equivalent GPU one tier lower than your laptop GPU, and treat the result as an upper bound. If that already scores below Playable, the real laptop will be worse.' },
    ],
    build: null,
  },
  {
    slug: 'best-games-8gb-ram-pc',
    title: 'Best Games for an 8 GB RAM PC',
    description: 'Games that genuinely run well with only 8 GB of RAM — checked against publisher requirements and scored on an 8 GB PC.',
    body: [
      { h: 'The rule', p: 'A game makes this list only if its recommended RAM is 8 GB or less. That covers Fortnite, Valorant, GTA 5 and Minecraft comfortably, and Counter-Strike 2 at minimum settings (its recommended RAM is 16 GB, so it is listed with that caveat).' },
      { h: 'The 8 GB experience', p: 'With 8 GB, close the browser before launching a demanding game — Chrome with a dozen tabs can easily use 2–3 GB, which is memory the game then cannot use. Our model’s RAM component scores 8 GB as meeting the recommended figure for these games, but real-world multitasking is what makes 8 GB feel tight.' },
      { h: 'Cheapest upgrade', p: 'If your motherboard has a free slot, a second 8 GB stick (matching speed if possible) is the cheapest meaningful gaming upgrade there is — it takes you to 16 GB and to dual-channel memory at the same time.' },
    ],
    build: null,
  },
]

export function GuidesHub() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="text-3xl font-extrabold text-white">Guides &amp; Best PC Builds</h1>
      <p className="mt-2 max-w-3xl text-slate-400">
        Practical buying and performance guides. Every performance claim is
        computed from the same compatibility model as the rest of the site, and
        every FPS figure is labelled as an estimate. Build prices are target
        price classes, not live store prices.
      </p>
      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {GUIDES.map((g) => (
          <Link key={g.slug} to={`/guides/${g.slug}`} className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 hover:border-green-500/60">
            <h2 className="text-xl font-bold text-white">{g.title}</h2>
            <p className="mt-2 text-slate-400">{g.description}</p>
            <span className="mt-3 inline-block font-semibold text-green-400">Read guide →</span>
          </Link>
        ))}
      </div>
      <AdSlot slot="guides-hub" />
    </div>
  )
}

export function GuideDetail() {
  const { slug } = useParams()
  const guide = GUIDES.find((g) => g.slug === slug)
  if (!guide) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-white">Guide not found</h1>
        <Link to="/guides" className="mt-4 inline-block font-semibold text-green-400">All guides →</Link>
      </div>
    )
  }

  const buildRows = useMemo(() => {
    if (!guide.build) return []
    return GAMES.map((g) => ({
      game: g,
      result: analyzeCompatibility(g, guide.build),
      fps: estimateFps(g, guide.build, '1080p', 'High'),
    }))
  }, [guide])

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <Link to="/guides" className="text-sm font-semibold text-green-400">← All guides</Link>
      <h1 className="mt-4 text-3xl font-extrabold text-white">{guide.title}</h1>
      <p className="mt-2 text-lg text-slate-300">{guide.description}</p>

      {guide.body.map((s) => (
        <section key={s.h} className="mt-8">
          <h2 className="text-xl font-bold text-white">{s.h}</h2>
          <p className="mt-2 leading-relaxed text-slate-300">{s.p}</p>
        </section>
      ))}

      {guide.build && (
        <section className="mt-10">
          <h2 className="text-xl font-bold text-white">
            This build, game by game — {guide.build.cpu} + {guide.build.gpu} ({guide.build.ram} GB RAM)
          </h2>
          <div className="mt-4 overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/60">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-slate-400">
                  <th className="px-4 py-3 font-medium">Game</th>
                  <th className="px-4 py-3 font-medium">Score</th>
                  <th className="px-4 py-3 font-medium">Estimated FPS — 1080p High*</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {buildRows.map((r) => (
                  <tr key={r.game.slug} className="text-slate-200">
                    <td className="px-4 py-2.5 font-medium text-white"><Link to={`/game/${r.game.slug}`} className="hover:text-green-400">{r.game.title}</Link></td>
                    <td className="px-4 py-2.5">{r.result.score}/100 · {r.result.tier}</td>
                    <td className="px-4 py-2.5">~{r.fps.avgFps} FPS ({r.fps.minFps}–{r.fps.maxFps})</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-xs text-slate-500">* FPS is estimated (Low confidence), not measured. Prices are target price classes, not live store prices.</p>
          <p className="mt-4"><AffiliatePlaceholder product={guide.build.gpu} /></p>
        </section>
      )}

      <AdSlot slot="guide-detail" />
      <p className="mt-6 text-sm text-slate-400">
        Want this build checked against a different game? Use the <Link to="/analyzer" className="font-semibold text-green-400">PC Analyzer</Link> with the same parts.
      </p>
    </div>
  )
}

export default GuidesHub
