'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useRouter } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
import { getSuggestions, type SearchResult } from '@/lib/universitySearch'
import CountryFlag from './CountryFlag'
import CountryName from './CountryName'

interface SearchAutocompleteProps {
  variant?: 'hero' | 'default'
  autoFocus?: boolean
  onNavigate?: () => void
}

const MAX_SUGGESTIONS = 7

export default function SearchAutocomplete({
  variant = 'default',
  autoFocus = false,
  onNavigate,
}: SearchAutocompleteProps) {
  const t = useTranslations('Search')
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const [position, setPosition] = useState<{ top: number; left: number; width: number } | null>(null)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const portalRef = useRef<HTMLDivElement>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const isHero = variant === 'hero'

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current)
    const q = query.trim()
    if (q.length < 2) return
    timerRef.current = setTimeout(() => {
      setResults(getSuggestions(q, MAX_SUGGESTIONS))
      setOpen(true)
      setActiveIndex(-1)
    }, 120)
    return () => { if (timerRef.current) clearTimeout(timerRef.current) }
  }, [query])

  useEffect(() => {
    const updatePosition = () => {
      if (!inputRef.current) return
      const r = inputRef.current.getBoundingClientRect()
      setPosition({ top: r.bottom + 8, left: r.left, width: r.width })
    }
    if (open) {
      updatePosition()
      window.addEventListener('scroll', updatePosition, true)
      window.addEventListener('resize', updatePosition)
      return () => {
        window.removeEventListener('scroll', updatePosition, true)
        window.removeEventListener('resize', updatePosition)
      }
    }
  }, [open])

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const el = e.target as Element
      if (!wrapperRef.current?.contains(el) && !portalRef.current?.contains(el)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const go = (slug: string) => {
    setOpen(false)
    onNavigate?.()
    router.push(`/university/${slug}`)
  }

  const goToDiscover = () => {
    const q = query.trim()
    setOpen(false)
    onNavigate?.()
    router.push(q ? `/discover?q=${encodeURIComponent(q)}` : '/discover')
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open || results.length === 0) {
      if (e.key === 'Enter') goToDiscover()
      return
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((i) => (i + 1) % results.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((i) => (i - 1 + results.length) % results.length)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (activeIndex >= 0 && results[activeIndex]) go(results[activeIndex].university.slug)
      else goToDiscover()
    } else if (e.key === 'Escape') {
      setOpen(false)
      inputRef.current?.blur()
    }
  }

  const inputClasses = isHero
    ? 'w-full rounded-2xl border border-white/20 bg-white/10 py-3.5 pl-11 pr-10 text-sm text-white outline-none transition-all placeholder:text-white/50 backdrop-blur-md focus:border-white/40 focus:bg-white/15 focus:ring-2 focus:ring-white/10'
    : 'w-full rounded-2xl border border-outline-variant bg-surface-container-lowest py-3.5 pl-11 pr-10 text-sm text-on-surface shadow-sm outline-none transition-all duration-300 placeholder:text-on-surface-variant/50 focus:border-primary focus:shadow-lg focus:ring-2 focus:ring-primary/20'

  return (
    <div ref={wrapperRef} className="relative">
      <span className={`material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-[20px] ${isHero ? 'text-white/60' : 'text-primary'}`}>
        search
      </span>
      <input
        ref={inputRef}
        type="text"
        value={query}
        autoFocus={autoFocus}
        onChange={(e) => {
          const value = e.target.value
          setQuery(value)
          if (value.trim().length < 2) {
            setResults([])
            setOpen(false)
            setActiveIndex(-1)
          }
        }}
        onKeyDown={handleKeyDown}
        onFocus={() => { if (query.trim().length >= 2) setOpen(true) }}
        placeholder={t('placeholder')}
        aria-label={t('ariaSearch')}
        className={inputClasses}
      />
      {query && (
        <button
          onClick={() => { setQuery(''); setResults([]); setOpen(false); inputRef.current?.focus() }}
          className={`material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-[18px] ${isHero ? 'text-white/60 hover:text-white' : 'text-on-surface-variant hover:text-on-surface'}`}
          aria-label={t('clear')}
        >
          close
        </button>
      )}

      {open && position && typeof document !== 'undefined' && createPortal(
        <div
          ref={portalRef}
          style={{ position: 'fixed', top: position.top, left: position.left, width: position.width }}
          className={`z-50 overflow-hidden rounded-2xl border shadow-2xl backdrop-blur-xl animate-scale-in ${
            isHero ? 'border-white/10 bg-surface/95' : 'border-outline-variant/50 bg-surface/95'
          }`}
        >
          {results.length > 0 ? (
            <>
              <div className="max-h-[60vh] overflow-y-auto py-1.5">
                {results.map((r, i) => (
                  <button
                    key={r.university.id}
                    onClick={() => go(r.university.slug)}
                    onMouseEnter={() => setActiveIndex(i)}
                    className={`flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors ${
                      i === activeIndex ? 'bg-primary/10' : ''
                    }`}
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-container/15 text-primary">
                      <span className="material-symbols-outlined text-[18px]">school</span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-on-surface">{r.university.name}</span>
                      <span className="block truncate text-xs text-on-surface-variant">
                        <CountryFlag country={r.university.location.country} className="mr-1 h-3 w-[18px] align-[-2px]" />
                        {r.university.location.city} · <CountryName country={r.university.location.country} /> · {r.university.type}
                      </span>
                    </span>
                    <span className="shrink-0 rounded-full bg-surface-variant px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-on-surface-variant">
                      {r.university.badge ?? t('university')}
                    </span>
                  </button>
                ))}
              </div>
              <button
                onClick={goToDiscover}
                className={`flex w-full items-center justify-center gap-2 border-t py-3 text-xs font-semibold transition-colors ${
                  isHero
                    ? 'border-white/10 text-on-surface-variant hover:text-primary'
                    : 'border-outline-variant/40 text-on-surface-variant hover:bg-primary/10 hover:text-primary'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">travel_explore</span>
                {t('seeAll', { q: query.trim() })}
              </button>
            </>
          ) : (
            <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
              <span className="material-symbols-outlined text-4xl text-on-surface-variant/30">search_off</span>
              <p className="text-sm font-medium text-on-surface-variant">
                {t('noResults', { q: query.trim() })}
              </p>
              <button
                onClick={goToDiscover}
                className="text-xs font-semibold text-primary hover:underline"
              >
                {t('searchAll')}
              </button>
            </div>
          )}
        </div>,
        document.body
      )}
    </div>
  )
}
