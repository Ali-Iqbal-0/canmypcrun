import { Link, useParams } from 'react-router-dom'

// Legal pages — plain-language, no legal advice. Contact is a mailto link;
// there is no contact-form backend yet (free tier), so messages open the
// visitor's own email app.
const SECTIONS = {
  privacy: {
    title: 'Privacy Policy',
    body: [
      'CanMyPCRun does not collect, store or sell personal data. There is no server-side account system yet: PC configurations you save are stored only in your own browser (localStorage), and hardware choices you enter in the analyzer are processed in your browser and are not sent to us.',
      'If you use the optional local account profile, your display name and email are stored only in your browser. We do not see them.',
      'When Google AdSense is enabled in future, Google may use cookies to serve ads. That will be disclosed here before any ad is served, with a link to opt out. No advertising cookies are set today.',
      'We use no third-party analytics that identifies you. If that changes, this page will be updated first.',
    ],
  },
  terms: {
    title: 'Terms and Conditions',
    body: [
      'CanMyPCRun is a free informational service, provided “as is” without warranties of any kind. Compatibility scores and FPS figures are guides based on publishers’ official system requirements and a documented heuristic model — they are not a guarantee that a game will run on your PC.',
      'Game titles, system requirements, logos and trademarks belong to their respective publishers. Requirements data is the publishers’ official specification.',
      'You may use the site for personal, non-commercial purposes. Do not scrape the site aggressively or attempt to disrupt the service.',
      'We may change these terms as features are added. The current version on this page is the one that applies.',
    ],
  },
  disclaimer: {
    title: 'Disclaimer',
    body: [
      'All FPS numbers on this site are estimates labelled “Estimated — Low confidence”. They are not benchmarks: no real benchmark data is seeded, stored or displayed unless a row is explicitly marked as a verified benchmark with a named source.',
      'Actual performance depends on drivers, background software, in-game settings, resolution, thermals, and the specific scene being rendered. A high compatibility score does not guarantee flawless performance.',
      'Hardware tier scores are a relative 0–100 scale for comparison inside this site; they are not manufacturer ratings.',
      'Prices and price classes in guides are target budget classes, not live store prices. Check the retailer before buying.',
    ],
  },
  contact: {
    title: 'Contact Us',
    body: [
      'Questions, corrections to a game’s requirements, or a benchmark you can document with a source? Email us — your email app will open with a pre-filled message.',
      'For requirement corrections, please include the game, the requirement you believe is wrong, and a link to the publisher’s official page. Corrections are checked before they are published.',
      'For benchmark submissions, include the game, GPU, CPU, RAM, resolution, settings and the average FPS you measured, plus where it was measured (tool used). Unverified submissions are labelled as such and are never used by the FPS estimator.',
    ],
  },
}

export default function Legal({ section: propSection }) {
  const { section } = useParams()
  const wanted = propSection || section
  const key = SECTIONS[wanted] ? wanted : 'privacy'
  const page = SECTIONS[key]

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <nav className="flex flex-wrap gap-2">
        {Object.entries(SECTIONS).map(([k, v]) => (
          <Link key={k} to={`/${k}`} className={`rounded-full border px-4 py-2 text-sm font-semibold ${k === key ? 'border-green-500 bg-green-500/15 text-green-300' : 'border-slate-700 text-slate-300 hover:bg-slate-800'}`}>
            {v.title}
          </Link>
        ))}
      </nav>
      <h1 className="mt-8 text-3xl font-extrabold text-white">{page.title}</h1>
      <p className="mt-1 text-sm text-slate-500">Last updated: 23 December 2026 · CanMyPCRun</p>
      {page.body.map((p, i) => (
        <p key={i} className="mt-4 leading-relaxed text-slate-300">{p}</p>
      ))}
      {key === 'contact' && (
        <a href="mailto:contact@canmypcrun.com?subject=CanMyPCRun%20—%20question%20or%20correction" className="mt-6 inline-block rounded-lg bg-green-500 px-6 py-3 font-semibold text-[#052e16] hover:bg-green-400">
          Email us →
        </a>
      )}
      <p className="mt-8 text-sm text-slate-500">
        <Link to="/about" className="font-semibold text-green-400">About CanMyPCRun →</Link>
      </p>
    </div>
  )
}
