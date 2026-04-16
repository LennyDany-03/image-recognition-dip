// components/ImageUploader.jsx
// Drag-and-drop / click-to-upload component with image preview.
// Must be a Client Component because it uses browser events and state.

"use client"

import { useState, useRef, useCallback } from "react"

/**
 * @param {{ onImageSelect: (file: File) => void }} props
 */
export default function ImageUploader({ onImageSelect }) {
  const [preview, setPreview]   = useState(null)   // data-URL for <img>
  const [fileInfo, setFileInfo] = useState(null)   // { name, size }
  const [isDragging, setIsDragging] = useState(false)
  const inputRef = useRef(null)

  // ── Helpers ────────────────────────────────────────────────────────────────

  function formatBytes(bytes) {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  const handleFile = useCallback(
    (file) => {
      if (!file || !file.type.startsWith("image/")) return

      setFileInfo({ name: file.name, size: formatBytes(file.size) })

      // Generate a local preview URL
      const reader = new FileReader()
      reader.onload = (e) => setPreview(e.target.result)
      reader.readAsDataURL(file)

      // Lift the file up to the parent (page.jsx)
      onImageSelect(file)
    },
    [onImageSelect]
  )

  // ── Clear / reset ──────────────────────────────────────────────────────────

  function handleClear() {
    setPreview(null)
    setFileInfo(null)
    if (inputRef.current) inputRef.current.value = ""
    onImageSelect(null)
  }

  // ── Drag events ────────────────────────────────────────────────────────────

  function handleDragOver(e) {
    e.preventDefault()
    setIsDragging(true)
  }

  function handleDragLeave(e) {
    e.preventDefault()
    setIsDragging(false)
  }

  function handleDrop(e) {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]
    handleFile(file)
  }

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div className="w-full">
      {!preview ? (
        /* ── Drop zone ──────────────────────────────────────────────────── */
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={[
            "relative flex flex-col items-center justify-center gap-4",
            "w-full min-h-56 rounded-2xl border-2 border-dashed cursor-pointer",
            "transition-all duration-200 select-none",
            isDragging
              ? "border-indigo-400 bg-indigo-950/30 scale-[1.01]"
              : "border-slate-600 bg-slate-900/50 hover:border-indigo-500 hover:bg-slate-900",
          ].join(" ")}
        >
          {/* Upload icon */}
          <div className="flex items-center justify-center w-16 h-16 rounded-full bg-slate-800">
            <svg
              className="w-8 h-8 text-indigo-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
              />
            </svg>
          </div>

          <div className="text-center px-4">
            <p className="text-slate-200 font-medium">
              {isDragging ? "Drop it here!" : "Drag & drop an image"}
            </p>
            <p className="text-slate-400 text-sm mt-1">
              or <span className="text-indigo-400 underline">click to browse</span>
            </p>
            <p className="text-slate-500 text-xs mt-2">
              PNG, JPG, WEBP, GIF — max 10 MB
            </p>
          </div>

          {/* Hidden file input */}
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
        </div>
      ) : (
        /* ── Preview ────────────────────────────────────────────────────── */
        <div className="relative w-full rounded-2xl overflow-hidden bg-slate-900 border border-slate-700">
          {/* Image */}
          <img
            src={preview}
            alt="Preview"
            className="w-full max-h-80 object-contain"
          />

          {/* File info bar */}
          <div className="flex items-center justify-between px-4 py-3 bg-slate-800/80 backdrop-blur-sm border-t border-slate-700">
            <div className="flex items-center gap-2 min-w-0">
              {/* Image thumbnail icon */}
              <svg
                className="w-4 h-4 text-indigo-400 shrink-0"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M1 5.25A2.25 2.25 0 013.25 3h13.5A2.25 2.25 0 0119 5.25v9.5A2.25 2.25 0 0116.75 17H3.25A2.25 2.25 0 011 14.75v-9.5zm1.5 5.81v3.69c0 .414.336.75.75.75h13.5a.75.75 0 00.75-.75v-2.69l-2.22-2.219a.75.75 0 00-1.06 0l-1.91 1.909-.48-.48a.75.75 0 00-1.06 0L6.22 12.22 2.5 11.06zm0-1.371l.953-.953a.75.75 0 011.06 0l.48.48 1.909-1.91a.75.75 0 011.06 0l2.22 2.22V5.25a.75.75 0 00-.75-.75H3.25a.75.75 0 00-.75.75v4.44z"
                  clipRule="evenodd"
                />
              </svg>
              <span className="text-slate-200 text-sm font-medium truncate">
                {fileInfo?.name}
              </span>
              <span className="text-slate-400 text-xs shrink-0">
                ({fileInfo?.size})
              </span>
            </div>

            {/* Clear button */}
            <button
              type="button"
              onClick={handleClear}
              className="flex items-center gap-1 text-slate-400 hover:text-red-400 text-sm transition-colors shrink-0 ml-4"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
              Clear
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
