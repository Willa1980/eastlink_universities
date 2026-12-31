'use client'

import { useTranslations } from 'next-intl'
import { getCoordsFor, hasPreciseCoords } from '@/lib/location'
import CountryName from './CountryName'

interface UniversityMapProps {
  city: string
  country: string
  name: string
  address?: string
}

export default function UniversityMap({ city, country, name, address }: UniversityMapProps) {
  const t = useTranslations('Directory')
  const hasCoords = hasPreciseCoords(city, country)
  const { lat, lng } = getCoordsFor(city, country)

  const mapsUrl = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=15/${lat}/${lng}`
  const embedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${(lng - 0.025).toFixed(4)}%2C${(lat - 0.018).toFixed(4)}%2C${(lng + 0.025).toFixed(4)}%2C${(lat + 0.018).toFixed(4)}&layer=mapnik&marker=${lat}%2C${lng}`

  return (
    <div className="overflow-hidden rounded-2xl bg-surface-container-low ring-1 ring-outline-variant/20">
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-sm font-bold text-on-surface">
            <span className="material-symbols-outlined text-[18px] text-accent">map</span>
            {t('mapTitle')}
          </div>
          <p className="truncate text-xs text-on-surface-variant">
            {t('mapSubtitle', { city, country: country })}
          </p>
        </div>
        <a
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-outline-variant bg-surface px-3.5 py-2 text-xs font-semibold text-on-surface-variant transition-all hover:border-primary hover:text-primary"
        >
          <span className="material-symbols-outlined text-[14px]">near_me</span>
          {t('openInMaps')}
        </a>
      </div>
      {hasCoords ? (
        <iframe
          src={embedUrl}
          title={t('mapAria', { name })}
          className="h-56 w-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      ) : (
        <div className="flex h-40 flex-col items-center justify-center gap-1 bg-surface-variant/50 px-6 text-center">
          <span className="material-symbols-outlined text-3xl text-on-surface-variant/40">location_on</span>
          <p className="text-sm font-medium text-on-surface">
            {name} — <CountryName country={country} />
          </p>
          <p className="text-xs text-on-surface-variant">{address ?? city}</p>
        </div>
      )}
    </div>
  )
}
