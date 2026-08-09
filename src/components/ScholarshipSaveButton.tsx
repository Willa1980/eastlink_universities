'use client'

import { useSavedScholarships } from '@/lib/useSavedScholarships'

interface ScholarshipSaveButtonProps {
  id: string
  className?: string
}

export default function ScholarshipSaveButton({ id, className = '' }: ScholarshipSaveButtonProps) {
  const { isSaved, toggle } = useSavedScholarships()
  const saved = isSaved(id)

  return (
    <button
      onClick={() => toggle(id)}
      aria-pressed={saved}
      aria-label={saved ? 'Remove from saved scholarships' : 'Save scholarship'}
      title={saved ? 'Remove from saved scholarships' : 'Save scholarship'}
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
