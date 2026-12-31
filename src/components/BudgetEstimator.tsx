'use client'

import { useMemo, useState } from 'react'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { countries, universities } from '@/data/universities'
import { getLivingCost, getCountryLivingCost, getAverageRentForCity } from '@/data/livingCosts'
import { convert, formatMoney, currencyForCountry } from '@/data/currency'
import CountryFlag from '@/components/CountryFlag'
import CountryName from '@/components/CountryName'
import { useDataTr } from '@/components/DataI18nProvider'

type AccType = 'Hostel' | 'University Residence' | 'Apartment'

const accTypes: { label: AccType; icon: string; labelKey: string; blurbKey: string }[] = [
  { label: 'Hostel', icon: 'bunk_bed', labelKey: 'hostel', blurbKey: 'hostelBlurb' },
  { label: 'University Residence', icon: 'apartment', labelKey: 'residence', blurbKey: 'residenceBlurb' },
  { label: 'Apartment', icon: 'villa', labelKey: 'apartment', blurbKey: 'apartmentBlurb' },
]

export default function BudgetEstimator() {
  const t = useTranslations('Ui.budget')
  const td = useDataTr()
  const [country, setCountry] = useState('Kenya')
  const [uniSlug, setUniSlug] = useState('')
  const [accType, setAccType] = useState<AccType>('University Residence')

  const countryUnis = useMemo(
    () => universities.filter((u) => u.location.country === country),
    [country],
  )

  const uni = useMemo(
    () => countryUnis.find((u) => u.slug === uniSlug) ?? countryUnis[0],
    [countryUnis, uniSlug],
  )

  const breakdown = useMemo(() => {
    if (!uni) return null
    const city = uni.location.city
    const rentRange = getAverageRentForCity(city) ?? { min: 120, max: 300 }
    const monthlyRent =
      accType === 'Hostel' ? rentRange.min : accType === 'Apartment' ? rentRange.max : (rentRange.min + rentRange.max) / 2
    const monthlyLiving = getLivingCost(city)?.monthlyLiving ?? getCountryLivingCost(uni.location.country)
    const tuition = uni.tuitionUSD
    const accommodation = Math.round(monthlyRent * 12)
    const living = Math.round(monthlyLiving * 12)
    const total = tuition + accommodation + living
    const localCode = currencyForCountry(uni.location.country)
    return {
      city,
      monthlyRent,
      monthlyLiving,
      tuition,
      accommodation,
      living,
      total,
      monthly: Math.round(total / 12),
      localCode,
    }
  }, [uni, accType])

  const selectCountry = (c: string) => {
    setCountry(c)
    setUniSlug('')
  }

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {/* Controls */}
      <div className="space-y-4">
        <div className="rounded-2xl border border-outline-variant/20 bg-surface/60 p-5 shadow-lg backdrop-blur-sm">
          <div className="mb-4 flex items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary-container">
              <span className="material-symbols-outlined text-[22px]">payments</span>
            </span>
            <div>
              <h3 className="font-headline-sm text-headline-sm text-primary">{t('title')}</h3>
              <p className="text-xs text-on-surface-variant">{t('subtitle')}</p>
            </div>
          </div>

          <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">{t('country')}</label>
          <div className="mb-4 flex flex-wrap gap-2">
            {countries.map((c) => (
              <button
                key={c.name}
                onClick={() => selectCountry(c.name)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all active:scale-95 ${
                  country === c.name
                    ? 'bg-primary text-on-primary shadow-md'
                    : 'border border-outline-variant bg-surface text-on-surface-variant hover:border-primary hover:text-primary'
                }`}
              >
                <span>{c.flag}</span>
                <CountryName country={c.name} />
              </button>
            ))}
          </div>

          <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">{t('university')}</label>
          <select
            value={uni?.slug ?? ''}
            onChange={(e) => setUniSlug(e.target.value)}
            className="mb-4 w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-3 py-2.5 text-sm font-semibold text-on-surface outline-none focus:border-primary"
          >
            {countryUnis.map((u) => (
              <option key={u.slug} value={u.slug}>{td(u.name)}</option>
            ))}
          </select>

          <label className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">{t('accommodationType')}</label>
          <div className="grid grid-cols-3 gap-2">
            {accTypes.map((a) => (
              <button
                key={a.label}
                onClick={() => setAccType(a.label)}
                className={`rounded-xl border p-3 text-center transition-all active:scale-95 ${
                  accType === a.label
                    ? 'border-primary bg-primary/10 shadow-md'
                    : 'border-outline-variant bg-surface hover:border-primary/50'
                }`}
              >
                <span className={`material-symbols-outlined block text-[22px] ${accType === a.label ? 'text-primary' : 'text-on-surface-variant'}`}>{a.icon}</span>
                <span className={`mt-1 block text-[11px] font-semibold ${accType === a.label ? 'text-primary' : 'text-on-surface-variant'}`}>{t(a.labelKey)}</span>
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-on-surface-variant">{t(accTypes.find((a) => a.label === accType)?.blurbKey ?? 'hostelBlurb')}</p>
        </div>
      </div>

      {/* Results */}
      <div className="space-y-4">
        {uni && breakdown && (
          <>
            <div className="gradient-hero rounded-2xl p-6 text-white shadow-xl">
              <div className="flex items-center gap-2 text-sm text-white/80">
                <CountryFlag country={uni.location.country} className="h-3.5 w-[21px]" />
                {td(uni.name)} · {td(breakdown.city)}
              </div>
              <div className="mt-3 flex flex-wrap items-end gap-x-6 gap-y-2">
                <div>
                  <div className="text-xs uppercase tracking-wider text-white/60">{t('estPerYear')}</div>
                  <div className="text-3xl font-bold gold-glow">{formatMoney(breakdown.total, 'USD')}</div>
                </div>
                <div>
                  <div className="text-xs uppercase tracking-wider text-white/60">{t('perMonth')}</div>
                  <div className="text-lg font-bold text-white/90">≈ {formatMoney(breakdown.monthly, 'USD')}</div>
                </div>
                <div>
                  <div className="text-xs uppercase tracking-wider text-white/60">{t('localPerYear')}</div>
                  <div className="text-lg font-bold text-white/90">≈ {formatMoney(convert(breakdown.total, 'USD', breakdown.localCode), breakdown.localCode)}</div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-outline-variant/20 bg-surface/60 p-5 shadow-lg backdrop-blur-sm">
              <h4 className="mb-4 font-headline-sm text-headline-sm text-primary">{t('whereItGoes')}</h4>
              <div className="space-y-3">
                {[
                  { label: t('tuition'), value: breakdown.tuition, color: 'bg-[#D4A853]', icon: 'school' },
                  { label: t('accommodation12'), value: breakdown.accommodation, color: 'bg-primary', icon: 'home_work' },
                  { label: t('living12'), value: breakdown.living, color: 'bg-primary-container', icon: 'restaurant' },
                ].map((row) => {
                  const pct = Math.round((row.value / breakdown.total) * 100)
                  return (
                    <div key={row.label}>
                      <div className="mb-1 flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2 font-medium text-on-surface">
                          <span className="material-symbols-outlined text-[18px] text-on-surface-variant">{row.icon}</span>
                          {row.label}
                        </span>
                        <span className="font-bold text-primary">{formatMoney(row.value, 'USD')} · {pct}%</span>
                      </div>
                      <div className="h-2.5 overflow-hidden rounded-full bg-surface-variant">
                        <div className={`h-full rounded-full ${row.color} transition-all duration-700`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  )
                })}
              </div>
              <p className="mt-4 flex items-start gap-1.5 text-[11px] leading-relaxed text-on-surface-variant">
                <span className="material-symbols-outlined text-[14px] text-primary-container">info</span>
                {t('note', { city: td(breakdown.city), acc: t(accTypes.find((a) => a.label === accType)?.labelKey ?? 'hostel') })}
              </p>
            </div>

            <Link
              href={`/university/${uni.slug}`}
              className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-a to-brand-b px-4 py-3 text-sm font-bold text-white shadow-lg transition-all hover:shadow-xl hover:brightness-110 active:scale-[0.98]"
            >
              <span className="material-symbols-outlined text-[18px]">school</span>
              {t('viewDetails', { name: td(uni.name) })}
              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </Link>
          </>
        )}
      </div>
    </div>
  )
}
