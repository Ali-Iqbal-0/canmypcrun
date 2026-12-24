import { useEffect, useState } from 'react'
import { CPUS, GPUS, RAM_OPTIONS, OS_OPTIONS, STORAGE_OPTIONS, TEST_PC, getGpu } from '../data/hardware.js'
import { normalizePc, useCurrentPc } from '../data/currentPc.js'

const STORAGE_KEY = 'canmypcrun.savedConfigs'

function loadSaved() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []
  } catch {
    return []
  }
}

function samePc(a, b) {
  if (!a || !b) return false
  return a.cpu === b.cpu && a.gpu === b.gpu && a.ram === b.ram && a.storage === b.storage && a.os === b.os
}

export default function PcBuilder() {
  const [currentPc, setCurrentPc] = useCurrentPc()
  const [name, setName] = useState('')
  const [cpu, setCpu] = useState(currentPc.cpu)
  const [gpu, setGpu] = useState(currentPc.gpu)
  const [ram, setRam] = useState(currentPc.ram)
  const [storage, setStorage] = useState(currentPc.storage)
  const [os, setOs] = useState(currentPc.os)
  const [saved, setSaved] = useState([])
  const [notice, setNotice] = useState('')

  useEffect(() => {
    setSaved(loadSaved())
  }, [])

  // If the current PC changes elsewhere (another page, another tab),
  // reflect it in the form so the Builder never edits a stale PC.
  useEffect(() => {
    setCpu(currentPc.cpu)
    setGpu(currentPc.gpu)
    setRam(currentPc.ram)
    setStorage(currentPc.storage)
    setOs(currentPc.os)
  }, [currentPc])

  const formPc = () =>
    normalizePc({ cpu, gpu, ram, vram: getGpu(gpu)?.vram ?? currentPc.vram, storage, os })

  function flash(msg) {
    setNotice(msg)
    window.setTimeout(() => setNotice(''), 4000)
  }

  function setAsMyPc(pc, msg) {
    setCurrentPc(pc)
    flash(msg)
  }

  function saveConfig() {
    const config = {
      id: Date.now(),
      name: name.trim() || `My PC ${saved.length + 1}`,
      cpu,
      gpu,
      ram,
      storage,
      os,
      createdAt: new Date().toISOString(),
    }
    const next = [...saved, config]
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    setSaved(next)
    setName('')
    flash(`✓ "${config.name}" saved to your browser.`)
  }

  function deleteConfig(id) {
    const next = saved.filter((c) => c.id !== id)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    setSaved(next)
  }

  function loadConfig(c) {
    const pc = normalizePc(c)
    setCpu(pc.cpu)
    setGpu(pc.gpu)
    setRam(pc.ram)
    setStorage(pc.storage)
    setOs(pc.os)
    setName(c.name)
    setAsMyPc(pc, `✓ "${c.name}" is now your PC — used everywhere on the site.`)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function loadTestPc() {
    const pc = { ...TEST_PC }
    setCpu(pc.cpu)
    setGpu(pc.gpu)
    setRam(pc.ram)
    setStorage(pc.storage)
    setOs(pc.os)
    setAsMyPc(pc, '✓ Test PC is now your PC — used everywhere on the site.')
  }

  const selectCls = 'w-full rounded-lg border border-line bg-panel px-4 py-3 text-ink focus:border-accent focus:outline-none'
  const storageOptions = STORAGE_OPTIONS.includes(storage)
    ? STORAGE_OPTIONS
    : [...STORAGE_OPTIONS, storage].sort((a, b) => a - b)

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="font-display text-3xl font-bold text-white">PC Builder</h1>
      <p className="mt-2 max-w-2xl text-dim">
        Build a PC configuration and save it to your browser. Save as many builds as
        you like — a budget build, a dream build, one for a friend — and press
        “Set as my PC” to use a build everywhere: the navbar, the analyzer, the
        FPS calculator and the recommendations all follow it.
      </p>
      <p className="mt-2 text-sm text-dim">
        Your current PC: <strong className="text-ink">{currentPc.cpu} · {currentPc.gpu} · {currentPc.ram} GB RAM · {currentPc.storage} GB · {currentPc.os}</strong>
      </p>
      {notice && (
        <p className="mt-4 rounded-lg border border-lime/50 bg-lime/10 px-4 py-3 font-semibold text-lime" role="status">
          {notice}
        </p>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="notch space-y-4 border border-line bg-panel/60 p-6">
          <div>
            <label className="mb-1 block text-sm font-medium text-dim">Build name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Budget 1080p Build"
              className="w-full rounded-lg border border-line bg-panel px-4 py-3 text-ink placeholder:text-dim focus:border-accent focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-dim">CPU</label>
            <select value={cpu} onChange={(e) => setCpu(e.target.value)} className={selectCls}>
              {CPUS.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-dim">GPU</label>
            <select value={gpu} onChange={(e) => setGpu(e.target.value)} className={selectCls}>
              {GPUS.map((g) => <option key={g.name} value={g.name}>{g.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-dim">RAM (GB)</label>
              <select value={ram} onChange={(e) => setRam(Number(e.target.value))} className={selectCls}>
                {RAM_OPTIONS.map((r) => <option key={r} value={r}>{r} GB</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-dim">Storage (GB)</label>
              <select value={storage} onChange={(e) => setStorage(Number(e.target.value))} className={selectCls}>
                {storageOptions.map((s) => <option key={s} value={s}>{s} GB</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-dim">OS</label>
              <select value={os} onChange={(e) => setOs(e.target.value)} className={selectCls}>
                {OS_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <button onClick={() => setAsMyPc(formPc(), '✓ This is now your PC — used everywhere on the site.')} className="notch-sm bg-lime px-6 py-3 font-display font-bold text-night hover:bg-lime-300">
              Set as my PC
            </button>
            <button onClick={saveConfig} className="notch-sm bg-accent px-6 py-3 font-display font-bold text-night hover:bg-cyan-300">
              Save Build
            </button>
            <button onClick={loadTestPc} className="rounded-lg border border-line px-6 py-3 font-semibold text-ink hover:bg-panel2">
              Load Test PC
            </button>
          </div>
          <p className="text-xs text-dim">
            “Set as my PC” updates the PC shown in the top bar and used by every
            checker on the site. “Save Build” only adds the build to your saved list.
          </p>
        </div>

        <div>
          <h2 className="font-display text-xl font-bold text-white">Saved Builds ({saved.length})</h2>
          {saved.length === 0 ? (
            <p className="mt-3 rounded-xl border border-dashed border-line p-6 text-center text-dim">
              No saved builds yet. Configure a PC on the left and press “Save Build”.
              Builds are stored in your browser’s localStorage.
            </p>
          ) : (
            <ul className="mt-3 space-y-3">
              {saved.map((c) => {
                const active = samePc(normalizePc(c), currentPc)
                return (
                  <li key={c.id} className={`rounded-xl border p-4 ${active ? 'border-lime/60 bg-lime/5' : 'border-line bg-panel/60'}`}>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-white">
                          {c.name}{' '}
                          {active && <span className="ml-1 rounded-full bg-lime px-2 py-0.5 text-xs font-bold text-night">Active — your current PC</span>}
                        </p>
                        <p className="mt-1 text-sm text-dim">
                          {c.cpu} · {c.gpu} · {c.ram} GB RAM · {c.storage} GB · {c.os}
                        </p>
                      </div>
                      <div className="flex shrink-0 gap-2">
                        <button onClick={() => loadConfig(c)} className="rounded-lg bg-panel2 px-3 py-1.5 text-sm font-semibold text-white hover:bg-slate-700">Load</button>
                        <button onClick={() => deleteConfig(c.id)} className="rounded-lg bg-red-500/15 px-3 py-1.5 text-sm font-semibold text-red-300 hover:bg-red-500/25">Delete</button>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
