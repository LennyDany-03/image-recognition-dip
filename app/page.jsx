// app/page.jsx
// Main page — holds all state and orchestrates the full analysis flow.
// Must be a Client Component because it uses React hooks.

"use client"

import { useState, useCallback } from "react"
import ImageUploader from "@/components/ImageUploader"
import ResultCard    from "@/components/ResultCard"
import ObjectList    from "@/components/ObjectList"
import TagCloud      from "@/components/TagCloud"

// ── Helpers ────────────────────────────────────────────────────────────────

/**
 * Read a File and return its raw base64 content (no data-URI prefix).
 * The route.js handler only needs the base64 string.
 */
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload  = () => {
      // result is like: "data:image/jpeg;base64,<base64>"
      // We strip the prefix and keep only the base64 part.
      const base64 = reader.result.split(",")[1]
      resolve(base64)
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

/**
 * Fetch /public/sample.jpg and return it as a File object.
 */
async function fetchSampleFile() {
  const response = await fetch("/sample.jpg")
  const blob     = await response.blob()
  return new File([blob], "sample.jpg", { type: blob.type || "image/jpeg" })
}

// ── Component ──────────────────────────────────────────────────────────────

export default function Home() {
  const [selectedFile, setSelectedFile] = useState(null)
  const [results,      setResults]      = useState(null)
  const [loading,      setLoading]      = useState(false)
  const [error,        setError]        = useState(null)

  // ── Image selection ────────────────────────────────────────────────────

  const handleImageSelect = useCallback((file) => {
    setSelectedFile(file)
    setResults(null)
    setError(null)
  }, [])

  // ── Sample image ───────────────────────────────────────────────────────

  async function handleSample() {
    setError(null)
    setResults(null)
    try {
      const file = await fetchSampleFile()
      // Feed the file into the uploader's parent state
      setSelectedFile(file)
      // Also trigger analysis immediately
      await runAnalysis(file)
    } catch {
      setError("Could not load sample image. Make sure /public/sample.jpg exists.")
    }
  }

  // ── Analysis ───────────────────────────────────────────────────────────

  async function runAnalysis(file) {
    const target = file ?? selectedFile
    if (!target) {
      setError("Please select an image first.")
      return
    }

    setLoading(true)
    setError(null)
    setResults(null)

    try {
      // 1. Convert the file to raw base64
      const base64Image = await fileToBase64(target)

      // 2. POST to our server-side route
      const response = await fetch("/api/analyse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ base64Image }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Analysis request failed.")
      }

      setResults(data)
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  // ── Render ─────────────────────────────────────────────────────────────

  return (
    <main className="min-h-screen bg-gray-950 text-slate-100">
      {/* ── Hero header ───────────────────────────────────────────────── */}
      <header className="border-b border-slate-800 bg-slate-900/60 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-3">
          {/* Brain icon */}
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shrink-0">
            <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.255 0 2.443.29 3.5.804v-10A7.968 7.968 0 0014.5 4c-1.255 0-2.443.29-3.5.804V12a1 1 0 11-2 0V4.804z" />
            </svg>
          </div>
          <div>
            <h1 className="text-lg font-bold text-white leading-tight">
              Image Recognition
            </h1>
            <p className="text-xs text-slate-400">Powered by Google Cloud Vision</p>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-10 space-y-8">
        {/* ── Upload card ─────────────────────────────────────────────── */}
        <section className="rounded-2xl border border-slate-700 bg-slate-900 p-6 space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h2 className="text-base font-semibold text-slate-100">
              Upload an Image
            </h2>
            {/* Sample image button */}
            <button
              type="button"
              onClick={handleSample}
              disabled={loading}
              className="flex items-center gap-1.5 text-sm text-indigo-400 hover:text-indigo-300
                         border border-indigo-500/40 hover:border-indigo-400 rounded-lg px-3 py-1.5
                         transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Try a sample image
            </button>
          </div>

          <ImageUploader onImageSelect={handleImageSelect} />

          {/* Analyse button */}
          <button
            type="button"
            onClick={() => runAnalysis()}
            disabled={!selectedFile || loading}
            className={[
              "w-full py-3 rounded-xl font-semibold text-sm transition-all duration-200",
              "flex items-center justify-center gap-2",
              selectedFile && !loading
                ? "bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-900/40"
                : "bg-slate-800 text-slate-500 cursor-not-allowed",
            ].join(" ")}
          >
            {loading ? (
              <>
                {/* Spinner */}
                <svg
                  className="spinner w-4 h-4 text-indigo-300"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12" cy="12" r="10"
                    stroke="currentColor" strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                Analysing…
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                Analyse Image
              </>
            )}
          </button>
        </section>

        {/* ── Error state ──────────────────────────────────────────────── */}
        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-rose-500/40
                          bg-rose-950/30 px-4 py-3 text-rose-300 text-sm fade-in-up">
            <svg className="w-5 h-5 shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd"
                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                    clipRule="evenodd" />
            </svg>
            <span>{error}</span>
          </div>
        )}

        {/* ── Results ──────────────────────────────────────────────────── */}
        {results && (
          <div className="space-y-6">
            {/* Summary + colours + text */}
            <div>
              <SectionTitle>Overview</SectionTitle>
              <ResultCard
                summary={results.summary}
                detectedText={results.detectedText}
                colors={results.colors}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Detected objects */}
              <div className="rounded-2xl border border-slate-700 bg-slate-900 p-5">
                <SectionTitle>Detected Objects</SectionTitle>
                <ObjectList objects={results.objects} />
              </div>

              {/* Labels / tags */}
              <div className="rounded-2xl border border-slate-700 bg-slate-900 p-5">
                <SectionTitle>Labels</SectionTitle>
                <TagCloud labels={results.labels} />
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}

// ── Small helper component ─────────────────────────────────────────────────

function SectionTitle({ children }) {
  return (
    <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-3">
      {children}
    </h2>
  )
}
