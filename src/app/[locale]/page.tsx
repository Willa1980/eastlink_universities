'use client'

import { useState } from 'react'
import { Link, useRouter } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
import Image from 'next/image'
import Layout from '@/components/Layout'
import SearchAutocomplete from '@/components/SearchAutocomplete'
import { universities, countries, getFeaturedUniversities } from '@/data/universities'
import CountryFlag from '@/components/CountryFlag'
import NearbyUniversities from '@/components/NearbyUniversities'

export default function HomePage() {
  const t = useTranslations('Home')
  const tf = useTranslations('Footer')
  const ts = useTranslations('Search')
  const tn = useTranslations('Nav')
  const router = useRouter()
  const [selectedCountry, setSelectedCountry] = useState('')
  const [dropdownOpen, setDropdownOpen] = useState(false)

  const featured = getFeaturedUniversities()

  return (
    <Layout activeNav="home">
      {/* Hero */}
      <section className="gradient-hero relative overflow-hidden px-6 pb-20 pt-12 text-white">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute -bottom-12 -left-12 h-64 w-64 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative z-10 flex flex-col gap-5">
          <div className="inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-medium tracking-wide text-white/80 backdrop-blur-sm animate-fade-in">
            <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
            {t('badge', { count: universities.length })}
          </div>

          <h2 className="text-balance text-3xl font-bold leading-tight tracking-tight md:text-4xl lg:text-5xl animate-fade-in-up">
            {t('title')}
          </h2>

          <p className="max-w-md text-base leading-relaxed text-white/70 animate-fade-in-up delay-100">
            {t('subtitle')}
          </p>

          {/* Country Dropdown + Go */}
          <div className="relative animate-fade-in-up delay-200">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex w-full items-center gap-3 rounded-2xl border border-white/20 bg-white/10 px-5 py-3.5 text-left text-sm backdrop-blur-md transition-all hover:bg-white/20"
                >
                  <span className="material-symbols-outlined text-accent">public</span>
                  <span className={selectedCountry ? 'text-white' : 'text-white/50'}>
                    {selectedCountry || t('chooseCountry')}
                  </span>
                  <span className="ml-auto material-symbols-outlined text-white/60">keyboard_arrow_down</span>
                </button>
                {dropdownOpen && (
                  <div className="absolute left-0 top-full z-50 mt-2 w-full animate-scale-in rounded-2xl border border-white/20 bg-surface/95 p-2 shadow-2xl backdrop-blur-xl">
                    {countries.map((c) => (
                      <button
                        key={c.slug}
                        onClick={() => {
                          setSelectedCountry(c.name)
                          setDropdownOpen(false)
                        }}
                        className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm text-on-surface transition-all hover:bg-primary/10"
                      >
                        <CountryFlag country={c.name} className="h-5 w-[30px]" />
                        <span className="font-medium">{c.name}</span>
                        <span className="ml-auto text-xs text-on-surface-variant">
                          {universities.filter((u) => u.location.country === c.name).length} {ts('unis')}
                        </span>
                        {selectedCountry === c.name && (
                          <span className="material-symbols-outlined text-[18px] text-primary">check</span>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <button
                onClick={() => {
                  if (selectedCountry) {
                    const slug = countries.find((c) => c.name === selectedCountry)?.slug
                    if (slug) router.push(`/countries/${slug}`)
                  }
                }}
                className={`flex items-center gap-1.5 rounded-2xl px-6 py-3.5 text-sm font-bold shadow-lg transition-all ${
                  selectedCountry
                    ? 'bg-accent text-primary hover:shadow-xl active:scale-95'
                    : 'bg-white/10 text-white/40'
                }`}
              >
                {t('go')}
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </button>
            </div>
          </div>

          {/* Search bar */}
          <div className="animate-fade-in-up delay-300">
            <SearchAutocomplete variant="hero" />
          </div>
        </div>
      </section>

      {/* Country Spotlight - Horizontal Editorial Carousel */}
      <section className="-mt-10 relative z-20 px-4 animate-fade-in-up delay-300">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold text-primary">{t('exploreByCountry')}</h3>
          <Link href="/discover" className="flex items-center gap-1 text-xs font-semibold text-primary-container transition-colors hover:text-primary">
            {t('allCountries')}
            <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
          </Link>
        </div>
        <div className="-mx-4 flex gap-4 overflow-x-auto px-4 pb-4 hide-scrollbar snap-x">
          {countries.map((c) => {
            const count = universities.filter((u) => u.location.country === c.name).length
            return (
              <Link
                key={c.slug}
                href={`/countries/${c.slug}`}
                className="group relative flex h-44 min-w-[220px] snap-start flex-col justify-end overflow-hidden rounded-2xl p-5 text-white shadow-lg transition-all duration-500 hover:-translate-y-1 hover:shadow-xl"
              >
                {/* Full-bleed flag */}
                <CountryFlag
                  country={c.name}
                  fill
                  className="absolute inset-0 h-full w-full transition-transform duration-700 group-hover:scale-105"
                />
                {/* Readability scrim */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                <div className="absolute -top-6 -right-6 h-20 w-20 rounded-full bg-white/5" />

                <div className="relative z-10 flex items-end justify-between gap-2">
                  <div>
                    <h4 className="text-lg font-bold drop-shadow-lg">{c.name}</h4>
                    <div className="mt-0.5 flex items-center gap-1 text-sm text-white/80">
                      <span className="material-symbols-outlined text-[14px]">school</span>
                      {count} {count === 1 ? t('university') : t('universities')}
                    </div>
                  </div>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/20 text-sm backdrop-blur-sm transition-all duration-300 group-hover:bg-accent group-hover:text-primary">
                    <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                  </span>
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      {/* Quick access */}
      <section className="px-4 pt-5">
        <div className="grid grid-cols-4 gap-2">
          {[
            { label: tn('studentId'), href: '/id', icon: 'contactless', tone: 'bg-primary/10 text-primary' },
            { label: tn('chat'), href: '/chat', icon: 'forum', tone: 'bg-accent/15 text-accent' },
            { label: tn('news'), href: '/news', icon: 'newspaper', tone: 'bg-secondary/10 text-secondary' },
            { label: tn('settings'), href: '/settings', icon: 'settings', tone: 'bg-surface-container-high text-primary' },
          ].map((a) => (
            <Link
              key={a.href}
              href={a.href}
              className="card-hover group flex flex-col items-center gap-1.5 rounded-2xl border border-outline-variant/20 bg-surface/60 p-3 text-center"
            >
              <span
                className={`flex h-10 w-10 items-center justify-center rounded-full ${a.tone} transition-transform duration-300 group-hover:scale-110`}
              >
                <span className="material-symbols-outlined">{a.icon}</span>
              </span>
              <span className="text-[11px] font-semibold leading-tight text-on-surface">{a.label}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Nearby universities */}
      <section className="px-4 pt-4">
        <NearbyUniversities />
      </section>

      {/* Featured Universities - curated carousel */}
      <section className="px-4 pt-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold text-primary">{t('featured')}</h3>
          <Link href="/discover" className="flex items-center gap-1 text-xs font-semibold text-primary-container transition-colors hover:text-primary">
            {t('allUniversities')}
            <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
          </Link>
        </div>
        <div className="-mx-4 flex gap-4 overflow-x-auto px-4 pb-4 hide-scrollbar snap-x">
          {featured.map((f) => (
            <Link
              key={f.id}
              href={`/university/${f.slug}`}
              className="group relative flex h-48 min-w-[280px] snap-start flex-col justify-end overflow-hidden rounded-2xl shadow-lg transition-all duration-500 hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="absolute inset-0">
                {f.image ? (
                  <Image
                    src={f.image}
                    alt={f.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-a via-brand-b to-brand-c">
                    <span className="text-4xl font-bold tracking-tight text-white/80">
                      {f.name.split(' ').filter((w) => w.length > 2).slice(0, 2).map((w) => w[0]).join('')}
                    </span>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
              </div>
              <div className="relative z-10 p-5">
                <div className="mb-1.5 flex items-center gap-1.5">
                  {f.logo && (
                    <Image
                      src={f.logo}
                      alt={`${f.name} logo`}
                      width={32}
                      height={32}
                      className="h-8 w-8 rounded-lg bg-white object-contain p-0.5 shadow ring-1 ring-white/40"
                    />
                  )}
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-medium text-white backdrop-blur-sm">
                    <span className="material-symbols-outlined text-[14px] text-amber-400" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                    {f.rating}
                  </span>
                  <span className="rounded-full bg-accent px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary">
                    {f.type}
                  </span>
                </div>
                <h4 className="text-lg font-bold text-white drop-shadow-lg">{f.name}</h4>
                <p className="flex items-center gap-1.5 text-sm text-white/80">
                  <CountryFlag country={f.location.country} className="h-3.5 w-[21px]" />
                  {f.location.city}, {f.location.country}
                </p>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-xs font-semibold text-white/90">{t('from', { tuition: f.tuitionUSD })}</span>
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/20 text-sm text-white transition-all duration-300 group-hover:bg-accent group-hover:text-primary">
                    <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Popular Programs Bento */}
      <section className="px-4 pb-8">
        <h3 className="mb-4 text-lg font-bold text-primary">{t('popularPrograms')}</h3>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Link href="/discover?program=cs" className="group relative col-span-2 flex h-40 flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-brand-b to-brand-a p-5 text-white transition-all duration-300 hover:shadow-xl active:scale-[0.98] md:col-span-2">
            <div className="absolute -bottom-6 -right-6 text-[120px] text-white/5 transition-all duration-500 group-hover:scale-110">
              <span className="material-symbols-outlined text-[120px]">terminal</span>
            </div>
            <div className="relative z-10">
              <span className="material-symbols-outlined mb-2 text-accent">code</span>
              <h4 className="text-xl font-bold">{t('cs')}</h4>
              <p className="mt-1 text-sm text-white/70">{t('csSub')}</p>
            </div>
            <div className="relative z-10 flex items-center gap-2 text-xs text-white/60">
              <span className="h-px flex-1 bg-white/20" />
              <span>{t('explore')}</span>
            </div>
          </Link>
          <Link href="/discover?program=med" className="group flex h-40 flex-col justify-between rounded-2xl bg-gradient-to-br from-secondary-container to-secondary p-5 text-on-secondary-fixed transition-all duration-300 hover:shadow-xl active:scale-[0.98]">
            <span className="material-symbols-outlined text-3xl text-on-secondary-container transition-transform duration-300 group-hover:scale-110">medical_services</span>
            <div>
              <h4 className="text-base font-bold">{t('med')}</h4>
              <p className="text-xs text-on-secondary-container/70">{t('medSub')}</p>
            </div>
            <span className="material-symbols-outlined ml-auto text-on-secondary-container/60">chevron_right</span>
          </Link>
          <Link href="/discover?program=eng" className="group flex h-40 flex-col justify-between rounded-2xl bg-gradient-to-br from-surface-container-high to-surface-container p-5 text-primary transition-all duration-300 hover:shadow-xl active:scale-[0.98]">
            <span className="material-symbols-outlined text-3xl transition-transform duration-300 group-hover:scale-110">engineering</span>
            <div>
              <h4 className="text-base font-bold">{t('eng')}</h4>
              <p className="text-xs text-on-surface-variant">{t('engSub')}</p>
            </div>
            <span className="material-symbols-outlined ml-auto text-primary/60">chevron_right</span>
          </Link>
          <Link href="/discover?program=bus" className="group relative col-span-2 flex items-center justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-tertiary-container to-tertiary p-5 text-white transition-all duration-300 hover:shadow-xl active:scale-[0.98] md:col-span-2">
            <div className="absolute -right-4 -top-4 text-6xl text-white/5 transition-all duration-500 group-hover:scale-110">
              <span className="material-symbols-outlined text-6xl">payments</span>
            </div>
            <div className="relative z-10 flex items-center gap-3">
              <span className="material-symbols-outlined text-3xl text-accent">payments</span>
              <div>
                <h4 className="text-lg font-bold">{t('bus')}</h4>
                <p className="text-sm text-white/70">{t('busSub')}</p>
              </div>
            </div>
            <span className="material-symbols-outlined relative z-10 text-white/60">chevron_right</span>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-outline-variant/40 bg-surface-container-lowest px-4 pb-8 pt-8 animate-fade-in-up delay-300">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-2xl text-primary-container">school</span>
          <span className="text-xl font-bold tracking-tight text-primary">
            East<span className="text-primary-container">Link</span>
          </span>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-on-surface-variant">
          {tf('tagline')}
        </p>

        <div className="mt-5 grid grid-cols-2 gap-6">
          <div>
            <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-primary">{tf('explore')}</h4>
            <ul className="flex flex-col gap-2">
              {[
                { label: tf('discover'), href: '/discover' },
                { label: tf('admissions'), href: '/admissions' },
                { label: tf('requirementChecker'), href: '/checker' },
                { label: tf('applyOnline'), href: '/apply' },
                { label: tf('scholarships'), href: '/scholarships' },
                { label: tf('accommodation'), href: '/accommodations' },
                { label: tf('visa'), href: '/visa' },
                { label: tf('events'), href: '/events' },
                { label: tf('news'), href: '/news' },
                { label: tf('chat'), href: '/chat' },
                { label: tf('studentId'), href: '/id' },
              ].map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-on-surface-variant transition-colors hover:text-primary">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-primary">{tf('company')}</h4>
            <ul className="flex flex-col gap-2">
              {[
                { label: tf('about'), href: '/about' },
                { label: tf('services'), href: '/services' },
                { label: tf('contact'), href: '/contact' },
                { label: tf('faq'), href: '/faq' },
                { label: tf('terms'), href: '/terms' },
                { label: tf('privacy'), href: '/privacy' },
              ].map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-on-surface-variant transition-colors hover:text-primary">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-6 border-t border-outline-variant/30 pt-4 text-center text-xs text-on-surface-variant">
          {tf('rights')}
        </div>
      </footer>

      {/* FAB */}
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className="gold-glow fixed bottom-24 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-accent to-amber-600 text-primary shadow-xl transition-all duration-300 hover:scale-110 hover:shadow-2xl active:scale-90"
        aria-label={t('scrollTop')}
      >
        <span className="material-symbols-outlined text-[28px]">arrow_upward</span>
      </button>
    </Layout>
  )
}
