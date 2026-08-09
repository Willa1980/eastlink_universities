'use client'

import { useMemo, useState } from 'react'
import { Link } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
import Layout from '@/components/Layout'
import CountryFlag from '@/components/CountryFlag'
import { universities, countries } from '@/data/universities'
import {
  FIELD_ORDER,
  NATIONALITIES,
  getField,
  getRequirementSet,
  mapProgramToField,
  type FieldId,
} from '@/data/admissionRequirements'

const STEPS = [
  { label: 'stepNationality', icon: 'person_pin' },
  { label: 'stepDestination', icon: 'public' },
  { label: 'stepUniversity', icon: 'school' },
  { label: 'stepCourse', icon: 'book' },
]

const COUNTRY_ALIASES: Record<string, string[]> = {
  'S. Sudan': ['South Sudan', 'S. Sudan'],
}

const normalizeCountry = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '')

function isInCountry(u: { location: { country: string } }, countryName: string): boolean {
  const aliases = (COUNTRY_ALIASES[countryName] ?? [countryName]).map(normalizeCountry)
  return aliases.includes(normalizeCountry(u.location.country))
}

export default function CheckerPage() {
  const t = useTranslations('Checker')
  const [nationality, setNationality] = useState('')
  const [countryName, setCountryName] = useState('')
  const [universityId, setUniversityId] = useState('')
  const [courseKey, setCourseKey] = useState('')

  const countryUniversities = useMemo(
    () => universities.filter((u) => isInCountry(u, countryName)),
    [countryName],
  )

  const selectedUniversity = useMemo(
    () => universities.find((u) => u.id === universityId),
    [universityId],
  )

  const courseOptions = useMemo(() => {
    if (!selectedUniversity) return []
    const programs = selectedUniversity.programs
    if (programs && programs.length > 0) {
      return programs.map((p, i) => {
        const fieldId = mapProgramToField(p.name, selectedUniversity.fields)
        return { key: `p-${i}`, label: p.name, sub: p.tuition, fieldId }
      })
    }
    const seen = new Set<FieldId>()
    const opts: { key: string; label: string; sub: string; fieldId: FieldId }[] = []
    for (const fieldId of FIELD_ORDER) {
      if (!selectedUniversity.fields.includes(fieldId) || seen.has(fieldId)) continue
      seen.add(fieldId)
      const field = getField(fieldId)
      field.samplePrograms.forEach((name, i) => {
        opts.push({ key: `${fieldId}-${i}`, label: name, sub: field.label, fieldId })
      })
    }
    return opts
  }, [selectedUniversity])

  const selectedCourse = courseOptions.find((c) => c.key === courseKey)
  const selectedFieldId = selectedCourse?.fieldId ?? 'cs'

  const result =
    nationality && countryName && selectedUniversity && selectedCourse
      ? getRequirementSet(nationality, selectedUniversity.id, selectedCourse.fieldId)
      : null

  const reset = () => {
    setNationality('')
    setCountryName('')
    setUniversityId('')
    setCourseKey('')
  }

  const stepsDone =
    (nationality ? 1 : 0) + (countryName ? 1 : 0) + (universityId ? 1 : 0) + (courseKey ? 1 : 0)

  return (
    <Layout activeNav="explore">
      {/* Hero */}
      <section className="gradient-hero relative overflow-hidden px-6 pb-10 pt-10 text-white">
        <div className="absolute -left-20 -top-20 h-60 w-60 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute -bottom-10 -right-10 h-40 w-40 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative z-10 flex flex-col gap-3">
          <div className="inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-medium tracking-wide text-white/80 backdrop-blur-sm animate-fade-in">
            <span className="material-symbols-outlined text-[14px] text-accent">rule</span>
            {t('badge')}
          </div>
          <h2 className="text-2xl font-bold tracking-tight md:text-3xl animate-fade-in-up">
            {t('title')}
          </h2>
          <p className="max-w-md text-sm text-white/70 animate-fade-in-up delay-100">
            {t('subtitle')}
          </p>
        </div>
      </section>

      {/* Stepper */}
      <section className="px-4 pt-6">
        <div className="mb-6 flex items-center justify-between rounded-2xl bg-surface-container-low px-4 py-3">
          {STEPS.map((s, i) => {
            const active = i < stepsDone || (i === stepsDone && stepsDone < 4)
            const filled = i < stepsDone
            return (
              <div key={s.label} className="flex items-center gap-1.5 md:gap-2">
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-[14px] transition-all ${
                    filled
                      ? 'bg-primary text-on-primary'
                      : active
                        ? 'bg-primary-container text-on-primary-container'
                        : 'bg-surface-variant text-on-surface-variant/60'
                  }`}
                >
                  {filled ? (
                    <span className="material-symbols-outlined text-[14px]">check</span>
                  ) : (
                    <span className="material-symbols-outlined text-[14px]">{s.icon}</span>
                  )}
                </span>
                <span
                  className={`hidden text-xs font-semibold sm:inline ${
                    filled || active ? 'text-on-surface' : 'text-on-surface-variant/60'
                  }`}
                >
                  {t(s.label)}
                </span>
                {i < STEPS.length - 1 && (
                  <span className="mx-1 h-px w-6 bg-outline-variant md:w-10" />
                )}
              </div>
            )
          })}
        </div>

        {/* Step 1 — Nationality */}
        {!nationality && (
          <div className="animate-scale-in">
            <h3 className="mb-1 flex items-center gap-2 text-lg font-bold text-primary">
              <span className="material-symbols-outlined text-[20px] text-accent">person_pin</span>
              {t('chooseNationality')}
            </h3>
            <p className="mb-4 text-xs text-on-surface-variant">{t('step1')}</p>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
              {NATIONALITIES.map((name) => (
                <button
                  key={name}
                  onClick={() => setNationality(name)}
                  className="group flex flex-col items-start gap-2 rounded-2xl border border-outline-variant/30 bg-surface/60 p-4 text-left transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg active:scale-95"
                >
                  <CountryFlag country={name} className="h-5 w-8 rounded-sm" />
                  <span className="text-sm font-bold text-on-surface">{name}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 2 — Destination */}
        {nationality && !countryName && (
          <div className="animate-scale-in">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-lg font-bold text-primary">
                <span className="material-symbols-outlined text-[20px] text-accent">public</span>
                {t('chooseDestination')}
              </h3>
              <button
                onClick={() => setNationality('')}
                className="flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                <span className="material-symbols-outlined text-[14px]">undo</span>
                {t('change')}
              </button>
            </div>
            <p className="mb-4 text-xs text-on-surface-variant">{t('step2')}</p>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
              {countries.map((c) => (
                <button
                  key={c.slug}
                  onClick={() => setCountryName(c.name)}
                  className="group flex flex-col items-start gap-2 rounded-2xl border border-outline-variant/30 bg-surface/60 p-4 text-left transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg active:scale-95"
                >
                  <CountryFlag country={c.name} className="h-5 w-8 rounded-sm" />
                  <span className="text-sm font-bold text-on-surface">{c.name}</span>
                  <span className="text-[11px] leading-snug text-on-surface-variant">
                    {universities.filter((u) => isInCountry(u, c.name)).length} universities
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 3 — University */}
        {countryName && !universityId && (
          <div className="animate-scale-in">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-lg font-bold text-primary">
                <span className="material-symbols-outlined text-[20px] text-accent">school</span>
                {t('chooseUniversity', { country: countryName })}
              </h3>
              <button
                onClick={() => setCountryName('')}
                className="flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                <span className="material-symbols-outlined text-[14px]">undo</span>
                {t('change')}
              </button>
            </div>
            <p className="mb-4 text-xs text-on-surface-variant">{t('step2')}</p>
            <div className="flex flex-col gap-3">
              {countryUniversities.map((u) => (
                <button
                  key={u.id}
                  onClick={() => setUniversityId(u.id)}
                  className="group flex w-full items-center gap-4 rounded-2xl border border-outline-variant/30 bg-surface/60 p-4 text-left transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg active:scale-95"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-container/10 text-primary-container">
                    <span className="material-symbols-outlined text-[22px]">school</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold text-on-surface">{u.name}</span>
                    <span className="block text-xs text-on-surface-variant">
                      {u.type} · {u.location.city} · {u.fields.length} programme areas
                    </span>
                  </span>
                  <span className="material-symbols-outlined text-on-surface-variant/50 transition-transform group-hover:translate-x-0.5">chevron_right</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 4 — Course */}
        {universityId && !courseKey && (
          <div className="animate-scale-in">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-lg font-bold text-primary">
                <span className="material-symbols-outlined text-[20px] text-accent">book</span>
                {t('chooseCourse', { university: selectedUniversity?.name ?? '' })}
              </h3>
              <button
                onClick={() => setUniversityId('')}
                className="flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                <span className="material-symbols-outlined text-[14px]">undo</span>
                {t('change')}
              </button>
            </div>
            <p className="mb-4 text-xs text-on-surface-variant">{t('step3')}</p>
            <div className="flex flex-col gap-3">
              {courseOptions.map((c) => (
                <button
                  key={c.key}
                  onClick={() => setCourseKey(c.key)}
                  className="group flex w-full items-center gap-4 rounded-2xl border border-outline-variant/30 bg-surface/60 p-4 text-left transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg active:scale-95"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#D4A853]/10 text-[#D4A853]">
                    <span className="material-symbols-outlined text-[22px]">{getField(c.fieldId).icon}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold text-on-surface">{c.label}</span>
                    <span className="block text-xs text-on-surface-variant">{getField(c.fieldId).label}</span>
                  </span>
                  <span className="material-symbols-outlined text-on-surface-variant/50 transition-transform group-hover:translate-x-0.5">chevron_right</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Results */}
      {result && selectedUniversity && selectedCourse && (
        <section className="px-4 pt-6">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-accent">{t('yourSelection')}</p>
              <h3 className="mt-0.5 text-lg font-bold leading-snug text-primary">
                {selectedUniversity.name} — {selectedCourse.label}
              </h3>
              <p className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-on-surface-variant">
                <span>{nationality}</span>
                <span className="material-symbols-outlined text-[12px]">chevron_right</span>
                <span>{countryName}</span>
                <span className="material-symbols-outlined text-[12px]">chevron_right</span>
                <span>{selectedUniversity.location.city}</span>
                <span className="material-symbols-outlined text-[12px]">chevron_right</span>
                <span className="font-semibold text-primary">{getField(selectedFieldId).label}</span>
              </p>
            </div>
            <button
              onClick={reset}
              className="flex shrink-0 items-center gap-1 rounded-xl bg-surface-variant px-3 py-2 text-xs font-semibold text-on-surface-variant transition-all hover:bg-primary/10 hover:text-primary active:scale-95"
            >
              <span className="material-symbols-outlined text-[16px]">refresh</span>
              {t('startOver')}
            </button>
          </div>

          <div className="flex flex-col gap-4">
            <ResultCard
              icon="grade"
              title={t('requiredGrades')}
              tone="text-[#D4A853]"
              bg="bg-[#D4A853]/10"
              items={result.grades}
            />
            <ResultCard
              icon="menu_book"
              title={t('requiredSubjects')}
              tone="text-primary"
              bg="bg-primary/10"
              items={result.subjects}
            />
            <ResultCard
              icon="translate"
              title={t('languageRequirements')}
              tone="text-secondary-fixed"
              bg="bg-secondary-fixed/10"
              items={result.language}
            />
            <ResultCard
              icon="badge"
              title={t('certificates')}
              tone="text-primary-container"
              bg="bg-primary-container/10"
              items={result.certificates}
            />
          </div>

          <div className="mt-5 rounded-2xl border border-outline-variant/30 bg-surface/60 p-5">
            <h4 className="mb-2 flex items-center gap-2 text-sm font-bold text-on-surface">
              <span className="material-symbols-outlined text-[18px] text-accent">lightbulb</span>
              {t('goodToKnow')}
            </h4>
            <p className="text-xs leading-relaxed text-on-surface-variant">
              {t.rich('goodToKnowBody', {
                admissionsGuide: (chunk) => (
                  <Link href="/admissions" className="font-semibold text-primary underline">{chunk}</Link>
                ),
              })}
            </p>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <Link
                href={`/university/${selectedUniversity.slug}`}
                className="flex-1 rounded-xl bg-primary px-4 py-3 text-center text-sm font-semibold text-on-primary transition-all hover:shadow-lg active:scale-95"
              >
                {t('viewProfile', { university: selectedUniversity.name })}
              </Link>
              <Link
                href="/apply"
                className="flex-1 rounded-xl bg-[#D4A853] px-4 py-3 text-center text-sm font-semibold text-[#0a1628] transition-all hover:shadow-lg active:scale-95"
              >
                {t('applyOnline')}
              </Link>
            </div>
          </div>
        </section>
      )}
    </Layout>
  )
}

function ResultCard({
  icon,
  title,
  tone,
  bg,
  items,
}: {
  icon: string
  title: string
  tone: string
  bg: string
  items: string[]
}) {
  return (
    <div className="rounded-2xl border border-outline-variant/30 bg-surface/60 p-5 animate-fade-in-up">
      <h4 className={`mb-3 flex items-center gap-2 text-sm font-bold ${tone}`}>
        <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${bg}`}>
          <span className="material-symbols-outlined text-[16px]">{icon}</span>
        </span>
        {title}
      </h4>
      <ul className="flex flex-col gap-2.5">
        {items.map((item) => (
          <li key={item} className="flex gap-2.5 text-sm text-on-surface">
            <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-secondary-container text-[10px] text-on-secondary-fixed">
              <span className="material-symbols-outlined text-[10px]">check</span>
            </span>
            <span className="leading-relaxed">{item}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
