'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter, Link } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'

export default function CredentialsForm({ mode }: { mode: 'login' | 'signup' }) {
  const t = useTranslations('Auth')
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (mode === 'signup') {
        // Register then sign in
        const res = await fetch('/api/auth/signup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: email.split('@')[0], email, password }),
        })
        const data = await res.json()
        if (!res.ok) {
          setError(data.error || 'Signup failed')
          return
        }
      }

      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      })

      if (result?.error) {
        setError(mode === 'login' ? 'Invalid email or password' : 'Account created but login failed')
      } else {
        router.push('/')
        router.refresh()
      }
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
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
      <div>
        <label className="mb-1.5 block text-sm font-medium text-white/80">{t('password')}</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={t('passwordPlaceholder')}
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          required
          minLength={8}
          className="w-full rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm text-white outline-none backdrop-blur-md transition-all placeholder:text-white/40 focus:border-accent/60 focus:ring-2 focus:ring-accent/20"
        />
      </div>
      {mode === 'login' && (
        <div className="text-right">
          <Link
            href="/forgot-password"
            className="text-xs font-semibold text-accent transition-colors hover:text-white"
          >
            {t('forgotPassword')}
          </Link>
        </div>
      )}
      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-xl bg-accent px-4 py-3 text-sm font-bold text-[#0a1628] shadow-lg shadow-accent/25 transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? '...' : mode === 'login' ? t('login') : t('signup')}
      </button>
      <div className="flex items-center gap-3 py-1">
        <span className="h-px flex-1 bg-white/15" />
        <span className="text-xs uppercase tracking-wider text-white/40">{t('or')}</span>
        <span className="h-px flex-1 bg-white/15" />
      </div>
    </form>
  )
}
