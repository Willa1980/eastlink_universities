'use client'

import { Link } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
import Image from 'next/image'
import type { Event } from '@/data/events'
import { useDataTr } from './DataI18nProvider'

interface EventCardProps {
  event: Event
}

export default function EventCard({ event }: EventCardProps) {
  const td = useDataTr()
  const t = useTranslations('Events')
  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest shadow-sm">
      <div className="relative h-36 w-full overflow-hidden">
        <Image src={event.image} alt={td(event.title)} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" />
        <span className="absolute left-3 top-3 rounded-full bg-primary px-2.5 py-0.5 text-xs font-medium text-on-primary">
          {td(event.type)}
        </span>
      </div>

      <div className="flex flex-col gap-2 p-4">
        <h3 className="text-base font-bold text-on-surface leading-snug">{td(event.title)}</h3>
        <p className="text-sm text-on-surface-variant">{td(event.university)}</p>

        <div className="flex items-center gap-3 text-sm text-on-surface-variant">
          <span className="inline-flex items-center gap-1">
            <span className="material-symbols-outlined text-[16px]">calendar_today</span>
            {td(event.date)}
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="material-symbols-outlined text-[16px]">schedule</span>
            {td(event.time)}
          </span>
        </div>

        <Link
          href={`/events/${event.id}`}
          className="mt-1 rounded-lg bg-primary px-4 py-2 text-center text-sm font-semibold text-on-primary transition-colors hover:bg-primary-fixed-dim"
        >
          {t('viewDetails')}
        </Link>
      </div>
    </div>
  )
}
