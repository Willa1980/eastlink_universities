'use client'

import { useState } from 'react'
import { Link } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
import AuthShell from '@/components/AuthShell'

export default function ForgotPasswordContent() {
  const t = useTranslations('Auth')
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await fetch('/api/auth/forgot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        setError(data.error || t('errorGeneric'))
        return
      }
      setSent(true)
    } catch {
      setError(t('errorGeneric'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell
      icon="lock_reset"
      title={t('forgotTitle')}
      subtitle={t('forgotSubtitle')}
      footer={
        <p className="text-center text-sm text-white/65">
          <Link href="/login" className="font-semibold text-accent transition-colors hover:text-white">
            {t('backToLogin')}
          </Link>
        </p>
      }
    >
      {sent ? (
        <div className="rounded-xl border border-accent/30 bg-accent/10 px-4 py-4 text-sm text-white/90">
          {t('forgotSent')}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-xl bg-red-500/10 border border-red-500/20 px-4 py-3 text-sm text-red-300">
              {error}
            </div>
          )}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-white/80">{t('email')}</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t('emailPlaceholder')}
              autoComplete="email"
              required
              className="w-full rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm text-white outline-none backdrop-blur-md transition-all placeholder:text-white/40 focus:border-accent/60 focus:ring-2 focus:ring-accent/20"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-accent px-4 py-3 text-sm font-bold text-[#0a1628] shadow-lg shadow-accent/25 transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? '...' : t('forgotSend')}
          </button>
        </form>
      )}
    </AuthShell>
  )
}
