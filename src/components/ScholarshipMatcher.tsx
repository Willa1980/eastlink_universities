'use client'

import { useMemo, useState } from 'react'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { countries } from '@/data/universities'
import { useApplications } from '@/lib/useApplications'
import { computeMatches, fitLabel, FIELD_OPTIONS, DEGREE_OPTIONS } from '@/lib/matchScholarships'
import { FIELD_LABELS, type FieldId } from '@/data/scholarshipFields'
import CountryFlag from '@/components/CountryFlag'
import CountryName from '@/components/CountryName'
import ScholarshipSaveButton from '@/components/ScholarshipSaveButton'
import { useDataTr } from '@/components/DataI18nProvider'

const countryOptions = [...new Set([
  ...countries.map((c) => c.name),
  'S. Sudan',
  'Djibouti',
  'Eritrea',
  'Other',
])]

export default function ScholarshipMatcher() {
  const t = useTranslations('Ui.matcher')
  const td = useDataTr()
  const { state: profileState } = useApplications()
  const profile = profileState.profile

  const [homeCountry, setHomeCountry] = useState('')
  const [field, setField] = useState<FieldId | ''>('')
  const [degree, setDegree] = useState('')
  const [gpa, setGpa] = useState('3.0')
  const [ran, setRan] = useState(false)

  const gpaNum = parseFloat(gpa) || 0
  const ready = homeCountry !== '' && degree !== '' && gpaNum > 0

  const matches = useMemo(() => {
    if (!ran || !ready) return []
    return computeMatches(homeCountry, field, degree, gpaNum)
  }, [ran, ready, homeCountry, field, degree, gpaNum])

  const loadProfile = () => {
    if (!profile) return
    setHomeCountry(profile.country)
    setDegree('Bachelor')
    const target = profile.field.toLowerCase()
    const f = target === 'economics'
      ? ('bus' as FieldId)
      : (Object.keys(FIELD_LABELS) as FieldId[]).find((id) =>
          FIELD_LABELS[id].toLowerCase().includes(target) || target.includes(FIELD_LABELS[id].split(' ')[0].toLowerCase()),
        )
    if (f) setField(f)
    setRan(true)
  }

  return (
    <div className="rounded-2xl border border-outline-variant/20 bg-surface/60 p-5 shadow-lg backdrop-blur-sm">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary-container">
            <span className="material-symbols-outlined text-[22px]">auto_awesome</span>
          </span>
          <div>
            <h3 className="font-headline-sm text-headline-sm text-primary">{t('title')}</h3>
            <p className="text-xs text-on-surface-variant">{t('subtitle')}</p>
          </div>
        </div>
        {profile && (
          <button
            onClick={loadProfile}
            className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary transition-all hover:bg-primary/20 active:scale-95"
          >
            <span className="material-symbols-outlined text-[14px]">person</span>
            {t('useProfile')}
          </button>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">{t('homeCountry')}</label>
          <select
            value={homeCountry}
            onChange={(e) => setHomeCountry(e.target.value)}
            className="w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-3 py-2.5 text-sm font-semibold text-on-surface outline-none focus:border-primary"
          >
            <option value="">{t('selectCountry')}</option>
            {countryOptions.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">{t('field')}</label>
          <select
            value={field}
            onChange={(e) => setField(e.target.value as FieldId)}
            className="w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-3 py-2.5 text-sm font-semibold text-on-surface outline-none focus:border-primary"
          >
            <option value="">{t('anyField')}</option>
            {FIELD_OPTIONS.map((f) => (
              <option key={f.value} value={f.value}>{td(f.label)}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">{t('degree')}</label>
          <select
            value={degree}
            onChange={(e) => setDegree(e.target.value)}
            className="w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-3 py-2.5 text-sm font-semibold text-on-surface outline-none focus:border-primary"
          >
            <option value="">{t('selectDegree')}</option>
            {DEGREE_OPTIONS.map((d) => (
              <option key={d} value={d}>{td(d)}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">{t('gpa')}</label>
          <input
            type="number"
            min={0}
            max={4}
            step={0.1}
            value={gpa}
            onChange={(e) => setGpa(e.target.value)}
            className="w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-3 py-2.5 text-sm font-semibold text-on-surface outline-none focus:border-primary"
          />
        </div>
      </div>

      <button
        onClick={() => setRan(true)}
        disabled={!ready}
        className="mt-4 w-full rounded-xl bg-gradient-to-r from-brand-a to-brand-b px-4 py-3 text-sm font-bold text-white shadow-lg transition-all hover:shadow-xl hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
      >
        <span className="material-symbols-outlined align-middle text-[18px]">bolt</span> {t('find')}
      </button>

      {ran && ready && (
        <div className="mt-5">
          {matches.length > 0 ? (
            <>
              <p className="mb-3 text-sm text-on-surface-variant">
                {t('ranked', { count: matches.length })}
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {matches.slice(0, 8).map((m) => (
                  <div key={m.id} className="card-hover rounded-xl border border-outline-variant/20 bg-surface p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-primary-container">{td(m.provider)}</p>
                        <Link href={`/scholarships/${m.id}`} className="text-sm font-bold leading-snug text-on-surface hover:text-primary">
                          {td(m.name)}
                        </Link>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1">
                        {m.urgent && (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-error-container px-2 py-0.5 text-[9px] font-bold text-on-error-container">
                            <span className="material-symbols-outlined text-[11px]">alarm</span>
                            {t('applySoon')}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-0.5 rounded-full bg-[#D4A853]/15 px-2.5 py-1 text-xs font-bold text-[#D4A853]">
                          <span className="material-symbols-outlined text-[14px]">bolt</span>
                          {m.score}%
                        </span>
                      </div>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-variant">
                      <div className="h-full rounded-full bg-gradient-to-r from-accent to-primary" style={{ width: `${m.score}%` }} />
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${fitLabel(m.score).color}`}>
                        <span className="material-symbols-outlined text-[12px]">verified</span>
                        {m.label}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-surface-variant px-2 py-0.5 text-[10px] font-medium text-on-surface-variant">
                        <CountryFlag country={m.country} className="h-2.5 w-[15px]" />
                        <CountryName country={m.country} />
                      </span>
                      {m.matched.slice(0, 3).map((tag) => (
                        <span key={tag} className="rounded-full bg-[#22c55e]/10 px-2 py-0.5 text-[10px] font-medium text-[#22c55e]">
                          {td(tag)} ✓
                        </span>
                      ))}
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-outline-variant/10 pt-2">
                      <span className="truncate text-xs font-semibold text-primary">{td(m.amount)}</span>
                      <ScholarshipSaveButton id={m.id} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-outline-variant text-on-surface-variant transition-all hover:border-primary hover:text-primary active:scale-90" />
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-3 flex items-start gap-1.5 text-[11px] leading-relaxed text-on-surface-variant">
                <span className="material-symbols-outlined text-[14px] text-primary-container">info</span>
                {t('note')}
              </p>
            </>
          ) : (
            <p className="rounded-xl bg-surface-variant/50 p-4 text-center text-sm text-on-surface-variant">
              {t('none')}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
