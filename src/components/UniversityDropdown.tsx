'use client'

import { useMemo, useRef, useState } from 'react'
import { useEffect } from 'react'
import { Link } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
import { universities, countries, getFeaturedUniversities } from '@/data/universities'
import CountryFlag from './CountryFlag'
import CountryName from './CountryName'
import { searchUniversities } from '@/lib/universitySearch'
import { useDataTr } from './DataI18nProvider'

export default function UniversityDropdown() {
  const t = useTranslations('Search')
  const td = useDataTr()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const toggle = () => {
    setOpen((o) => !o)
    setQuery('')
  }

  const searching = query.trim().length > 0

  const results = useMemo(() => {
    const q = query.trim()
    if (!q) return []
    return searchUniversities(q, { pool: universities }).slice(0, 6).map((r) => r.university)
  }, [query])

  const featured = useMemo(() => getFeaturedUniversities(), [])

  return (
    <div ref={ref} className="relative">
      <button
        onClick={toggle}
        className={`flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium transition-all active:scale-95 ${
          open
            ? 'bg-primary-container text-on-primary shadow-lg'
            : 'bg-surface-container-low text-on-surface-variant hover:bg-primary-container hover:text-on-primary hover:shadow-lg'
        }`}
        aria-label={t('ariaSearch')}
        aria-expanded={open}
      >
        <span className="material-symbols-outlined text-[20px]">school</span>
        <span className="hidden min-[380px]:inline">{t('universities')}</span>
        <span className={`material-symbols-outlined text-[18px] transition-transform duration-200 ${open ? 'rotate-180' : ''}`}>
          keyboard_arrow_down
        </span>
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-[340px] animate-scale-in overflow-hidden rounded-2xl border border-outline-variant/50 bg-surface shadow-2xl backdrop-blur-xl sm:w-[400px]">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-outline-variant/20 px-4 py-3">
            <p className="font-headline-sm text-[15px] text-primary">
              {t('browseUniversities', { count: universities.length })}
            </p>
            <button
              onClick={() => setOpen(false)}
              className="flex h-8 w-8 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-variant"
              aria-label={t('close')}
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          </div>

          {/* Search */}
          <div className="px-4 pt-3">
            <div className="flex items-center gap-2 rounded-xl border border-outline-variant/60 bg-surface-container-lowest px-3 py-2.5 transition-all focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/15">
              <span className="material-symbols-outlined text-[18px] text-primary">search</span>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('searchPlaceholder')}
                className="flex-1 bg-transparent text-sm text-on-surface outline-none placeholder:text-on-surface-variant/50"
                aria-label={t('ariaSearch')}
              />
              {searching && (
                <button onClick={() => setQuery('')} className="text-on-surface-variant hover:text-on-surface" aria-label={t('clear')}>
                  <span className="material-symbols-outlined text-[16px]">close</span>
                </button>
              )}
            </div>
          </div>

          {/* Body */}
          <div className="max-h-[55vh] overflow-y-auto px-4 pb-4 pt-3">
            {searching ? (
              results.length > 0 ? (
                <div className="flex flex-col gap-1">
                  {results.map((u) => (
                    <Link
                      key={u.id}
                      href={`/university/${u.slug}`}
                      onClick={() => { setOpen(false); setQuery('') }}
                      className="flex items-center gap-3 rounded-xl px-2.5 py-2 transition-colors hover:bg-surface-variant"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-container/20 text-primary">
                        <span className="material-symbols-outlined text-[18px]">school</span>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-on-surface">{td(u.name)}</span>
                        <span className="block truncate text-xs text-on-surface-variant">
                          <CountryFlag country={u.location.country} className="mr-1 h-3 w-[18px] align-[-2px]" />
                          {td(u.location.city)}, <CountryName country={u.location.country} />
                        </span>
                      </span>
                      <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        u.type === 'Private' ? 'bg-accent/15 text-accent' : 'bg-primary/10 text-primary'
                      }`}>
                        {td(u.type)}
                      </span>
                    </Link>
                  ))}
                  <Link
                    href={`/discover?q=${encodeURIComponent(query.trim())}`}
                    onClick={() => { setOpen(false); setQuery('') }}
                    className="mt-1 flex items-center justify-center gap-1.5 rounded-xl bg-primary/5 px-3 py-2.5 text-xs font-semibold text-primary transition-colors hover:bg-primary/10"
                  >
                    <span className="material-symbols-outlined text-[16px]">travel_explore</span>
                    {t('seeAll', { q: query.trim() })}
                  </Link>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2 py-8 text-center">
                  <span className="material-symbols-outlined text-4xl text-on-surface-variant/25">search_off</span>
                  <p className="text-sm font-medium text-on-surface-variant">{t('noResults', { q: query.trim() })}</p>
                  <Link href="/discover" onClick={() => { setOpen(false); setQuery('') }} className="text-xs font-semibold text-primary hover:underline">
                    {t('searchAll')}
                  </Link>
                </div>
              )
            ) : (
              <>
                {/* Featured */}
                <p className="px-1 pb-2 text-[11px] font-bold uppercase tracking-wider text-on-surface-variant/60">{t('featured')}</p>
                <div className="mb-4 grid grid-cols-2 gap-1.5">
                  {featured.slice(0, 4).map((u) => (
                    <Link
                      key={u.id}
                      href={`/university/${u.slug}`}
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-2 rounded-xl bg-surface-container-low px-2.5 py-2 transition-colors hover:bg-surface-variant"
                    >
                      <span className="h-2 w-2 shrink-0 rounded-full bg-accent" />
                      <span className="truncate text-xs font-medium text-on-surface">{td(u.name)}</span>
                    </Link>
                  ))}
                </div>

                {/* Browse by country */}
                <p className="px-1 pb-2 text-[11px] font-bold uppercase tracking-wider text-on-surface-variant/60">{t('browseByCountry')}</p>
                <div className="mb-4 grid grid-cols-3 gap-1.5">
                  {countries.map((c) => {
                    const unis = universities.filter((u) => u.location.country === c.name)
                    if (unis.length === 0) return null
                    return (
                      <Link
                        key={c.slug}
                        href={`/countries/${c.slug}`}
                        onClick={() => setOpen(false)}
                        className="group flex flex-col items-center gap-1 rounded-xl border border-outline-variant/30 px-2 py-3 text-center transition-all hover:border-accent/40 hover:bg-accent/5"
                      >
                        <CountryFlag country={c.name} className="h-5 w-[30px] transition-transform group-hover:scale-110" />
                        <span className="w-full truncate text-[11px] font-semibold text-on-surface"><CountryName country={c.name} /></span>
                        <span className="text-[10px] font-medium text-on-surface-variant/70">{unis.length} {t('unis')}</span>
                      </Link>
                    )
                  })}
                </div>
              </>
            )}
          </div>

          {/* Footer CTA */}
          <div className="border-t border-outline-variant/20 p-3">
            <Link
              href="/discover"
              onClick={() => { setOpen(false); setQuery('') }}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-a to-brand-b px-4 py-2.5 text-sm font-semibold text-white shadow-md transition-all hover:brightness-110 active:scale-[0.98]"
            >
              <span className="material-symbols-outlined text-[18px]">explore</span>
              {t('exploreAll')}
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
