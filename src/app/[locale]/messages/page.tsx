'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useTranslations, useLocale } from 'next-intl'
import Layout from '@/components/Layout'
import type { Conversation } from '@/lib/chatStore'

function initials(text: string): string {
  return (
    text
      .split(' ')
      .filter((w) => w.length > 2)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase())
      .join('') || 'UN'
  )
}

function relativeTime(iso: string, locale: string, t: ReturnType<typeof useTranslations>): string {
  try {
    const diff = Date.now() - new Date(iso).getTime()
    const mins = Math.round(diff / 60000)
    if (mins < 1) return t('justNow')
    if (mins < 60) return t('minsAgo', { n: mins })
    const hrs = Math.round(mins / 60)
    if (hrs < 24) return t('hoursAgo', { n: hrs })
    const days = Math.round(hrs / 24)
    if (days < 7) return t('daysAgo', { n: days })
    return new Date(iso).toLocaleDateString(locale, { day: 'numeric', month: 'short' })
  } catch {
    return ''
  }
}

function categoryOf(conv: Conversation): string {
  const subject = (conv.subject || '').toLowerCase()
  if (
    subject.includes('scholarship') ||
    subject.includes('funding') ||
    subject.includes('bursary') ||
    subject.includes('grant') ||
    subject.includes('financial aid')
  ) {
    return 'Scholarships'
  }
  return 'Admissions'
}

export default function MessagesPage() {
  const t = useTranslations('Messages')
  const locale = useLocale()
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [loading, setLoading] = useState(true)

  const tabs = [
    { key: 'All', label: t('tabAll') },
    { key: 'Unread', label: t('tabUnread') },
    { key: 'Admissions', label: t('tabAdmissions') },
    { key: 'Scholarships', label: t('tabScholarships') },
  ]
  const [activeTab, setActiveTab] = useState('All')
  const [query, setQuery] = useState('')

  useEffect(() => {
    let active = true
    fetch('/api/chat/conversations', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : { conversations: [] }))
      .then((data) => {
        if (active) setConversations(Array.isArray(data.conversations) ? data.conversations : [])
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const q = query.trim().toLowerCase()
  const filtered = conversations.filter((c) => {
    const category = categoryOf(c)
    const tabOk =
      activeTab === 'All'
        ? true
        : activeTab === 'Unread'
          ? c.unreadByStudent > 0
          : category === activeTab
    if (!tabOk) return false
    if (!q) return true
    return (
      (c.universityName || c.subject).toLowerCase().includes(q) ||
      (c.lastMessagePreview || '').toLowerCase().includes(q) ||
      category.toLowerCase().includes(q)
    )
  })

  return (
    <Layout>
      <section className="gradient-hero px-container-margin py-stack-lg text-center animate-fade-in">
        <h1 className="font-headline-lg text-headline-lg text-white text-balance">{t('title')}</h1>
        <p className="text-white/80 font-body-md mt-2 max-w-xl mx-auto">{t('subtitle')}</p>
      </section>

      <div className="px-container-margin -mt-4 mb-5 animate-fade-in-up delay-100">
        <div className="relative w-full max-w-xl mx-auto">
          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-[20px] text-[#D4A853]">search</span>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('searchPlaceholder')}
            className="w-full pl-11 pr-4 py-3.5 bg-surface/80 backdrop-blur-sm border border-outline-variant/50 rounded-xl font-body-md shadow-lg focus:border-[#D4A853]/50 focus:ring-2 focus:ring-[#D4A853]/20 outline-none transition-all duration-300"
          />
        </div>
      </div>

      <div className="flex gap-2 px-container-margin overflow-x-auto hide-scrollbar mb-6 animate-fade-in-up delay-100">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-5 py-2 rounded-full font-body-md whitespace-nowrap transition-all duration-300 ${
              tab.key === activeTab
                ? 'bg-[#D4A853] text-[#0a1628] shadow-lg shadow-[#D4A853]/25'
                : 'bg-surface/50 border border-outline-variant/30 text-on-surface-variant hover:border-[#D4A853]/30'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="px-container-margin pb-8 text-center">
          <p className="text-sm text-on-surface-variant/60">…</p>
        </div>
      ) : filtered.length > 0 ? (
        <div className="px-container-margin pb-8 flex flex-col gap-3">
          {filtered.map((c, i) => {
            const from = c.universityName || c.subject
            return (
              <Link key={c.id} href={`/messages/${c.id}`}>
                <div className="card-hover bg-surface/60 backdrop-blur-sm rounded-2xl border border-outline-variant/20 p-4 flex items-start gap-4 relative animate-fade-in-up"
                     style={{ animationDelay: `${150 + i * 100}ms` }}>
                  {c.unreadByStudent > 0 && <div className="absolute top-4 right-4 w-3 h-3 rounded-full bg-[#D4A853] shadow-lg shadow-[#D4A853]/40" />}
                  <div className="w-12 h-12 rounded-full flex items-center justify-center shrink-0 shadow-lg"
                       style={{ background: 'linear-gradient(135deg, rgba(212,168,83,0.2) 0%, rgba(212,168,83,0.05) 100%)' }}>
                    <span className="font-headline-sm text-headline-sm text-[#D4A853]">{initials(from)}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <h3 className={`font-headline-sm text-headline-sm truncate ${c.unreadByStudent > 0 ? 'text-primary font-bold' : 'text-primary'}`}>{from}</h3>
                      <span className="text-label-caps text-label-caps text-on-surface-variant/60 shrink-0 ml-2">{relativeTime(c.lastMessageAt, locale, t)}</span>
                    </div>
                    <span className="bg-[#D4A853]/10 text-[#D4A853] px-2.5 py-0.5 rounded-full text-[10px] font-label-caps inline-block mb-1.5">
                      {categoryOf(c) === 'Scholarships' ? t('tabScholarships') : t('tabAdmissions')}
                    </span>
                    <p className={`text-body-md truncate ${c.unreadByStudent > 0 ? 'text-on-surface font-medium' : 'text-on-surface-variant/70'}`}>{c.lastMessagePreview || t('noMessagesYet')}</p>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      ) : (
        <div className="px-container-margin pb-8 text-center">
          <div className="flex flex-col items-center gap-3 rounded-2xl bg-surface-container-low py-16">
            <span className="material-symbols-outlined text-5xl text-on-surface-variant/30">forum</span>
            <p className="text-base font-medium text-on-surface-variant">
              {q || activeTab !== 'All' ? t('noMatches') : t('emptyText')}
            </p>
            {q || activeTab !== 'All' ? (
              <button
                onClick={() => { setQuery(''); setActiveTab('All') }}
                className="rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-on-primary transition-all hover:shadow-lg"
              >
                {t('clearSearch')}
              </button>
            ) : (
              <Link
                href="/chat"
                className="rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-on-primary transition-all hover:shadow-lg"
              >
                {t('startChatting')}
              </Link>
            )}
          </div>
        </div>
      )}
    </Layout>
  )
}
