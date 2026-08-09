import type { MetadataRoute } from 'next'
import { universities, countries } from '@/data/universities'
import { events } from '@/data/events'
import { scholarships } from '@/data/scholarships'
import { visaCountries } from '@/data/visa'
import { accommodations } from '@/data/accommodations'
import { news } from '@/data/news'

export default function sitemap(): MetadataRoute.Sitemap {
  const base = 'https://eastlink.education'

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: base, changeFrequency: 'daily', priority: 1 },
    { url: `${base}/discover`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${base}/compare`, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${base}/admissions`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/checker`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/apply`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/scholarships`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${base}/accommodations`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${base}/payments`, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${base}/visa`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${base}/passport`, changeFrequency: 'weekly', priority: 0.6 },
    { url: `${base}/prepare`, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${base}/safety`, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${base}/events`, changeFrequency: 'weekly', priority: 0.6 },
    { url: `${base}/news`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${base}/chat`, changeFrequency: 'weekly', priority: 0.5 },
    { url: `${base}/id`, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${base}/settings`, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${base}/about`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${base}/faq`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${base}/contact`, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${base}/dashboard`, changeFrequency: 'monthly', priority: 0.3 },
    { url: `${base}/messages`, changeFrequency: 'monthly', priority: 0.3 },
    { url: `${base}/terms`, changeFrequency: 'yearly', priority: 0.2 },
    { url: `${base}/privacy`, changeFrequency: 'yearly', priority: 0.2 },
    { url: `${base}/services`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${base}/login`, changeFrequency: 'yearly', priority: 0.2 },
    { url: `${base}/signup`, changeFrequency: 'yearly', priority: 0.2 },
  ]

  const countryRoutes: MetadataRoute.Sitemap = countries.map((c) => ({
    url: `${base}/countries/${c.slug}`,
    changeFrequency: 'weekly',
    priority: 0.7,
  }))

  const universityRoutes: MetadataRoute.Sitemap = universities.map((u) => ({
    url: `${base}/university/${u.slug}`,
    changeFrequency: 'monthly',
    priority: 0.8,
    lastModified: new Date(),
  }))

  const scholarshipRoutes: MetadataRoute.Sitemap = scholarships.map((s) => ({
    url: `${base}/scholarships/${s.id}`,
    changeFrequency: 'monthly',
    priority: 0.6,
  }))

  const eventRoutes: MetadataRoute.Sitemap = events.map((e) => ({
    url: `${base}/events/${e.id}`,
    changeFrequency: 'weekly',
    priority: 0.6,
  }))

  const newsRoutes: MetadataRoute.Sitemap = news.map((n) => ({
    url: `${base}/news/${n.id}`,
    changeFrequency: 'daily',
    priority: 0.5,
    lastModified: new Date(),
  }))

  const visaRoutes: MetadataRoute.Sitemap = visaCountries.map((v) => ({
    url: `${base}/visa/${v.slug}`,
    changeFrequency: 'monthly',
    priority: 0.6,
  }))

  const accommodationRoutes: MetadataRoute.Sitemap = accommodations.map((a) => ({
    url: `${base}/accommodations/${a.id}`,
    changeFrequency: 'monthly',
    priority: 0.6,
  }))

  return [
    ...staticRoutes,
    ...countryRoutes,
    ...universityRoutes,
    ...scholarshipRoutes,
    ...eventRoutes,
    ...newsRoutes,
    ...visaRoutes,
    ...accommodationRoutes,
  ]
}
