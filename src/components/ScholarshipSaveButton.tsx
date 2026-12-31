'use client'

import { useTranslations } from 'next-intl'
import { useSavedScholarships } from '@/lib/useSavedScholarships'

interface ScholarshipSaveButtonProps {
  id: string
  className?: string
}

export default function ScholarshipSaveButton({ id, className = '' }: ScholarshipSaveButtonProps) {
  const t = useTranslations('Ui.aria')
  const { isSaved, toggle } = useSavedScholarships()
  const saved = isSaved(id)

  return (
    <button
      onClick={() => toggle(id)}
      aria-pressed={saved}
      aria-label={saved ? t('removeSave') : t('save')}
      title={saved ? t('removeSave') : t('save')}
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
