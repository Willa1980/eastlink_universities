'use client'

import { Suspense, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { Link } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
import Layout from '@/components/Layout'
import UniversityCard from '@/components/UniversityCard'
import FilterDropdown from '@/components/FilterDropdown'
import CountryFlag from '@/components/CountryFlag'
import { universities, countries } from '@/data/universities'
import { searchUniversities } from '@/lib/universitySearch'

export default function DiscoverPage() {
  return (
    <Suspense fallback={<Layout activeNav="explore"><div className="gradient-hero px-container-margin py-stack-lg" /></Layout>}>
      <DiscoverContent />
    </Suspense>
  )
}

function DiscoverContent() {
  const t = useTranslations('Discover')
  const ts = useTranslations('Search')
  const searchParams = useSearchParams()
  const [selectedCountry, setSelectedCountry] = useState(() => searchParams.get('country') ?? '')
  const [selectedProgram, setSelectedProgram] = useState(() => searchParams.get('program') ?? '')
  const [selectedBudget, setSelectedBudget] = useState('')
  const [selectedDuration, setSelectedDuration] = useState('')
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('q') ?? '')

  const programOptions = [
    { label: t('allPrograms'), value: '', icon: 'school' },
    { label: t('cs'), value: 'cs', icon: 'code' },
    { label: t('eng'), value: 'eng', icon: 'engineering' },
    { label: t('med'), value: 'med', icon: 'medical_services' },
    { label: t('bus'), value: 'bus', icon: 'business' },
    { label: t('law'), value: 'law', icon: 'gavel' },
    { label: t('nur'), value: 'nur', icon: 'healing' },
    { label: t('agri'), value: 'agri', icon: 'grass' },
    { label: t('edu'), value: 'edu', icon: 'menu_book' },
  ]

  const countryOptions = [
    { label: t('allCountries'), value: '', icon: 'public' },
    ...countries.map((c) => ({ label: c.name, value: c.slug, icon: c.icon })),
  ]

  const budgetOptions = [
    { label: t('anyBudget'), value: '', icon: 'payments' },
    { label: 'Under $500/yr', value: '0-500', icon: 'payments' },
    { label: '$500 - $1,000/yr', value: '500-1000', icon: 'payments' },
    { label: '$1,000 - $2,000/yr', value: '1000-2000', icon: 'payments' },
    { label: '$2,000 - $5,000/yr', value: '2000-5000', icon: 'payments' },
    { label: '$5,000+/yr', value: '5000+', icon: 'payments' },
  ]

  const durationOptions = [
    { label: t('anyDuration'), value: '', icon: 'schedule' },
    { label: '3 years (Bachelor)', value: '3', icon: 'schedule' },
    { label: '4 years (Bachelor)', value: '4', icon: 'schedule' },
    { label: '5 years (Bachelor)', value: '5', icon: 'schedule' },
    { label: '6 years (Medicine)', value: '6', icon: 'schedule' },
  ]

  let filtered = [...universities]

  if (selectedCountry) {
    const countryName = countries.find((c) => c.slug === selectedCountry)?.name
    if (countryName) filtered = filtered.filter((u) => u.location.country === countryName)
  }

  if (selectedProgram) {
    filtered = filtered.filter((u) => u.fields.includes(selectedProgram))
  }

  if (selectedDuration) {
    filtered = filtered.filter((u) => u.duration === Number(selectedDuration))
  }

  if (selectedBudget) {
    const [min, max] = selectedBudget === '5000+'
      ? [5000, Infinity]
      : selectedBudget.split('-').map(Number)
    filtered = filtered.filter((u) => u.tuitionUSD >= min && (max ? u.tuitionUSD <= max : true))
  }

  if (searchQuery) {
    const ids = new Set(
      searchUniversities(searchQuery, { pool: filtered }).map((r) => r.university.id)
    )
    filtered = filtered.filter((u) => ids.has(u.id))
  }

  const hasCriteria = searchQuery.trim() !== '' ||
    selectedCountry !== '' ||
    selectedProgram !== '' ||
    selectedBudget !== '' ||
    selectedDuration !== ''

  return (
    <Layout activeNav="explore">
      {/* Hero */}
      <section className="gradient-hero relative overflow-hidden px-6 pb-10 pt-10 text-white">
        <div className="absolute -left-20 -top-20 h-60 w-60 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute -bottom-10 -right-10 h-40 w-40 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative z-10 flex flex-col gap-3">
          <h2 className="text-2xl font-bold tracking-tight md:text-3xl animate-fade-in-up">{t('title')}</h2>
          <p className="max-w-sm text-sm text-white/70 animate-fade-in-up delay-100">
            {t('subtitle', { count: countries.length })}
          </p>
        </div>
      </section>

      {/* Sticky Filter Bar */}
      <section className="sticky top-[60px] z-30 border-b border-outline-variant/30 bg-surface/80 py-3 backdrop-blur-xl">
        <div className="flex gap-2 px-4 animate-fade-in">
          <FilterDropdown
            label={t('allCountries')}
            icon="public"
            options={countryOptions}
            selected={selectedCountry ? countries.find((c) => c.slug === selectedCountry)?.name : undefined}
            onSelect={setSelectedCountry}
            flagFor={(value) => countries.find((c) => c.slug === value)?.name ?? ''}
          />
          <FilterDropdown
            label={t('allPrograms')}
            icon="book"
            options={programOptions}
            selected={selectedProgram ? programOptions.find((o) => o.value === selectedProgram)?.label : undefined}
            onSelect={setSelectedProgram}
          />
          <FilterDropdown
            label={t('anyBudget')}
            icon="payments"
            options={budgetOptions}
            selected={selectedBudget ? budgetOptions.find((o) => o.value === selectedBudget)?.label : undefined}
            onSelect={setSelectedBudget}
          />
          <FilterDropdown
            label={t('anyDuration')}
            icon="schedule"
            options={durationOptions}
            selected={selectedDuration ? durationOptions.find((o) => o.value === selectedDuration)?.label : undefined}
            onSelect={setSelectedDuration}
          />
        </div>
      </section>

      {/* Search + Results */}
      <div className="flex flex-col gap-4 px-4 pb-8">
        {/* Search */}
        <div className="relative animate-fade-in-up delay-100">
          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-[20px] text-primary">search</span>
          <input
            type="text"
            placeholder={ts('placeholder')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-2xl border border-outline-variant bg-surface-container-lowest py-3.5 pl-12 pr-4 text-sm text-on-surface shadow-sm outline-none transition-all duration-300 placeholder:text-on-surface-variant/50 focus:border-primary focus:shadow-lg focus:ring-2 focus:ring-primary/20"
          />
        </div>

        {/* Results count */}
        {hasCriteria ? (
          <p className="text-xs font-medium text-on-surface-variant animate-fade-in-up delay-200">
            {t('results', { count: filtered.length })}
          </p>
        ) : (
          <p className="text-xs font-medium text-on-surface-variant animate-fade-in-up delay-200">
            Start typing a search or pick a filter to find universities.
          </p>
        )}

        {/* Country quick links */}
        <div className="flex flex-wrap gap-2 animate-fade-in-up delay-200">
          {countries.map((c) => (
            <Link
              key={c.slug}
              href={`/countries/${c.slug}`}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all hover:shadow-sm ${
                selectedCountry === c.slug
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-variant text-on-surface-variant hover:bg-primary/10 hover:text-primary'
              }`}
            >
              <CountryFlag country={c.name} className="h-3.5 w-[21px]" />
              {c.name}
            </Link>
          ))}
        </div>

        {/* Cards grid */}
        {!hasCriteria ? (
          <div className="flex flex-col items-center gap-5 rounded-2xl bg-surface-container-low px-6 py-16 text-center">
            <span className="material-symbols-outlined text-5xl text-on-surface-variant/30">travel_explore</span>
            <div className="flex flex-col gap-1">
              <p className="text-base font-semibold text-on-surface">Find your university</p>
              <p className="max-w-sm text-sm text-on-surface-variant">
                Search by name, city, or program above, or use the filters to narrow down the {universities.length} universities in our database.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              {programOptions.filter((o) => o.value).map((o) => (
                <button
                  key={o.value}
                  onClick={() => setSelectedProgram(o.value)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface px-3 py-1.5 text-xs font-medium text-on-surface-variant transition-all hover:border-primary hover:bg-primary/10 hover:text-primary"
                >
                  <span className="material-symbols-outlined text-[14px]">{o.icon}</span>
                  {o.label}
                </button>
              ))}
            </div>
          </div>
        ) : filtered.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((uni, i) => (
              <div
                key={uni.id}
                className="animate-fade-in-up"
                style={{ animationDelay: `${0.3 + i * 0.08}s` }}
              >
                <UniversityCard university={uni} index={i} />
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 rounded-2xl bg-surface-container-low py-16 text-center">
            <span className="material-symbols-outlined text-5xl text-on-surface-variant/30">search_off</span>
            <p className="text-base font-medium text-on-surface-variant">{t('noResults')}</p>
            <button
              onClick={() => { setSelectedCountry(''); setSelectedProgram(''); setSelectedBudget(''); setSelectedDuration(''); setSearchQuery('') }}
              className="rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-on-primary transition-all hover:shadow-lg"
            >
              {t('resetFilters')}
            </button>
          </div>
        )}
      </div>

      {/* FAB */}
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className="fixed bottom-24 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#006d37] to-[#00945a] text-white shadow-lg transition-all duration-300 hover:scale-110 hover:shadow-xl active:scale-90"
        aria-label="Scroll to top"
      >
        <span className="material-symbols-outlined text-[24px]">keyboard_arrow_up</span>
      </button>
    </Layout>
  )
}
