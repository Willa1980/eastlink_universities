import { defineRouting } from 'next-intl/routing'

export const locales = ['en', 'sw', 'fr', 'rw', 'lg', 'ar'] as const
export type Locale = (typeof locales)[number]

export const routing = defineRouting({
  locales,
  defaultLocale: 'en',
  localePrefix: 'as-needed',
})

export const localeNames: Record<Locale, string> = {
  en: 'English',
  sw: 'Swahili',
  fr: 'Français',
  rw: 'Kinyarwanda',
  lg: 'Luganda',
  ar: 'العربية',
}
