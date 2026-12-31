'use client'

import { useState, useMemo } from 'react'
import { Link } from '@/i18n/navigation'
import Layout from '@/components/Layout'
import UniversityCard from '@/components/UniversityCard'
import CountryName from '@/components/CountryName'
import { useTranslations } from 'next-intl'
import { slugToCountry, getUniversitiesByCountry } from '@/data/universities'
import { searchUniversities } from '@/lib/universitySearch'

const countryIcons: Record<string, string> = {
  uganda: 'public',
  kenya: 'star',
  tanzania: 'terrain',
  rwanda: 'flag',
  burundi: 'water_drop',
  'south-sudan': 'explore',
  'dr-congo': 'forest',
  ethiopia: 'temple_buddhist',
  somalia: 'sailing',
}

export default function CountryContent({ slug }: { slug: string }) {
  const t = useTranslations('Country')
  const tc = useTranslations('Countries')
  const [search, setSearch] = useState('')
  const countryName = slugToCountry[slug]
  const localizedName = tc(slug)
  const icon = countryIcons[slug] ?? 'public'
  const description = t(`descriptions.${slug}`)

  const universities = getUniversitiesByCountry(countryName ?? '')

  const topUniversities = useMemo(
    () => [...universities].sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount),
    [universities],
  )

  const filtered = useMemo(() => {
    if (!search.trim()) return universities
    return searchUniversities(search, { pool: universities }).map((r) => r.university)
  }, [search, universities])

  const hasCriteria = search.trim() !== ''

  if (!countryName) {
    return (
      <Layout>
        <div className="flex flex-col items-center gap-4 px-6 py-24 text-center">
          <span className="material-symbols-outlined text-5xl text-on-surface-variant/30">error</span>
          <p className="text-lg font-medium text-on-surface-variant">{t('countryNotFound')}</p>
          <Link href="/discover" className="rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-on-primary">
            {t('browseAll')}
          </Link>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      {/* Hero */}
      <section className="gradient-hero relative overflow-hidden px-6 pb-12 pt-10 text-white">
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute -bottom-8 -left-8 h-40 w-40 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative z-10 flex flex-col gap-3">
          <Link
            href="/discover"
            className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-white/80 backdrop-blur-sm transition-all hover:bg-white/20"
          >
            <span className="material-symbols-outlined text-[16px]">arrow_back</span>
            {t('allUniversities')}
          </Link>
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 text-2xl">
              <span className="material-symbols-outlined text-accent">{icon}</span>
            </span>
            <div>
              <h1 className="text-2xl font-bold tracking-tight md:text-3xl">{localizedName}</h1>
              <p className="text-sm text-white/70">{t('universitiesCount', { count: universities.length })}</p>
            </div>
          </div>
          <p className="max-w-md text-sm text-white/60">{description}</p>
        </div>
      </section>

      {/* Search bar */}
      <div className="px-4 pt-4">
        <div className="relative">
          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">search</span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('searchPlaceholder', { name: localizedName })}
            className="w-full rounded-2xl border border-outline-variant bg-surface py-3.5 pl-11 pr-4 text-sm text-on-surface outline-none transition-all placeholder:text-on-surface-variant/50 focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface"
            >
              close
            </button>
          )}
        </div>
      </div>

      {/* Results */}
      <div className="flex flex-col gap-4 px-4 pb-8">
        {!hasCriteria ? (
          topUniversities.length > 0 ? (
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between pt-2">
                <div>
                  <h2 className="text-lg font-bold text-primary">{t('topUniversitiesTitle', { name: localizedName })}</h2>
                  <p className="text-sm text-on-surface-variant">{t('rankedByRating')}</p>
                </div>
                <span className="material-symbols-outlined text-3xl text-primary-container">school</span>
              </div>

              {/* Quick name list */}
              <div className="overflow-hidden rounded-2xl bg-surface-container-low ring-1 ring-outline-variant/20">
                {topUniversities.slice(0, 10).map((uni, i) => (
                  <Link
                    key={uni.id}
                    href={`/university/${uni.slug}`}
                    className="flex w-full items-center gap-3 border-b border-outline-variant/20 px-4 py-3.5 text-left transition-colors last:border-b-0 hover:bg-surface-variant/50"
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                        i === 0 ? 'bg-accent text-[#0a1628]' : 'bg-primary/10 text-primary-container'
                      }`}
                    >
                      {i + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-bold text-on-surface">{uni.name}</span>
                      <span className="block text-xs text-on-surface-variant">{uni.location.city}, <CountryName country={uni.location.country} /></span>
                    </span>
                    <span className="flex items-center gap-1 text-sm text-on-surface-variant">
                      <span className="material-symbols-outlined text-[16px] text-amber-500" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                      <span className="font-semibold text-on-surface">{uni.rating}</span>
                    </span>
                    <span className="material-symbols-outlined text-[18px] text-on-surface-variant">chevron_right</span>
                  </Link>
                ))}
              </div>

              <div className="grid gap-4 pt-2 sm:grid-cols-2 lg:grid-cols-3">
                {topUniversities.map((uni, i) => (
                  <div key={uni.id} className="animate-fade-in-up" style={{ animationDelay: `${i * 0.08}s` }}>
                    <UniversityCard university={uni} index={i} />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="mt-2 flex flex-col items-center gap-3 rounded-2xl bg-surface-container-low py-16 text-center">
              <span className="material-symbols-outlined text-5xl text-on-surface-variant/30">travel_explore</span>
              <div className="flex flex-col gap-1">
                <p className="text-base font-semibold text-on-surface">{t('noUniversitiesTitle', { name: localizedName })}</p>
                <p className="max-w-sm text-sm text-on-surface-variant">{t('noUniversitiesDesc')}</p>
              </div>
            </div>
          )
        ) : filtered.length > 0 ? (
          <div className="grid gap-4 pt-2 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((uni, i) => (
              <div key={uni.id} className="animate-fade-in-up" style={{ animationDelay: `${i * 0.08}s` }}>
                <UniversityCard university={uni} index={i} />
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-4 flex flex-col items-center gap-3 rounded-2xl bg-surface-container-low py-16 text-center">
            <span className="material-symbols-outlined text-5xl text-on-surface-variant/30">search_off</span>
            <p className="text-base font-medium text-on-surface-variant">
              {search ? t('noResultsFor', { query: search, name: localizedName }) : t('noUniversitiesTitle', { name: localizedName })}
            </p>
            <Link
              href="/discover"
              className="rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-on-primary transition-all hover:shadow-lg"
            >
              {t('browseAll')}
            </Link>
          </div>
        )}
      </div>

      {/* Browse all CTA */}
      {hasCriteria && filtered.length > 0 && (
        <div className="px-4 pb-8 text-center">
          <Link
            href="/discover"
            className="inline-flex items-center gap-2 rounded-xl border border-outline-variant bg-surface px-6 py-3 text-sm font-medium text-on-surface-variant transition-all hover:border-primary hover:text-primary"
          >
            <span className="material-symbols-outlined text-[18px]">search</span>
            {t('browseAll')}
          </Link>
        </div>
      )}
    </Layout>
  )
}