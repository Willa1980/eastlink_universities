'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { useLocale } from 'next-intl'
import { usePathname, useRouter } from '@/i18n/navigation'
import { localeNames, type Locale } from '@/i18n/routing'

export default function LanguageSwitcher() {
  const t = useTranslations('LanguageSwitcher')
  const locale = useLocale() as Locale
  const pathname = usePathname()
  const router = useRouter()
  const [open, setOpen] = useState(false)

  const change = (next: Locale) => {
    setOpen(false)
    if (next !== locale) router.replace(pathname, { locale: next })
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className={`flex h-10 items-center gap-1 rounded-full px-3 text-sm font-semibold transition-all duration-300 active:scale-90 ${
          open
            ? 'bg-primary-container text-on-primary shadow-lg'
            : 'bg-surface-container-low text-on-surface-variant hover:bg-primary-container hover:text-on-primary hover:shadow-lg'
        }`}
        aria-label={t('aria')}
        aria-expanded={open}
        title={t('label')}
      >
        <span className="material-symbols-outlined text-[18px]">language</span>
        <span className="hidden text-xs min-[440px]:inline">{locale.toUpperCase()}</span>
      </button>

      {open && (
        <div className="absolute left-1/2 top-full z-50 mt-2 w-48 -translate-x-1/2 animate-scale-in overflow-hidden rounded-2xl border border-outline-variant/50 bg-surface shadow-2xl backdrop-blur-xl">
          <p className="border-b border-outline-variant/20 px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-on-surface-variant/70">
            {t('label')}
          </p>
          <div className="max-h-[60vh] overflow-y-auto p-1.5">
            {Object.entries(localeNames).map(([code, name]) => {
              const active = code === locale
              return (
                <button
                  key={code}
                  onClick={() => change(code as Locale)}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${
                    active
                      ? 'bg-primary/10 font-semibold text-primary'
                      : 'text-on-surface hover:bg-surface-variant'
                  }`}
                >
                  <span>{name}</span>
                  {active && <span className="material-symbols-outlined text-[16px]">check</span>}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
