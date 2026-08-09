'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { Link } from '@/i18n/navigation'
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

const UNLINKED = ''

export default function PaymentsContent() {
  const { state } = useApplications()
  const profile = state.profile
  const params = useSearchParams()

  const [purpose, setPurpose] = useState(FEE_PRESETS[0].purpose)
  const [method, setMethod] = useState<'mpesa' | 'card'>('mpesa')
  const [name, setName] = useState(profile?.name ?? '')
  const [email, setEmail] = useState(profile?.email ?? '')
  const [universityId, setUniversityId] = useState(params.get('universityId') ?? UNLINKED)
  const [applicationId, setApplicationId] = useState(params.get('applicationId') ?? '')
  const [busy, setBusy] = useState(false)
  const [receipt, setReceipt] = useState<StoredPayment | null>(null)
  const [history, setHistory] = useState<StoredPayment[]>([])
  const [error, setError] = useState('')

  const preset = FEE_PRESETS.find((p) => p.purpose === purpose) ?? FEE_PRESETS[0]
  const linkedUniversity = universities.find((u) => u.id === universityId)

  const grouped = Array.from(
    universities.reduce((map, u) => {
      const key = u.location.country
      if (!map.has(key)) map.set(key, [])
      map.get(key)!.push(u)
      return map
    }, new Map<string, typeof universities>()),
  ).sort((a, b) => a[0].localeCompare(b[0]))

  const fetchHistory = async (): Promise<StoredPayment[]> => {
    try {
      const res = await fetch('/api/payments')
      const data = await res.json()
      return Array.isArray(data.payments) ? data.payments : []
    } catch {
      return []
    }
  }

  useEffect(() => {
    fetchHistory().then(setHistory)
  }, [])

  const pay = async () => {
    setError('')
    setBusy(true)
    try {
      const res = await fetch('/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          purpose,
          amountUSD: preset.amountUSD,
          method,
          name,
          email,
          universityId: universityId || undefined,
          universityName: linkedUniversity?.name,
          applicationId: applicationId || undefined,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Payment failed')
      setReceipt(data.payment)
      fetchHistory().then(setHistory)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Payment could not be processed.')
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
            Payments
          </div>
          <h2 className="text-2xl font-bold tracking-tight md:text-3xl animate-fade-in-up">
            Pay Fees Securely
          </h2>
          <p className="max-w-md text-sm text-white/70 animate-fade-in-up delay-100">
            Application fees, visa processing and accommodation deposits — all in one place.
          </p>
        </div>
      </section>

      <section className="grid gap-4 px-4 lg:grid-cols-2">
        {/* Checkout form */}
        <div className="rounded-2xl border border-outline-variant/20 bg-surface/60 p-5">
          <h3 className="text-lg font-bold text-primary">Make a payment</h3>
          <p className="mt-0.5 text-xs text-on-surface-variant">Demo mode — no real money is moved.</p>

          <div className="mt-4 flex flex-col gap-3">
            {applicationId && (
              <div className="flex items-start justify-between gap-2 rounded-xl bg-primary/10 px-4 py-3 text-xs font-medium text-primary">
                <p className="flex items-start gap-2">
                  <span className="material-symbols-outlined text-[16px]">link</span>
                  <span>
                    This payment is linked to your application
                    {linkedUniversity ? ` to ${linkedUniversity.name}` : ''} ({applicationId}).
                  </span>
                </p>
                <button
                  onClick={() => setApplicationId('')}
                  className="shrink-0 rounded-lg px-2 py-1 text-[11px] font-semibold text-primary transition-colors hover:bg-primary/10"
                >
                  Unlink
                </button>
              </div>
            )}

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-on-surface-variant">Paying to university</span>
              <select
                value={universityId}
                onChange={(e) => setUniversityId(e.target.value)}
                className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
              >
                <option value={UNLINKED}>General / not linked to a university</option>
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
              <span className="text-xs font-semibold text-on-surface-variant">What are you paying for?</span>
              <select
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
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
              <span className="text-xs font-semibold text-on-surface-variant">Payment method</span>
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

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-on-surface-variant">Full name</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Aisha Nyambura"
                className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-on-surface-variant">Email (for receipt)</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </label>
          </div>

          {error && (
            <p className="mt-3 rounded-xl bg-error-container px-4 py-2.5 text-sm font-medium text-on-error-container">{error}</p>
          )}

          <button
            onClick={pay}
            disabled={busy || !name || !email}
            className="mt-4 w-full rounded-xl bg-gradient-to-r from-brand-a to-brand-b px-4 py-3 text-sm font-bold text-white shadow-lg transition-all hover:shadow-xl hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? 'Processing…' : `Pay $${preset.amountUSD} via ${method === 'mpesa' ? 'M-Pesa' : 'Card'}`}
          </button>

          {receipt && (
            <div className="mt-4 rounded-2xl border border-secondary-container/40 bg-secondary-container/10 p-5 animate-fade-in-up">
              <p className="flex items-center gap-2 text-sm font-bold text-on-secondary-fixed">
                <span className="material-symbols-outlined text-[20px]">verified</span>
                Payment confirmed
              </p>
              <div className="mt-3 flex flex-col gap-1.5 text-sm">
                <p className="flex justify-between"><span className="text-on-surface-variant">Reference</span><span className="font-bold text-on-surface">{receipt.reference}</span></p>
                <p className="flex justify-between"><span className="text-on-surface-variant">Amount</span><span className="font-bold text-on-surface">${receipt.amountUSD}</span></p>
                <p className="flex justify-between"><span className="text-on-surface-variant">Purpose</span><span className="font-semibold text-on-surface">{receipt.purpose}</span></p>
                <p className="flex justify-between"><span className="text-on-surface-variant">University</span><span className="font-semibold text-on-surface">{receipt.universityName ?? '—'}</span></p>
                {receipt.applicationId && (
                  <p className="flex justify-between"><span className="text-on-surface-variant">Application</span><span className="font-semibold text-on-surface">{receipt.applicationId}</span></p>
                )}
                <p className="flex justify-between"><span className="text-on-surface-variant">Method</span><span className="font-semibold text-on-surface">{receipt.method.toUpperCase()}</span></p>
              </div>
            </div>
          )}
        </div>

        {/* History */}
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl border border-outline-variant/20 bg-surface/60 p-5">
            <h3 className="text-lg font-bold text-primary">Recent payments</h3>
            {history.length === 0 ? (
              <p className="mt-3 text-sm text-on-surface-variant">No payments yet. Your receipts will appear here.</p>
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
              This is a demonstration checkout. To go live, connect a payment provider (e.g. M-Pesa Daraja or Stripe) behind <code className="rounded bg-surface-variant px-1">src/lib/payments.ts</code>.
            </p>
          </div>

          <div className="rounded-2xl border border-outline-variant/20 bg-surface/60 p-5">
            <h3 className="text-sm font-bold text-on-surface">Not sure what you need to pay?</h3>
            <p className="mt-1 text-xs text-on-surface-variant">Check your application status or compare costs before paying.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link href="/dashboard" className="rounded-xl bg-primary/10 px-4 py-2 text-xs font-semibold text-primary transition-all hover:bg-primary/20">View dashboard</Link>
              <Link href="/budget" className="rounded-xl bg-primary/10 px-4 py-2 text-xs font-semibold text-primary transition-all hover:bg-primary/20">Budget tool</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
