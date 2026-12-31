'use client'

import { useState } from 'react'
import { Link } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
import Layout from '@/components/Layout'
import CountryFlag from '@/components/CountryFlag'
import VisaEligibilityWizard from '@/components/VisaEligibilityWizard'
import VisaFeeButton from '@/components/VisaFeeButton'
import { visaCountries, visaFaqs, applicationGuide } from '@/data/visa'
import { countryKey } from '@/i18n/countries'
import { useDataTr } from '@/components/DataI18nProvider'

const eligibilityQuestions = [
  { id: 'admission' },
  { id: 'passport' },
  { id: 'funds' },
  { id: 'insurance' },
  { id: 'clearance' },
]

function parseFeeAmount(amount?: string): number | null {
  if (!amount) return null
  const m = amount.match(/\d+/)
  return m ? Number(m[0]) : null
}

export default function VisaPage() {
  const t = useTranslations('Visa')
  const tc = useTranslations('Countries')
  const td = useDataTr()
  const countryLabel = (name: string) => {
    const k = countryKey(name)
    return k ? tc(k) : td(name)
  }
  const [selectedCountry, setSelectedCountry] = useState('')
  const [answers, setAnswers] = useState<Record<string, boolean>>({})
  const [showResults, setShowResults] = useState(false)
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  const answeredCount = Object.keys(answers).length
  const allAnswered = answeredCount === eligibilityQuestions.length

  const selected = visaCountries.find((c) => c.slug === selectedCountry)

  const handleAnswer = (id: string, value: boolean) => {
    setAnswers((prev) => ({ ...prev, [id]: value }))
  }

  const resetChecker = () => {
    setAnswers({})
    setShowResults(false)
  }

  return (
    <Layout>
      {/* Hero */}
      <section className="gradient-hero relative overflow-hidden px-6 pb-10 pt-10 text-white">
        <div className="absolute -left-20 -top-20 h-60 w-60 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute -bottom-10 -right-10 h-40 w-40 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative z-10 flex flex-col gap-3">
          <div className="inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-medium tracking-wide text-white/80 backdrop-blur-sm animate-fade-in">
            <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
            {t('heroBadge')}
          </div>
          <h2 className="text-2xl font-bold tracking-tight md:text-3xl animate-fade-in-up">
            {t('heroTitle')}
          </h2>
          <p className="max-w-md text-sm text-white/70 animate-fade-in-up delay-100">
            {t('heroSubtitle', { count: visaCountries.length })}
          </p>
        </div>
      </section>

      {/* Country selector + quick facts */}
      <section className="px-4 pt-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold text-primary">{t('visaByCountry')}</h3>
        </div>

        <div className="relative animate-fade-in-up delay-100">
          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-[20px] text-primary">public</span>
          <select
            value={selectedCountry}
            onChange={(e) => setSelectedCountry(e.target.value)}
            className="w-full appearance-none rounded-2xl border border-outline-variant bg-surface-container-lowest py-3.5 pl-12 pr-10 text-sm text-on-surface shadow-sm outline-none transition-all duration-300 focus:border-primary focus:shadow-lg focus:ring-2 focus:ring-primary/20"
          >
            <option value="">{t('selectPlaceholder')}</option>
            {visaCountries.map((c) => (
              <option key={c.slug} value={c.slug}>
                {countryLabel(c.name)} — {td(c.visaName)}
              </option>
            ))}
          </select>
          <span className="material-symbols-outlined pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[20px] text-on-surface-variant">keyboard_arrow_down</span>
        </div>

        {selected && (
          <div className="mt-5 flex flex-col gap-4 animate-scale-in">
            {/* Quick facts */}
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <div className="flex flex-col gap-1 rounded-2xl bg-surface-container-low p-4">
                <span className="material-symbols-outlined text-[20px] text-primary-container">badge</span>
                <span className="text-xs text-on-surface-variant">{t('visaType')}</span>
                <span className="text-sm font-bold text-on-surface">{td(selected.visaName)}</span>
              </div>
              <div className="flex flex-col gap-1 rounded-2xl bg-surface-container-low p-4">
                <span className="material-symbols-outlined text-[20px] text-primary-container">hourglass_top</span>
                <span className="text-xs text-on-surface-variant">{t('processingTime')}</span>
                <span className="text-sm font-bold text-on-surface">{td(selected.processingTime)}</span>
              </div>
              <div className="flex flex-col gap-1 rounded-2xl bg-surface-container-low p-4">
                <span className="material-symbols-outlined text-[20px] text-primary-container">attach_money</span>
                <span className="text-xs text-on-surface-variant">{t('feesFrom')}</span>
                <span className="text-sm font-bold text-on-surface">{selected.fees[0]?.amount ?? '—'}</span>
              </div>
              <div className="flex flex-col gap-1 rounded-2xl bg-surface-container-low p-4">
                <span className="material-symbols-outlined text-[20px] text-primary-container">refresh</span>
                <span className="text-xs text-on-surface-variant">{t('renewable')}</span>
                <span className="text-sm font-bold text-on-surface">{selected.renewal ? t('yes') : '—'}</span>
              </div>
            </div>

            {/* Requirements */}
            <div className="rounded-2xl border border-outline-variant/30 bg-surface/60 p-5">
              <h4 className="mb-3 flex items-center gap-2 text-base font-bold text-primary">
                <span className="material-symbols-outlined text-[20px] text-accent">rule</span>
                <CountryFlag country={selected.name} className="h-4 w-6" />
                {t('requirementsIn', { name: countryLabel(selected.name) })}
              </h4>
              <ul className="flex flex-col gap-3">
                {selected.requirements.map((r) => (
                  <li key={r.title} className="flex gap-3">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-secondary-container text-[12px] text-on-secondary-fixed">
                      <span className="material-symbols-outlined text-[12px]">check</span>
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-on-surface">{td(r.title)}</p>
                      <p className="text-xs text-on-surface-variant">{td(r.detail)}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <Link
                href={`/visa/${selected.slug}`}
                className="mt-4 inline-flex w-full items-center justify-center gap-1 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-on-primary transition-all hover:shadow-lg"
              >
                {t('fullGuide')}
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </Link>
              <VisaFeeButton
                amountLabel={td(selected.fees[0]?.amount ?? '—')}
                amountUSD={parseFeeAmount(selected.fees[0]?.amount)}
              />
            </div>
          </div>
        )}

        {/* Country quick chips */}
        <div className="mt-5 flex flex-wrap gap-2 animate-fade-in-up delay-200">
          {visaCountries.map((c) => (
            <Link
              key={c.slug}
              href={`/visa/${c.slug}`}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all hover:shadow-sm ${
                selectedCountry === c.slug
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-variant text-on-surface-variant hover:bg-primary/10 hover:text-primary'
              }`}
            >
              <span className="material-symbols-outlined text-[14px]">{c.icon}</span>
              <CountryFlag country={c.name} className="h-3.5 w-[21px]" />
              {countryLabel(c.name)}
            </Link>
          ))}
        </div>
      </section>

      {/* Scan & verify */}
      <section className="px-4 pt-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-a via-brand-b to-brand-c p-6 text-white shadow-xl">
          <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/5 blur-3xl" />
          <div className="relative z-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 backdrop-blur-sm">
                <span className="material-symbols-outlined text-[26px] text-accent">document_scanner</span>
              </span>
              <div>
                <h3 className="text-base font-bold">{t('scanTitle')}</h3>
                <p className="mt-0.5 max-w-sm text-xs leading-relaxed text-white/70">{t('scanSubtitle')}</p>
              </div>
            </div>
            <Link
              href="/visa/scan"
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-accent px-5 py-3 text-sm font-bold text-primary shadow-lg transition-all hover:shadow-xl active:scale-95"
            >
              <span className="material-symbols-outlined text-[18px]">qr_code_scanner</span>
              {t('scanCta')}
            </Link>
          </div>
        </div>
      </section>

      {/* Application guide */}
      <section className="px-4 pt-8">
        <h3 className="mb-4 text-lg font-bold text-primary">{t('applicationGuideTitle')}</h3>
        <div className="flex flex-col gap-3">
          {applicationGuide.map((step, i) => (
            <div
              key={step.title}
              className="flex items-start gap-4 rounded-2xl border border-outline-variant/20 bg-surface/60 p-4 animate-fade-in-up"
              style={{ animationDelay: `${0.1 + i * 0.07}s` }}
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-container/10 text-primary-container">
                <span className="material-symbols-outlined text-[22px]">{step.icon}</span>
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-accent">{t('stepLabel', { number: i + 1 })}</span>
                </div>
                <h4 className="text-sm font-bold text-on-surface">{step.title}</h4>
                <p className="mt-0.5 text-xs leading-relaxed text-on-surface-variant">{step.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Entry-status eligibility wizard */}
      <VisaEligibilityWizard />

      {/* Eligibility checker */}
      <section className="px-4 pt-8">
        <div className="rounded-3xl bg-gradient-to-br from-brand-a via-brand-b to-brand-c p-6 text-white shadow-xl">
          <div className="mb-1 flex items-center gap-2">
            <span className="material-symbols-outlined text-accent">fact_check</span>
            <h3 className="text-lg font-bold">{t('eligibilityCheckerTitle')}</h3>
          </div>
          <p className="mb-5 text-sm text-white/70">
            {t('eligibilityIntro', { count: eligibilityQuestions.length })}
          </p>

          {!showResults ? (
            <>
              <div className="flex flex-col gap-4">
                {eligibilityQuestions.map((q, i) => {
                  const answered = answers[q.id] !== undefined
                  return (
                    <div key={q.id} className="rounded-2xl bg-white/10 p-4 backdrop-blur-sm">
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-sm font-medium text-white">
                          <span className="mr-1.5 text-white/50">{i + 1}.</span>
                          {t(`questions.${q.id}.label`)}
                        </p>
                        {answered && (
                          <span className="material-symbols-outlined shrink-0 text-[18px] text-secondary-fixed">
                            {answers[q.id] ? 'check_circle' : 'cancel'}
                          </span>
                        )}
                      </div>
                      <p className="mb-3 mt-1 text-xs text-white/60">{t(`questions.${q.id}.hint`)}</p>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleAnswer(q.id, true)}
                          className={`flex-1 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all active:scale-95 ${
                            answers[q.id] === true
                              ? 'bg-secondary-fixed text-on-secondary-fixed shadow-lg'
                              : 'bg-white/10 text-white hover:bg-white/20'
                          }`}
                        >
                          {t('answerYes')}
                        </button>
                        <button
                          onClick={() => handleAnswer(q.id, false)}
                          className={`flex-1 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all active:scale-95 ${
                            answers[q.id] === false
                              ? 'bg-white text-primary shadow-lg'
                              : 'bg-white/10 text-white hover:bg-white/20'
                          }`}
                        >
                          {t('answerNo')}
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
              <button
                onClick={() => setShowResults(true)}
                disabled={!allAnswered}
                className="mt-5 w-full rounded-2xl bg-accent py-3.5 text-sm font-bold text-primary shadow-lg transition-all hover:shadow-xl active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {allAnswered ? t('checkEligibility') : t('answerAllQuestions', { answered: answeredCount, total: eligibilityQuestions.length })}
              </button>
            </>
          ) : (
            <EligibilityResult answers={answers} onReset={resetChecker} />
          )}
        </div>
      </section>

      {/* FAQ */}
      <section className="px-4 pt-8 pb-8">
        <h3 className="mb-4 text-lg font-bold text-primary">{t('faqTitle')}</h3>
        <div className="flex flex-col gap-3">
          {visaFaqs.map((f, i) => {
            const open = openFaq === i
            return (
              <div
                key={f.q}
                className={`overflow-hidden rounded-2xl border transition-all duration-300 ${
                  open ? 'border-primary/30 bg-surface-container-low' : 'border-outline-variant/20 bg-surface/60'
                }`}
              >
                <button
                  onClick={() => setOpenFaq(open ? null : i)}
                  className="flex w-full items-center gap-3 px-4 py-4 text-left"
                >
                  <span className={`material-symbols-outlined text-[20px] ${open ? 'text-primary' : 'text-primary-container'}`}>
                    {open ? 'remove' : 'add'}
                  </span>
                  <span className="flex-1 text-sm font-semibold text-on-surface">{f.q}</span>
                </button>
                {open && (
                  <p className="px-4 pb-4 pl-12 text-sm leading-relaxed text-on-surface-variant animate-fade-in">
                    {f.a}
                  </p>
                )}
              </div>
            )
          })}
        </div>
      </section>

      {/* Related tools */}
      <section className="px-4 pt-8 pb-8">
        <h3 className="mb-4 text-lg font-bold text-primary">{t('relatedTools')}</h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Link href="/passport" className="group rounded-2xl border border-outline-variant/20 bg-surface/60 p-5 transition-all hover:-translate-y-0.5 hover:shadow-lg">
            <span className="material-symbols-outlined text-[24px] text-accent">airplane_ticket</span>
            <p className="mt-2 text-sm font-bold text-on-surface">{t('passportCheckerTitle')}</p>
            <p className="mt-0.5 text-xs text-on-surface-variant">{t('passportCheckerDesc')}</p>
          </Link>
          <Link href="/checker" className="group rounded-2xl border border-outline-variant/20 bg-surface/60 p-5 transition-all hover:-translate-y-0.5 hover:shadow-lg">
            <span className="material-symbols-outlined text-[24px] text-accent">rule</span>
            <p className="mt-2 text-sm font-bold text-on-surface">{t('entryCheckerTitle')}</p>
            <p className="mt-0.5 text-xs text-on-surface-variant">{t('entryCheckerDesc')}</p>
          </Link>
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

function EligibilityResult({
  answers,
  onReset,
}: {
  answers: Record<string, boolean>
  onReset: () => void
}) {
  const t = useTranslations('Visa')
  const yesCount = eligibilityQuestions.filter((q) => answers[q.id]).length
  const missing = eligibilityQuestions.filter((q) => !answers[q.id])
  const percent = Math.round((yesCount / eligibilityQuestions.length) * 100)

  let status: { label: string; tone: string; note: string }
  if (percent === 100) {
    status = {
      label: t('resultExcellentLabel'),
      tone: 'text-secondary-fixed',
      note: t('resultExcellentNote'),
    }
  } else if (percent >= 60) {
    status = {
      label: t('resultAlmostLabel'),
      tone: 'text-accent',
      note: t('resultAlmostNote'),
    }
  } else {
    status = {
      label: t('resultPrepareLabel'),
      tone: 'text-white',
      note: t('resultPrepareNote'),
    }
  }

  return (
    <div className="animate-scale-in">
      <div className="mb-5 flex flex-col items-center rounded-2xl bg-white/10 p-5 text-center backdrop-blur-sm">
        <div className="relative flex h-24 w-24 items-center justify-center">
          <svg className="h-24 w-24 -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="10" />
            <circle
              cx="50"
              cy="50"
              r="42"
              fill="none"
              stroke="#D4A853"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={`${(percent / 100) * 264} 264`}
            />
          </svg>
          <span className="absolute text-2xl font-bold text-white">{percent}%</span>
        </div>
        <p className={`mt-3 text-sm font-bold ${status.tone}`}>{status.label}</p>
      </div>

      <p className="mb-4 text-sm text-white/80">{status.note}</p>

      {missing.length > 0 && (
        <div className="mb-5 rounded-2xl bg-white/10 p-4 backdrop-blur-sm">
          <p className="mb-3 text-xs font-bold uppercase tracking-wider text-white/70">{t('thingsToFix')}</p>
          <ul className="flex flex-col gap-2.5">
            {missing.map((q) => (
              <li key={q.id} className="flex items-start gap-2.5 text-sm text-white/90">
                <span className="material-symbols-outlined text-[18px] text-white/60">error_outline</span>
                {t(`questions.${q.id}.label`)}
              </li>
            ))}
          </ul>
        </div>
      )}

      <button
        onClick={onReset}
        className="w-full rounded-2xl border border-white/30 bg-white/10 py-3 text-sm font-semibold text-white transition-all hover:bg-white/20 active:scale-95"
      >
        {t('retakeChecker')}
      </button>
    </div>
  )
}
