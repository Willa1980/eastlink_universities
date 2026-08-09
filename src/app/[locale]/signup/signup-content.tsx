'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { Link, useRouter } from '@/i18n/navigation'
import { setSessionUser } from '@/lib/session'
import type { SessionUser } from '@/lib/session'

interface ErrorResponse {
  code?: string
  error?: string
  user?: SessionUser
}

export default function SignupContent({ next }: { next?: string }) {
  const t = useTranslations('Auth')
  const router = useRouter()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const codeMessage = (code?: string) => {
    switch (code) {
      case 'required':
        return t('errorRequired')
      case 'short_name':
        return t('errorName')
      case 'invalid_email':
        return t('errorEmail')
      case 'short_password':
        return t('errorPassword')
      case 'email_exists':
        return t('errorEmailExists')
      case 'rate_limited':
        return t('errorRateLimited')
      default:
        return t('errorGeneric')
    }
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (loading) return
    setError(null)
    setLoading(true)
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      })
      const data = (await res.json()) as ErrorResponse
      if (!res.ok || !data) {
        setError(codeMessage(data.code))
        setLoading(false)
        return
      }
      if (data.user) await setSessionUser(data.user)
      router.replace(next || '/')
    } catch {
      setError(t('errorGeneric'))
      setLoading(false)
    }
  }

  const inputClass =
    'rounded-xl border border-outline-variant/40 bg-surface px-4 py-2.5 text-sm text-on-surface outline-none transition-all placeholder:text-on-surface-variant/50 focus:border-primary focus:ring-2 focus:ring-primary/20'

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface px-4 py-10">
      <Link href="/" className="mb-6 flex items-center gap-2 group">
        <span className="material-symbols-outlined text-3xl text-primary-container transition-transform duration-300 group-hover:scale-110">school</span>
        <span className="text-2xl font-bold tracking-tight text-primary">
          East<span className="text-primary-container">Link</span>
        </span>
      </Link>

      <div className="w-full max-w-sm rounded-3xl border border-outline-variant/20 bg-surface-container-lowest p-6 shadow-xl animate-fade-in-up">
        <div className="mb-5 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <span className="material-symbols-outlined text-[22px]">person_add</span>
          </span>
          <div>
            <h1 className="text-lg font-bold text-on-surface">{t('signupTitle')}</h1>
            <p className="text-xs text-on-surface-variant">{t('signupSubtitle')}</p>
          </div>
        </div>

        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-on-surface-variant">{t('name')}</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('namePlaceholder')}
              required
              autoComplete="name"
              className={inputClass}
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-on-surface-variant">{t('email')}</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t('emailPlaceholder')}
              required
              autoComplete="email"
              className={inputClass}
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-on-surface-variant">{t('password')}</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t('passwordPlaceholder')}
              required
              autoComplete="new-password"
              className={inputClass}
            />
          </label>

          {error && (
            <p className="flex items-center gap-2 rounded-xl bg-error/10 px-3 py-2.5 text-xs font-medium text-error">
              <span className="material-symbols-outlined text-[16px]">error</span>
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-bold text-on-primary shadow-lg transition-all hover:shadow-xl active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-on-primary/40 border-t-on-primary" />
            ) : (
              <span className="material-symbols-outlined text-[18px]">person_add</span>
            )}
            {loading ? t('loading') : t('signup')}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-on-surface-variant">
          {t('haveAccount')}{' '}
          <Link href="/login" className="font-semibold text-primary transition-colors hover:text-primary-container">
            {t('logInHere')}
          </Link>
        </p>
      </div>

      <Link href="/" className="mt-6 flex items-center gap-1 text-xs text-on-surface-variant transition-colors hover:text-primary">
        <span className="material-symbols-outlined text-[16px]">arrow_back</span>
        {t('backHome')}
      </Link>
    </div>
  )
}
