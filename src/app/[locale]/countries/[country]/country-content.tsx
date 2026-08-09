'use client'

import { useState, useMemo } from 'react'
import { Link } from '@/i18n/navigation'
import Layout from '@/components/Layout'
import UniversityCard from '@/components/UniversityCard'
import { slugToCountry, getUniversitiesByCountry } from '@/data/universities'
import { searchUniversities } from '@/lib/universitySearch'

const countryData: Record<string, { icon: string; description: string }> = {
  uganda: { icon: 'public', description: 'Discover top universities in the Pearl of Africa, from Makerere to Kampala International.' },
  kenya: { icon: 'star', description: 'Explore Kenya\'s finest institutions, from Nairobi to Strathmore and beyond.' },
  tanzania: { icon: 'terrain', description: 'Find your future in Tanzania, home to the University of Dar es Salaam and more.' },
  rwanda: { icon: 'flag', description: 'Study in the Land of a Thousand Hills with world-class institutions.' },
  burundi: { icon: 'water_drop', description: 'Explore academic opportunities in Burundi\'s growing education sector.' },
  'south-sudan': { icon: 'explore', description: 'Discover higher education in the world\'s newest nation.' },
  'dr-congo': { icon: 'forest', description: 'Find programs at DR Congo\'s leading universities.' },
  ethiopia: { icon: 'temple_buddhist', description: 'Study at Ethiopia\'s historic and prestigious institutions.' },
  somalia: { icon: 'sailing', description: 'Explore emerging academic opportunities across Somalia.' },
}

export default function CountryContent({ slug }: { slug: string }) {
  const [search, setSearch] = useState('')
  const countryName = slugToCountry[slug]
  const info = countryData[slug]

  const universities = getUniversitiesByCountry(countryName ?? '')

  const filtered = useMemo(() => {
    if (!search.trim()) return universities
    return searchUniversities(search, { pool: universities }).map((r) => r.university)
  }, [search, universities])

  const hasCriteria = search.trim() !== ''

  if (!countryName || !info) {
    return (
      <Layout activeNav="explore">
        <div className="flex flex-col items-center gap-4 px-6 py-24 text-center">
          <span className="material-symbols-outlined text-5xl text-on-surface-variant/30">error</span>
          <p className="text-lg font-medium text-on-surface-variant">Country not found</p>
          <Link href="/discover" className="rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-on-primary">
            Browse all universities
          </Link>
        </div>
      </Layout>
    )
  }

  return (
    <Layout activeNav="explore">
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
            All Universities
          </Link>
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 text-2xl">
              <span className="material-symbols-outlined text-accent">{info.icon}</span>
            </span>
            <div>
              <h1 className="text-2xl font-bold tracking-tight md:text-3xl">{countryName}</h1>
              <p className="text-sm text-white/70">{universities.length} universities</p>
            </div>
          </div>
          <p className="max-w-md text-sm text-white/60">{info.description}</p>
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
            placeholder="Search universities or programs..."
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
          <div className="mt-2 flex flex-col items-center gap-3 rounded-2xl bg-surface-container-low py-16 text-center">
            <span className="material-symbols-outlined text-5xl text-on-surface-variant/30">travel_explore</span>
            <div className="flex flex-col gap-1">
              <p className="text-base font-semibold text-on-surface">Search {countryName}&apos;s universities</p>
              <p className="max-w-sm text-sm text-on-surface-variant">
                Type a university name, city, or program above to find what you need.
              </p>
            </div>
          </div>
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
              {search ? `No results for "${search}" in ${countryName}` : `No universities listed yet for ${countryName}`}
            </p>
            <Link
              href="/discover"
              className="rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-on-primary transition-all hover:shadow-lg"
            >
              Browse all universities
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
            Browse all universities
          </Link>
        </div>
      )}
    </Layout>
  )
}
