// AdSense / affiliate placeholder slot.
// NOT a real ad: nothing is loaded, tracked or paid for. When the site is
// approved for Google AdSense, replace this component's inner content with
// the AdSense <ins> snippet for the given slot; when an affiliate programme
// (e.g. Amazon Associates) is joined, replace the placeholder link with the
// real affiliate URL and keep the "Affiliate link" disclosure label.
// Until then the slot is visibly labelled so nobody mistakes it for content.

export default function AdSlot({ slot = 'leaderboard', label = 'Advertisement' }) {
  return (
    <div className="my-8 rounded-xl border border-dashed border-slate-700 bg-slate-900/40 px-4 py-6 text-center">
      {/* AdSense placeholder — paste your AdSense <ins> code here after approval. No ad is served yet. */}
      <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">{label}</p>
      <p className="mt-1 text-sm text-slate-500">
        Ad slot: {slot} — reserved for Google AdSense. No ad is shown until AdSense is approved and the code is pasted here.
      </p>
    </div>
  )
}

// Placeholder for a single affiliate link. Renders as plain text until a
// real affiliate URL is supplied — no fake "buy" link is ever shown.
export function AffiliatePlaceholder({ product }) {
  return (
    <span className="text-sm text-slate-500">
      Affiliate link for {product} — not live yet. Join an affiliate programme
      (e.g. Amazon Associates) and replace this placeholder with your real link.
    </span>
  )
}
