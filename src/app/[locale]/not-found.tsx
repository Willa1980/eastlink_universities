import Link from 'next/link'

export default function LocaleNotFound() {
  return (
    <div className="min-h-screen bg-[#0a1628] flex items-center justify-center px-4">
      <div className="max-w-md text-center">
        <span className="material-symbols-outlined text-[64px] text-[#D4A853] mb-4 block">search_off</span>
        <h1 className="text-2xl font-bold text-white mb-2">Page not found</h1>
        <p className="text-white/60 mb-6">
          The page you are looking for does not exist or has been moved.
        </p>
        <Link
          href="/en"
          className="inline-block rounded-xl bg-[#D4A853] px-6 py-3 text-sm font-bold text-[#0a1628] shadow-lg hover:brightness-110 transition-all"
        >
          Go home
        </Link>
      </div>
    </div>
  )
}
