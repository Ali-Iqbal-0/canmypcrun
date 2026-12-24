import { Link, NavLink } from 'react-router-dom'
import { pcChipLabel, useCurrentPc } from '../data/currentPc.js'

const LINKS = [
  { to: '/', label: 'Home' },
  { to: '/analyzer', label: 'Can My PC Run It?' },
  { to: '/games', label: 'Game Database' },
  { to: '/fps-calculator', label: 'FPS Calculator' },
  { to: '/compare', label: 'Compare & Bottleneck' },
  { to: '/pc-builder', label: 'PC Builder' },
  { to: '/recommendations', label: 'Recommendations' },
  { to: '/hardware', label: 'Hardware' },
  { to: '/recommendations#upgrade-advisor', label: 'Upgrade Advisor' },
  { to: '/guides', label: 'Guides & Best PCs' },
  { to: '/about', label: 'About' },
]

export default function Navbar() {
  const [pc] = useCurrentPc()
  return (
    <header className="sticky top-0 z-50 border-b border-line bg-night/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
        <Link to="/" className="flex shrink-0 items-center gap-2 font-display text-xl font-bold text-ink">
          <span className="notch-sm flex h-9 w-9 items-center justify-center bg-accent text-lg font-bold text-night">
            ✓
          </span>
          CanMyPCRun
        </Link>
        <span className="hidden shrink-0 items-center gap-2 rounded-full border border-line bg-panel px-3 py-1.5 text-xs text-dim lg:flex">
          <span className="text-lime">●</span>
          <span className="font-semibold text-ink">{pcChipLabel(pc)}</span>
          <Link to="/pc-builder" className="font-semibold text-accent hover:text-white">
            Change PC
          </Link>
        </span>
        <Link
          to="/pc-builder"
          className="notch-sm ml-auto shrink-0 bg-accent px-4 py-2 text-sm font-semibold text-night hover:bg-cyan-300 lg:hidden"
        >
          Change PC
        </Link>
      </div>
      <nav className="nav-scroll overflow-x-auto border-t border-line/60">
        <div className="mx-auto flex max-w-7xl items-center gap-1 whitespace-nowrap px-4 py-1.5 text-sm">
          {LINKS.map((l) => (
            <NavLink
              key={l.label}
              to={l.to}
              end={l.to === '/'}
              className={({ isActive }) =>
                `rounded-md px-3 py-2 transition ${
                  isActive ? 'bg-panel2 text-white' : 'text-dim hover:bg-panel2/60 hover:text-white'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </header>
  )
}
