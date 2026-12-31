'use client'

import { useMemo, useState } from 'react'
import { Link } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
import Layout from '@/components/Layout'
import FilterDropdown from '@/components/FilterDropdown'
import {
  accommodations,
  accommodationCountryOptions,
  rentOptions,
  facilityOptions,
  sortOptions,
  photoSceneMeta,
  type Accommodation,
  type AccommodationType,
} from '@/data/accommodations'
import CountryFlag from '@/components/CountryFlag'

const typeChips: { labelKey: string; value: AccommodationType; icon: string }[] = [
  { labelKey: 'chipHostels', value: 'Hostel', icon: 'hotel' },
  { labelKey: 'chipApartments', value: 'Apartment', icon: 'apartment' },
  { labelKey: 'chipResidences', value: 'University Residence', icon: 'school' },
]

const typeTone: Record<AccommodationType, string> = {
  Hostel: 'bg-accent/15 text-primary',
  Apartment: 'bg-primary/10 text-primary',
  'University Residence': 'bg-secondary-container text-on-secondary-fixed',
}

const typeIcon: Record<AccommodationType, string> = {
  Hostel: 'hotel',
  Apartment: 'apartment',
  'University Residence': 'school',
}

function PhotoPanel({ photo }: { photo: string }) {
  const meta = photoSceneMeta[photo] ?? photoSceneMeta.Exterior
  return (
    <div className={`relative flex h-full w-full items-end bg-gradient-to-br ${meta.gradient}`}>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(255,255,255,0.25),transparent_60%)]" />
      <span className="material-symbols-outlined absolute right-3 top-3 text-[22px] text-white/70">{meta.icon}</span>
      <div className="relative z-10 flex items-center gap-1.5 px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-white">
        <span className="material-symbols-outlined text-[13px]">photo_camera</span>
        {photo}
      </div>
    </div>
  )
}

function AccommodationCard({ a }: { a: Accommodation }) {
  const t = useTranslations('Accommodations')
  return (
    <div className="card-hover group relative flex flex-col overflow-hidden rounded-2xl border border-outline-variant/20 bg-surface/70 animate-fade-in-up">
      <Link href={`/accommodations/${a.id}`} className="block h-40">
        <PhotoPanel photo={a.photos[0]} />
        <span className={`absolute left-3 top-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${typeTone[a.type]}`}>
          <span className="material-symbols-outlined text-[13px]">{typeIcon[a.type]}</span>
          {a.type}
        </span>
        {a.verified && (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-secondary">
            <span className="material-symbols-outlined text-[12px]">verified</span>
            {t('verified')}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <Link href={`/accommodations/${a.id}`} className="flex min-w-0 flex-col">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-base font-bold leading-snug text-on-surface group-hover:text-primary">{a.name}</h3>
            <div className="flex shrink-0 items-center gap-0.5 text-xs font-bold text-primary">
              <span className="material-symbols-outlined text-[14px]">star</span>
              {a.rating.toFixed(1)}
            </div>
          </div>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-on-surface-variant">
            <span className="material-symbols-outlined text-[14px]">school</span>
            {a.universityName}
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-on-surface-variant">
            <CountryFlag country={a.country} className="h-3 w-[18px]" />
            {a.city}, {a.country}
          </p>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-on-surface-variant">
            <span className="material-symbols-outlined text-[14px]">near_me</span>
            {a.distanceLabel}
          </p>

          <div className="mt-3 rounded-xl bg-gradient-to-br from-accent/15 to-accent/5 p-3 text-center">
            <span className="text-lg font-bold text-primary gold-glow inline-block">{a.rentLocal}</span>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {a.facilities.slice(0, 3).map((f) => (
              <span key={f} className="rounded-full border border-outline-variant bg-surface px-2.5 py-0.5 text-[10px] font-medium text-on-surface-variant">{f}</span>
            ))}
            {a.facilities.length > 3 && (
              <span className="rounded-full border border-outline-variant bg-surface px-2.5 py-0.5 text-[10px] font-medium text-on-surface-variant">{t('moreFacilities', { count: a.facilities.length - 3 })}</span>
            )}
          </div>
        </Link>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-outline-variant/10 pt-3">
          <Link
            href={`/accommodations/${a.id}`}
            className="flex-1 rounded-xl bg-primary/10 py-2.5 text-center text-xs font-semibold text-primary transition-all hover:bg-primary/20"
          >
            {t('viewAndContact')}
          </Link>
          <Link
            href={`/accommodations/${a.id}#contact`}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-outline-variant text-on-surface-variant transition-all hover:border-secondary hover:text-secondary active:scale-90"
            aria-label={t('contactAria', { name: a.name })}
          >
            <span className="material-symbols-outlined text-[20px]">call</span>
          </Link>
        </div>
      </div>
    </div>
  )
}

export default function AccommodationsPage() {
  const t = useTranslations('Accommodations')
  const [query, setQuery] = useState('')
  const [activeType, setActiveType] = useState<AccommodationType | ''>('')
  const [country, setCountry] = useState('')
  const [rent, setRent] = useState('')
  const [facility, setFacility] = useState('')
  const [sort, setSort] = useState('')

  const q = query.trim().toLowerCase()

  const filtered = useMemo(() => {
    const list = accommodations.filter((a) => {
      if (activeType && a.type !== activeType) return false
      if (country && a.country !== country) return false
      if (facility && !a.facilities.includes(facility)) return false
      if (rent) {
        const [minStr, maxStr] = rent.split('-')
        const min = parseFloat(minStr)
        const max = maxStr ? parseFloat(maxStr) : Infinity
        if (a.rentUSD < min || a.rentUSD > max) return false
      }
      if (q) {
        const hay = `${a.name} ${a.universityName} ${a.city} ${a.country} ${a.facilities.join(' ')}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })

    switch (sort) {
      case 'rent-asc':
        return [...list].sort((x, y) => x.rentUSD - y.rentUSD)
      case 'rent-desc':
        return [...list].sort((x, y) => y.rentUSD - x.rentUSD)
      case 'distance-asc':
        return [...list].sort((x, y) => x.distanceKm - y.distanceKm)
      case 'rating-desc':
        return [...list].sort((x, y) => y.rating - x.rating)
      default:
        return list
    }
  }, [activeType, country, facility, rent, q, sort])

  const hasFilters = query.trim() !== '' || activeType !== '' || country !== '' || rent !== '' || facility !== '' || sort !== ''

  const clearAll = () => {
    setQuery('')
    setActiveType('')
    setCountry('')
    setRent('')
    setFacility('')
    setSort('')
  }

  return (
    <Layout>
      {/* Hero */}
      <section className="gradient-hero relative overflow-hidden px-6 pb-10 pt-10 text-white">
        <div className="absolute -left-20 -top-20 h-60 w-60 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute -bottom-10 -right-10 h-40 w-40 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative z-10 flex flex-col gap-3">
          <div className="inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-medium tracking-wide text-white/80 backdrop-blur-sm animate-fade-in">
            <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
            {t('badge')}
          </div>
          <h2 className="text-2xl font-bold tracking-tight md:text-3xl animate-fade-in-up">
            {t('title')}
          </h2>
          <p className="max-w-md text-sm text-white/70 animate-fade-in-up delay-100">
            {t('subtitle', { count: accommodations.length })}
          </p>
        </div>
      </section>

      {/* Search */}
      <div className="px-4 pt-6">
        <div className="relative animate-fade-in-up delay-100">
          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-[20px] text-primary">search</span>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('searchPlaceholder')}
            className="w-full rounded-2xl border border-outline-variant bg-surface-container-lowest py-3.5 pl-12 pr-4 text-sm text-on-surface shadow-sm outline-none transition-all duration-300 placeholder:text-on-surface-variant/50 focus:border-primary focus:shadow-lg focus:ring-2 focus:ring-primary/20"
          />
        </div>
      </div>

      {/* Type chips */}
      <div className="flex gap-2 overflow-x-auto px-4 pt-4 hide-scrollbar animate-fade-in-up delay-100">
        {typeChips.map((chip) => {
          const active = activeType === chip.value
          return (
            <button
              key={chip.value}
              onClick={() => setActiveType(active ? '' : chip.value)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition-all active:scale-95 ${
                active
                  ? 'bg-primary text-on-primary shadow-md'
                  : 'border border-outline-variant bg-surface text-on-surface-variant hover:border-primary hover:text-primary'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">{chip.icon}</span>
              {t(chip.labelKey)}
            </button>
          )
        })}
      </div>

      {/* Filters */}
      <section className="sticky top-[60px] z-30 border-b border-outline-variant/30 bg-surface/80 py-3 backdrop-blur-xl">
        <div className="flex gap-2 overflow-x-auto px-4 hide-scrollbar animate-fade-in">
          <FilterDropdown label={t('filterCountry')} icon="public" options={accommodationCountryOptions} selected={country ? accommodationCountryOptions.find((o) => o.value === country)?.label : undefined} onSelect={setCountry} />
          <FilterDropdown label={t('filterBudget')} icon="payments" options={rentOptions} selected={rent ? rentOptions.find((o) => o.value === rent)?.label : undefined} onSelect={setRent} />
          <FilterDropdown label={t('filterFacility')} icon="bolt" options={facilityOptions} selected={facility ? facilityOptions.find((o) => o.value === facility)?.label : undefined} onSelect={setFacility} />
          <FilterDropdown label={t('filterSort')} icon="tune" options={sortOptions} selected={sort ? sortOptions.find((o) => o.value === sort)?.label : undefined} onSelect={setSort} />
        </div>
      </section>

      {/* Results */}
      <div className="flex flex-col gap-4 px-4 pb-8 pt-4">
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium text-on-surface-variant animate-fade-in-up delay-200">
            {t('optionsFound', { count: filtered.length })}
            {hasFilters && (
              <button onClick={clearAll} className="ml-3 inline-flex items-center gap-1 rounded-full bg-surface-variant px-3 py-1 text-[11px] font-semibold text-primary transition-all hover:bg-primary/10">
                <span className="material-symbols-outlined text-[14px]">close</span>
                {t('clearAll')}
              </button>
            )}
          </p>
        </div>

        {filtered.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((a) => (
              <AccommodationCard key={a.id} a={a} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 rounded-2xl bg-surface-container-low px-6 py-14 text-center">
            <span className="material-symbols-outlined text-5xl text-on-surface-variant/30">search_off</span>
            <p className="text-sm font-medium text-on-surface-variant">{t('noResults')}</p>
            <button onClick={clearAll} className="rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-on-primary transition-all hover:shadow-lg">
              {t('clearFilters')}
            </button>
          </div>
        )}
      </div>
    </Layout>
  )
}
