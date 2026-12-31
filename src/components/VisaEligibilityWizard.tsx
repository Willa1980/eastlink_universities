'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import CountryFlag from '@/components/CountryFlag'
import CountryName from '@/components/CountryName'
import { visaCountries } from '@/data/visa'
import { countryKey } from '@/i18n/countries'
import { useDataTr } from '@/components/DataI18nProvider'
import {
  NATIONALITY_OPTIONS,
  entryStatusMeta,
  getEntryStatus,
} from '@/data/visaEligibility'

export default function VisaEligibilityWizard() {
  const t = useTranslations('Ui.visaWizard')
  const tc = useTranslations('Countries')
  const td = useDataTr()
  const countryLabel = (name: string) => {
    const k = countryKey(name)
    return k ? tc(k) : td(name)
  }
  const [nationality, setNationality] = useState('')
  const [destination, setDestination] = useState('')

  const result =
    nationality && destination ? getEntryStatus(destination, nationality) : null
  const destinationCountry = destination
    ? visaCountries.find((c) => c.slug === destination)
    : undefined
  const meta = result ? entryStatusMeta[result.status] : null

  const reset = () => {
    setNationality('')
    setDestination('')
  }

  return (
    <section className="px-4 pt-8">
      <div className="rounded-3xl bg-gradient-to-br from-brand-a via-brand-b to-brand-c p-6 text-white shadow-xl">
        <div className="mb-1 flex items-center gap-2">
          <span className="material-symbols-outlined text-accent">how_to_reg</span>
          <h3 className="text-lg font-bold">{t('title')}</h3>
        </div>
        <p className="mb-5 text-sm text-white/70">
          {t('subtitle')}
        </p>

        <div className="flex flex-col gap-3">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-white/80">{t('nationality')}</span>
            <select
              value={nationality}
              onChange={(e) => setNationality(e.target.value)}
              className="w-full appearance-none rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm text-white outline-none transition-all focus:border-accent focus:ring-2 focus:ring-accent/30 [&>option]:bg-surface [&>option]:text-on-surface"
            >
              <option value="">{t('selectNationality')}</option>
              {NATIONALITY_OPTIONS.map((n) => (
                <option key={n} value={n}>
                  {td(n)}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-white/80">{t('destination')}</span>
            <select
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="w-full appearance-none rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm text-white outline-none transition-all focus:border-accent focus:ring-2 focus:ring-accent/30 [&>option]:bg-surface [&>option]:text-on-surface"
            >
              <option value="">{t('selectCountry')}</option>
              {visaCountries.map((c) => (
                <option key={c.slug} value={c.slug}>
                  <CountryName country={c.name} />
                </option>
              ))}
            </select>
          </label>
        </div>

        {result && meta && destinationCountry && (
          <div className="mt-5 flex flex-col gap-4 animate-scale-in">
            <div className={`flex items-center gap-3 rounded-2xl px-4 py-3.5 ${meta.tone}`}>
              <span className="material-symbols-outlined text-[22px]">{meta.icon}</span>
              <div>
                <p className="text-sm font-bold">{td(meta.label)}</p>
                <p className="text-xs opacity-90">
                  {td(nationality)} → {countryLabel(destinationCountry.name)}
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-white/10 p-4 backdrop-blur-sm">
              <p className="text-sm leading-relaxed text-white/90">{td(result.note)}</p>
            </div>

            <Link
              href={`/visa/${destinationCountry.slug}`}
              className="inline-flex w-full items-center justify-center gap-1 rounded-xl bg-accent py-3.5 text-sm font-bold text-primary shadow-lg transition-all hover:shadow-xl active:scale-95"
            >
              {t('guide', { name: countryLabel(destinationCountry.name) })}
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </Link>

            <button
              onClick={reset}
              className="flex items-center justify-center gap-1 rounded-xl border border-white/30 bg-white/10 py-2.5 text-xs font-semibold text-white transition-all hover:bg-white/20 active:scale-95"
            >
              <span className="material-symbols-outlined text-[16px]">refresh</span>
              {t('another')}
            </button>
          </div>
        )}

        {nationality && destination && !result && (
          <p className="mt-4 text-xs text-white/70">
            {t('noInfo')}
          </p>
        )}

        <div className="mt-5 flex flex-wrap gap-2">
          {visaCountries.map((c) => (
            <Link
              key={c.slug}
              href={`/visa/${c.slug}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-white/90 transition-all hover:bg-white/20"
            >
              <CountryFlag country={c.name} className="h-3.5 w-[21px]" />
              <CountryName country={c.name} />
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
