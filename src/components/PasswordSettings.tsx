'use client'

import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'

const inputClass =
  'w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-2.5 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20'

export default function PasswordSettings() {
  const t = useTranslations('Settings')
  const [hasPassword, setHasPassword] = useState<boolean | null>(null)
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [status, setStatus] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let active = true
    fetch('/api/auth/me', { credentials: 'same-origin', cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        if (active) setHasPassword(Boolean(d.user?.hasPassword))
      })
      .catch(() => {
        if (active) setHasPassword(false)
      })
    return () => {
      active = false
    }
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus(null)
    if (next.length < 8) {
      setStatus({ type: 'err', msg: t('passwordTooShort') })
      return
    }
    if (next !== confirm) {
      setStatus({ type: 'err', msg: t('passwordMismatch') })
      return
    }
    setBusy(true)
    try {
      const res = await fetch('/api/auth/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword: current, newPassword: next }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setStatus({ type: 'err', msg: data.error || t('passwordError') })
        return
      }
      setStatus({ type: 'ok', msg: t('passwordSaved') })
      setCurrent('')
      setNext('')
      setConfirm('')
      setHasPassword(true)
    } catch {
      setStatus({ type: 'err', msg: t('passwordError') })
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 py-1">
      {hasPassword === false && (
        <p className="rounded-xl bg-primary/10 px-4 py-2.5 text-xs text-primary">{t('socialAccountHint')}</p>
      )}
      {hasPassword === true && (
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-on-surface-variant">{t('currentPassword')}</span>
          <input
            type="password"
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
            autoComplete="current-password"
            className={inputClass}
          />
        </label>
      )}
      <label className="flex flex-col gap-1.5">
        <span className="text-xs font-semibold text-on-surface-variant">{t('newPassword')}</span>
        <input
          type="password"
          value={next}
          onChange={(e) => setNext(e.target.value)}
          autoComplete="new-password"
          minLength={8}
          required
          className={inputClass}
        />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="text-xs font-semibold text-on-surface-variant">{t('confirmPassword')}</span>
        <input
          type="password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          autoComplete="new-password"
          minLength={8}
          required
          className={inputClass}
        />
      </label>
      {status && (
        <p
          className={`rounded-xl px-4 py-2.5 text-xs ${
            status.type === 'ok'
              ? 'bg-secondary/10 text-secondary'
              : 'bg-error-container text-on-error-container'
          }`}
        >
          {status.msg}
        </p>
      )}
      <button
        type="submit"
        disabled={busy}
        className="self-start rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-on-primary shadow transition-all active:scale-95 disabled:opacity-50"
      >
        {busy ? '...' : t('savePassword')}
      </button>
    </form>
  )
}
