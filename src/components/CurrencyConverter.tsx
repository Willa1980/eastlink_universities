'use client'

import { useMemo, useState } from 'react'
import { currencies, convert, formatMoney } from '@/data/currency'

export default function CurrencyConverter({
  defaultFrom = 'USD',
  defaultTo = 'KES',
  initialAmount = 1000,
}: {
  defaultFrom?: string
  defaultTo?: string
  initialAmount?: number
}) {
  const [amount, setAmount] = useState(String(initialAmount))
  const [from, setFrom] = useState(defaultFrom)
  const [to, setTo] = useState(defaultTo)

  const numeric = useMemo(() => {
    const n = parseFloat(amount)
    return Number.isFinite(n) && n >= 0 ? n : 0
  }, [amount])

  const result = convert(numeric, from, to)

  const quickAmounts = [100, 500, 1000, 5000]

  return (
    <div className="rounded-2xl border border-outline-variant/20 bg-surface/60 p-5 shadow-lg backdrop-blur-sm">
      <div className="mb-4 flex items-center gap-2">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary-container">
          <span className="material-symbols-outlined text-[22px]">currency_exchange</span>
        </span>
        <div>
          <h3 className="font-headline-sm text-headline-sm text-primary">Currency Converter</h3>
          <p className="text-xs text-on-surface-variant">Indicative rates for planning — actual bank/forex rates vary.</p>
        </div>
      </div>

      <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2">
        <div>
          <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">Amount</label>
          <input
            type="number"
            min={0}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-3 py-2.5 text-sm font-semibold text-on-surface outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">From</label>
          <select
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-3 py-2.5 text-sm font-semibold text-on-surface outline-none focus:border-primary"
          >
            {Object.values(currencies).map((c) => (
              <option key={c.code} value={c.code}>{c.code} — {c.name}</option>
            ))}
          </select>
        </div>
        <button
          onClick={() => { setFrom(to); setTo(from) }}
          className="mb-0.5 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary-container transition-all hover:bg-primary/20 active:scale-90"
          aria-label="Swap currencies"
        >
          <span className="material-symbols-outlined">swap_horiz</span>
        </button>
        <div>
          <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">To</label>
          <select
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-3 py-2.5 text-sm font-semibold text-on-surface outline-none focus:border-primary"
          >
            {Object.values(currencies).map((c) => (
              <option key={c.code} value={c.code}>{c.code} — {c.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {quickAmounts.map((n) => (
          <button
            key={n}
            onClick={() => setAmount(String(n))}
            className="rounded-full border border-outline-variant bg-surface px-3 py-1 text-xs font-medium text-on-surface-variant transition-all hover:border-primary hover:text-primary active:scale-95"
          >
            {formatMoney(n, from)}
          </button>
        ))}
      </div>

      <div className="mt-4 rounded-xl bg-gradient-to-br from-accent/15 to-accent/5 p-4 text-center">
        <p className="text-xs font-medium uppercase tracking-wider text-on-surface-variant">
          {formatMoney(numeric, from)} =
        </p>
        <p className="mt-1 text-2xl font-bold text-primary gold-glow">{formatMoney(result, to)}</p>
        <p className="mt-1 text-xs text-on-surface-variant">
          1 {from} ≈ {formatMoney(convert(1, from, to), to, 2)}
        </p>
      </div>

      <p className="mt-3 flex items-start gap-1.5 text-[11px] leading-relaxed text-on-surface-variant">
        <span className="material-symbols-outlined text-[14px] text-primary-container">info</span>
        Rates are indicative planning estimates and are not guaranteed. Confirm current rates with your bank or a licensed forex bureau.
      </p>
    </div>
  )
}
