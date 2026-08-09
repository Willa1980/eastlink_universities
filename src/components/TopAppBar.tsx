'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import UniversityDropdown from './UniversityDropdown'
import SearchAutocomplete from './SearchAutocomplete'
import LanguageSwitcher from './LanguageSwitcher'
import ThemeToggle from './ThemeToggle'

export default function TopAppBar() {
  const t = useTranslations('Nav')
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)

  const menuLinks = [
    { label: t('about'), href: '/about', icon: 'info' },
    { label: t('services'), href: '/services', icon: 'handshake' },
    { label: t('apply'), href: '/apply', icon: 'edit_note' },
    { label: t('checker'), href: '/checker', icon: 'rule' },
    { label: t('scholarships'), href: '/scholarships', icon: 'workspace_premium' },
    { label: t('accommodation'), href: '/accommodations', icon: 'home_work' },
    { label: t('visa'), href: '/visa', icon: 'badge' },
    { label: t('passport'), href: '/passport', icon: 'airplane_ticket' },
    { label: t('prepare'), href: '/prepare', icon: 'luggage' },
    { label: t('safety'), href: '/safety', icon: 'health_and_safety' },
    { label: t('news'), href: '/news', icon: 'newspaper' },
    { label: t('chat'), href: '/chat', icon: 'forum' },
    { label: t('settings'), href: '/settings', icon: 'settings' },
    { label: t('studentId'), href: '/id', icon: 'contactless' },
    { label: t('contact'), href: '/contact', icon: 'headset_mic' },
    { label: t('faq'), href: '/faq', icon: 'help' },
    { label: t('terms'), href: '/terms', icon: 'description' },
    { label: t('privacy'), href: '/privacy', icon: 'lock' },
    { label: t('login'), href: '/login', icon: 'login' },
    { label: t('admin'), href: '/admin', icon: 'shield' },
  ]

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const el = e.target as Element
      if (!el.closest('[data-menu]')) setMenuOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const el = e.target as Element
      if (!el.closest('[data-search]')) setSearchOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  return (
    <header
      className={`sticky top-0 z-50 flex items-center justify-between px-4 py-3 transition-all duration-300 ${
        scrolled
          ? 'bg-surface/80 shadow-md backdrop-blur-xl'
          : 'bg-surface shadow-sm'
      }`}
    >
      <Link href="/" className="flex items-center gap-2 group">
        <span className="material-symbols-outlined text-2xl text-primary-container transition-transform duration-300 group-hover:scale-110">school</span>
        <span className="text-xl font-bold tracking-tight text-primary">
          East<span className="text-primary-container">Link</span>
        </span>
      </Link>
      <div className="flex items-center gap-2" data-menu>
        <UniversityDropdown />
        <LanguageSwitcher />
        <ThemeToggle />
        <button
          onClick={() => setSearchOpen(!searchOpen)}
          data-search
          className={`flex h-10 w-10 items-center justify-center rounded-full transition-all duration-300 active:scale-90 ${
            searchOpen
              ? 'bg-primary-container text-on-primary shadow-lg'
              : 'bg-surface-container-low text-on-surface-variant hover:bg-primary-container hover:text-on-primary hover:shadow-lg'
          }`}
          aria-label="Search universities"
        >
          <span className="material-symbols-outlined text-2xl">{searchOpen ? 'close' : 'search'}</span>
        </button>
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className={`flex h-10 w-10 items-center justify-center rounded-full transition-all duration-300 active:scale-90 ${
            menuOpen
              ? 'bg-primary-container text-on-primary shadow-lg'
              : 'bg-surface-container-low text-on-surface-variant hover:bg-primary-container hover:text-on-primary hover:shadow-lg'
          }`}
          aria-label="Menu"
        >
          <span className="material-symbols-outlined text-2xl">{menuOpen ? 'close' : 'menu'}</span>
        </button>
      </div>

      {searchOpen && (
        <div
          data-search
          className="absolute left-0 right-0 top-full z-50 border-b border-outline-variant/40 bg-surface/95 px-4 py-3 shadow-xl backdrop-blur-xl"
        >
          <SearchAutocomplete
            variant="default"
            autoFocus
            onNavigate={() => setSearchOpen(false)}
          />
        </div>
      )}

      {menuOpen && (
        <div
          className="absolute left-4 right-4 top-full z-50 mt-2 animate-scale-in rounded-2xl border border-outline-variant/50 bg-surface/95 p-2 shadow-2xl backdrop-blur-xl"
          data-menu
        >
          {menuLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setMenuOpen(false)}
              className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm text-on-surface transition-all hover:bg-primary/10"
            >
              <span className="material-symbols-outlined text-primary-container">{l.icon}</span>
              <span className="font-medium">{l.label}</span>
            </Link>
          ))}
        </div>
      )}
    </header>
  )
}
