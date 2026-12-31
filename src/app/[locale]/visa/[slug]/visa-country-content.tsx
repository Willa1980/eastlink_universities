'use client'

import { useState } from 'react'
import { Link } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
import Layout from '@/components/Layout'
import CountryFlag from '@/components/CountryFlag'
import { getVisaCountry, visaCountries } from '@/data/visa'
import VisaFeeButton from '@/components/VisaFeeButton'

function parseFeeAmount(amount?: string): number | null {
  if (!amount) return null
  const m = amount.match(/\d+/)
  return m ? Number(m[0]) : null
}

export default function VisaCountryContent({ slug }: { slug: string }) {
  const t = useTranslations('VisaCountry')
  const visa = getVisaCountry(slug)
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  if (!visa) return null

  return (
    <Layout>
      {/* Hero */}
      <section className="gradient-hero relative overflow-hidden px-6 pb-10 pt-10 text-white">
        <div className="absolute -left-20 -top-20 h-60 w-60 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute -bottom-10 -right-10 h-40 w-40 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative z-10 flex flex-col gap-3">
          <Link
            href="/visa"
            className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-white/80 backdrop-blur-sm transition-all hover:bg-white/20"
          >
            <span className="material-symbols-outlined text-[14px]">arrow_back</span>
            {t('allVisaGuides')}
          </Link>
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-sm">
              <CountryFlag country={visa.name} className="h-7 w-11" />
            </span>
            <div>
              <h2 className="text-2xl font-bold tracking-tight md:text-3xl animate-fade-in-up">
                {t('studyVisaTitle', { name: visa.name })}
              </h2>
              <p className="text-sm text-white/70 animate-fade-in-up delay-100">{visa.visaName}</p>
            </div>
          </div>
          <p className="max-w-md text-sm text-white/70 animate-fade-in-up delay-100">{visa.summary}</p>
        </div>
      </section>

      {/* Quick facts */}
      <section className="px-4 pt-6">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 animate-fade-in-up">
          <div className="flex flex-col gap-1 rounded-2xl bg-surface-container-low p-4">
            <span className="material-symbols-outlined text-[20px] text-primary-container">badge</span>
            <span className="text-xs text-on-surface-variant">{t('visaType')}</span>
            <span className="text-sm font-bold text-on-surface">{visa.visaName}</span>
          </div>
          <div className="flex flex-col gap-1 rounded-2xl bg-surface-container-low p-4">
            <span className="material-symbols-outlined text-[20px] text-primary-container">hourglass_top</span>
            <span className="text-xs text-on-surface-variant">{t('processingTime')}</span>
            <span className="text-sm font-bold text-on-surface">{visa.processingTime}</span>
          </div>
          <div className="flex flex-col gap-1 rounded-2xl bg-surface-container-low p-4">
            <span className="material-symbols-outlined text-[20px] text-primary-container">attach_money</span>
            <span className="text-xs text-on-surface-variant">{t('feesFrom')}</span>
            <span className="text-sm font-bold text-on-surface">{visa.fees[0]?.amount ?? '—'}</span>
          </div>
          <div className="flex flex-col gap-1 rounded-2xl bg-surface-container-low p-4">
            <span className="material-symbols-outlined text-[20px] text-primary-container">flight_takeoff</span>
            <span className="text-xs text-on-surface-variant">{t('visaRequired')}</span>
            <span className="text-sm font-bold text-on-surface">{visa.visaRequired ? t('yes') : t('no')}</span>
          </div>
        </div>
      </section>

      {/* Requirements */}
      <section className="px-4 pt-8">
        <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-primary">
          <span className="material-symbols-outlined text-accent">rule</span>
          {t('visaRequirements')}
        </h3>
        <div className="grid gap-3 sm:grid-cols-2">
          {visa.requirements.map((r, i) => (
            <div
              key={r.title}
              className="rounded-2xl border border-outline-variant/20 bg-surface/60 p-4 animate-fade-in-up"
              style={{ animationDelay: `${0.1 + i * 0.06}s` }}
            >
              <div className="mb-2 flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-secondary-container text-[13px] text-on-secondary-fixed">
                  <span className="material-symbols-outlined text-[13px]">check</span>
                </span>
                <h4 className="text-sm font-bold text-on-surface">{r.title}</h4>
              </div>
              <p className="text-xs leading-relaxed text-on-surface-variant">{r.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Application steps */}
      <section className="px-4 pt-8">
        <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-primary">
          <span className="material-symbols-outlined text-accent">format_list_numbered</span>
          {t('howToApply')}
        </h3>
        <div className="flex flex-col gap-3">
          {visa.steps.map((s, i) => (
            <div key={s.title} className="flex items-start gap-4 rounded-2xl border border-outline-variant/20 bg-surface/60 p-4 animate-fade-in-up" style={{ animationDelay: `${0.1 + i * 0.06}s` }}>
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-container/10 text-sm font-bold text-primary-container">
                {i + 1}
              </div>
              <div>
                <h4 className="text-sm font-bold text-on-surface">{s.title}</h4>
                <p className="mt-0.5 text-xs leading-relaxed text-on-surface-variant">{s.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Required documents */}
      <section className="px-4 pt-8">
        <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-primary">
          <span className="material-symbols-outlined text-accent">folder_open</span>
          {t('requiredDocuments')}
        </h3>
        <div className="rounded-2xl border border-outline-variant/20 bg-surface/60 p-5">
          <ul className="flex flex-col gap-3">
            {visa.documents.map((d) => (
              <li key={d.name} className="flex items-start gap-3">
                <span className="material-symbols-outlined mt-0.5 text-[18px] text-primary-container">description</span>
                <div>
                  <p className="text-sm font-semibold text-on-surface">{d.name}</p>
                  <p className="text-xs text-on-surface-variant">{d.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Fees */}
      <section className="px-4 pt-8">
        <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-primary">
          <span className="material-symbols-outlined text-accent">payments</span>
          {t('visaFees')}
        </h3>
        <div className="flex flex-col gap-3">
          {visa.fees.map((f) => (
            <div key={f.category} className="flex items-center justify-between gap-3 rounded-2xl border border-outline-variant/20 bg-surface/60 px-5 py-4">
              <div>
                <p className="text-sm font-semibold text-on-surface">{f.category}</p>
                {f.note && <p className="text-xs text-on-surface-variant">{f.note}</p>}
              </div>
              <span className="shrink-0 rounded-xl bg-accent/15 px-3 py-1.5 text-sm font-bold text-primary">{f.amount}</span>
            </div>
          ))}
          <VisaFeeButton amountLabel={visa.fees[0]?.amount ?? '—'} amountUSD={parseFeeAmount(visa.fees[0]?.amount)} />
        </div>
      </section>

      {/* Renewal */}
      <section className="px-4 pt-8">
        <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-primary">
          <span className="material-symbols-outlined text-accent">refresh</span>
          {t('visaRenewal')}
        </h3>
        <div className="flex items-start gap-3 rounded-2xl border border-outline-variant/20 bg-surface/60 p-5">
          <span className="material-symbols-outlined mt-0.5 text-[20px] text-primary-container">sync_alt</span>
          <p className="text-sm leading-relaxed text-on-surface-variant">{visa.renewal}</p>
        </div>
      </section>

      {/* Residence permit */}
      {visa.residencePermit && (
        <section className="px-4 pt-8">
          <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-primary">
            <span className="material-symbols-outlined text-accent">domain_verification</span>
            {t('residencePermit')}
          </h3>
          <div className="flex flex-col gap-4">
            <div className="flex items-start gap-3 rounded-2xl border border-outline-variant/20 bg-surface/60 p-5">
              <span className="material-symbols-outlined mt-0.5 text-[20px] text-primary-container">home_work</span>
              <p className="text-sm leading-relaxed text-on-surface-variant">{visa.residencePermit.summary}</p>
            </div>
            <div className="rounded-2xl border border-outline-variant/20 bg-surface/60 p-5">
              <h4 className="mb-3 text-sm font-bold text-on-surface">{t('howToGetIt')}</h4>
              <ol className="flex flex-col gap-3">
                {visa.residencePermit.steps.map((s, i) => (
                  <li key={s} className="flex items-start gap-3 text-sm text-on-surface">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-container/10 text-xs font-bold text-primary-container">
                      {i + 1}
                    </span>
                    <span className="leading-relaxed">{s}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-outline-variant/20 bg-surface/60 px-5 py-4">
              <p className="text-sm font-semibold text-on-surface">{t('typicalFee')}</p>
              <span className="rounded-xl bg-accent/15 px-3 py-1.5 text-sm font-bold text-primary">{visa.residencePermit.cost}</span>
            </div>
          </div>
        </section>
      )}

      {/* Immigration rules */}
      {visa.immigrationRules && (
        <section className="px-4 pt-8">
          <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-primary">
            <span className="material-symbols-outlined text-accent">gavel</span>
            {t('immigrationRules')}
          </h3>
          <ul className="flex flex-col gap-3 rounded-2xl border border-outline-variant/20 bg-surface/60 p-5">
            {visa.immigrationRules.map((r) => (
              <li key={r} className="flex items-start gap-3 text-sm text-on-surface">
                <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-secondary-container text-[10px] text-on-secondary-fixed">
                  <span className="material-symbols-outlined text-[10px]">check</span>
                </span>
                <span className="leading-relaxed">{r}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Online links */}
      <section className="px-4 pt-8">
        <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-primary">
          <span className="material-symbols-outlined text-accent">link</span>
          {t('onlineLinks')}
        </h3>
        <div className="flex flex-col gap-3">
          {visa.links.map((l) => (
            <a
              key={l.label}
              href={l.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-4 rounded-2xl border border-outline-variant/20 bg-surface/60 p-4 transition-all hover:border-primary/30 hover:shadow-md"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-container/10 text-primary-container">
                <span className="material-symbols-outlined text-[22px]">launch</span>
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold text-on-surface group-hover:text-primary">{l.label}</p>
                {l.description && <p className="truncate text-xs text-on-surface-variant">{l.description}</p>}
              </div>
              <span className="material-symbols-outlined ml-auto text-on-surface-variant/50 transition-transform group-hover:translate-x-1 group-hover:text-primary">arrow_forward</span>
            </a>
          ))}
        </div>
      </section>

      {/* Immigration contacts */}
      <section className="px-4 pt-8">
        <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-primary">
          <span className="material-symbols-outlined text-accent">support_agent</span>
          {t('immigrationContacts')}
        </h3>
        <div className="flex flex-col gap-3">
          {visa.immigrationContacts.map((c) => (
            <div key={c.name} className="flex items-start gap-3 rounded-2xl border border-outline-variant/20 bg-surface/60 p-4">
              <span className="material-symbols-outlined mt-0.5 text-[20px] text-primary-container">location_on</span>
              <div>
                <p className="text-sm font-bold text-on-surface">{c.name}</p>
                <p className="mt-0.5 text-xs text-on-surface-variant">{c.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Embassies */}
      <section className="px-4 pt-8">
        <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-primary">
          <span className="material-symbols-outlined text-accent">account_balance</span>
          {t('embassyLocations')}
        </h3>
        <div className="grid gap-3 sm:grid-cols-2">
          {visa.embassies.map((e) => (
            <div key={e.city} className="rounded-2xl border border-outline-variant/20 bg-surface/60 p-4">
              <div className="mb-1 flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px] text-primary-container">place</span>
                <h4 className="text-sm font-bold text-on-surface">{e.city}</h4>
              </div>
              <p className="text-xs text-on-surface-variant">{e.address}</p>
              {e.phone && <p className="mt-1 text-xs font-medium text-primary">{e.phone}</p>}
            </div>
          ))}
        </div>
      </section>

      {/* Country-specific FAQ */}
      <section className="px-4 pt-8">
        <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-primary">
          <span className="material-symbols-outlined text-accent">help</span>
          {t('faqsTitle', { name: visa.name })}
        </h3>
        <div className="flex flex-col gap-3">
          {visa.faq.map((f, i) => {
            const open = openFaq === i
            return (
              <div
                key={f.q}
                className={`overflow-hidden rounded-2xl border transition-all duration-300 ${
                  open ? 'border-primary/30 bg-surface-container-low' : 'border-outline-variant/20 bg-surface/60'
                }`}
              >
                <button onClick={() => setOpenFaq(open ? null : i)} className="flex w-full items-center gap-3 px-4 py-4 text-left">
                  <span className={`material-symbols-outlined text-[20px] ${open ? 'text-primary' : 'text-primary-container'}`}>
                    {open ? 'remove' : 'add'}
                  </span>
                  <span className="flex-1 text-sm font-semibold text-on-surface">{f.q}</span>
                </button>
                {open && <p className="px-4 pb-4 pl-12 text-sm leading-relaxed text-on-surface-variant animate-fade-in">{f.a}</p>}
              </div>
            )
          })}
        </div>
      </section>

      {/* Other countries */}
      <section className="px-4 py-8">
        <h3 className="mb-4 text-lg font-bold text-primary">{t('otherCountries')}</h3>
        <div className="flex flex-wrap gap-2">
          {visaCountries
            .filter((c) => c.slug !== visa.slug)
            .map((c) => (
              <Link
                key={c.slug}
                href={`/visa/${c.slug}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-surface-variant px-3 py-1.5 text-xs font-medium text-on-surface-variant transition-all hover:bg-primary/10 hover:text-primary"
              >
                <span className="material-symbols-outlined text-[14px]">{c.icon}</span>
                {c.name}
              </Link>
            ))}
        </div>
      </section>

      {/* FAB */}
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className="fixed bottom-24 right-6 z-40 md:hidden flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#006d37] to-[#00945a] text-white shadow-lg transition-all duration-300 hover:scale-110 hover:shadow-xl active:scale-90"
        aria-label={t('scrollToTop')}
      >
        <span className="material-symbols-outlined text-[24px]">keyboard_arrow_up</span>
      </button>
    </Layout>
  )
}
