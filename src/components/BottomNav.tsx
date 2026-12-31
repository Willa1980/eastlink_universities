'use client'

import { Link } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'

interface BottomNavProps {
  active?: 'home' | 'explore' | 'saved' | 'compare' | 'profile'
}

export default function BottomNav({ active }: BottomNavProps) {
  const t = useTranslations('BottomNav')

  const tabs = [
    { key: 'home' as const, label: t('home'), icon: 'home', href: '/' },
    { key: 'directory' as const, label: t('directory'), icon: 'travel_explore', href: '/directory' },
    { key: 'explore' as const, label: t('explore'), icon: 'explore', href: '/discover' },
    { key: 'saved' as const, label: t('saved'), icon: 'bookmark', href: '/dashboard' },
    { key: 'compare' as const, label: t('compare'), icon: 'compare_arrows', href: '/compare' },
    { key: 'profile' as const, label: t('profile'), icon: 'person', href: '/dashboard' },
  ]
  return (
    <nav className="fixed bottom-0 z-50 flex w-full items-center justify-around rounded-t-2xl border-t border-outline-variant/50 bg-surface/90 px-2 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] pt-2 shadow-[0_-8px_30px_-4px_rgba(0,0,0,0.08)] backdrop-blur-xl md:hidden">
      {tabs.map((tab) => {
        const isActive = tab.key === active
        return (
          <Link
            key={tab.key}
            href={tab.href}
            className={`relative flex flex-col items-center gap-0.5 rounded-2xl px-5 py-1.5 text-xs font-medium transition-all duration-300 ${
              isActive
                ? 'text-secondary'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            {isActive && (
              <span className="absolute -top-0.5 left-1/2 h-1 w-8 -translate-x-1/2 rounded-full bg-secondary transition-all duration-300" />
            )}
            <span className={`material-symbols-outlined text-2xl transition-all duration-300 ${
              isActive
                ? 'scale-110'
                : ''
            }`}
              style={{ fontVariationSettings: isActive ? "'FILL' 1, 'wght' 400, 'GRAD' 0, 'opsz' 24" : undefined }}
            >
              {tab.icon}
            </span>
            <span className="text-[11px] tracking-wide">{tab.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
