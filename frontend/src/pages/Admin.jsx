import { useState } from 'react'
import { GAMES } from '../data/games.js'
import { CPUS, GPUS } from '../data/hardware.js'
import {
  getAdminGames, saveAdminGame, deleteAdminGame, getDeletedGameSlugs, undeleteGame,
  getAdminCpus, getAdminGpus, saveAdminCpu, saveAdminGpu, deleteAdminCpu, deleteAdminGpu,
  getAdminBenchmarks, saveAdminBenchmark, deleteAdminBenchmark, verifyAdminBenchmark,
  getAdminPin, setAdminPin,
} from '../data/adminStore.js'

// Local admin dashboard. Everything is stored in this browser's
// localStorage and applied on the next page load (the page reloads after a
// save). The PIN is a local gate only — it is NOT real security, and anyone
// with access to this browser can open the dashboard. Real admin auth is
// Phase 4 (free Clerk/Auth.js + a protected backend route). Benchmark rows
// added here stay "Unverified" and are NEVER used by the FPS estimator.
const inputCls = 'w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-white placeholder:text-slate-500 focus:border-green-500 focus:outline-none'
const btnPrimary = 'rounded-lg bg-green-500 px-5 py-2.5 font-semibold text-[#052e16] hover:bg-green-400'
const btnGhost = 'rounded-lg border border-slate-600 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800'

function emptyGame() {
  return {
    slug: '', title: '', description: '', releaseDate: '2024-01-01', genre: ['Action'],
    developer: '', publisher: '',
    minRequirements: { cpu: '', gpu: '', ram: 8, vram: 1, storage: 50, os: 'Windows 10 64-bit', directX: 'DirectX 11' },
    recRequirements: { cpu: '', gpu: '', ram: 16, vram: 4, storage: 50, os: 'Windows 10 64-bit', directX: 'DirectX 12' },
    minCpuScore: 40, recCpuScore: 60, minGpuScore: 20, recGpuScore: 50,
    seoTitle: '', seoDescription: '',
  }
}

export default function Admin() {
  const [pin, setPin] = useState('')
  const [unlocked, setUnlocked] = useState(false)
  const [pinError, setPinError] = useState('')
  const [tab, setTab] = useState('games')
  const [games, setGames] = useState(() => [...getAdminGames()])
  const [deleted, setDeleted] = useState(() => getDeletedGameSlugs())
  const [editing, setEditing] = useState(null)
  const [cpus, setCpus] = useState(() => getAdminCpus())
  const [gpus, setGpus] = useState(() => getAdminGpus())
  const [benchmarks, setBenchmarks] = useState(() => getAdminBenchmarks())
  const [notice, setNotice] = useState('')
  const [newCpu, setNewCpu] = useState({ name: '', brand: 'Intel', cores: 6, threads: 12, score: 60 })
  const [newGpu, setNewGpu] = useState({ name: '', brand: 'NVIDIA', vram: 8, score: 60 })
  const [newBench, setNewBench] = useState({ gameSlug: GAMES[0].slug, gpu: 'NVIDIA RTX 2060 6GB', resolution: '1080p', settings: 'High', avgFps: '', source: '' })

  const storedPin = getAdminPin()

  function unlock() {
    if (!storedPin) {
      if (pin.length < 4) { setPinError('Choose a PIN of at least 4 characters.'); return }
      setAdminPin(pin)
      setUnlocked(true)
      return
    }
    if (pin === storedPin) setUnlocked(true)
    else setPinError('Wrong PIN.')
  }

  function reloadNotice(msg) {
    setNotice(`${msg} Reloading to apply…`)
    setTimeout(() => window.location.reload(), 900)
  }

  function saveGame() {
    if (!editing.slug.trim() || !editing.title.trim()) { setNotice('Slug and title are required.'); return }
    const game = { ...editing, slug: editing.slug.trim().toLowerCase().replace(/\s+/g, '-') }
    saveAdminGame(game)
    setGames(getAdminGames())
    setEditing(null)
    reloadNotice('Game saved.')
  }

  function removeGame(slug) {
    deleteAdminGame(slug)
    setGames(getAdminGames())
    setDeleted(getDeletedGameSlugs())
    reloadNotice('Game removed.')
  }

  const allGames = [...GAMES.filter((g) => !deleted.includes(g.slug)), ...games.filter((g) => !GAMES.some((s) => s.slug === g.slug))]
  const mergedGames = GAMES.map((g) => games.find((x) => x.slug === g.slug) || g)
    .filter((g) => !deleted.includes(g.slug))
    .concat(games.filter((g) => !GAMES.some((s) => s.slug === g.slug)))

  if (!unlocked) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <h1 className="text-2xl font-extrabold text-white">Admin Dashboard</h1>
        <p className="mt-2 text-sm text-slate-400">
          Local-only admin. {storedPin ? 'Enter your PIN.' : 'No PIN is set yet — choose one. It is stored only in this browser and is not real security; anyone with this browser can open this page.'}
        </p>
        <input type="password" value={pin} onChange={(e) => setPin(e.target.value)} placeholder="Admin PIN" className={`${inputCls} mt-6`} onKeyDown={(e) => e.key === 'Enter' && unlock()} />
        {pinError && <p className="mt-2 text-sm text-red-400">{pinError}</p>}
        <button onClick={unlock} className={`${btnPrimary} mt-4`}>{storedPin ? 'Unlock' : 'Set PIN & unlock'}</button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="text-3xl font-extrabold text-white">Admin Dashboard</h1>
      <p className="mt-2 max-w-3xl text-slate-400">
        Local-only admin (data lives in this browser’s localStorage; changes
        apply after reload). Benchmark rows stay Unverified and are never used
        by the FPS estimator until verified against a named source.
      </p>
      {notice && <p className="mt-4 rounded-lg bg-green-500/15 px-4 py-3 text-sm font-semibold text-green-300">{notice}</p>}

      <div className="mt-6 flex flex-wrap gap-2">
        {[['games', 'Games'], ['hardware', 'CPUs & GPUs'], ['benchmarks', 'Benchmarks'], ['seo', 'SEO metadata']].map(([k, label]) => (
          <button key={k} onClick={() => setTab(k)} className={`rounded-full border px-4 py-2 text-sm font-semibold ${tab === k ? 'border-green-500 bg-green-500/15 text-green-300' : 'border-slate-700 text-slate-300 hover:bg-slate-800'}`}>{label}</button>
        ))}
      </div>

      {tab === 'games' && (
        <div className="mt-6">
          <button onClick={() => setEditing(emptyGame())} className={btnPrimary}>+ Add game</button>
          {editing && (
            <div className="mt-6 space-y-4 rounded-xl border border-slate-800 bg-slate-900/60 p-6">
              <h2 className="text-lg font-bold text-white">{games.some((g) => g.slug === editing.slug) ? 'Edit game' : 'New game'}</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <input value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} placeholder="Title (e.g. Starfield)" className={inputCls} />
                <input value={editing.slug} onChange={(e) => setEditing({ ...editing, slug: e.target.value })} placeholder="Slug (e.g. starfield-pc-requirements)" className={inputCls} />
                <input value={editing.developer} onChange={(e) => setEditing({ ...editing, developer: e.target.value })} placeholder="Developer" className={inputCls} />
                <input value={editing.publisher} onChange={(e) => setEditing({ ...editing, publisher: e.target.value })} placeholder="Publisher" className={inputCls} />
                <input value={editing.genre.join(', ')} onChange={(e) => setEditing({ ...editing, genre: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })} placeholder="Genres, comma separated" className={inputCls} />
                <input type="date" value={editing.releaseDate} onChange={(e) => setEditing({ ...editing, releaseDate: e.target.value })} className={inputCls} />
              </div>
              <textarea value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} placeholder="Description" rows={3} className={inputCls} />
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <h3 className="mb-2 font-semibold text-white">Minimum requirements</h3>
                  <div className="space-y-2">
                    <input value={editing.minRequirements.cpu} onChange={(e) => setEditing({ ...editing, minRequirements: { ...editing.minRequirements, cpu: e.target.value } })} placeholder="Min CPU" className={inputCls} />
                    <input value={editing.minRequirements.gpu} onChange={(e) => setEditing({ ...editing, minRequirements: { ...editing.minRequirements, gpu: e.target.value } })} placeholder="Min GPU" className={inputCls} />
                    <div className="grid grid-cols-3 gap-2">
                      <input type="number" value={editing.minRequirements.ram} onChange={(e) => setEditing({ ...editing, minRequirements: { ...editing.minRequirements, ram: Number(e.target.value) } })} placeholder="RAM GB" className={inputCls} />
                      <input type="number" value={editing.minRequirements.vram} onChange={(e) => setEditing({ ...editing, minRequirements: { ...editing.minRequirements, vram: Number(e.target.value) } })} placeholder="VRAM GB" className={inputCls} />
                      <input type="number" value={editing.minRequirements.storage} onChange={(e) => setEditing({ ...editing, minRequirements: { ...editing.minRequirements, storage: Number(e.target.value) } })} placeholder="Storage GB" className={inputCls} />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input type="number" value={editing.minCpuScore} onChange={(e) => setEditing({ ...editing, minCpuScore: Number(e.target.value) })} placeholder="Min CPU tier 0–100" className={inputCls} />
                      <input type="number" value={editing.minGpuScore} onChange={(e) => setEditing({ ...editing, minGpuScore: Number(e.target.value) })} placeholder="Min GPU tier 0–100" className={inputCls} />
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="mb-2 font-semibold text-white">Recommended requirements</h3>
                  <div className="space-y-2">
                    <input value={editing.recRequirements.cpu} onChange={(e) => setEditing({ ...editing, recRequirements: { ...editing.recRequirements, cpu: e.target.value } })} placeholder="Rec CPU" className={inputCls} />
                    <input value={editing.recRequirements.gpu} onChange={(e) => setEditing({ ...editing, recRequirements: { ...editing.recRequirements, gpu: e.target.value } })} placeholder="Rec GPU" className={inputCls} />
                    <div className="grid grid-cols-3 gap-2">
                      <input type="number" value={editing.recRequirements.ram} onChange={(e) => setEditing({ ...editing, recRequirements: { ...editing.recRequirements, ram: Number(e.target.value) } })} placeholder="RAM GB" className={inputCls} />
                      <input type="number" value={editing.recRequirements.vram} onChange={(e) => setEditing({ ...editing, recRequirements: { ...editing.recRequirements, vram: Number(e.target.value) } })} placeholder="VRAM GB" className={inputCls} />
                      <input type="number" value={editing.recRequirements.storage} onChange={(e) => setEditing({ ...editing, recRequirements: { ...editing.recRequirements, storage: Number(e.target.value) } })} placeholder="Storage GB" className={inputCls} />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input type="number" value={editing.recCpuScore} onChange={(e) => setEditing({ ...editing, recCpuScore: Number(e.target.value) })} placeholder="Rec CPU tier 0–100" className={inputCls} />
                      <input type="number" value={editing.recGpuScore} onChange={(e) => setEditing({ ...editing, recGpuScore: Number(e.target.value) })} placeholder="Rec GPU tier 0–100" className={inputCls} />
                    </div>
                  </div>
                </div>
              </div>
              <input value={editing.seoTitle} onChange={(e) => setEditing({ ...editing, seoTitle: e.target.value })} placeholder="SEO title" className={inputCls} />
              <input value={editing.seoDescription} onChange={(e) => setEditing({ ...editing, seoDescription: e.target.value })} placeholder="SEO description" className={inputCls} />
              <div className="flex gap-3">
                <button onClick={saveGame} className={btnPrimary}>Save game</button>
                <button onClick={() => setEditing(null)} className={btnGhost}>Cancel</button>
              </div>
            </div>
          )}
          <ul className="mt-6 space-y-2">
            {allGames.map((g) => (
              <li key={g.slug} className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3">
                <span className="font-semibold text-white">{g.title} <span className="text-sm font-normal text-slate-500">/{g.slug}</span></span>
                <span className="flex gap-2">
                  <button onClick={() => setEditing({ ...emptyGame(), ...g, minRequirements: { ...g.minRequirements }, recRequirements: { ...g.recRequirements }, genre: [...g.genre] })} className={btnGhost}>Edit</button>
                  <button onClick={() => removeGame(g.slug)} className="rounded-lg bg-red-500/15 px-3 py-1.5 text-sm font-semibold text-red-300 hover:bg-red-500/25">Delete</button>
                </span>
              </li>
            ))}
          </ul>
          {deleted.length > 0 && (
            <p className="mt-4 text-sm text-slate-400">
              Removed seed games: {deleted.join(', ')}{' '}
              <button onClick={() => { deleted.forEach(undeleteGame); setDeleted([]); reloadNotice('Game restored.') }} className="font-semibold text-green-400">Restore all</button>
            </p>
          )}
        </div>
      )}

      {tab === 'hardware' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6">
            <h2 className="text-lg font-bold text-white">Add CPU</h2>
            <div className="mt-3 space-y-2">
              <input value={newCpu.name} onChange={(e) => setNewCpu({ ...newCpu, name: e.target.value })} placeholder="Name (e.g. AMD Ryzen 7 7800X3D)" className={inputCls} />
              <div className="grid grid-cols-2 gap-2">
                <input value={newCpu.brand} onChange={(e) => setNewCpu({ ...newCpu, brand: e.target.value })} placeholder="Brand" className={inputCls} />
                <input type="number" value={newCpu.score} onChange={(e) => setNewCpu({ ...newCpu, score: Number(e.target.value) })} placeholder="Tier score 0–100" className={inputCls} />
                <input type="number" value={newCpu.cores} onChange={(e) => setNewCpu({ ...newCpu, cores: Number(e.target.value) })} placeholder="Cores" className={inputCls} />
                <input type="number" value={newCpu.threads} onChange={(e) => setNewCpu({ ...newCpu, threads: Number(e.target.value) })} placeholder="Threads" className={inputCls} />
              </div>
              <button onClick={() => { if (!newCpu.name.trim()) return; saveAdminCpu(newCpu); setCpus(getAdminCpus()); reloadNotice('CPU saved.') }} className={btnPrimary}>Save CPU</button>
            </div>
            <ul className="mt-4 space-y-1 text-sm text-slate-300">
              {CPUS.map((c) => <li key={c.name}>{c.name} — {c.score}/100</li>)}
              {cpus.map((c) => <li key={c.name}>{c.name} — {c.score}/100 (admin) <button onClick={() => { deleteAdminCpu(c.name); setCpus(getAdminCpus()) }} className="text-red-400">Delete</button></li>)}
            </ul>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6">
            <h2 className="text-lg font-bold text-white">Add GPU</h2>
            <div className="mt-3 space-y-2">
              <input value={newGpu.name} onChange={(e) => setNewGpu({ ...newGpu, name: e.target.value })} placeholder="Name (e.g. NVIDIA RTX 5070 12GB)" className={inputCls} />
              <div className="grid grid-cols-3 gap-2">
                <input value={newGpu.brand} onChange={(e) => setNewGpu({ ...newGpu, brand: e.target.value })} placeholder="Brand" className={inputCls} />
                <input type="number" value={newGpu.vram} onChange={(e) => setNewGpu({ ...newGpu, vram: Number(e.target.value) })} placeholder="VRAM GB" className={inputCls} />
                <input type="number" value={newGpu.score} onChange={(e) => setNewGpu({ ...newGpu, score: Number(e.target.value) })} placeholder="Tier 0–100" className={inputCls} />
              </div>
              <button onClick={() => { if (!newGpu.name.trim()) return; saveAdminGpu(newGpu); setGpus(getAdminGpus()); reloadNotice('GPU saved.') }} className={btnPrimary}>Save GPU</button>
            </div>
            <ul className="mt-4 space-y-1 text-sm text-slate-300">
              {GPUS.map((g) => <li key={g.name}>{g.name} — {g.score}/100</li>)}
              {gpus.map((g) => <li key={g.name}>{g.name} — {g.score}/100 (admin) <button onClick={() => { deleteAdminGpu(g.name); setGpus(getAdminGpus()) }} className="text-red-400">Delete</button></li>)}
            </ul>
          </div>
        </div>
      )}

      {tab === 'benchmarks' && (
        <div className="mt-6">
          <p className="text-sm text-slate-400">Rows added here are labelled Unverified and are <strong className="text-white">never</strong> used by the FPS estimator. Verify against a named source before relying on any row.</p>
          <div className="mt-4 grid gap-3 rounded-xl border border-slate-800 bg-slate-900/60 p-6 sm:grid-cols-3 lg:grid-cols-6">
            <select value={newBench.gameSlug} onChange={(e) => setNewBench({ ...newBench, gameSlug: e.target.value })} className={inputCls}>
              {GAMES.map((g) => <option key={g.slug} value={g.slug}>{g.title}</option>)}
            </select>
            <select value={newBench.gpu} onChange={(e) => setNewBench({ ...newBench, gpu: e.target.value })} className={inputCls}>
              {GPUS.map((g) => <option key={g.name} value={g.name}>{g.name}</option>)}
            </select>
            <select value={newBench.resolution} onChange={(e) => setNewBench({ ...newBench, resolution: e.target.value })} className={inputCls}>
              {['720p', '1080p', '1440p', '4K'].map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
            <select value={newBench.settings} onChange={(e) => setNewBench({ ...newBench, settings: e.target.value })} className={inputCls}>
              {['Low', 'Medium', 'High', 'Ultra'].map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <input type="number" value={newBench.avgFps} onChange={(e) => setNewBench({ ...newBench, avgFps: e.target.value })} placeholder="Avg FPS measured" className={inputCls} />
            <input value={newBench.source} onChange={(e) => setNewBench({ ...newBench, source: e.target.value })} placeholder="Source (tool/site)" className={inputCls} />
          </div>
          <button onClick={() => { if (!newBench.avgFps || !newBench.source.trim()) { setNotice('Avg FPS and source are both required.'); return } saveAdminBenchmark({ ...newBench, avgFps: Number(newBench.avgFps) }); setBenchmarks(getAdminBenchmarks()); setNotice('Benchmark row saved as Unverified.') }} className={`${btnPrimary} mt-4`}>Add benchmark row</button>
          {benchmarks.length === 0 ? (
            <p className="mt-6 rounded-xl border border-dashed border-slate-700 p-6 text-center text-slate-400">No benchmark rows yet — the collection starts empty by design. No fabricated data.</p>
          ) : (
            <ul className="mt-6 space-y-2">
              {benchmarks.map((b) => (
                <li key={b.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3 text-sm text-slate-200">
                  <span>{GAMES.find((g) => g.slug === b.gameSlug)?.title || b.gameSlug} · {b.gpu} · {b.resolution} {b.settings} · {b.avgFps} FPS avg · Source: {b.source} · <strong className="text-amber-300">{b.status}</strong></span>
                  <span className="flex gap-2">
                    <button onClick={() => { verifyAdminBenchmark(b.id); setBenchmarks(getAdminBenchmarks()) }} className={btnGhost}>Mark verified</button>
                    <button onClick={() => { deleteAdminBenchmark(b.id); setBenchmarks(getAdminBenchmarks()) }} className="rounded-lg bg-red-500/15 px-3 py-1.5 text-sm font-semibold text-red-300">Delete</button>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {tab === 'seo' && (
        <div className="mt-6">
          <p className="text-sm text-slate-400">Edit a game’s SEO title and description (Games tab → Edit → SEO fields, then save). Current values:</p>
          <ul className="mt-4 space-y-3">
            {mergedGames.map((g) => (
              <li key={g.slug} className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                <p className="font-semibold text-white">{g.title}</p>
                <p className="mt-1 text-sm text-slate-300">{g.seoTitle || '(no SEO title set)'}</p>
                <p className="mt-1 text-sm text-slate-500">{g.seoDescription || '(no SEO description set)'}</p>
                <button onClick={() => { setTab('games'); setEditing({ ...emptyGame(), ...g, minRequirements: { ...g.minRequirements }, recRequirements: { ...g.recRequirements }, genre: [...g.genre] }) }} className={`${btnGhost} mt-3`}>Edit SEO</button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
