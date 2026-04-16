// components/TagCloud.jsx
// Renders image labels as coloured pill tags.
// Tag colour shifts from indigo (high confidence) → slate (low confidence).

"use client"

/**
 * @param {{ labels: Array<{description: string, score: number}> }} props
 */
export default function TagCloud({ labels }) {
  if (!labels || labels.length === 0) {
    return (
      <div className="text-slate-400 text-sm italic py-2">
        No labels detected.
      </div>
    )
  }

  // Map a 0–1 score to one of three Tailwind colour schemes
  function getTagStyle(score) {
    if (score >= 0.85)
      return "bg-indigo-600/20 text-indigo-300 border-indigo-500/40 hover:bg-indigo-600/35"
    if (score >= 0.65)
      return "bg-violet-600/20 text-violet-300 border-violet-500/40 hover:bg-violet-600/35"
    if (score >= 0.45)
      return "bg-sky-600/20 text-sky-300 border-sky-500/40 hover:bg-sky-600/35"
    return "bg-slate-700/50 text-slate-400 border-slate-600/40 hover:bg-slate-700"
  }

  return (
    <div className="flex flex-wrap gap-2">
      {labels.map((label, index) => (
        <span
          key={index}
          title={`Confidence: ${Math.round(label.score * 100)}%`}
          className={[
            "inline-flex items-center gap-1.5 px-3 py-1 rounded-full",
            "text-sm font-medium border cursor-default",
            "transition-colors duration-150 fade-in-up",
            getTagStyle(label.score),
          ].join(" ")}
          style={{
            animationDelay: `${index * 40}ms`,
            animationFillMode: "both",
          }}
        >
          {label.description}
          {/* Tiny confidence dot */}
          <span className="text-xs opacity-60">
            {Math.round(label.score * 100)}%
          </span>
        </span>
      ))}
    </div>
  )
}
