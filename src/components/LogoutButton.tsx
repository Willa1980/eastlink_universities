'use client'

import { useState } from 'react'
import { signOut, useSession } from 'next-auth/react'
import { useTranslations } from 'next-intl'
import { Link, useRouter } from '@/i18n/navigation'
import { setSessionUser } from '@/lib/session'

export default function LogoutButton({ onNavigate }: { onNavigate?: () => void }) {
  const t = useTranslations('Nav')
  const router = useRouter()
  const { data: session, status } = useSession()
  const [pending, setPending] = useState(false)

  const handleLogout = async () => {
    if (pending) return
    setPending(true)
    try {
      await signOut({ redirect: false })
    } catch {
      // continue regardless
    }
    await setSessionUser(null)
    router.replace('/')
  }

  if (status === 'loading') {
    return (
      <button
        type="button"
        disabled
        className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm text-on-surface-variant"
      >
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-primary/30 border-t-primary" />
        <span className="font-medium">…</span>
      </button>
    )
  }

  if (session?.user) {
    return (
      <button
        type="button"
        onClick={handleLogout}
        disabled={pending}
        className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm text-on-surface transition-all hover:bg-error/10"
      >
        <span className="material-symbols-outlined text-primary-container">logout</span>
        <span className="font-medium">{t('logout')}</span>
      </button>
    )
  }

  return (
    <Link
      href="/login"
      onClick={onNavigate}
      className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm text-on-surface transition-all hover:bg-primary/10"
    >
      <span className="material-symbols-outlined text-primary-container">login</span>
      <span className="font-medium">{t('login')}</span>
    </Link>
  )
}
