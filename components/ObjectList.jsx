// components/ObjectList.jsx
// Renders detected objects with animated confidence bars.
// Color-coded: green ≥ 80%, yellow ≥ 50%, red < 50%.

"use client"

/**
 * @param {{ objects: Array<{name: string, confidence: number}> }} props
 */
export default function ObjectList({ objects }) {
  if (!objects || objects.length === 0) {
    return (
      <div className="text-slate-400 text-sm italic py-2">
        No objects detected.
      </div>
    )
  }

  // Map a confidence score (0–1) to a Tailwind colour class + label
  function getConfidenceStyle(score) {
    if (score >= 0.8)
      return {
        bar: "bg-emerald-500",
        text: "text-emerald-400",
        badge: "bg-emerald-950 text-emerald-300 border-emerald-800",
      }
    if (score >= 0.5)
      return {
        bar: "bg-amber-500",
        text: "text-amber-400",
        badge: "bg-amber-950 text-amber-300 border-amber-800",
      }
    return {
      bar: "bg-rose-500",
      text: "text-rose-400",
      badge: "bg-rose-950 text-rose-300 border-rose-800",
    }
  }

  return (
    <ul className="space-y-3">
      {objects.map((obj, index) => {
        const pct = Math.round(obj.confidence * 100)
        const style = getConfidenceStyle(obj.confidence)

        return (
          <li
            key={index}
            className="fade-in-up"
            style={{ animationDelay: `${index * 60}ms`, animationFillMode: "both" }}
          >
            {/* Label row */}
            <div className="flex items-center justify-between mb-1">
              <span className="text-slate-200 text-sm font-medium capitalize">
                {obj.name}
              </span>
              {/* Confidence badge */}
              <span
                className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${style.badge}`}
              >
                {pct}%
              </span>
            </div>

            {/* Animated confidence bar */}
            <div className="w-full h-2 rounded-full bg-slate-700 overflow-hidden">
              <div
                className={`h-full rounded-full confidence-bar ${style.bar}`}
                style={{
                  "--bar-width": `${pct}%`,
                  animationDelay: `${index * 60 + 100}ms`,
                }}
              />
            </div>
          </li>
        )
      })}
    </ul>
  )
}
