'use client'

import { useCallback, useState } from 'react'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { universities } from '@/data/universities'
import { getCoordsFor, getCurrentPosition, haversineKm, type LatLng } from '@/lib/location'
import { useAppSettings } from '@/lib/useAppSettings'
import CountryFlag from './CountryFlag'
import CountryName from './CountryName'
import { useDataTr } from './DataI18nProvider'

interface NearResult {
  id: string
  name: string
  slug: string
  city: string
  country: string
  distance: number
  precise: boolean
}

type Status = 'idle' | 'locating' | 'ready' | 'unavailable'

export default function NearbyUniversities() {
  const t = useTranslations('Nearby')
  const td = useDataTr()
  const { update } = useAppSettings()
  const [status, setStatus] = useState<Status>('idle')
  const [results, setResults] = useState<NearResult[]>([])

  const locate = useCallback(async () => {
    setStatus('locating')
    const pos = await getCurrentPosition()
    if (!pos) {
      setStatus('unavailable')
      return
    }
    const me: LatLng = { lat: pos.lat, lng: pos.lng }
    const ranked = universities
      .map((u) => {
        const coords = getCoordsFor(u.location.city, u.location.country)
        return {
          id: u.id,
          name: u.name,
          slug: u.slug,
          city: u.location.city,
          country: u.location.country,
          distance: haversineKm(me, coords),
          precise: coords.lat !== 0 || coords.lng !== 0,
        }
      })
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 5)
    setResults(ranked)
    setStatus('ready')
  }, [])

  const handleLocate = useCallback(() => {
    update({ locationEnabled: true })
    locate()
  }, [update, locate])

  return (
    <div className="animate-fade-in-up rounded-2xl border border-outline-variant/20 bg-surface-container-low p-5">
      <div className="mb-1 flex items-center gap-2">
        <span className="material-symbols-outlined text-accent">near_me</span>
        <h3 className="font-headline-sm text-headline-sm font-bold text-primary">{t('title')}</h3>
      </div>
      <p className="mb-4 text-sm text-on-surface-variant">{t('subtitle')}</p>

      {status === 'idle' && (
        <button
          onClick={handleLocate}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-on-primary shadow-md transition-all hover:shadow-lg active:scale-[0.98]"
        >
          <span className="material-symbols-outlined text-[18px]">my_location</span>
          {t('useLocation')}
        </button>
      )}

      {status === 'locating' && (
        <div className="flex items-center justify-center gap-2 py-4 text-sm text-on-surface-variant">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-outline-variant border-t-accent" />
          {t('locating')}
        </div>
      )}

      {status === 'unavailable' && (
        <div className="py-1">
          <p className="mb-3 flex items-start gap-2 text-sm text-on-surface-variant">
            <span className="material-symbols-outlined text-[18px] text-accent">location_off</span>
            {t('unavailable')}
          </p>
          <button
            onClick={handleLocate}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-outline-variant/40 px-4 py-2.5 text-sm font-semibold text-primary transition-all active:scale-[0.98]"
          >
            {t('retry')}
          </button>
        </div>
      )}

      {status === 'ready' && (
        <div className="space-y-2">
          {results.map((r) => (
            <Link
              key={r.id}
              href={`/university/${r.slug}`}
              className="card-hover flex items-center gap-3 rounded-xl border border-outline-variant/20 bg-surface/70 p-3"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-on-surface">{td(r.name)}</p>
                <p className="flex items-center gap-1.5 text-xs text-on-surface-variant">
                  <CountryFlag country={r.country} className="h-3 w-[18px]" />
                  {td(r.city)}, <CountryName country={r.country} />
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                {r.distance} {t('km')}
              </span>
            </Link>
          ))}
          <p className="pt-1 text-[11px] text-on-surface-variant/70">{t('approx')}</p>
        </div>
      )}
    </div>
  )
}
