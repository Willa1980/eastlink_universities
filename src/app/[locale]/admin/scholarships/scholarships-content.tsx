'use client'

import { useEffect, useState } from 'react'
import { Link } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
import type { Scholarship } from '@/data/scholarships'

interface FormState {
  name: string
  provider: string
  amount: string
  amountUSD: string
  funding: 'Fully-funded' | 'Partial'
  source: string
  country: string
  degree: string
  gpaMin: string
  deadline: string
  deadlineDate: string
  description: string
  eligibility: string
  applyLink: string
}

const EMPTY_FORM: FormState = {
  name: '',
  provider: '',
  amount: '',
  amountUSD: '',
  funding: 'Partial',
  source: 'NGO',
  country: 'Kenya',
  degree: 'Bachelor',
  gpaMin: '3.0',
  deadline: '',
  deadlineDate: '',
  description: '',
  eligibility: '',
  applyLink: '#',
}

const COUNTRY_OPTIONS = [
  'Kenya', 'Uganda', 'Tanzania', 'Rwanda', 'Burundi',
  'S. Sudan', 'DR Congo', 'Ethiopia', 'Somalia', 'Multiple', 'Germany', 'United Kingdom',
]

export default function ScholarshipsContent() {
  const t = useTranslations('AdminScholarships')
  const [rows, setRows] = useState<Scholarship[]>([])
  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = async () => {
    try {
      const res = await fetch('/api/admin/scholarships')
      const data = await res.json()
      if (Array.isArray(data.scholarships)) setRows(data.scholarships)
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    fetch('/api/admin/scholarships')
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.scholarships)) setRows(data.scholarships)
      })
      .catch(() => {})
  }, [])

  const set = (k: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }))

  const save = async () => {
    setError('')
    setNotice('')
    setBusy(true)
    try {
      const payload = {
        ...form,
        amountUSD: Number(form.amountUSD) || 0,
        degree: [form.degree],
      }
      const res = editingId
        ? await fetch('/api/admin/scholarships', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: editingId, patch: payload }),
          })
        : await fetch('/api/admin/scholarships', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || t('saveFailed'))
      setForm(EMPTY_FORM)
      setEditingId(null)
      setNotice(editingId ? t('updatedNotice') : t('createdNotice'))
      void load()
    } catch (e) {
      setError(e instanceof Error ? e.message : t('saveFailed'))
    } finally {
      setBusy(false)
    }
  }

  const startEdit = (s: Scholarship) => {
    setEditingId(s.id)
    setForm({
      name: s.name,
      provider: s.provider,
      amount: s.amount,
      amountUSD: String(s.amountUSD),
      funding: s.funding === 'Fully-funded' ? 'Fully-funded' : 'Partial',
      source: s.source,
      country: s.country,
      degree: s.degree[0] ?? 'Bachelor',
      gpaMin: s.gpaMin,
      deadline: s.deadline,
      deadlineDate: s.deadlineDate,
      description: s.description,
      eligibility: s.eligibility,
      applyLink: s.applyLink,
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const remove = async (id: string) => {
    if (!window.confirm(t('deleteConfirm'))) return
    const res = await fetch(`/api/admin/scholarships?id=${encodeURIComponent(id)}`, { method: 'DELETE' })
    if (res.ok) void load()
  }

  return (
    <div className="flex flex-col gap-5 px-4 py-6 pb-16">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-primary">{t('title')}</h1>
          <p className="text-xs text-on-surface-variant">{t('subtitle')}</p>
        </div>
        <Link href="/admin" className="inline-flex items-center gap-1 rounded-xl bg-surface-container-low px-3.5 py-2 text-xs font-semibold text-on-surface-variant transition-all hover:text-primary">
          <span className="material-symbols-outlined text-[16px]">arrow_back</span>
          {t('adminBack')}
        </Link>
      </div>

      {notice && <p className="rounded-xl bg-secondary-container/40 px-4 py-2.5 text-sm font-medium text-on-secondary-fixed">{notice}</p>}
      {error && <p className="rounded-xl bg-error-container px-4 py-2.5 text-sm font-medium text-on-error-container">{error}</p>}

      {/* Form */}
      <div className="rounded-2xl border border-outline-variant/20 bg-surface/60 p-5">
        <h2 className="text-sm font-bold text-on-surface">
          {editingId ? t('editTitle') : t('addTitle')}
          {editingId && (
            <button onClick={() => { setEditingId(null); setForm(EMPTY_FORM) }} className="ml-3 text-xs font-semibold text-primary hover:underline">
              {t('cancelEdit')}
            </button>
          )}
        </h2>
        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">
          <Field label={t('fieldName')}><input value={form.name} onChange={set('name')} className={inputCls} /></Field>
          <Field label={t('fieldProvider')}><input value={form.provider} onChange={set('provider')} className={inputCls} /></Field>
          <Field label={t('fieldAwardValue')}><input value={form.amount} onChange={set('amount')} placeholder="Full Tuition" className={inputCls} /></Field>
          <Field label={t('fieldAmountUSD')}><input type="number" min={0} value={form.amountUSD} onChange={set('amountUSD')} className={inputCls} /></Field>
          <Field label={t('fieldFunding')}>
            <select value={form.funding} onChange={set('funding')} className={inputCls}>
              <option>Fully-funded</option>
              <option>Partial</option>
            </select>
          </Field>
          <Field label={t('fieldSource')}>
            <select value={form.source} onChange={set('source')} className={inputCls}>
              <option>Government</option><option>University</option><option>NGO</option><option>International</option>
            </select>
          </Field>
          <Field label={t('fieldCountry')}>
            <select value={form.country} onChange={set('country')} className={inputCls}>
              {COUNTRY_OPTIONS.map((c) => <option key={c}>{c}</option>)}
            </select>
          </Field>
          <Field label={t('fieldDegree')}>
            <select value={form.degree} onChange={set('degree')} className={inputCls}>
              {['Bachelor', 'Master', 'PhD', 'Diploma'].map((d) => <option key={d}>{d}</option>)}
            </select>
          </Field>
          <Field label={t('fieldMinGpa')}><input value={form.gpaMin} onChange={set('gpaMin')} className={inputCls} /></Field>
          <Field label={t('fieldDeadlineLabel')}><input value={form.deadline} onChange={set('deadline')} placeholder="May 15" className={inputCls} /></Field>
          <Field label={t('fieldDeadlineDate')}><input type="date" value={form.deadlineDate} onChange={set('deadlineDate')} className={inputCls} /></Field>
          <Field label={t('fieldApplyLink')}><input value={form.applyLink} onChange={set('applyLink')} className={inputCls} /></Field>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
          <Field label={t('fieldDescription')}><textarea rows={3} value={form.description} onChange={set('description')} className={inputCls} /></Field>
          <Field label={t('fieldEligibility')}><textarea rows={3} value={form.eligibility} onChange={set('eligibility')} className={inputCls} /></Field>
        </div>
        <button
          onClick={save}
          disabled={busy || !form.name || !form.provider || !form.amount}
          className="mt-4 rounded-xl bg-primary px-6 py-2.5 text-sm font-bold text-on-primary transition-all hover:shadow-lg active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busy ? t('saving') : editingId ? t('saveChanges') : t('addScholarship')}
        </button>
      </div>

      {/* List */}
      <div className="flex flex-col gap-3">
        <p className="text-xs font-medium text-on-surface-variant">{t('rowsCount', { count: rows.length })}</p>
        {rows.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-outline-variant bg-surface-container-lowest px-6 py-14 text-center">
            <span className="material-symbols-outlined text-5xl text-on-surface-variant/30">workspace_premium</span>
            <p className="text-sm font-medium text-on-surface-variant">{t('emptyList')}</p>
          </div>
        ) : (
          rows.map((s) => (
            <div key={s.id} className="rounded-2xl border border-outline-variant/20 bg-surface-container-lowest p-4 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-on-surface">{s.name}</p>
                  <p className="text-xs text-on-surface-variant">{s.provider} · {s.country} · {s.funding}</p>
                </div>
                <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-semibold text-primary">${s.amountUSD}</span>
              </div>
              <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-on-surface-variant">{s.description}</p>
              <div className="mt-3 flex gap-2">
                <button onClick={() => startEdit(s)} className="flex items-center gap-1 rounded-xl bg-primary/10 px-3.5 py-2 text-xs font-semibold text-primary transition-all hover:bg-primary/20 active:scale-95">
                  <span className="material-symbols-outlined text-[15px]">edit</span>
                  {t('edit')}
                </button>
                <button onClick={() => remove(s.id)} className="flex items-center gap-1 rounded-xl px-3.5 py-2 text-xs font-semibold text-error transition-all hover:bg-error/10 active:scale-95">
                  <span className="material-symbols-outlined text-[15px]">delete</span>
                  {t('delete')}
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[11px] font-semibold text-on-surface-variant">{label}</span>
      {children}
    </label>
  )
}

const inputCls =
  'w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-3 py-2.5 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20'