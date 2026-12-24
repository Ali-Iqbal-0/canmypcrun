import { useState } from 'react'
import { CPUS, GPUS } from '../data/hardware.js'

function Table({ title, rows, columns }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/60">
      <h3 className="border-b border-slate-800 bg-slate-800/50 px-4 py-3 font-semibold text-white">{title}</h3>
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="text-slate-400">
            {columns.map((c) => <th key={c} className="px-4 py-2 font-medium">{c}</th>)}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800">
          {rows.map((r) => (
            <tr key={r.name} className="text-slate-200">
              <td className="px-4 py-2.5 font-medium text-white">{r.name}</td>
              {r.cells.map((c, i) => <td key={i} className="px-4 py-2.5">{c}</td>)}
              <td className="px-4 py-2.5">
                <span className="rounded-full bg-slate-800 px-2.5 py-1 font-bold text-green-300">{r.score}/100</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function Hardware() {
  const [gpuA, setGpuA] = useState('NVIDIA RTX 2060 6GB')
  const [gpuB, setGpuB] = useState('NVIDIA RTX 3060 12GB')
  const a = GPUS.find((g) => g.name === gpuA)
  const b = GPUS.find((g) => g.name === gpuB)
  const diff = a && b ? a.score - b.score : 0
  const selectCls = 'w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-white focus:border-green-500 focus:outline-none'

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="text-3xl font-extrabold text-white">Hardware Database</h1>
      <p className="mt-2 max-w-2xl text-slate-400">
        The CPUs and GPUs our compatibility checker knows about, with their tier
        scores on a 0–100 relative performance scale. Higher is faster.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Table
          title="CPUs"
          columns={['CPU', 'Brand', 'Cores / Threads', 'Tier score']}
          rows={[...CPUS].sort((x, y) => y.score - x.score).map((c) => ({
            name: c.name,
            score: c.score,
            cells: [c.brand, `${c.cores} / ${c.threads}`],
          }))}
        />
        <Table
          title="GPUs"
          columns={['GPU', 'Brand', 'VRAM', 'Tier score']}
          rows={[...GPUS].sort((x, y) => y.score - x.score).map((g) => ({
            name: g.name,
            score: g.score,
            cells: [g.brand, `${g.vram} GB`],
          }))}
        />
      </div>

      <h2 className="mt-12 text-2xl font-bold text-white">Compare Two GPUs</h2>
      <div className="mt-4 grid gap-4 rounded-xl border border-slate-800 bg-slate-900/60 p-6 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-300">GPU A</label>
          <select value={gpuA} onChange={(e) => setGpuA(e.target.value)} className={selectCls}>
            {GPUS.map((g) => <option key={g.name} value={g.name}>{g.name}</option>)}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-300">GPU B</label>
          <select value={gpuB} onChange={(e) => setGpuB(e.target.value)} className={selectCls}>
            {GPUS.map((g) => <option key={g.name} value={g.name}>{g.name}</option>)}
          </select>
        </div>
      </div>

      {a && b && (
        <div className="mt-4 rounded-xl border border-slate-800 bg-slate-900/60 p-6">
          <div className="grid gap-6 sm:grid-cols-2">
            {[a, b].map((g) => (
              <div key={g.name}>
                <p className="font-semibold text-white">{g.name}</p>
                <p className="mt-1 text-sm text-slate-400">{g.brand} · {g.vram} GB VRAM</p>
                <p className="mt-2 text-3xl font-extrabold text-green-400">{g.score}<span className="text-base text-slate-500">/100</span></p>
                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-800">
                  <div className="h-full rounded-full bg-green-500" style={{ width: `${g.score}%` }} />
                </div>
              </div>
            ))}
          </div>
          <p className="mt-5 text-slate-300">
            {diff === 0
              ? `${a.name} and ${b.name} score the same in our database.`
              : diff > 0
                ? `${a.name} scores ${diff} points higher than ${b.name} — roughly ${Math.round((diff / b.score) * 100)}% faster on our tier scale.`
                : `${b.name} scores ${-diff} points higher than ${a.name} — roughly ${Math.round((-diff / a.score) * 100)}% faster on our tier scale.`}
          </p>
        </div>
      )}
    </div>
  )
}
