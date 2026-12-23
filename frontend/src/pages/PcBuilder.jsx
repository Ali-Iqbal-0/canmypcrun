import { useEffect, useState } from 'react'
import { CPUS, GPUS, RAM_OPTIONS, OS_OPTIONS, TEST_PC } from '../data/hardware.js'

const STORAGE_KEY = 'canmypcrun.savedConfigs'

function loadSaved() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []
  } catch {
    return []
  }
}

export default function PcBuilder() {
  const [name, setName] = useState('')
  const [cpu, setCpu] = useState(TEST_PC.cpu)
  const [gpu, setGpu] = useState(TEST_PC.gpu)
  const [ram, setRam] = useState(TEST_PC.ram)
  const [storage, setStorage] = useState(TEST_PC.storage)
  const [os, setOs] = useState(TEST_PC.os)
  const [saved, setSaved] = useState([])

  useEffect(() => {
    setSaved(loadSaved())
  }, [])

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
  }

  function deleteConfig(id) {
    const next = saved.filter((c) => c.id !== id)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    setSaved(next)
  }

  function loadConfig(c) {
    setCpu(c.cpu)
    setGpu(c.gpu)
    setRam(c.ram)
    setStorage(c.storage)
    setOs(c.os)
    setName(c.name)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const selectCls = 'w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-white focus:border-green-500 focus:outline-none'

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="text-3xl font-extrabold text-white">PC Builder</h1>
      <p className="mt-2 max-w-2xl text-slate-400">
        Build a PC configuration and save it to your browser. Save as many builds as
        you like — a budget build, a dream build, one for a friend — and compare them
        later in the analyzer.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/60 p-6">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-300">Build name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Budget 1080p Build"
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-white placeholder:text-slate-500 focus:border-green-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-300">CPU</label>
            <select value={cpu} onChange={(e) => setCpu(e.target.value)} className={selectCls}>
              {CPUS.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-300">GPU</label>
            <select value={gpu} onChange={(e) => setGpu(e.target.value)} className={selectCls}>
              {GPUS.map((g) => <option key={g.name} value={g.name}>{g.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-300">RAM (GB)</label>
              <select value={ram} onChange={(e) => setRam(Number(e.target.value))} className={selectCls}>
                {RAM_OPTIONS.map((r) => <option key={r} value={r}>{r} GB</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-300">Storage (GB)</label>
              <input type="number" min="0" value={storage} onChange={(e) => setStorage(Number(e.target.value))} className={selectCls} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-300">OS</label>
              <select value={os} onChange={(e) => setOs(e.target.value)} className={selectCls}>
                {OS_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={saveConfig} className="rounded-lg bg-green-500 px-6 py-3 font-semibold text-[#052e16] hover:bg-green-400">
              Save Build
            </button>
            <button onClick={() => { setCpu(TEST_PC.cpu); setGpu(TEST_PC.gpu); setRam(TEST_PC.ram); setStorage(TEST_PC.storage); setOs(TEST_PC.os) }} className="rounded-lg border border-slate-600 px-6 py-3 font-semibold text-white hover:bg-slate-800">
              Load Test PC
            </button>
          </div>
        </div>

        <div>
          <h2 className="text-xl font-bold text-white">Saved Builds ({saved.length})</h2>
          {saved.length === 0 ? (
            <p className="mt-3 rounded-xl border border-dashed border-slate-700 p-6 text-center text-slate-400">
              No saved builds yet. Configure a PC on the left and press “Save Build”.
              Builds are stored in your browser’s localStorage.
            </p>
          ) : (
            <ul className="mt-3 space-y-3">
              {saved.map((c) => (
                <li key={c.id} className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-white">{c.name}</p>
                      <p className="mt-1 text-sm text-slate-400">
                        {c.cpu} · {c.gpu} · {c.ram} GB RAM · {c.storage} GB · {c.os}
                      </p>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <button onClick={() => loadConfig(c)} className="rounded-lg bg-slate-800 px-3 py-1.5 text-sm font-semibold text-white hover:bg-slate-700">Load</button>
                      <button onClick={() => deleteConfig(c.id)} className="rounded-lg bg-red-500/15 px-3 py-1.5 text-sm font-semibold text-red-300 hover:bg-red-500/25">Delete</button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
