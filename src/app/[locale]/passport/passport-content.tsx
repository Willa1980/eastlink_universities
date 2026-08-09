'use client'

import { useState } from 'react'
import { Link } from '@/i18n/navigation'
import CountryFlag from '@/components/CountryFlag'
import { passportCountries } from '@/data/passport'

export default function PassportContent() {
  const [selected, setSelected] = useState<string | null>(null)
  const [expiry, setExpiry] = useState('')

  const info = selected ? passportCountries.find((c) => c.slug === selected) : undefined

  const today = new Date()
  const expiryDate = expiry ? new Date(expiry + 'T00:00:00') : null
  const daysUntil = expiryDate
    ? Math.round((expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    : null
  const monthsUntil = expiryDate ? daysUntil! / 30.44 : null

  const expiryStatus =
    expiryDate && daysUntil !== null && daysUntil < 0
      ? {
          label: 'Expired — renew immediately',
          tone: 'bg-error/10 text-error',
          icon: 'error',
        }
      : expiryDate && monthsUntil !== null && monthsUntil < 6
        ? {
            label: `Expires in ${daysUntil} day${daysUntil === 1 ? '' : 's'} — renew soon (passports should be valid 6 months beyond travel)`,
            tone: 'bg-accent/15 text-primary',
            icon: 'warning',
          }
        : expiryDate && daysUntil !== null
          ? {
              label: `Valid — expires in ${daysUntil} day${daysUntil === 1 ? '' : 's'}`,
              tone: 'bg-secondary-container text-on-secondary-fixed',
              icon: 'verified',
            }
          : null

  return (
    <div className="flex flex-col gap-stack-md">
      {/* Hero */}
      <section className="gradient-hero relative overflow-hidden px-6 pb-10 pt-10 text-white">
        <div className="absolute -left-20 -top-20 h-60 w-60 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute -bottom-10 -right-10 h-40 w-40 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative z-10 flex flex-col gap-3">
          <div className="inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-medium tracking-wide text-white/80 backdrop-blur-sm animate-fade-in">
            <span className="material-symbols-outlined text-[14px] text-accent">airplane_ticket</span>
            Travel Documents Hub
          </div>
          <h2 className="text-2xl font-bold tracking-tight md:text-3xl animate-fade-in-up">
            Passport &amp; Travel Document Checker
          </h2>
          <p className="max-w-md text-sm text-white/70 animate-fade-in-up delay-100">
            Check passport validity, entry requirements, required travel documents and renewal rules for your study destination.
          </p>
        </div>
      </section>

      {/* Step 1 — destination */}
      <section className="px-4">
        <div className="mb-4 flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-sm font-bold text-on-primary">1</span>
          <h3 className="text-lg font-bold text-primary">Choose your destination country</h3>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {passportCountries.map((c) => (
            <button
              key={c.slug}
              onClick={() => setSelected(c.slug)}
              className={`group flex flex-col items-start gap-2 rounded-2xl border p-4 text-left transition-all active:scale-95 ${
                selected === c.slug
                  ? 'border-primary bg-primary/10 shadow-lg'
                  : 'border-outline-variant/30 bg-surface/60 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg'
              }`}
            >
              <div className="flex w-full items-center justify-between">
                <CountryFlag country={c.country} className="h-5 w-8 rounded-sm" />
                {selected === c.slug && (
                  <span className="material-symbols-outlined text-[18px] text-primary">check_circle</span>
                )}
              </div>
              <span className="text-sm font-bold text-on-surface">{c.country}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Results */}
      {info && (
        <section className="px-4 animate-fade-in-up">
          <div className="mb-4 flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-sm font-bold text-on-primary">2</span>
            <h3 className="text-lg font-bold text-primary">What you need before travelling</h3>
          </div>

          <div className="flex flex-col gap-4">
            {/* Validity + blank pages */}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="rounded-2xl border border-outline-variant/20 bg-surface/60 p-5">
                <span className="material-symbols-outlined text-[22px] text-accent">event_available</span>
                <h4 className="mt-2 text-sm font-bold text-on-surface">Passport validity</h4>
                <p className="mt-1 text-xs leading-relaxed text-on-surface-variant">{info.validity}</p>
              </div>
              <div className="rounded-2xl border border-outline-variant/20 bg-surface/60 p-5">
                <span className="material-symbols-outlined text-[22px] text-accent">auto_stories</span>
                <h4 className="mt-2 text-sm font-bold text-on-surface">Blank pages</h4>
                <p className="mt-1 text-xs leading-relaxed text-on-surface-variant">{info.blankPages}</p>
              </div>
            </div>

            {/* Entry requirement */}
            <div className="rounded-2xl border border-primary/20 bg-primary/5 p-5">
              <h4 className="flex items-center gap-2 text-sm font-bold text-primary">
                <span className="material-symbols-outlined text-[18px]">travel_explore</span>
                Entry requirement
              </h4>
              <p className="mt-1.5 text-xs leading-relaxed text-on-surface-variant">{info.entryRequirement}</p>
            </div>

            {/* Travel documents */}
            <div className="rounded-2xl border border-outline-variant/20 bg-surface/60 p-5">
              <h4 className="mb-3 flex items-center gap-2 text-sm font-bold text-on-surface">
                <span className="material-symbols-outlined text-[18px] text-accent">fact_check</span>
                Required travel documents
              </h4>
              <ul className="flex flex-col gap-2.5">
                {info.travelDocuments.map((doc) => (
                  <li key={doc} className="flex items-start gap-2.5 text-sm text-on-surface">
                    <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-secondary-container text-[10px] text-on-secondary-fixed">
                      <span className="material-symbols-outlined text-[10px]">check</span>
                    </span>
                    <span className="leading-relaxed">{doc}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Renewal */}
            <div className="rounded-2xl border border-outline-variant/20 bg-surface/60 p-5">
              <h4 className="mb-3 flex items-center gap-2 text-sm font-bold text-on-surface">
                <span className="material-symbols-outlined text-[18px] text-accent">history_edu</span>
                Passport renewal &amp; permits
              </h4>
              <div className="flex flex-col gap-2.5 text-sm text-on-surface-variant">
                <p className="flex items-start gap-2.5">
                  <span className="material-symbols-outlined mt-0.5 text-[16px] text-primary-container">location_on</span>
                  {info.renewal.where}
                </p>
                <p className="flex items-start gap-2.5">
                  <span className="material-symbols-outlined mt-0.5 text-[16px] text-primary-container">schedule</span>
                  {info.renewal.timeline}
                </p>
                <p className="flex items-start gap-2.5">
                  <span className="material-symbols-outlined mt-0.5 text-[16px] text-primary-container">lightbulb</span>
                  {info.renewal.note}
                </p>
                {info.renewal.phone && (
                  <p className="flex items-start gap-2.5">
                    <span className="material-symbols-outlined mt-0.5 text-[16px] text-primary-container">call</span>
                    {info.renewal.phone}
                  </p>
                )}
                {info.renewal.website && (
                  <p className="flex items-start gap-2.5">
                    <span className="material-symbols-outlined mt-0.5 text-[16px] text-primary-container">language</span>
                    {info.renewal.website}
                  </p>
                )}
              </div>
            </div>

            {/* Expiry reminder */}
            <div className="rounded-2xl border border-outline-variant/20 bg-surface/60 p-5">
              <h4 className="mb-3 flex items-center gap-2 text-sm font-bold text-on-surface">
                <span className="material-symbols-outlined text-[18px] text-accent">alarm</span>
                Document expiry reminder
              </h4>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface-variant">Enter your passport expiry date</span>
                <input
                  type="date"
                  value={expiry}
                  onChange={(e) => setExpiry(e.target.value)}
                  className="max-w-xs rounded-xl border border-outline-variant/40 bg-surface px-4 py-2.5 text-sm text-on-surface outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </label>
              {expiryStatus && (
                <p className={`mt-3 flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-medium ${expiryStatus.tone}`}>
                  <span className="material-symbols-outlined text-[16px]">{expiryStatus.icon}</span>
                  {expiryStatus.label}
                </p>
              )}
            </div>

            <Link
              href={`/visa/${info.slug}`}
              className="inline-flex w-full items-center justify-center gap-1 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-on-primary transition-all hover:shadow-lg active:scale-95"
            >
              Full student visa guide for {info.country}
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </Link>
          </div>
        </section>
      )}

      {/* Related */}
      <section className="px-4 pb-4">
        <h3 className="mb-4 text-lg font-bold text-primary">Related tools</h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Link href="/visa" className="group rounded-2xl border border-outline-variant/20 bg-surface/60 p-5 transition-all hover:-translate-y-0.5 hover:shadow-lg">
            <span className="material-symbols-outlined text-[24px] text-accent">badge</span>
            <p className="mt-2 text-sm font-bold text-on-surface">Student Visa Guide</p>
            <p className="mt-0.5 text-xs text-on-surface-variant">Requirements, documents, fees, steps &amp; processing times.</p>
          </Link>
          <Link href="/checker" className="group rounded-2xl border border-outline-variant/20 bg-surface/60 p-5 transition-all hover:-translate-y-0.5 hover:shadow-lg">
            <span className="material-symbols-outlined text-[24px] text-accent">rule</span>
            <p className="mt-2 text-sm font-bold text-on-surface">Entry Requirements Checker</p>
            <p className="mt-0.5 text-xs text-on-surface-variant">Nationality → destination → university → program.</p>
          </Link>
        </div>
      </section>
    </div>
  )
}
