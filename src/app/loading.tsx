export default function Loading() {
  return (
    <div className="min-h-screen bg-[#0a1628] flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#D4A853]/30 border-t-[#D4A853]" />
        <p className="text-sm text-white/60">Loading...</p>
      </div>
    </div>
  )
}
