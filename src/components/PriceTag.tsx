'use client'

import { useTranslations } from 'next-intl'

interface PriceTagProps {
  usd: number
  localLabel: string
}

export default function PriceTag({ usd, localLabel }: PriceTagProps) {
  const t = useTranslations('Ui.common')
  return (
    <div className="inline-flex items-center gap-2 rounded-lg bg-primary/5 px-3 py-1.5 ring-1 ring-primary/10">
      <span className="material-symbols-outlined text-[18px] text-accent">payments</span>
      <span className="text-sm font-bold text-primary">
        ${usd.toLocaleString()}/yr
      </span>
      <span className="text-xs text-on-surface-variant">· {localLabel}</span>
      <span className="text-[10px] font-medium uppercase tracking-wide text-on-surface-variant/80">{t('indicative')}</span>
    </div>
  )
}
