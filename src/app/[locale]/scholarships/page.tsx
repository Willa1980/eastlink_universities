'use client'

import { useEffect, useState } from 'react'
import { Link } from '@/i18n/navigation'
import Layout from '@/components/Layout'
import ScholarshipMatcher from '@/components/ScholarshipMatcher'
import FilterDropdown from '@/components/FilterDropdown'
import ScholarshipSaveButton from '@/components/ScholarshipSaveButton'
import CountryFlag from '@/components/CountryFlag'
import {
  scholarships,
  countryOptions,
  degreeOptions,
  gpaOptions,
  amountOptions,
  deadlineOptions,
} from '@/data/scholarships'
import type { Scholarship } from '@/data/scholarships'

const typeChips = [
  { label: 'Government', value: 'Government', icon: 'account_balance' },
  { label: 'University', value: 'University', icon: 'school' },
  { label: 'NGO', value: 'NGO', icon: 'volunteer_activism' },
  { label: 'International', value: 'International', icon: 'public' },
  { label: 'Partial', value: 'Partial', icon: 'tune' },
  { label: 'Fully-funded', value: 'Fully-funded', icon: 'workspace_premium' },
]

function deadlineYear(dateStr: string): string {
  const match = dateStr.match(/\d{4}/)
  return match ? match[0] : 'Ongoing'
}

export default function ScholarshipsPage() {
  const [query, setQuery] = useState('')
  const [source, setSource] = useState('')
  const [funding, setFunding] = useState('')
  const [country, setCountry] = useState('')
  const [degree, setDegree] = useState('')
  const [gpa, setGpa] = useState('')
  const [amountRange, setAmountRange] = useState('')
  const [deadline, setDeadline] = useState('')
  const [activeChip, setActiveChip] = useState('')
  const [custom, setCustom] = useState<Scholarship[]>([])

  useEffect(() => {
    fetch('/api/admin/scholarships')
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.scholarships)) setCustom(data.scholarships)
      })
      .catch(() => {})
  }, [])

  const allScholarships = [...custom, ...scholarships]
  const q = query.trim().toLowerCase()

  const filtered = allScholarships.filter((s) => {
    if (source && s.source !== source) return false
    if (funding && s.funding !== funding) return false
    if (country && s.country !== country) return false
    if (degree && !s.degree.includes(degree as never)) return false
    if (gpa) {
      const req = parseFloat(s.gpaMin)
      const min = parseFloat(gpa)
      if (isNaN(req) || isNaN(min) || req < min) return false
    }
    if (amountRange) {
      const [minStr, maxStr] = amountRange.split('-')
      const min = parseFloat(minStr)
      const max = maxStr ? parseFloat(maxStr) : Infinity
      if (s.amountUSD < min || s.amountUSD > max) return false
    }
    if (deadline) {
      if (deadline === 'Ongoing' && !s.deadline.toLowerCase().includes('ongoing')) return false
      if (deadline !== 'Ongoing' && deadlineYear(s.deadline) !== deadline) return false
    }
    if (activeChip) {
      if (activeChip === 'Partial' && s.funding !== 'Partial') return false
      if (activeChip === 'Fully-funded' && s.funding !== 'Fully-funded') return false
      if (activeChip !== 'Partial' && activeChip !== 'Fully-funded' && s.source !== activeChip) return false
    }
    if (q) {
      const hay = `${s.name} ${s.provider} ${s.description} ${s.country}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })

  const hasFilters =
    query.trim() !== '' ||
    source !== '' ||
    funding !== '' ||
    country !== '' ||
    degree !== '' ||
    gpa !== '' ||
    amountRange !== '' ||
    deadline !== '' ||
    activeChip !== ''

  const clearAll = () => {
    setQuery('')
    setSource('')
    setFunding('')
    setCountry('')
    setDegree('')
    setGpa('')
    setAmountRange('')
    setDeadline('')
    setActiveChip('')
  }

  return (
    <Layout activeNav="explore">
      {/* Hero */}
      <section className="gradient-hero relative overflow-hidden px-6 pb-10 pt-10 text-white">
        <div className="absolute -left-20 -top-20 h-60 w-60 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute -bottom-10 -right-10 h-40 w-40 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative z-10 flex flex-col gap-3">
          <div className="inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-medium tracking-wide text-white/80 backdrop-blur-sm animate-fade-in">
            <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
            Scholarship Finder
          </div>
          <h2 className="text-2xl font-bold tracking-tight md:text-3xl animate-fade-in-up">
            Find Funding for Your Future
          </h2>
          <p className="max-w-md text-sm text-white/70 animate-fade-in-up delay-100">
            Search {allScholarships.length} scholarships from governments, universities, NGOs and international organisations.
          </p>
        </div>
      </section>

      {/* Match my profile */}
      <div className="px-4 pt-6 animate-fade-in-up delay-100">
        <ScholarshipMatcher />
      </div>

      {/* Search */}
      <div className="px-4 pt-6">
        <div className="relative animate-fade-in-up delay-100">
          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-[20px] text-primary">search</span>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, provider, country..."
            className="w-full rounded-2xl border border-outline-variant bg-surface-container-lowest py-3.5 pl-12 pr-4 text-sm text-on-surface shadow-sm outline-none transition-all duration-300 placeholder:text-on-surface-variant/50 focus:border-primary focus:shadow-lg focus:ring-2 focus:ring-primary/20"
          />
        </div>
      </div>

      {/* Type chips */}
      <div className="flex gap-2 overflow-x-auto px-4 pt-4 hide-scrollbar animate-fade-in-up delay-100">
        {typeChips.map((chip) => {
          const active = activeChip === chip.value
          return (
            <button
              key={chip.value}
              onClick={() => setActiveChip(active ? '' : chip.value)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition-all active:scale-95 ${
                active
                  ? 'bg-primary text-on-primary shadow-md'
                  : 'border border-outline-variant bg-surface text-on-surface-variant hover:border-primary hover:text-primary'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">{chip.icon}</span>
              {chip.label}
            </button>
          )
        })}
      </div>

      {/* Filters */}
      <section className="sticky top-[60px] z-30 border-b border-outline-variant/30 bg-surface/80 py-3 backdrop-blur-xl">
        <div className="flex gap-2 overflow-x-auto px-4 hide-scrollbar animate-fade-in">
          <FilterDropdown label="Country" icon="public" options={countryOptions} selected={country ? countryOptions.find((o) => o.value === country)?.label : undefined} onSelect={setCountry} flagFor={(v) => (v === 'Multiple' ? '' : v)} />
          <FilterDropdown label="Degree" icon="school" options={degreeOptions} selected={degree ? degreeOptions.find((o) => o.value === degree)?.label : undefined} onSelect={setDegree} />
          <FilterDropdown label="GPA" icon="trending_up" options={gpaOptions} selected={gpa ? gpaOptions.find((o) => o.value === gpa)?.label : undefined} onSelect={setGpa} />
          <FilterDropdown label="Deadline" icon="calendar_today" options={deadlineOptions} selected={deadline ? deadlineOptions.find((o) => o.value === deadline)?.label : undefined} onSelect={setDeadline} />
          <FilterDropdown label="Amount" icon="payments" options={amountOptions} selected={amountRange ? amountOptions.find((o) => o.value === amountRange)?.label : undefined} onSelect={setAmountRange} />
        </div>
      </section>

      {/* Results */}
      <div className="flex flex-col gap-4 px-4 pb-8 pt-4">
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium text-on-surface-variant animate-fade-in-up delay-200">
            {filtered.length} {filtered.length === 1 ? 'scholarship' : 'scholarships'} found
            {hasFilters && (
              <button onClick={clearAll} className="ml-3 inline-flex items-center gap-1 rounded-full bg-surface-variant px-3 py-1 text-[11px] font-semibold text-primary transition-all hover:bg-primary/10">
                <span className="material-symbols-outlined text-[14px]">close</span>
                Clear all
              </button>
            )}
          </p>
        </div>

        {filtered.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((s, i) => (
              <div
                key={s.id}
                className="card-hover group relative flex flex-col rounded-2xl border border-outline-variant/20 bg-surface/70 p-5 animate-fade-in-up"
                style={{ animationDelay: `${0.2 + i * 0.08}s` }}
              >
                <div className="mb-3 flex items-start justify-between gap-2">
                  <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${
                    s.funding === 'Fully-funded'
                      ? 'bg-secondary-container text-on-secondary-fixed'
                      : 'bg-accent/15 text-primary'
                  }`}>
                    <span className="material-symbols-outlined text-[13px]">{s.funding === 'Fully-funded' ? 'workspace_premium' : 'tune'}</span>
                    {s.funding}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-surface-variant px-2.5 py-1 text-[10px] font-semibold text-on-surface-variant">
                    <CountryFlag country={s.country} className="h-3 w-[18px]" />
                    {s.country}
                  </span>
                </div>

                <Link href={`/scholarships/${s.id}`} className="flex min-w-0 flex-col">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-primary-container">{s.provider}</p>
                  <h3 className="mt-1 text-base font-bold leading-snug text-on-surface group-hover:text-primary">{s.name}</h3>

                  <div className="mt-4 rounded-xl bg-gradient-to-br from-accent/15 to-accent/5 p-4 text-center">
                    <span className="text-lg font-bold text-primary gold-glow inline-block">{s.amount}</span>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    <span className="rounded-full border border-outline-variant bg-surface px-2.5 py-0.5 text-[10px] font-medium text-on-surface-variant">{s.source}</span>
                    {s.degree.map((d) => (
                      <span key={d} className="rounded-full border border-outline-variant bg-surface px-2.5 py-0.5 text-[10px] font-medium text-on-surface-variant">{d}</span>
                    ))}
                    <span className="rounded-full border border-outline-variant bg-surface px-2.5 py-0.5 text-[10px] font-medium text-on-surface-variant">GPA {s.gpaMin}+</span>
                  </div>

                  <div className="mt-4 flex items-center gap-1.5 text-on-surface-variant">
                    <span className="material-symbols-outlined text-[16px]">calendar_today</span>
                    <span className="text-xs font-medium">Deadline: {s.deadline}</span>
                  </div>
                </Link>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-outline-variant/10 pt-3">
                  <Link
                    href={`/scholarships/${s.id}`}
                    className="flex-1 rounded-xl bg-primary/10 py-2.5 text-center text-xs font-semibold text-primary transition-all hover:bg-primary/20"
                  >
                    View Details
                  </Link>
                  <ScholarshipSaveButton
                    id={s.id}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-outline-variant text-on-surface-variant transition-all hover:border-primary hover:text-primary active:scale-90"
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 rounded-2xl bg-surface-container-low py-16 text-center">
            <span className="material-symbols-outlined text-5xl text-on-surface-variant/30">search_off</span>
            <p className="text-base font-medium text-on-surface-variant">No scholarships match your filters</p>
            <button
              onClick={clearAll}
              className="rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-on-primary transition-all hover:shadow-lg"
            >
              Clear all filters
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
