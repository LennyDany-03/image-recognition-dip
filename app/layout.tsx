// app/layout.tsx
// Written as plain JSX — TypeScript accepts valid JavaScript in .tsx files.
// Kept as .tsx to avoid a Next.js "duplicate route" conflict with layout.jsx.

import "./globals.css"

export const metadata = {
  title: "Image Recognition DIP",
  description: "AI-powered image analysis using Google Cloud Vision API",
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        {children}
      </body>
    </html>
  )
}
