export default function About() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-extrabold text-white">About CanMyPCRun</h1>

      <section className="mt-6 rounded-xl border border-slate-800 bg-slate-900/60 p-6">
        <h2 className="text-xl font-bold text-white">Our Mission</h2>
        <p className="mt-2 leading-relaxed text-slate-300">
          Buying a game you cannot run is frustrating and expensive. CanMyPCRun exists
          to answer one simple question — <em>“Can my PC run it?”</em> — in seconds,
          for free, without downloads, accounts or sign-ups. We compare your hardware
          against publishers’ official system requirements and explain the result in
          plain language.
        </p>
      </section>

      <section className="mt-6 rounded-xl border border-slate-800 bg-slate-900/60 p-6">
        <h2 className="text-xl font-bold text-white">How the Score Works (Methodology)</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-slate-300">
          <li>
            Each component (CPU, GPU, RAM, VRAM, storage) is scored 0–100 against the
            game’s minimum and recommended requirements: below minimum scores
            proportionally up to 50, between minimum and recommended scores 50–85,
            and above recommended it saturates toward 100 — score = 85 + 15 ×
            (1 − e^(−15 × (user − rec) / rec)). Recommended already means the game
            runs well, so a small headroom above it quickly approaches 100
            (diminishing returns); the score can never exceed 100.
          </li>
          <li>
            The overall score weights the components: CPU 30%, GPU 40%, RAM 15%,
            VRAM 10%, storage/OS 5%.
          </li>
          <li>
            Tiers: 90+ Excellent, 75–89 Good, 60–74 Playable, 40–59 Low, below 40 Not
            Recommended.
          </li>
          <li>
            The bottleneck is the component with the lowest raw component score
            (CPU, GPU, RAM or VRAM) — the part most limiting that game.
          </li>
          <li>
            FPS figures use a saturating heuristic model: base FPS at 1080p Medium
            = 180 × (1 − e^(−GPU tier / 50)) × √(45 / recommended GPU tier), so
            lighter games run faster than demanding games on the same hardware and
            faster GPUs give diminishing returns. Resolution multipliers
            (720p 1.45, 1080p 1.0, 1440p 0.68, 4K 0.42), settings multipliers
            (Low 1.35, Medium 1.0, High 0.78, Ultra 0.60), a −15% CPU cap and a
            −10% penalty below 8 GB RAM apply on top; the shown range is ±20%
            around the average. They are estimates, not measurements.
          </li>
          <li>
            Verified on the Test PC (Intel Core i5-12400F, RTX 2060 6 GB, 16 GB
            RAM): GTA 5 scores 100/100 (Excellent) with an estimated ~116 FPS at
            1080p High (93–139 range); Red Dead Redemption 2 scores 95/100
            (Excellent) with an estimated ~87 FPS at 1080p High (70–104 range).
            Both are estimates, Low confidence.
          </li>
        </ul>
      </section>

      <section className="mt-6 rounded-xl border border-amber-500/40 bg-amber-500/10 p-6">
        <h2 className="text-xl font-bold text-white">Disclaimer — Please Read</h2>
        <p className="mt-2 leading-relaxed text-amber-100/90">
          All FPS numbers on this site are <strong>estimates</strong>, labelled
          “Estimated — Low confidence”. They are <strong>not benchmarks</strong>: no
          real benchmark data is seeded, stored or displayed. Actual performance
          depends on drivers, background software, in-game settings, resolution,
          thermals and the specific scene being rendered. Compatibility scores are a
          guide based on publishers’ official requirements, not a guarantee that a
          game will run flawlessly on your machine.
        </p>
      </section>

      <section className="mt-6 rounded-xl border border-slate-800 bg-slate-900/60 p-6">
        <h2 className="text-xl font-bold text-white">Browser Detection Limits</h2>
        <p className="mt-2 leading-relaxed text-slate-300">
          Web browsers cannot read your CPU or GPU model, RAM size or storage for
          privacy and security reasons — so CanMyPCRun cannot auto-detect your
          hardware. You select your parts from the lists (about 30 seconds), or use
          the Test PC preset to try the checker instantly. Nothing you enter is sent
          to a server; PC Builder saves are stored only in your own browser’s
          localStorage.
        </p>
      </section>

      <section className="mt-6 rounded-xl border border-slate-800 bg-slate-900/60 p-6">
        <h2 className="text-xl font-bold text-white">Privacy &amp; Terms</h2>
        <p className="mt-2 leading-relaxed text-slate-300">
          <strong className="text-white">Privacy:</strong> we do not collect,
          store or sell personal data. No accounts, no tracking of your hardware
          choices. <strong className="text-white">Terms:</strong> the service is
          provided “as is”, free of charge, for informational purposes. Game titles,
          requirements and trademarks belong to their respective publishers.
        </p>
      </section>
    </div>
  )
}
