import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getAccount, saveAccount, clearAccount } from '../data/adminStore.js'

// Local account (Phase 4 will add real auth — free Clerk or Auth.js).
// Today: a display name + optional email stored ONLY in this browser.
// No password, no server, nothing leaves the device. Saved PC builds from
// the PC Builder are listed here per profile so a returning visitor can
// pick up where they left off.
const SAVED_KEY = 'canmypcrun.savedConfigs'

function loadSaved() {
  try { return JSON.parse(localStorage.getItem(SAVED_KEY)) || [] } catch { return [] }
}

export default function Account() {
  const [profile, setProfile] = useState(null)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [saved, setSaved] = useState([])
  const [message, setMessage] = useState('')

  useEffect(() => {
    setProfile(getAccount())
    const p = getAccount()
    if (p) { setName(p.name || ''); setEmail(p.email || '') }
    setSaved(loadSaved())
  }, [])

  function save() {
    if (!name.trim()) { setMessage('Please enter a display name.'); return }
    saveAccount({ name: name.trim(), email: email.trim() })
    setProfile(getAccount())
    setMessage('Profile saved in this browser only.')
  }

  function signOut() {
    clearAccount()
    setProfile(null)
    setName('')
    setEmail('')
    setMessage('Local profile removed from this browser.')
  }

  function deleteBuild(id) {
    const next = saved.filter((c) => c.id !== id)
    localStorage.setItem(SAVED_KEY, JSON.stringify(next))
    setSaved(next)
  }

  const inputCls = 'w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-white placeholder:text-slate-500 focus:border-green-500 focus:outline-none'

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-extrabold text-white">My Account</h1>
      <p className="mt-2 max-w-2xl text-slate-400">
        Local profile, stored only in your browser. No password, no server, no
        tracking. Real accounts with sync across devices are Phase 4 (free
        Clerk or Auth.js) — until then, your saved builds stay on this device.
      </p>

      <div className="mt-8 space-y-4 rounded-xl border border-slate-800 bg-slate-900/60 p-6">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-300">Display name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Ali" className={inputCls} />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-300">Email (optional, stored locally only)</label>
          <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={inputCls} />
        </div>
        <div className="flex gap-3">
          <button onClick={save} className="rounded-lg bg-green-500 px-6 py-3 font-semibold text-[#052e16] hover:bg-green-400">Save profile</button>
          {profile && <button onClick={signOut} className="rounded-lg border border-slate-600 px-6 py-3 font-semibold text-white hover:bg-slate-800">Remove profile</button>}
        </div>
        {message && <p className="text-sm text-green-400">{message}</p>}
        {profile && <p className="text-sm text-slate-400">Signed in locally as <strong className="text-white">{profile.name}</strong>{profile.email ? ` (${profile.email})` : ''}.</p>}
      </div>

      <h2 className="mt-10 text-2xl font-bold text-white">My saved PC builds ({saved.length})</h2>
      {saved.length === 0 ? (
        <p className="mt-3 text-slate-400">
          No saved builds on this device yet. Create one in the <Link to="/pc-builder" className="font-semibold text-green-400">PC Builder</Link>.
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {saved.map((c) => (
            <li key={c.id} className="flex items-start justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/60 p-4">
              <div>
                <p className="font-semibold text-white">{c.name}</p>
                <p className="mt-1 text-sm text-slate-400">{c.cpu} · {c.gpu} · {c.ram} GB RAM · {c.storage} GB · {c.os}</p>
              </div>
              <div className="flex shrink-0 gap-2">
                <Link to="/analyzer" className="rounded-lg bg-slate-800 px-3 py-1.5 text-sm font-semibold text-white hover:bg-slate-700">Check it</Link>
                <button onClick={() => deleteBuild(c.id)} className="rounded-lg bg-red-500/15 px-3 py-1.5 text-sm font-semibold text-red-300 hover:bg-red-500/25">Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
