'use client'

import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import type { ReactNode } from 'react'

export default function AuthShell({
  icon,
  title,
  subtitle,
  children,
  footer,
}: {
  icon: string
  title: string
  subtitle: string
  children: ReactNode
  footer?: ReactNode
}) {
  const t = useTranslations('Auth')

  return (
    <div className="gradient-hero relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-10 text-white">
      {/* decorative orbs */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-accent/20 blur-3xl animate-fade-in" />
      <div className="pointer-events-none absolute -bottom-40 -right-24 h-[28rem] w-[28rem] rounded-full bg-white/10 blur-3xl animate-fade-in delay-200" />
      <div className="pointer-events-none absolute left-1/2 top-1/3 h-72 w-72 -translate-x-1/2 rounded-full bg-[#0e5a4a]/30 blur-3xl animate-fade-in delay-300" />

      {/* dotted grid texture */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.9) 1px, transparent 1px)',
          backgroundSize: '26px 26px',
        }}
      />

      {/* logo */}
      <Link href="/" className="group relative z-10 mb-7 flex items-center gap-2.5 animate-fade-in-up">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/10 backdrop-blur-md transition-transform duration-300 group-hover:scale-110">
          <span className="material-symbols-outlined text-2xl text-accent">school</span>
        </span>
        <span className="text-2xl font-bold tracking-tight">
          E<span className="text-accent">AU</span>
        </span>
      </Link>

      {/* card */}
      <div className="relative z-10 w-full max-w-sm rounded-3xl border border-white/15 bg-white/[0.08] p-6 shadow-2xl backdrop-blur-xl animate-fade-in-up delay-100 sm:p-7">
        <div className="mb-6">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/20 text-accent ring-1 ring-accent/40">
            <span className="material-symbols-outlined text-[26px]">{icon}</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight">{title}</h1>
          <p className="mt-1.5 text-sm leading-relaxed text-white/65">{subtitle}</p>
        </div>

        {children}

        {footer && <div className="mt-6 border-t border-white/10 pt-5">{footer}</div>}
      </div>

      {/* back home */}
      <Link
        href="/"
        className="relative z-10 mt-7 flex items-center gap-1.5 text-sm text-white/70 transition-colors hover:text-accent animate-fade-in-up delay-200"
      >
        <span className="material-symbols-outlined text-[18px]">arrow_back</span>
        {t('backHome')}
      </Link>
    </div>
  )
}
