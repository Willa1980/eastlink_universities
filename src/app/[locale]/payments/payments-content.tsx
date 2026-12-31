'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { Link } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
import { FEE_PRESETS } from '@/lib/payments'
import { useApplications } from '@/lib/useApplications'
import { universities } from '@/data/universities'

interface StoredPayment {
  id: string
  purpose: string
  reference: string
  amountUSD: number
  method: 'mpesa' | 'card'
  status: 'pending' | 'paid' | 'failed'
  createdAt: string
  universityId?: string
  universityName?: string
  applicationId?: string
}

interface StkPending {
  reference: string
  checkoutRequestId?: string
  message: string
}

const UNLINKED = ''

export default function PaymentsContent() {
  const t = useTranslations('Payments')
  const { state } = useApplications()
  const profile = state.profile
  const params = useSearchParams()

  const [purpose, setPurpose] = useState(() => {
    const p = params.get('purpose')
    return p && FEE_PRESETS.some((x) => x.purpose === p) ? p : FEE_PRESETS[0].purpose
  })
  const [amount, setAmount] = useState(() => {
    const a = Number(params.get('amount'))
    return a > 0 ? a : FEE_PRESETS[0].amountUSD
  })
  const [method, setMethod] = useState<'mpesa' | 'card'>('mpesa')
  const [phone, setPhone] = useState('')
  const [name, setName] = useState(profile?.name ?? '')
  const [email, setEmail] = useState(profile?.email ?? '')
  const [universityId, setUniversityId] = useState(params.get('universityId') ?? UNLINKED)
  const [applicationId, setApplicationId] = useState(params.get('applicationId') ?? '')
  const [busy, setBusy] = useState(false)
  const [receipt, setReceipt] = useState<StoredPayment | null>(null)
  const [stkPending, setStkPending] = useState<StkPending | null>(null)
  const [darajaEnabled, setDarajaEnabled] = useState(false)
  const [history, setHistory] = useState<StoredPayment[]>([])
  const [error, setError] = useState('')

  const displayAmount = amount
  const linkedUniversity = universities.find((u) => u.id === universityId)

  const grouped = Array.from(
    universities.reduce((map, u) => {
      const key = u.location.country
      if (!map.has(key)) map.set(key, [])
      map.get(key)!.push(u)
      return map
    }, new Map<string, typeof universities>()),
  ).sort((a, b) => a[0].localeCompare(b[0]))

  const fetchHistory = async (): Promise<{ payments: StoredPayment[]; darajaEnabled: boolean }> => {
    try {
      const res = await fetch('/api/payments')
      const data = await res.json()
      return {
        payments: Array.isArray(data.payments) ? data.payments : [],
        darajaEnabled: Boolean(data.darajaEnabled),
      }
    } catch {
      return { payments: [], darajaEnabled: false }
    }
  }

  useEffect(() => {
    fetchHistory().then(({ payments, darajaEnabled: d }) => {
      setHistory(payments)
      setDarajaEnabled(d)
    })
  }, [])

  // Poll for the STK push result (confirmed by Safaricom callback) without a reload
  useEffect(() => {
    if (!stkPending?.reference) return
    let cancelled = false
    let attempts = 0
    const interval = setInterval(async () => {
      attempts += 1
      if (attempts > 30) {
        clearInterval(interval)
        return
      }
      const { payments } = await fetchHistory()
      if (cancelled) return
      setHistory(payments)
      const match = payments.find((p) => p.reference === stkPending.reference)
      if (match && match.status !== 'pending') {
        clearInterval(interval)
        setStkPending(null)
        if (match.status === 'paid') setReceipt(match)
        else setError(t('paymentFailed'))
      }
    }, 4000)
    return () => {
      cancelled = true
      clearInterval(interval)
    }
  }, [stkPending?.reference, t])

  const pay = async () => {
    setError('')
    setReceipt(null)
    setStkPending(null)
    setBusy(true)
    try {
      if (method === 'mpesa' && darajaEnabled) {
        if (!phone.trim()) {
          setError(t('phoneRequired'))
          return
        }
        const res = await fetch('/api/payments/daraja/stkpush', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            phone: phone.trim(),
            amount: displayAmount,
            purpose,
            name,
            email,
            universityId: universityId || undefined,
            universityName: linkedUniversity?.name,
            applicationId: applicationId || undefined,
          }),
        })
        const data = await res.json()
        if (!res.ok || !data.ok) throw new Error(data.error || t('paymentFailed'))
        setStkPending({
          reference: data.reference,
          checkoutRequestId: data.checkoutRequestId,
          message: data.customerMessage || '',
        })
        fetchHistory().then(({ payments }) => setHistory(payments))
        return
      }

      const res = await fetch('/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          purpose,
          amountUSD: displayAmount,
          method,
          name,
          email,
          universityId: universityId || undefined,
          universityName: linkedUniversity?.name,
          applicationId: applicationId || undefined,
        }),
      })
      const data = await res.json()
      if (res.status === 303 && data.redirect) {
        if (!phone.trim()) throw new Error(t('phoneRequired'))
        const stkRes = await fetch(data.redirect, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            phone: phone.trim(),
            amount: displayAmount,
            purpose,
            name,
            email,
            universityId: universityId || undefined,
            universityName: linkedUniversity?.name,
            applicationId: applicationId || undefined,
          }),
        })
        const stkData = await stkRes.json()
        if (!stkRes.ok || !stkData.ok) throw new Error(stkData.error || t('paymentFailed'))
        setStkPending({
          reference: stkData.reference,
          checkoutRequestId: stkData.checkoutRequestId,
          message: stkData.customerMessage || '',
        })
        fetchHistory().then(({ payments }) => setHistory(payments))
        return
      }
      if (!res.ok) throw new Error(data.error || t('paymentFailed'))
      setReceipt(data.payment)
      fetchHistory().then(({ payments }) => setHistory(payments))
    } catch (e) {
      setError(e instanceof Error ? e.message : t('paymentError'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-col gap-stack-md">
      {/* Hero */}
      <section className="gradient-hero relative overflow-hidden px-6 pb-10 pt-10 text-white">
        <div className="absolute -left-20 -top-20 h-60 w-60 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute -bottom-10 -right-10 h-40 w-40 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative z-10 flex flex-col gap-3">
          <div className="inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-medium tracking-wide text-white/80 backdrop-blur-sm animate-fade-in">
            <span className="material-symbols-outlined text-[14px] text-accent">payments</span>
            {t('badge')}
          </div>
          <h2 className="text-2xl font-bold tracking-tight md:text-3xl animate-fade-in-up">
            {t('heroTitle')}
          </h2>
          <p className="max-w-md text-sm text-white/70 animate-fade-in-up delay-100">
            {t('heroSubtitle')}
          </p>
        </div>
      </section>

      <section className="grid gap-4 px-4 lg:grid-cols-2">
        {/* Checkout form */}
        <div className="rounded-2xl border border-outline-variant/20 bg-surface/60 p-5">
          <h3 className="text-lg font-bold text-primary">{t('makePayment')}</h3>
          <p className="mt-0.5 text-xs text-on-surface-variant">{t('demoMode')}</p>

          <div className="mt-4 flex flex-col gap-3">
            {applicationId && (
              <div className="flex items-start justify-between gap-2 rounded-xl bg-primary/10 px-4 py-3 text-xs font-medium text-primary">
                <p className="flex items-start gap-2">
                  <span className="material-symbols-outlined text-[16px]">link</span>
                  <span>
                    {t('linkedToApplication')}
                    {linkedUniversity ? ` ${t('toUniversity', { name: linkedUniversity.name })}` : ''} ({applicationId}).
                  </span>
                </p>
                <button
                  onClick={() => setApplicationId('')}
                  className="shrink-0 rounded-lg px-2 py-1 text-[11px] font-semibold text-primary transition-colors hover:bg-primary/10"
                >
                  {t('unlink')}
                </button>
              </div>
            )}

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-on-surface-variant">{t('payingTo')}</span>
              <select
                value={universityId}
                onChange={(e) => setUniversityId(e.target.value)}
                className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
              >
                <option value={UNLINKED}>{t('generalOption')}</option>
                {grouped.map(([country, list]) => (
                  <optgroup key={country} label={country}>
                    {list.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-on-surface-variant">{t('payingFor')}</span>
              <select
                value={purpose}
                onChange={(e) => { setPurpose(e.target.value); const p = FEE_PRESETS.find((x) => x.purpose === e.target.value); if (p) setAmount(p.amountUSD) }}
                className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
              >
                {FEE_PRESETS.map((p) => (
                  <option key={p.purpose} value={p.purpose}>
                    {p.purpose} — ${p.amountUSD}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-on-surface-variant">{t('paymentMethod')}</span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setMethod('mpesa')}
                  className={`rounded-xl border px-4 py-3 text-sm font-semibold transition-all active:scale-95 ${
                    method === 'mpesa' ? 'border-primary bg-primary/10 text-primary' : 'border-outline-variant bg-surface text-on-surface-variant hover:border-primary/40'
                  }`}
                >
                  M-Pesa
                </button>
                <button
                  onClick={() => setMethod('card')}
                  className={`rounded-xl border px-4 py-3 text-sm font-semibold transition-all active:scale-95 ${
                    method === 'card' ? 'border-primary bg-primary/10 text-primary' : 'border-outline-variant bg-surface text-on-surface-variant hover:border-primary/40'
                  }`}
                >
                  Card
                </button>
              </div>
            </label>

            {method === 'mpesa' && (
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface-variant">
                  {t('phone')}{darajaEnabled ? '' : ' (optional)'}
                </span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder={t('phonePlaceholder')}
                  className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </label>
            )}

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-on-surface-variant">{t('fullName')}</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t('namePlaceholder')}
                className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-on-surface-variant">{t('emailForReceipt')}</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t('emailPlaceholder')}
                className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </label>
          </div>

          {error && (
            <p className="mt-3 rounded-xl bg-error-container px-4 py-2.5 text-sm font-medium text-on-error-container">{error}</p>
          )}

          <button
            onClick={pay}
            disabled={busy || !name || !email || (method === 'mpesa' && darajaEnabled && !phone.trim())}
            className="mt-4 w-full rounded-xl bg-gradient-to-r from-brand-a to-brand-b px-4 py-3 text-sm font-bold text-white shadow-lg transition-all hover:shadow-xl hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? t('processing') : t('payNow', { amount: displayAmount, method: method === 'mpesa' ? 'M-Pesa' : t('card') })}
          </button>

          {stkPending && (
            <div className="mt-4 rounded-2xl border border-primary/30 bg-primary/5 p-5 animate-fade-in-up">
              <p className="flex items-center gap-2 text-sm font-bold text-primary">
                <span className="material-symbols-outlined text-[20px]">phonelink_ring</span>
                {t('stkTitle')}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-on-surface-variant">
                {stkPending.message ||
                  t('stkBody', { phone, amount: displayAmount })}
              </p>
              <div className="mt-3 flex flex-col gap-1.5 text-sm">
                <p className="flex justify-between"><span className="text-on-surface-variant">{t('reference')}</span><span className="font-bold text-on-surface">{stkPending.reference}</span></p>
                {stkPending.checkoutRequestId && (
                  <p className="flex justify-between gap-4"><span className="shrink-0 text-on-surface-variant">{t('stkCheckoutHint')}</span><span className="truncate font-mono text-xs text-on-surface">{stkPending.checkoutRequestId}</span></p>
                )}
              </div>
            </div>
          )}

          {receipt && (
            <div className="mt-4 rounded-2xl border border-secondary-container/40 bg-secondary-container/10 p-5 animate-fade-in-up">
              <p className="flex items-center gap-2 text-sm font-bold text-on-secondary-fixed">
                <span className="material-symbols-outlined text-[20px]">verified</span>
                {t('paymentConfirmed')}
              </p>
              <div className="mt-3 flex flex-col gap-1.5 text-sm">
                <p className="flex justify-between"><span className="text-on-surface-variant">{t('reference')}</span><span className="font-bold text-on-surface">{receipt.reference}</span></p>
                <p className="flex justify-between"><span className="text-on-surface-variant">{t('amount')}</span><span className="font-bold text-on-surface">${receipt.amountUSD}</span></p>
                <p className="flex justify-between"><span className="text-on-surface-variant">{t('purpose')}</span><span className="font-semibold text-on-surface">{receipt.purpose}</span></p>
                <p className="flex justify-between"><span className="text-on-surface-variant">{t('university')}</span><span className="font-semibold text-on-surface">{receipt.universityName ?? '—'}</span></p>
                {receipt.applicationId && (
                  <p className="flex justify-between"><span className="text-on-surface-variant">{t('application')}</span><span className="font-semibold text-on-surface">{receipt.applicationId}</span></p>
                )}
                <p className="flex justify-between"><span className="text-on-surface-variant">{t('method')}</span><span className="font-semibold text-on-surface">{receipt.method.toUpperCase()}</span></p>
              </div>
            </div>
          )}
        </div>

        {/* History */}
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl border border-outline-variant/20 bg-surface/60 p-5">
            <h3 className="text-lg font-bold text-primary">{t('recentPayments')}</h3>
            {history.length === 0 ? (
              <p className="mt-3 text-sm text-on-surface-variant">{t('noPayments')}</p>
            ) : (
              <ul className="mt-3 flex flex-col gap-2">
                {history.slice(0, 6).map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-3 rounded-xl bg-surface-container-low px-4 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-on-surface">{p.purpose}</p>
                      <p className="truncate text-[11px] text-on-surface-variant">
                        {p.universityName ? `${p.universityName} · ` : ''}{p.reference} · {new Date(p.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                      </p>
                    </div>
                    <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${
                      p.status === 'paid' ? 'bg-secondary-container text-on-secondary-fixed' : p.status === 'failed' ? 'bg-error-container text-on-error-container' : 'bg-surface-variant text-on-surface-variant'
                    }`}>
                      <span className="material-symbols-outlined text-[12px]">{p.status === 'paid' ? 'check' : p.status === 'failed' ? 'close' : 'schedule'}</span>
                      {p.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-2xl border border-outline-variant/20 bg-surface/60 p-5">
            <p className="flex items-start gap-2 text-xs leading-relaxed text-on-surface-variant">
              <span className="material-symbols-outlined text-[16px] text-primary">lock</span>
              {t('demoNote')} <code className="rounded bg-surface-variant px-1">src/lib/payments.ts</code>.
            </p>
          </div>

          <div className="rounded-2xl border border-outline-variant/20 bg-surface/60 p-5">
            <h3 className="text-sm font-bold text-on-surface">{t('unsureTitle')}</h3>
            <p className="mt-1 text-xs text-on-surface-variant">{t('unsureBody')}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link href="/dashboard" className="rounded-xl bg-primary/10 px-4 py-2 text-xs font-semibold text-primary transition-all hover:bg-primary/20">{t('viewDashboard')}</Link>
              <Link href="/budget" className="rounded-xl bg-primary/10 px-4 py-2 text-xs font-semibold text-primary transition-all hover:bg-primary/20">{t('budgetTool')}</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}