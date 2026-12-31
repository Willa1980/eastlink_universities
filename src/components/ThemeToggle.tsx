'use client'

import { useTranslations } from 'next-intl'
import { useAppSettings } from '@/lib/useAppSettings'

export default function ThemeToggle() {
  const t = useTranslations('Ui.aria')
  const { dark, update } = useAppSettings()

  return (
    <button
      onClick={() => update({ theme: dark ? 'light' : 'dark' })}
      className="flex h-10 w-10 items-center justify-center rounded-full bg-surface-container-low text-on-surface-variant transition-all duration-300 hover:bg-primary-container hover:text-on-primary hover:shadow-lg active:scale-90"
      aria-label={dark ? t('toggleThemeLight') : t('toggleThemeDark')}
    >
      <span className="material-symbols-outlined text-2xl">{dark ? 'light_mode' : 'dark_mode'}</span>
    </button>
  )
}
