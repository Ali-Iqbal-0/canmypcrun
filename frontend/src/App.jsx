import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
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

function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-800 bg-slate-950/60">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-8">
        <div>
          <p className="font-bold text-white">CanMyPCRun</p>
          <p className="mt-1 text-sm text-slate-500">
            Can my PC run it? Check game compatibility &amp; FPS — free, no download.
          </p>
        </div>
        <nav className="flex flex-wrap gap-5 text-sm">
          <Link to="/about" className="text-slate-300 hover:text-white">About</Link>
          <Link to="/privacy" className="text-slate-300 hover:text-white">Privacy</Link>
          <Link to="/terms" className="text-slate-300 hover:text-white">Terms</Link>
          <Link to="/disclaimer" className="text-slate-300 hover:text-white">Disclaimer</Link>
          <Link to="/contact" className="text-slate-300 hover:text-white">Contact</Link>
          <Link to="/games" className="text-slate-300 hover:text-white">Games</Link>
          <Link to="/analyzer" className="text-slate-300 hover:text-white">PC Analyzer</Link>
          <Link to="/compare" className="text-slate-300 hover:text-white">Compare</Link>
          <Link to="/guides" className="text-slate-300 hover:text-white">Guides</Link>
          <Link to="/low-end-pcs" className="text-slate-300 hover:text-white">Low-End PCs</Link>
          <Link to="/account" className="text-slate-300 hover:text-white">My Account</Link>
        </nav>
      </div>
      <p className="border-t border-slate-800 px-4 py-4 text-center text-xs text-slate-600">
        FPS figures are estimates, not benchmarks. Game titles and requirements belong to their respective publishers.
      </p>
    </footer>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-screen flex-col bg-[#0a0f1e] text-slate-100">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/games" element={<Games />} />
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
                  <Link to="/" className="mt-4 inline-block font-semibold text-green-400">Back to home →</Link>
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
