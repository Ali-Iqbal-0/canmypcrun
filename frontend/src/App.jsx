import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import Home from './pages/Home.jsx'
import Games from './pages/Games.jsx'
import GameDetail from './pages/GameDetail.jsx'
import Analyzer from './pages/Analyzer.jsx'
import FpsCalculator from './pages/FpsCalculator.jsx'
import PcBuilder from './pages/PcBuilder.jsx'
import Recommendations from './pages/Recommendations.jsx'
import Hardware from './pages/Hardware.jsx'
import About from './pages/About.jsx'
import Compare from './pages/Compare.jsx'
import { GuidesHub, GuideDetail } from './pages/Guides.jsx'
import LowEnd from './pages/LowEnd.jsx'
import Legal from './pages/Legal.jsx'
import Account from './pages/Account.jsx'
import Admin from './pages/Admin.jsx'

const FOOTER_GROUPS = [
  {
    heading: 'Tools',
    links: [
      { to: '/analyzer', label: 'Can My PC Run It?' },
      { to: '/fps-calculator', label: 'FPS Calculator' },
      { to: '/compare', label: 'Compare & Bottleneck' },
      { to: '/pc-builder', label: 'PC Builder' },
      { to: '/games', label: 'Game Database' },
    ],
  },
  {
    heading: 'Discover',
    links: [
      { to: '/recommendations', label: 'Recommendations' },
      { to: '/hardware', label: 'Hardware' },
      { to: '/guides', label: 'Guides & Best PCs' },
      { to: '/low-end-pcs', label: 'Low-End PCs' },
      { to: '/account', label: 'My Account' },
    ],
  },
  {
    heading: 'Company',
    links: [
      { to: '/about', label: 'About' },
      { to: '/privacy', label: 'Privacy' },
      { to: '/terms', label: 'Terms' },
      { to: '/disclaimer', label: 'Disclaimer' },
      { to: '/contact', label: 'Contact' },
    ],
  },
]

function Footer() {
  return (
    <footer className="mt-16 border-t border-line bg-panel/60">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="font-display text-lg font-bold text-ink">CanMyPCRun</p>
          <p className="mt-2 text-sm text-dim">
            Can my PC run it? Check game compatibility &amp; FPS — free, no download.
          </p>
        </div>
        {FOOTER_GROUPS.map((group) => (
          <nav key={group.heading} aria-label={group.heading}>
            <p className="text-sm font-bold uppercase tracking-widest text-accent">{group.heading}</p>
            <ul className="mt-3 space-y-2 text-sm">
              {group.links.map((l) => (
                <li key={l.to + l.label}>
                  <Link to={l.to} className="text-dim hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <p className="border-t border-line px-4 py-4 text-center text-xs text-dim">
        FPS figures are modelled estimates, not benchmarks. Requirements are the publishers’ own, via Steam.
      </p>
    </footer>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-screen flex-col bg-night text-ink">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/games" element={<Games />} />
            {/* Old GTA slug (pre-42-game catalog) now redirects to the canonical Steam slug. */}
            <Route path="/game/gta-5-pc-requirements" element={<Navigate to="/game/grand-theft-auto-v-legacy-pc-requirements" replace />} />
            <Route path="/game/:slug" element={<GameDetail />} />
            <Route path="/analyzer" element={<Analyzer />} />
            <Route path="/fps-calculator" element={<FpsCalculator />} />
            <Route path="/pc-builder" element={<PcBuilder />} />
            <Route path="/recommendations" element={<Recommendations />} />
            <Route path="/hardware" element={<Hardware />} />
            <Route path="/about" element={<About />} />
            <Route path="/compare" element={<Compare />} />
            <Route path="/compare/:slug" element={<Compare />} />
            <Route path="/guides" element={<GuidesHub />} />
            <Route path="/guides/:slug" element={<GuideDetail />} />
            <Route path="/low-end-pcs" element={<LowEnd />} />
            <Route path="/privacy" element={<Legal section="privacy" />} />
            <Route path="/terms" element={<Legal section="terms" />} />
            <Route path="/disclaimer" element={<Legal section="disclaimer" />} />
            <Route path="/contact" element={<Legal section="contact" />} />
            <Route path="/account" element={<Account />} />
            <Route path="/admin" element={<Admin />} />
            <Route
              path="*"
              element={
                <div className="mx-auto max-w-7xl px-4 py-16 text-center">
                  <h1 className="text-2xl font-bold text-white">Page not found</h1>
                  <Link to="/" className="mt-4 inline-block font-semibold text-accent">Back to home →</Link>
                </div>
              }
            />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  )
}
