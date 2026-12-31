'use client'

import { useEffect, useRef, useState } from 'react'
import { Link, useRouter } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
import Image from 'next/image'
import Layout from '@/components/Layout'
import SearchAutocomplete from '@/components/SearchAutocomplete'
import { universities, countries, getFeaturedUniversities } from '@/data/universities'
import { scholarships } from '@/data/scholarships'
import { events } from '@/data/events'
import { news, newsCategories } from '@/data/news'
import { deadlines } from '@/data/deadlines'
import CountryFlag from '@/components/CountryFlag'
import CountryName from '@/components/CountryName'
import NearbyUniversities from '@/components/NearbyUniversities'
import { useDataTr } from '@/components/DataI18nProvider'

function CountUp({ target, suffix = '' }: { target: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [val, setVal] = useState(0)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let raf = 0
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        obs.disconnect()
        const start = performance.now()
        const dur = 1200
        const tick = (now: number) => {
          const p = Math.min((now - start) / dur, 1)
          setVal(Math.round(target * (1 - Math.pow(1 - p, 3))))
          if (p < 1) raf = requestAnimationFrame(tick)
        }
        raf = requestAnimationFrame(tick)
      },
      { threshold: 0.4 },
    )
    obs.observe(el)
    return () => {
      obs.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [target])

  return (
    <span ref={ref}>
      {val.toLocaleString()}
      {suffix}
    </span>
  )
}

export default function HomePage() {
  const t = useTranslations('Home')
  const tf = useTranslations('Footer')
  const ts = useTranslations('Search')
  const tn = useTranslations('Nav')
  const td = useDataTr()
  const router = useRouter()
  const [selectedCountry, setSelectedCountry] = useState('')
  const [dropdownOpen, setDropdownOpen] = useState(false)

  const featured = getFeaturedUniversities()

  const uniSliderRef = useRef<HTMLDivElement>(null)
  const [drag, setDrag] = useState<{ x: number; scrollLeft: number } | null>(null)
  const dragDistance = useRef(0)

  const isRtl = () => document.documentElement.getAttribute('dir') === 'rtl'

  const scrollSlider = (dir: 1 | -1) => {
    const factor = isRtl() ? -1 : 1
    uniSliderRef.current?.scrollBy({ left: dir * factor * 320, behavior: 'smooth' })
  }

  const schSliderRef = useRef<HTMLDivElement>(null)
  const [schDrag, setSchDrag] = useState<{ x: number; scrollLeft: number } | null>(null)
  const schDragDistance = useRef(0)

  const scrollSchSlider = (dir: 1 | -1) => {
    const factor = isRtl() ? -1 : 1
    schSliderRef.current?.scrollBy({ left: dir * factor * 320, behavior: 'smooth' })
  }

  const today = new Date()
  const nextDeadline = deadlines
    .filter((d) => !d.ongoing && new Date(d.date) >= today)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0]
  const daysLeft = nextDeadline
    ? Math.max(1, Math.ceil((new Date(nextDeadline.date).getTime() - today.getTime()) / 86400000))
    : null
  const spotlightScholarships = [...scholarships].sort((a, b) => b.amountUSD - a.amountUSD).slice(0, 6)
  const marqueeList = universities.slice(0, 16)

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
                  <div className="absolute left-0 top-full z-50 mt-2 w-full animate-scale-in overflow-y-auto overscroll-contain rounded-2xl border border-white/20 bg-surface/95 p-2 shadow-2xl backdrop-blur-xl max-h-[min(60vh,24rem)]">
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
                        <span className="font-medium"><CountryName country={c.name} /></span>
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
                    <h4 className="text-lg font-bold drop-shadow-lg"><CountryName country={c.name} /></h4>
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

      {/* Live stats */}
      <section className="px-4 pt-6">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            { value: universities.length, label: t('statsUniversities'), icon: 'school' },
            { value: countries.length, label: t('statsCountries'), icon: 'public' },
            { value: scholarships.length, label: t('statsScholarships'), icon: 'workspace_premium' },
            { value: 12500, label: t('statsStudents'), icon: 'diversity_3', suffix: '+' },
          ].map((s) => (
            <div key={s.label} className="rounded-2xl border border-outline-variant/20 bg-surface-container-lowest p-4 text-center shadow-sm transition-all hover:shadow-md">
              <span className="material-symbols-outlined text-2xl text-accent">{s.icon}</span>
              <div className="mt-1 text-2xl font-bold tracking-tight text-primary">
                <CountUp target={s.value} suffix={s.suffix ?? ''} />
              </div>
              <div className="mt-0.5 text-[10px] font-semibold uppercase tracking-wide text-on-surface-variant">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Next deadline countdown */}
      {nextDeadline && daysLeft !== null && (
        <section className="px-4 pt-5">
          <Link
            href="/deadlines"
            className="group flex items-center gap-3 rounded-2xl bg-gradient-to-r from-primary to-primary-container p-4 text-on-primary shadow-md transition-all hover:shadow-xl active:scale-[0.99]"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/20">
              <span className="material-symbols-outlined">hourglass_top</span>
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-white/70">{t('nextDeadline')}</p>
              <p className="truncate text-sm font-bold">{td(nextDeadline.title)}</p>
              {nextDeadline.universityName && <p className="truncate text-xs text-white/70">{td(nextDeadline.universityName)}</p>}
            </div>
            <span className="shrink-0 rounded-full bg-accent px-3 py-1.5 text-xs font-bold text-primary">{t('daysLeft', { days: daysLeft })}</span>
          </Link>
        </section>
      )}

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
        <div className="mb-4 flex items-center justify-between gap-2">
          <h3 className="text-lg font-bold text-primary">{t('featured')}</h3>
          <div className="flex items-center gap-1.5">
            <div className="mr-1 flex items-center gap-1">
              <button
                onClick={() => scrollSlider(-1)}
                aria-label={t('prev')}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-outline-variant/40 bg-surface-container-lowest text-on-surface-variant transition-all hover:bg-primary/10 hover:text-primary active:scale-90"
              >
                <span className="material-symbols-outlined text-[18px]">chevron_left</span>
              </button>
              <button
                onClick={() => scrollSlider(1)}
                aria-label={t('next')}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-outline-variant/40 bg-surface-container-lowest text-on-surface-variant transition-all hover:bg-primary/10 hover:text-primary active:scale-90"
              >
                <span className="material-symbols-outlined text-[18px]">chevron_right</span>
              </button>
            </div>
            <Link href="/discover" className="flex items-center gap-1 text-xs font-semibold text-primary-container transition-colors hover:text-primary">
              {t('allUniversities')}
              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </Link>
          </div>
        </div>
        <div
          ref={uniSliderRef}
          onPointerDown={(e) => {
            if (e.pointerType !== 'mouse') return
            dragDistance.current = 0
            setDrag({ x: e.clientX, scrollLeft: uniSliderRef.current?.scrollLeft ?? 0 })
          }}
          onPointerMove={(e) => {
            if (!drag) return
            const dist = e.clientX - drag.x
            dragDistance.current = Math.max(dragDistance.current, Math.abs(dist))
            if (uniSliderRef.current) uniSliderRef.current.scrollLeft = drag.scrollLeft - dist
          }}
          onPointerUp={() => setDrag(null)}
          onPointerLeave={() => setDrag(null)}
          onClickCapture={(e) => {
            if (dragDistance.current > 6) {
              e.preventDefault()
              e.stopPropagation()
              dragDistance.current = 0
            }
          }}
          className={`-mx-4 flex gap-4 overflow-x-auto px-4 pb-4 hide-scrollbar snap-x select-none ${drag ? 'cursor-grabbing' : 'cursor-grab'}`}
        >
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
                    {td(f.type)}
                  </span>
                </div>
                <h4 className="text-lg font-bold text-white drop-shadow-lg">{td(f.name)}</h4>
                <p className="flex items-center gap-1.5 text-sm text-white/80">
                  <CountryFlag country={f.location.country} className="h-3.5 w-[21px]" />
                  {td(f.location.city)}, <CountryName country={f.location.country} />
                </p>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-xs font-semibold text-white/90">{t('from', { tuition: '$' + f.tuitionUSD.toLocaleString() })}</span>
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/20 text-sm text-white transition-all duration-300 group-hover:bg-accent group-hover:text-primary">
                    <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Scholarships spotlight */}
      <section className="px-4 pt-6">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h3 className="text-lg font-bold text-primary">{t('scholarshipSpotlight')}</h3>
          <div className="flex items-center gap-1.5">
            <div className="mr-1 flex items-center gap-1">
              <button
                onClick={() => scrollSchSlider(-1)}
                aria-label={t('prev')}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-outline-variant/40 bg-surface-container-lowest text-on-surface-variant transition-all hover:bg-primary/10 hover:text-primary active:scale-90"
              >
                <span className="material-symbols-outlined text-[18px]">chevron_left</span>
              </button>
              <button
                onClick={() => scrollSchSlider(1)}
                aria-label={t('next')}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-outline-variant/40 bg-surface-container-lowest text-on-surface-variant transition-all hover:bg-primary/10 hover:text-primary active:scale-90"
              >
                <span className="material-symbols-outlined text-[18px]">chevron_right</span>
              </button>
            </div>
            <Link href="/scholarships" className="flex items-center gap-1 text-xs font-semibold text-primary-container transition-colors hover:text-primary">
              {t('viewAll')}
              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </Link>
          </div>
        </div>
        <div
          ref={schSliderRef}
          onPointerDown={(e) => {
            if (e.pointerType !== 'mouse') return
            schDragDistance.current = 0
            setSchDrag({ x: e.clientX, scrollLeft: schSliderRef.current?.scrollLeft ?? 0 })
          }}
          onPointerMove={(e) => {
            if (!schDrag) return
            const dist = e.clientX - schDrag.x
            schDragDistance.current = Math.max(schDragDistance.current, Math.abs(dist))
            if (schSliderRef.current) schSliderRef.current.scrollLeft = schDrag.scrollLeft - dist
          }}
          onPointerUp={() => setSchDrag(null)}
          onPointerLeave={() => setSchDrag(null)}
          onClickCapture={(e) => {
            if (schDragDistance.current > 6) {
              e.preventDefault()
              e.stopPropagation()
              schDragDistance.current = 0
            }
          }}
          className={`-mx-4 flex gap-4 overflow-x-auto px-4 pb-4 hide-scrollbar snap-x select-none ${schDrag ? 'cursor-grabbing' : 'cursor-grab'}`}
        >
          {spotlightScholarships.map((s) => (
            <Link
              key={s.id}
              href={`/scholarships/${s.id}`}
              className="group flex min-w-[280px] snap-start flex-col gap-2 overflow-hidden rounded-2xl border border-outline-variant/20 bg-surface-container-lowest shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="relative h-28 overflow-hidden">
                <Image src={s.image ?? ''} alt={s.name} fill sizes="280px" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-black/50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white backdrop-blur-sm">
                  <span className="material-symbols-outlined text-[13px]">workspace_premium</span>
                  {td(s.funding)}
                </span>
              </div>
              <div className="flex flex-col gap-2 px-5 pb-5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h4 className="line-clamp-2 text-sm font-bold leading-snug text-on-surface">{td(s.name)}</h4>
                    <p className="mt-0.5 line-clamp-1 text-xs text-on-surface-variant">{td(s.provider)}</p>
                  </div>
                </div>
                <p className="text-xl font-bold text-primary">{td(s.amount)}</p>
                <div className="flex items-center gap-1 text-xs text-on-surface-variant">
                  <span className="material-symbols-outlined text-[14px]">flag</span>
                  <CountryName country={s.country} />
                </div>
                <div className="mt-auto flex items-center justify-between border-t border-outline-variant/20 pt-3">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-on-surface-variant">
                    <span className="material-symbols-outlined text-[14px]">event</span>
                    {td(s.deadline)}
                  </span>
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-primary transition-all duration-300 group-hover:bg-accent group-hover:text-primary">
                    <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Upcoming events */}
      <section className="px-4 pt-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold text-primary">{t('upcomingEvents')}</h3>
          <Link href="/events" className="flex items-center gap-1 text-xs font-semibold text-primary-container transition-colors hover:text-primary">
            {t('viewAll')}
            <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
          </Link>
        </div>
        <div className="-mx-4 flex gap-4 overflow-x-auto px-4 pb-4 hide-scrollbar snap-x">
          {events.slice(0, 3).map((e) => (
            <Link
              key={e.id}
              href={`/events/${e.id}`}
              className="group w-[240px] shrink-0 snap-start overflow-hidden rounded-2xl border border-outline-variant/20 bg-surface-container-lowest shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="relative h-32 overflow-hidden">
                <Image src={e.image} alt={e.title} fill sizes="240px" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                <span className="absolute left-2.5 top-2.5 rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-on-primary">{td(e.type)}</span>
              </div>
              <div className="flex flex-col gap-1.5 p-3.5">
                <h4 className="line-clamp-2 text-sm font-bold leading-snug text-on-surface">{td(e.title)}</h4>
                <p className="line-clamp-1 text-xs text-on-surface-variant">{td(e.university)}</p>
                <div className="flex items-center gap-2 text-[11px] text-on-surface-variant">
                  <span className="inline-flex items-center gap-0.5">
                    <span className="material-symbols-outlined text-[13px]">calendar_today</span>
                    {td(e.date)}
                  </span>
                  <span className="inline-flex items-center gap-0.5">
                    <span className="material-symbols-outlined text-[13px]">schedule</span>
                    {td(e.time)}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Latest news */}
      <section className="px-4 pt-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold text-primary">{t('latestNews')}</h3>
          <Link href="/news" className="flex items-center gap-1 text-xs font-semibold text-primary-container transition-colors hover:text-primary">
            {t('viewAll')}
            <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {news.slice(0, 3).map((n) => {
            const cat = newsCategories[n.category]
            return (
              <Link
                key={n.id}
                href={`/news/${n.id}`}
                className="group overflow-hidden rounded-2xl border border-outline-variant/20 bg-surface-container-lowest shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="relative h-36 overflow-hidden">
                  <Image src={n.image} alt={n.title} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                  <span
                    className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white"
                    style={{ backgroundColor: cat.tone }}
                  >
                    <span className="material-symbols-outlined text-[12px]">{cat.icon}</span>
                    {td(cat.short)}
                  </span>
                </div>
                <div className="flex flex-col gap-1.5 p-3.5">
                  <h4 className="line-clamp-2 text-sm font-bold leading-snug text-on-surface">{td(n.title)}</h4>
                  <p className="line-clamp-2 text-xs leading-relaxed text-on-surface-variant">{td(n.excerpt)}</p>
                  <p className="text-[11px] font-semibold text-primary">{td(n.date)}</p>
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      {/* AI assistant teaser */}
      <section className="px-4 pt-6">
        <Link
          href="/chat"
          className="group relative flex items-center gap-4 overflow-hidden rounded-2xl bg-gradient-to-br from-brand-b via-brand-c to-brand-a p-5 text-white shadow-lg transition-all hover:shadow-xl active:scale-[0.99]"
        >
          <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10 blur-2xl transition-all duration-500 group-hover:scale-150" />
          <div className="absolute -bottom-10 -left-6 h-28 w-28 rounded-full bg-accent/20 blur-2xl" />
          <span className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-sm transition-transform duration-300 group-hover:scale-110">
            <span className="material-symbols-outlined text-2xl">smart_toy</span>
          </span>
          <div className="relative z-10 min-w-0 flex-1">
            <h4 className="text-base font-bold">{t('aiTitle')}</h4>
            <p className="mt-0.5 text-xs leading-relaxed text-white/70">{t('aiSub')}</p>
          </div>
          <span className="relative z-10 hidden shrink-0 items-center gap-1 rounded-full bg-accent px-4 py-2 text-xs font-bold text-primary transition-transform duration-300 group-hover:scale-105 sm:inline-flex">
            {t('aiCta')}
            <span className="material-symbols-outlined text-[15px]">forum</span>
          </span>
        </Link>
      </section>

      {/* Trust marquee */}
      <section className="px-4 pt-6">
        <p className="mb-3 text-center text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">{t('trustTitle')}</p>
        <div className="marquee-pause -mx-4 overflow-hidden">
          <div className="animate-marquee flex w-max gap-3">
            {[...marqueeList, ...marqueeList].map((u, i) => (
              <Link
                key={`${u.slug}-${i}`}
                href={`/university/${u.slug}`}
                className="flex shrink-0 items-center gap-2 rounded-full border border-outline-variant/20 bg-surface-container-lowest px-4 py-2 shadow-sm transition-colors hover:border-primary/40"
              >
                {u.logo ? (
                  <Image src={u.logo} width={22} height={22} alt="" className="h-[22px] w-[22px] rounded-md bg-white object-contain p-0.5 ring-1 ring-outline-variant/30" />
                ) : (
                  <span className="material-symbols-outlined text-[18px] text-primary">school</span>
                )}
                <span className="whitespace-nowrap text-xs font-semibold text-on-surface">{td(u.name)}</span>
              </Link>
            ))}
          </div>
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
            East African <span className="text-primary-container">Universities</span>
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
        className="gold-glow fixed bottom-24 right-6 z-40 md:hidden flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-accent to-amber-600 text-primary shadow-xl transition-all duration-300 hover:scale-110 hover:shadow-2xl active:scale-90"
        aria-label={t('scrollTop')}
      >
        <span className="material-symbols-outlined text-[28px]">arrow_upward</span>
      </button>
    </Layout>
  )
}
