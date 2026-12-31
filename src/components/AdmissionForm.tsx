'use client'

import { useMemo, useState } from 'react'
import { useTranslations } from 'next-intl'
import { universities } from '@/data/universities'
import CountryName from '@/components/CountryName'
import { useDataTr } from '@/components/DataI18nProvider'

const intakes = [
  { value: 'January', labelKey: 'intakeJanuary' },
  { value: 'May', labelKey: 'intakeMay' },
  { value: 'September', labelKey: 'intakeSeptember' },
  { value: 'Rolling', labelKey: 'intakeRolling' },
] as const

const fieldOptions = [
  'Medicine',
  'Engineering',
  'Nursing',
  'Law',
  'Business',
  'Computer Science',
  'Education',
  'Agriculture',
]

export default function AdmissionForm() {
  const t = useTranslations('Ui.admission')
  const td = useDataTr()
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    country: '',
    university: '',
    program: 'Business',
    intake: 'September',
  })
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [ref, setRef] = useState('')
  const [error, setError] = useState('')

  const countryList = useMemo(
    () => [...new Set(universities.map((u) => u.location.country))].sort(),
    [],
  )

  const universitiesInCountry = useMemo(
    () =>
      form.country
        ? universities
            .filter((u) => u.location.country === form.country)
            .sort((a, b) => a.name.localeCompare(b.name))
        : [],
    [form.country],
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus('sending')
    setError('')
    try {
      const res = await fetch('/api/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) {
        setStatus('error')
        setError(data.error || t('errorGeneric'))
        return
      }
      setRef(data.id)
      setStatus('sent')
    } catch {
      setStatus('error')
      setError(t('errorNetwork'))
    }
  }

  const inputClass =
    'w-full px-4 py-3 bg-surface-container-lowest border border-outline-variant/50 rounded-xl font-body-md focus:border-[#D4A853]/60 focus:ring-2 focus:ring-[#D4A853]/20 outline-none transition-all'

  if (status === 'sent') {
    return (
      <div className="text-center py-10 animate-scale-in">
        <span className="material-symbols-outlined text-[48px] text-[#22c55e]">assignment_turned_in</span>
        <h4 className="font-headline-sm text-headline-sm text-primary mt-3">{t('drafted')}</h4>
        <p className="font-body-md text-body-md text-on-surface-variant mt-1">
          {t('draftedBody', { ref })}
        </p>
        <button
          onClick={() => {
            setStatus('idle')
            setForm({ name: '', email: '', phone: '', country: '', university: '', program: 'Business', intake: 'September' })
          }}
          className="mt-5 rounded-xl bg-[#D4A853] text-[#0a1628] px-6 py-2.5 font-headline-sm text-[14px] hover:opacity-90 transition-opacity"
        >
          {t('startAnother')}
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="flex flex-col gap-1.5">
          <span className="font-label-caps text-label-caps text-on-surface-variant">{t('fullName')}</span>
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Wanjiku Njeri"
            className={inputClass}
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="font-label-caps text-label-caps text-on-surface-variant">{t('email')}</span>
          <input
            required
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="you@example.com"
            className={inputClass}
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="font-label-caps text-label-caps text-on-surface-variant">{t('phone')}</span>
          <input
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="+254 7XX XXX XXX"
            className={inputClass}
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="font-label-caps text-label-caps text-on-surface-variant">{t('homeCountry')}</span>
          <select
            value={form.country}
            onChange={(e) => setForm({ ...form, country: e.target.value, university: '' })}
            className={inputClass}
          >
            <option value="">{t('selectCountry')}</option>
            {countryList.map((c) => (
              <option key={c} value={c}><CountryName country={c} /></option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="font-label-caps text-label-caps text-on-surface-variant">{t('targetUniversity')}</span>
          <select
            required
            value={form.university}
            onChange={(e) => setForm({ ...form, university: e.target.value })}
            className={inputClass}
            disabled={!form.country}
          >
            <option value="">
              {form.country ? t('selectUniversity') : t('chooseCountryFirst')}
            </option>
            {universitiesInCountry.map((u) => (
              <option key={u.slug} value={u.name}>{td(u.name)}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="font-label-caps text-label-caps text-on-surface-variant">{t('preferredProgram')}</span>
          <select
            value={form.program}
            onChange={(e) => setForm({ ...form, program: e.target.value })}
            className={inputClass}
          >
            {fieldOptions.map((f) => (
              <option key={f} value={f}>{td(f)}</option>
            ))}
          </select>
        </label>
      </div>
      <label className="flex flex-col gap-1.5">
        <span className="font-label-caps text-label-caps text-on-surface-variant">{t('intendedIntake')}</span>
        <select
          value={form.intake}
          onChange={(e) => setForm({ ...form, intake: e.target.value })}
          className={inputClass}
        >
          {intakes.map((i) => (
            <option key={i.value} value={i.value}>{t(i.labelKey)}</option>
          ))}
        </select>
      </label>
      {status === 'error' && (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600 ring-1 ring-red-200">{error}</p>
      )}
      <button
        type="submit"
        disabled={status === 'sending'}
        className="self-start rounded-xl px-8 py-3 font-headline-sm text-[14px] text-[#0a1628] bg-[#D4A853] hover:opacity-90 transition-opacity shadow-lg shadow-[#D4A853]/25 disabled:opacity-60"
      >
        {status === 'sending' ? t('submitting') : t('submit')}
      </button>
    </form>
  )
}
