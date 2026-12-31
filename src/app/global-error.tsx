'use client'

import { useEffect } from 'react'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Global error:', error)
  }, [error])

  return (
    <html lang="en">
      <body className="min-h-screen bg-[#0a1628] flex items-center justify-center px-4">
        <div className="max-w-md text-center">
          <span className="material-symbols-outlined text-[64px] text-[#D4A853] mb-4 block">error</span>
          <h1 className="text-2xl font-bold text-white mb-2">Something went wrong</h1>
          <p className="text-white/60 mb-6">
            An unexpected error occurred. Please try again.
          </p>
          <button
            onClick={reset}
            className="rounded-xl bg-[#D4A853] px-6 py-3 text-sm font-bold text-[#0a1628] shadow-lg hover:brightness-110 transition-all"
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  )
}
