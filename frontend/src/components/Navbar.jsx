import { Link, NavLink } from 'react-router-dom'

const LINKS = [
  { to: '/', label: 'Home' },
  { to: '/games', label: 'Games' },
  { to: '/analyzer', label: 'PC Analyzer' },
  { to: '/compare', label: 'Compare' },
  { to: '/guides', label: 'Guides' },
  { to: '/fps-calculator', label: 'FPS Calculator' },
  { to: '/pc-builder', label: 'PC Builder' },
  { to: '/recommendations', label: 'Recommendations' },
  { to: '/hardware', label: 'Hardware' },
  { to: '/about', label: 'About' },
]

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-800 bg-[#0a0f1e]/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-4 px-4 py-3">
        <Link to="/" className="flex items-center gap-2 text-xl font-bold text-white">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-500 text-lg text-[#052e16]">
            ✓
          </span>
          CanMyPCRun
        </Link>
        <nav className="flex flex-wrap items-center gap-1 text-sm">
          {LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                `rounded-md px-3 py-2 transition ${
                  isActive ? 'bg-slate-800 text-white' : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
        <Link
          to="/analyzer"
          className="ml-auto rounded-lg bg-green-500 px-4 py-2 text-sm font-semibold text-[#052e16] hover:bg-green-400"
        >
          Check My PC →
        </Link>
      </div>
    </header>
  )
}
