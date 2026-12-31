'use client'

import { useState } from 'react'
import { Link } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
import AuthShell from '@/components/AuthShell'

export default function ResetPasswordContent({ token }: { token?: string }) {
  const t = useTranslations('Auth')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [done, setDone] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!token) {
      setError(t('resetInvalid'))
      return
    }
    if (password.length < 8) {
      setError(t('errorPassword'))
      return
    }
    if (password !== confirm) {
      setError(t('errorPasswordMatch'))
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/auth/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data.error || t('errorGeneric'))
        return
      }
      setDone(true)
    } catch {
      setError(t('errorGeneric'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell
      icon="lock_reset"
      title={t('resetTitle')}
      subtitle={t('resetSubtitle')}
      footer={
        <p className="text-center text-sm text-white/65">
          <Link href="/login" className="font-semibold text-accent transition-colors hover:text-white">
            {t('backToLogin')}
          </Link>
        </p>
      }
    >
      {done ? (
        <div className="space-y-4">
          <div className="rounded-xl border border-accent/30 bg-accent/10 px-4 py-4 text-sm text-white/90">
            {t('resetSuccess')}
          </div>
          <Link
            href="/login"
            className="block w-full rounded-xl bg-accent px-4 py-3 text-center text-sm font-bold text-[#0a1628] shadow-lg transition-all hover:brightness-110"
          >
            {t('login')}
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-xl bg-red-500/10 border border-red-500/20 px-4 py-3 text-sm text-red-300">
              {error}
            </div>
          )}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-white/80">{t('newPassword')}</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t('passwordPlaceholder')}
              autoComplete="new-password"
              required
              minLength={8}
              className="w-full rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm text-white outline-none backdrop-blur-md transition-all placeholder:text-white/40 focus:border-accent/60 focus:ring-2 focus:ring-accent/20"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-white/80">{t('confirmPassword')}</label>
            <input
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder={t('passwordPlaceholder')}
              autoComplete="new-password"
              required
              minLength={8}
              className="w-full rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm text-white outline-none backdrop-blur-md transition-all placeholder:text-white/40 focus:border-accent/60 focus:ring-2 focus:ring-accent/20"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !token}
            className="w-full rounded-xl bg-accent px-4 py-3 text-sm font-bold text-[#0a1628] shadow-lg shadow-accent/25 transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? '...' : t('resetButton')}
          </button>
        </form>
      )}
    </AuthShell>
  )
}
