'use client'

import { useSavedUniversities } from '@/lib/useSavedUniversities'

interface SaveButtonProps {
  id: string
  variant?: 'icon' | 'pill'
  className?: string
}

export default function SaveButton({ id, variant = 'pill', className = '' }: SaveButtonProps) {
  const { isSaved, toggle } = useSavedUniversities()
  const saved = isSaved(id)

  if (variant === 'icon') {
    return (
      <button
        onClick={() => toggle(id)}
        aria-pressed={saved}
        aria-label={saved ? 'Remove from saved' : 'Save university'}
        title={saved ? 'Remove from saved' : 'Save university'}
        className={className}
      >
        <span
          className="material-symbols-outlined text-[22px]"
          style={{ fontVariationSettings: saved ? "'FILL' 1, 'wght' 400" : undefined }}
        >
          {saved ? 'bookmark' : 'bookmark_border'}
        </span>
      </button>
    )
  }

  return (
    <button
      onClick={() => toggle(id)}
      aria-pressed={saved}
      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-all duration-300 active:scale-95 ${
        saved
          ? 'border-primary bg-primary/10 text-primary'
          : 'border-outline-variant text-on-surface-variant hover:border-primary hover:text-primary'
      }`}
    >
      <span
        className="material-symbols-outlined text-[16px]"
        style={{ fontVariationSettings: saved ? "'FILL' 1, 'wght' 400" : undefined }}
      >
        {saved ? 'bookmark' : 'bookmark_border'}
      </span>
      {saved ? 'Saved' : 'Save'}
    </button>
  )
}
