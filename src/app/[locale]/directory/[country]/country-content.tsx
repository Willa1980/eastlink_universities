'use client'

import { Suspense, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { Link } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
import Layout from '@/components/Layout'
import UniversityCard from '@/components/UniversityCard'
import FilterDropdown from '@/components/FilterDropdown'
import CountryFlag from '@/components/CountryFlag'
import CountryName from '@/components/CountryName'
import { filterUniversities, getCities, hasActiveFilters } from '@/lib/directory'

export default function CountryDirectoryContent({ country }: { country: string }) {
  return (
    <Suspense fallback={<Layout activeNav="explore"><div className="gradient-hero px-container-margin py-stack-lg" /></Layout>}>
      <CountryDirectoryInner country={country} />
    </Suspense>
  )
}

function CountryDirectoryInner({ country }: { country: string }) {
  const t = useTranslations('Directory')
  const td = useTranslations('Discover')
  const searchParams = useSearchParams()

  const [query, setQuery] = useState(() => searchParams.get('q') ?? '')
  const [city, setCity] = useState(() => searchParams.get('city') ?? '')
  const [ownership, setOwnership] = useState(() => searchParams.get('ownership') ?? '')
  const [accreditation, setAccreditation] = useState(() => searchParams.get('accreditation') ?? '')
  const [field, setField] = useState(() => searchParams.get('field') ?? '')

  const cityEntries = useMemo(() => getCities(country), [country])

  const results = useMemo(
    () =>
      filterUniversities({
        country,
        city: city || undefined,
        ownership: ownership || undefined,
        accreditation: accreditation || undefined,
        field: field || undefined,
        query: query || undefined,
      }),
    [country, query, city, ownership, accreditation, field],
  )

  const allInCountry = useMemo(() => filterUniversities({ country }), [country])
  const publicCount = allInCountry.filter((u) => u.type === 'Public').length
  const privateCount = allInCountry.length - publicCount

  const active = hasActiveFilters({ query, city, ownership, accreditation, field })

  const cityOptions = [
    { label: t('allCities'), value: '', icon: 'location_city' },
    ...cityEntries.map((c) => ({ label: `${c.city} (${c.count})`, value: c.city })),
  ]
  const ownershipOptions = [
    { label: t('allOwnership'), value: '', icon: 'domain' },
    { label: t('publicLabel'), value: 'Public', icon: 'account_balance' },
    { label: t('privateLabel'), value: 'Private', icon: 'business' },
  ]
  const accreditationOptions = [
    { label: t('anyAccreditation'), value: '', icon: 'verified_user' },
    { label: t('accredited'), value: 'Accredited', icon: 'task_verified' },
    { label: t('provisional'), value: 'Provisional', icon: 'hourglass_top' },
  ]
  const fieldOptions = [
    { label: t('allSpecializations'), value: '', icon: 'school' },
    { label: td('cs'), value: 'cs', icon: 'code' },
    { label: td('eng'), value: 'eng', icon: 'engineering' },
    { label: td('med'), value: 'med', icon: 'medical_services' },
    { label: td('bus'), value: 'bus', icon: 'business' },
    { label: td('law'), value: 'law', icon: 'gavel' },
    { label: td('nur'), value: 'nur', icon: 'healing' },
    { label: td('agri'), value: 'agri', icon: 'grass' },
    { label: td('edu'), value: 'edu', icon: 'menu_book' },
  ]

  const resetAll = () => {
    setQuery('')
    setCity('')
    setOwnership('')
    setAccreditation('')
    setField('')
  }

  return (
    <Layout activeNav="explore">
      {/* Hero */}
      <section className="gradient-hero relative overflow-hidden px-6 pb-10 pt-8 text-white">
        <div className="absolute -left-20 -top-20 h-60 w-60 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute -bottom-10 -right-10 h-40 w-40 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative z-10 flex flex-col gap-3">
          <nav className="flex items-center gap-1.5 text-xs text-white/60 animate-fade-in" aria-label="Breadcrumb">
            <Link href="/directory" className="inline-flex items-center gap-1 transition-colors hover:text-white">
              <span className="material-symbols-outlined text-[14px]">folder_open</span>
              {t('title')}
            </Link>
            <span className="material-symbols-outlined text-[14px]">chevron_right</span>
            <span className="font-medium text-white/90">
              <CountryName country={country} />
            </span>
          </nav>
          <div className="flex items-center gap-3 animate-fade-in-up delay-100">
            <CountryFlag country={country} className="h-10 w-14 rounded-md object-cover shadow-lg ring-1 ring-white/30" />
            <div>
              <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
                <CountryName country={country} />
              </h2>
              <p className="text-sm text-white/70">{t('universitiesCount', { count: allInCountry.length })}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 animate-fade-in-up delay-150">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur-sm">
              <span className="material-symbols-outlined text-[14px]">account_balance</span>
              {t('publicCount', { count: publicCount })}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur-sm">
              <span className="material-symbols-outlined text-[14px]">business</span>
              {t('privateCount', { count: privateCount })}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur-sm">
              <span className="material-symbols-outlined text-[14px]">location_city</span>
              {t('citiesCount', { count: cityEntries.length })}
            </span>
          </div>
        </div>
      </section>

      {/* Search */}
      <div className="px-4 pt-4">
        <div className="relative animate-fade-in-up delay-100">
          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-[20px] text-primary">search</span>
          <input
            type="text"
            placeholder={t('countrySearchPlaceholder', { country: country })}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-2xl border border-outline-variant bg-surface-container-lowest py-3.5 pl-12 pr-12 text-sm text-on-surface shadow-sm outline-none transition-all duration-300 placeholder:text-on-surface-variant/50 focus:border-primary focus:shadow-lg focus:ring-2 focus:ring-primary/20"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              aria-label={t('clearSearch')}
              className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-on-surface-variant transition-all hover:bg-surface-variant"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <section className="sticky top-[60px] z-30 border-b border-outline-variant/30 bg-surface/80 py-3 backdrop-blur-xl">
        <div className="flex gap-2 overflow-x-auto px-4 pb-1 animate-fade-in hide-scrollbar">
          <FilterDropdown
            label={t('allCities')}
            icon="location_city"
            options={cityOptions}
            selected={city || undefined}
            onSelect={setCity}
          />
          <FilterDropdown
            label={t('allOwnership')}
            icon="domain"
            options={ownershipOptions}
            selected={ownership ? (ownership === 'Public' ? t('publicLabel') : t('privateLabel')) : undefined}
            onSelect={setOwnership}
          />
          <FilterDropdown
            label={t('allSpecializations')}
            icon="school"
            options={fieldOptions}
            selected={field ? fieldOptions.find((o) => o.value === field)?.label : undefined}
            onSelect={setField}
          />
          <FilterDropdown
            label={t('anyAccreditation')}
            icon="verified_user"
            options={accreditationOptions}
            selected={accreditation ? (accreditation === 'Accredited' ? t('accredited') : t('provisional')) : undefined}
            onSelect={setAccreditation}
          />
        </div>
      </section>

      <div className="flex flex-col gap-4 px-4 pb-8">
        {/* City chips */}
        {!active && cityEntries.length > 1 && (
          <div className="flex flex-col gap-2 pt-1">
            <h3 className="flex items-center gap-1.5 text-sm font-semibold text-on-surface">
              <span className="material-symbols-outlined text-[16px] text-accent">location_city</span>
              {t('topCities')}
            </h3>
            <div className="flex flex-wrap gap-2">
              {cityEntries.map((c) => (
                <button
                  key={c.city}
                  onClick={() => setCity(c.city === city ? '' : c.city)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all hover:shadow-sm ${
                    city === c.city
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-variant text-on-surface-variant hover:bg-primary/10 hover:text-primary'
                  }`}
                >
                  <span className="material-symbols-outlined text-[14px]">location_on</span>
                  {c.city}
                  <span className="text-[10px] opacity-70">{c.count}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Results */}
        {results.length > 0 ? (
          <>
            <p className="text-xs font-medium text-on-surface-variant">
              {t('results', { count: results.length })}
            </p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {results.map((uni, i) => (
                <div key={uni.id} className="animate-fade-in-up" style={{ animationDelay: `${i * 0.06}s` }}>
                  <UniversityCard university={uni} index={i} />
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-3 rounded-2xl bg-surface-container-low py-16 text-center">
            <span className="material-symbols-outlined text-5xl text-on-surface-variant/30">search_off</span>
            <p className="text-base font-medium text-on-surface-variant">{t('noResults')}</p>
            <button
              onClick={resetAll}
              className="rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-on-primary transition-all hover:shadow-lg"
            >
              {t('resetFilters')}
            </button>
          </div>
        )}

        {active && results.length > 0 && (
          <button
            onClick={resetAll}
            className="mx-auto mt-2 inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface px-5 py-2 text-sm font-medium text-on-surface-variant transition-all hover:border-primary hover:text-primary"
          >
            <span className="material-symbols-outlined text-[16px]">filter_alt_off</span>
            {t('resetFilters')}
          </button>
        )}
      </div>
    </Layout>
  )
}
