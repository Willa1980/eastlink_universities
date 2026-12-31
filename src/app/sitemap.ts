import type { MetadataRoute } from 'next'
import { universities, countries } from '@/data/universities'
import { events } from '@/data/events'
import { scholarships } from '@/data/scholarships'
import { visaCountries } from '@/data/visa'
import { accommodations } from '@/data/accommodations'
import { news } from '@/data/news'
import { routing } from '@/i18n/routing'

export default function sitemap(): MetadataRoute.Sitemap {
  const base = 'https://eastafricanuniversities.education'
  const locales = routing.locales as readonly string[]

  function withLocale(path: string, locale: string): string {
    return `${base}/${locale}${path}`
  }

  const staticPaths = [
    '',
    '/discover',
    '/compare',
    '/admissions',
    '/checker',
    '/apply',
    '/scholarships',
    '/accommodations',
    '/payments',
    '/visa',
    '/visa/scan',
    '/passport',
    '/prepare',
    '/safety',
    '/events',
    '/news',
    '/chat',
    '/id',
    '/settings',
    '/about',
    '/faq',
    '/contact',
    '/dashboard',
    '/messages',
    '/terms',
    '/privacy',
    '/services',
    '/login',
    '/signup',
  ]

  const entries: MetadataRoute.Sitemap = []

  // Generate all static routes for each locale
  for (const locale of locales) {
    for (const path of staticPaths) {
      entries.push({
        url: withLocale(path, locale),
        changeFrequency: path === '' ? 'daily' : 'monthly',
        priority: path === '' ? 1 : path === '/discover' ? 0.9 : 0.5,
      })
    }
  }

  // Dynamic routes for each locale
  for (const locale of locales) {
    for (const c of countries) {
      entries.push({ url: withLocale(`/countries/${c.slug}`, locale), changeFrequency: 'weekly', priority: 0.7 })
    }
    for (const u of universities) {
      entries.push({ url: withLocale(`/university/${u.slug}`, locale), changeFrequency: 'monthly', priority: 0.8, lastModified: new Date() })
    }
    for (const s of scholarships) {
      entries.push({ url: withLocale(`/scholarships/${s.id}`, locale), changeFrequency: 'monthly', priority: 0.6 })
    }
    for (const e of events) {
      entries.push({ url: withLocale(`/events/${e.id}`, locale), changeFrequency: 'weekly', priority: 0.6 })
    }
    for (const n of news) {
      entries.push({ url: withLocale(`/news/${n.id}`, locale), changeFrequency: 'daily', priority: 0.5, lastModified: new Date() })
    }
    for (const v of visaCountries) {
      entries.push({ url: withLocale(`/visa/${v.slug}`, locale), changeFrequency: 'monthly', priority: 0.6 })
    }
    for (const a of accommodations) {
      entries.push({ url: withLocale(`/accommodations/${a.id}`, locale), changeFrequency: 'monthly', priority: 0.6 })
    }
  }

  return entries
}
