'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useTranslations } from 'next-intl'

const PROVIDERS = [
  {
    id: 'google',
    label: 'Google',
    icon: (
      <svg viewBox="0 0 24 24" className="h-8 w-8" aria-hidden="true">
        <path
          fill="#4285F4"
          d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.57 5.57 0 0 1-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
        />
        <path
          fill="#34A853"
          d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09A11.99 11.99 0 0 0 12 24z"
        />
        <path
          fill="#FBBC05"
          d="M5.27 14.29a7.19 7.19 0 0 1 0-4.58V6.62H1.29a12.04 12.04 0 0 0 0 10.76l3.98-3.09z"
        />
        <path
          fill="#EA4335"
          d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.25 2.69 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75z"
        />
      </svg>
    ),
    className:
      'border border-outline-variant/50 bg-white text-neutral-800 hover:bg-neutral-50',
  },
  {
    id: 'facebook',
    label: 'Facebook',
    icon: (
      <svg viewBox="0 0 24 24" className="h-8 w-8" aria-hidden="true">
        <path
          fill="#1877F2"
          d="M24 12a12 12 0 1 0-13.88 11.85v-8.38H7.08V12h3.04V9.36c0-3.01 1.79-4.67 4.53-4.67 1.31 0 2.69.23 2.69.23v2.95h-1.51c-1.49 0-1.96.93-1.96 1.88V12h3.33l-.53 3.47h-2.8v8.38A12 12 0 0 0 24 12z"
        />
      </svg>
    ),
    className: 'bg-[#1877F2] text-white hover:brightness-110',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    icon: (
      <svg viewBox="0 0 24 24" className="h-8 w-8" aria-hidden="true">
        <path
          fill="#0A66C2"
          d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.13 1.44-2.13 2.94v5.67H9.35V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.07 2.07 0 1 1 0-4.13 2.07 2.07 0 0 1 0 4.13zM7.12 20.45H3.55V9h3.57v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.22 0z"
        />
      </svg>
    ),
    className: 'bg-[#0A66C2] text-white hover:brightness-110',
  },
] as const

export default function SocialLogin({
  next,
  enabled = ['google'],
}: {
  next?: string
  enabled?: string[]
}) {
  const t = useTranslations('Auth')
  const [pending, setPending] = useState<string | null>(null)
  const providers = PROVIDERS.filter((p) => enabled.includes(p.id))

  const handleSignIn = (provider: (typeof PROVIDERS)[number]['id']) => {
    setPending(provider)
    const callbackUrl = next || '/'
    void signIn(provider, { callbackUrl })
  }

  if (providers.length === 0) return null

  return (
    <div className="flex flex-col gap-4">
      <p className="text-center text-base font-bold text-white/90">{t('chooseAccount')}</p>
      {providers.map((p) => (
        <button
          key={p.id}
          type="button"
          onClick={() => handleSignIn(p.id)}
          disabled={pending !== null}
          aria-label={`${t('continueWith', { provider: p.label })} ${p.label}`}
          className={`flex items-center justify-center gap-4 rounded-2xl px-6 py-5 text-lg font-bold shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 ${p.className}`}
        >
          {pending === p.id ? (
            <span className="h-8 w-8 animate-spin rounded-full border-4 border-current/40 border-t-current" />
          ) : (
            p.icon
          )}
          <span>{t('continueWith', { provider: p.label })}</span>
        </button>
      ))}
    </div>
  )
}
