// components/ResultCard.jsx
// Summary card: shows the AI-generated description, detected text,
// and dominant colour swatches.

"use client"

/**
 * @param {{
 *   summary: string,
 *   detectedText: string,
 *   colors: string[]
 * }} props
 */
export default function ResultCard({ summary, detectedText, colors }) {
  return (
    <div className="rounded-2xl border border-slate-700 bg-slate-900 overflow-hidden fade-in-up">
      {/* ── Summary ──────────────────────────────────────────────────────── */}
      <div className="px-5 py-4 border-b border-slate-700/60">
        <p className="text-xs font-semibold uppercase tracking-widest text-indigo-400 mb-2">
          AI Summary
        </p>
        <p className="text-slate-100 text-base leading-relaxed">{summary}</p>
      </div>

      {/* ── Dominant colours ─────────────────────────────────────────────── */}
      {colors && colors.length > 0 && (
        <div className="px-5 py-4 border-b border-slate-700/60">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-3">
            Dominant Colours
          </p>
          <div className="flex flex-wrap gap-2">
            {colors.map((hex, i) => (
              <div key={i} className="flex items-center gap-2 group">
                {/* Colour swatch */}
                <div
                  className="w-8 h-8 rounded-lg border border-white/10 shadow-sm
                             transition-transform duration-150 group-hover:scale-110"
                  style={{ backgroundColor: hex }}
                  title={hex}
                />
                {/* Hex label */}
                <span className="text-slate-400 text-xs font-mono">{hex}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Detected text ────────────────────────────────────────────────── */}
      {detectedText ? (
        <div className="px-5 py-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-2">
            Detected Text
          </p>
          <pre
            className="whitespace-pre-wrap text-sm text-slate-200 font-mono
                       bg-slate-800 rounded-xl p-3 max-h-40 overflow-y-auto"
          >
            {detectedText}
          </pre>
        </div>
      ) : (
        <div className="px-5 py-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-1">
            Detected Text
          </p>
          <p className="text-slate-500 text-sm italic">No text found in image.</p>
        </div>
      )}
    </div>
  )
}
