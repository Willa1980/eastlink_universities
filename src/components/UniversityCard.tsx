'use client'

import { useState } from 'react'
import { Link } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
import Image from 'next/image'
import type { University } from '@/data/universities'
import PriceTag from './PriceTag'
import SaveButton from './SaveButton'
import CountryFlag from './CountryFlag'
import CountryName from './CountryName'
import { useDataTr } from './DataI18nProvider'

interface UniversityCardProps {
  university: University
  index?: number
}

export default function UniversityCard({ university, index = 0 }: UniversityCardProps) {
  const { name, slug, location, type, image, logo, tuitionUSD, tuitionLocal, rating, reviewCount, distance, status, verified, badge, founded } = university
  const td = useDataTr()
  const tU = useTranslations('University')
  const tc = useTranslations('Ui.common')
  const [imgError, setImgError] = useState(false)
  const [logoError, setLogoError] = useState(false)
  const showImage = image && !imgError
  const showLogo = logo && !logoError

  return (
    <div
      className="card-hover group flex flex-col overflow-hidden rounded-2xl border border-outline-variant/60 bg-surface-container-lowest shadow-sm"
      style={{ animationDelay: `${index * 0.1}s` }}
    >
      <div className="relative h-44 w-full overflow-hidden">
        {showImage ? (
          <Image
            src={image}
            alt={name}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            onError={() => setImgError(true)}
            className="object-cover transition-all duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-a via-brand-b to-brand-c">
              <span className="text-5xl font-bold tracking-tight text-white/80">
              {name.split(' ').filter((w) => w.length > 2).slice(0, 2).map((w) => w[0]).join('')}
            </span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        {verified && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/20 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
            <span className="material-symbols-outlined text-[14px]" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
            Verified
          </span>
        )}
        {badge && (
          <span className="absolute right-3 top-3 rounded-full bg-gradient-to-r from-[#006d37] to-[#00945a] px-3 py-1 text-xs font-bold text-white shadow-lg">
            {td(badge)}
          </span>
        )}
        <div className="absolute bottom-3 left-3 right-3">
          <h3 className="text-lg font-bold text-white drop-shadow-lg">{td(name)}</h3>
          <p className="flex items-center gap-1.5 text-sm text-white/80">
            <CountryFlag country={location.country} className="h-3 w-[18px]" />
            {td(location.city)}, <CountryName country={location.country} />
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {showLogo && (
              <Image
                src={logo}
                alt={`${name} logo`}
                width={36}
                height={36}
                onError={() => setLogoError(true)}
                className="h-9 w-9 shrink-0 rounded-lg bg-white object-contain p-1 shadow-sm ring-1 ring-outline-variant/30"
              />
            )}
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-variant px-3 py-1 text-xs font-medium text-on-surface-variant">
              <span className="h-1.5 w-1.5 rounded-full bg-primary-container" />
              {td(type)}
            </span>
          </div>
          <div className="flex items-center gap-1 text-sm text-on-surface-variant">
            <span className="material-symbols-outlined text-[16px] text-amber-500" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
            <span className="font-semibold text-on-surface">{rating} avg</span>
            <span className="text-xs">({reviewCount.toLocaleString()})</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-sm text-on-surface-variant">
          <span className="inline-flex items-center gap-1">
            <span className="material-symbols-outlined text-[16px]">near_me</span>
            {td(distance)}
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="material-symbols-outlined text-[16px]">calendar_today</span>
            Est. {founded}
          </span>
          <span className="inline-flex items-center gap-1 font-medium text-secondary">
            <span className="material-symbols-outlined text-[16px]">check_circle</span>
            {td(status)}
          </span>
        </div>

        <PriceTag usd={tuitionUSD} localLabel={td(tuitionLocal.label)} />

        <div className="flex gap-2 pt-2">
          <Link
            href={`/university/${slug}`}
            className="flex-1 rounded-xl bg-gradient-to-r from-brand-a to-brand-b px-4 py-2.5 text-center text-sm font-semibold text-white shadow-md transition-all duration-300 hover:shadow-lg hover:brightness-110 active:scale-[0.98]"
          >
            {tc('viewDetails')}
          </Link>
          <Link
            href={`/compare?u=${slug}`}
            className="flex-1 rounded-xl border border-outline-variant bg-surface px-4 py-2.5 text-center text-sm font-medium text-on-surface-variant transition-all duration-300 hover:border-primary hover:text-primary active:scale-[0.98]"
          >
            {tU('compare')}
          </Link>
          <SaveButton
            id={university.id}
            variant="icon"
            className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl border border-outline-variant bg-surface text-on-surface-variant transition-all duration-300 hover:border-primary hover:text-primary active:scale-90"
          />
        </div>
      </div>
    </div>
  )
}
