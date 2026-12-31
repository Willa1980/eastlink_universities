'use client'

import { useMemo, useState } from 'react'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import CountryFlag from '@/components/CountryFlag'
import CountryName from '@/components/CountryName'
import { deadlines, type DeadlineItem, type DeadlineCategory } from '@/data/deadlines'
import { useDataTr } from '@/components/DataI18nProvider'

const cats: { key: string; value: DeadlineCategory | ''; icon: string }[] = [
  { key: 'all', value: '', icon: 'apps' },
  { key: 'university', value: 'University', icon: 'school' },
  { key: 'scholarship', value: 'Scholarship', icon: 'workspace_premium' },
  { key: 'general', value: 'General', icon: 'event_available' },
]

const catMeta: Record<DeadlineCategory, { icon: string; color: string }> = {
  University: { icon: 'school', color: 'text-primary' },
  Scholarship: { icon: 'workspace_premium', color: 'text-[#D4A853]' },
  General: { icon: 'event_available', color: 'text-primary-container' },
}

function daysFromNow(dateStr: string): number {
  const target = new Date(`${dateStr}T23:59:59`)
  const now = new Date()
  const diff = target.getTime() - now.getTime()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

type DeadlineStatus = { labelKey: 'rolling' | 'closed' | 'daysLeft'; tone: 'soon' | 'ok' | 'closed' | 'rolling'; count?: number }

function statusFor(item: DeadlineItem): DeadlineStatus {
  if (item.ongoing) return { labelKey: 'rolling', tone: 'rolling' }
  const d = daysFromNow(item.date)
  if (d < 0) return { labelKey: 'closed', tone: 'closed' }
  if (d <= 30) return { labelKey: 'daysLeft', tone: 'soon', count: d }
  return { labelKey: 'daysLeft', tone: 'ok', count: d }
}

export default function DeadlineList() {
  const t = useTranslations('Ui.deadlines')
  const td = useDataTr()
  const [cat, setCat] = useState<DeadlineCategory | ''>('')

  const items = useMemo(() => {
    const list = cat ? deadlines.filter((d) => d.category === cat) : [...deadlines]
    return list.sort((a, b) => {
      if (a.ongoing !== b.ongoing) return a.ongoing ? 1 : -1
      return a.date.localeCompare(b.date)
    })
  }, [cat])

  const counts = useMemo(() => {
    const c: Record<string, number> = { '': deadlines.length }
    for (const d of deadlines) c[d.category] = (c[d.category] ?? 0) + 1
    return c
  }, [])

  return (
    <div>
      <div className="mb-6 flex gap-2 overflow-x-auto px-1 hide-scrollbar">
        {cats.map((c) => {
          const active = cat === c.value
          return (
            <button
              key={c.value}
              onClick={() => setCat(c.value)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition-all active:scale-95 ${
                active
                  ? 'bg-primary text-on-primary shadow-md'
                  : 'border border-outline-variant bg-surface text-on-surface-variant hover:border-primary hover:text-primary'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">{c.icon}</span>
              {t(c.key)}
              <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${active ? 'bg-white/20' : 'bg-surface-variant'}`}>
                {counts[c.value] ?? 0}
              </span>
            </button>
          )
        })}
      </div>

      <div className="space-y-3">
        {items.map((item, i) => {
          const meta = catMeta[item.category]
          const status = statusFor(item)
          const toneClasses =
            status.tone === 'soon'
              ? 'bg-red-500/10 text-red-600'
              : status.tone === 'closed'
                ? 'bg-outline-variant/30 text-on-surface-variant'
                : status.tone === 'rolling'
                  ? 'bg-[#D4A853]/15 text-[#D4A853]'
                  : 'bg-[#22c55e]/10 text-[#22c55e]'
          return (
            <div
              key={item.id}
              className="card-hover rounded-2xl border border-outline-variant/20 bg-surface/70 p-5 animate-fade-in-up"
              style={{ animationDelay: `${0.1 + i * 0.05}s` }}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-variant text-on-surface-variant">
                    <span className={`material-symbols-outlined text-[22px] ${meta.color}`}>{meta.icon}</span>
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-primary-container">{t(item.category.toLowerCase())}</span>
                      {item.country && item.country !== 'Multiple' && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-on-surface-variant">
                          <CountryFlag country={item.country} className="h-3 w-[18px]" />
                          <CountryName country={item.country} />
                        </span>
                      )}
                    </div>
                    <h3 className="mt-0.5 text-base font-bold leading-snug text-on-surface">{td(item.title)}</h3>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-on-surface-variant">
                      {item.universityName && (
                        <span className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-[14px]">school</span>
                          {td(item.universityName)}
                        </span>
                      )}
                      <span className="flex items-center gap-1 font-semibold text-primary">
                        <span className="material-symbols-outlined text-[14px]">calendar_today</span>
                        {item.endDate ? `${item.date} → ${item.endDate}` : item.date}
                      </span>
                    </div>
                  </div>
                </div>
                <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-bold ${toneClasses}`}>
                  {status.tone === 'rolling' && <span className="material-symbols-outlined text-[14px]">autorenew</span>}
                  {status.labelKey === 'daysLeft' ? t('daysLeft', { count: status.count ?? 0 }) : t(status.labelKey)}
                </span>
              </div>
              {item.note && <p className="mt-3 text-sm leading-relaxed text-on-surface-variant">{td(item.note)}</p>}
              {item.href && (
                <Link
                  href={item.href}
                  className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary transition-all hover:gap-2"
                >
                  {t('viewDetails')}
                  <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                </Link>
              )}
            </div>
          )
        })}
      </div>

      <p className="mt-6 flex items-start gap-1.5 text-xs leading-relaxed text-on-surface-variant">
        <span className="material-symbols-outlined text-[16px] text-primary-container">info</span>
        {t('note')}
      </p>
    </div>
  )
}
