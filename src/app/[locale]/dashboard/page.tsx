'use client'

import { useEffect, useMemo, useState } from 'react'
import { Link } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
import { useSession } from 'next-auth/react'
import Layout from '@/components/Layout'
import SaveButton from '@/components/SaveButton'
import ScholarshipSaveButton from '@/components/ScholarshipSaveButton'
import CountryFlag from '@/components/CountryFlag'
import LogoutButton from '@/components/LogoutButton'
import { universities } from '@/data/universities'
import { scholarships } from '@/data/scholarships'
import { events } from '@/data/events'
import { notifications as seedNotifications } from '@/data/notifications'
import { useSavedUniversities } from '@/lib/useSavedUniversities'
import { useSavedScholarships } from '@/lib/useSavedScholarships'
import { useApplications, statusMeta, visaStageMeta, visaStages } from '@/lib/useApplications'

const tabs = [
  { key: 'overview', icon: 'home' },
  { key: 'applications', icon: 'edit_note' },
  { key: 'visa', icon: 'badge' },
  { key: 'documents', icon: 'folder_shared' },
  { key: 'messages', icon: 'forum' },
  { key: 'notifications', icon: 'notifications' },
  { key: 'calendar', icon: 'calendar_month' },
] as const

type TabKey = (typeof tabs)[number]['key']

const STATUS_ORDER: readonly string[] = ['Submitted', 'Under Review', 'Interview Required']
const STATUS_KEYS: Record<string, string> = {
  Submitted: 'statusSubmitted',
  'Under Review': 'statusUnderReview',
  'Interview Required': 'statusInterviewRequired',
}

interface DashboardConversation {
  id: string
  subject: string
  universityName?: string
  lastMessagePreview: string
  lastMessageAt: string
  unreadByStudent: number
}

function conversationInitials(text: string): string {
  return (
    text
      .split(' ')
      .filter((w) => w.length > 2)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase())
      .join('') || 'UN'
  )
}

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  } catch {
    return iso
  }
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function DashboardPage() {
  const t = useTranslations('Dashboard')
  const { saved } = useSavedUniversities()
  const { saved: savedScholarships } = useSavedScholarships()
  const { state, setVisaStatus, updateVisaStage, clearVisaStatus, markAllAlertsRead } = useApplications()
  const [activeTab, setActiveTab] = useState<TabKey>('overview')
  const [visaCountry, setVisaCountry] = useState('Kenya')
  const { data: session } = useSession() as any
  const [conversations, setConversations] = useState<DashboardConversation[]>([])
  const [serverApps, setServerApps] = useState<Array<{ id: string; university: string; program: string; intake: string; status: string; createdAt: string; updatedAt: string; comments?: Array<{ id: string; authorName: string; authorRole: string; message: string; createdAt: string }> }>>([])

  useEffect(() => {
    let active = true
    fetch('/api/chat/conversations', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : { conversations: [] }))
      .then((data) => {
        if (active) setConversations(Array.isArray(data.conversations) ? data.conversations : [])
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!session?.user) return
    let active = true
    fetch('/api/applications/mine', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : { applications: [] }))
      .then((data) => {
        if (active) setServerApps(Array.isArray(data.applications) ? data.applications : [])
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [session?.user])

  const savedUnis = universities.filter((u) => saved.includes(u.id))
  const savedScholars = scholarships.filter((s) => savedScholarships.includes(s.id))
  const unreadMessages = conversations.reduce((sum: number, c: any) => sum + (c.unreadByStudent > 0 ? 1 : 0), 0)
  const seedNotifsRead = Boolean(state.notificationsReadAt)
  const unreadNotifs =
    state.alerts.filter((a) => !a.read).length +
    (seedNotifsRead ? 0 : seedNotifications.filter((n) => !n.read).length)

  const allAlerts = useMemo(() => {
    const dynamic = state.alerts.map((a) => ({
      id: a.id,
      icon: a.icon,
      title: a.title,
      detail: a.detail,
      timestamp: a.read
        ? a.timestamp
        : (() => {
            const d = new Date(a.timestamp)
            const diff = Date.now() - d.getTime()
            const mins = Math.round(diff / 60000)
            if (mins < 1) return 'Just now'
            if (mins < 60) return `${mins}m ago`
            const hrs = Math.round(mins / 60)
            if (hrs < 24) return `${hrs}h ago`
            return `${Math.round(hrs / 24)}d ago`
          })(),
      read: a.read,
      kind: a.kind,
    }))
    const seeded = seedNotifications.map((n) => ({
      ...n,
      read: seedNotifsRead ? true : n.read,
    }))
    return [...dynamic, ...seeded]
  }, [state.alerts, seedNotifsRead])

  const visaCountries = useMemo(() => {
    const names = [...new Set(universities.map((u) => u.location.country))].sort()
    return names.length > 0 ? names : ['Kenya', 'Uganda', 'Tanzania', 'Rwanda', 'Ethiopia']
  }, [])

  const nextVisaStage = () => {
    if (!state.visaStatus) return null
    const idx = visaStages.indexOf(state.visaStatus.stage)
    if (state.visaStatus.stage === 'Visa Approved' || state.visaStatus.stage === 'Visa Rejected') return null
    return visaStages[idx + 1]
  }

  const exportData = () => {
    try {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `eau-data-export-${new Date().toISOString().slice(0, 10)}.json`
      link.click()
      URL.revokeObjectURL(url)
    } catch {
      // storage unavailable
    }
  }

  const isShared = (docId: string) => state.applications.some((a) => a.documents.includes(docId))

  return (
    <Layout activeNav="profile">
      {/* Gradient header */}
      <div className="gradient-hero px-4 pb-16 pt-8">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-accent bg-gradient-to-br from-brand-a to-brand-b text-xl font-bold text-white shadow-lg">
            <span className="material-symbols-outlined text-2xl">person</span>
          </div>
          <div className="animate-fade-in">
            <p className="text-sm text-white/70">
              {state.profile ? t('welcomeBack', { name: state.profile.name.split(' ')[0] }) : t('welcomeToYour')}
            </p>
            <h1 className="text-balance text-xl font-bold text-white drop-shadow-sm">{t('studentDashboard')}</h1>
            <p className="flex items-center gap-1 text-xs text-white/60">
              <span className="material-symbols-outlined text-[14px]">school</span>
              {state.profile
                ? `${state.profile.field} · ${state.profile.country || t('locationNotSet')}`
                : t('completeProfile')}
            </p>
          </div>
        </div>
      </div>

      {/* Quick stats overlapping card */}
      <div className="relative -mt-10 z-10 mx-4 rounded-2xl bg-surface-container-lowest p-5 shadow-xl ring-1 ring-outline-variant/20 animate-fade-in-up">
        <div className="grid grid-cols-4 gap-2 text-center">
          <Link href="/apply" className="group animate-scale-in delay-100">
            <span className="material-symbols-outlined text-accent transition-transform group-hover:scale-110">edit_note</span>
            <div className="text-xl font-bold text-primary">{state.applications.length}</div>
            <div className="text-[10px] text-on-surface-variant">{t('statApplications')}</div>
          </Link>
          <div className="animate-scale-in delay-150">
            <span className="material-symbols-outlined text-accent">bookmark</span>
            <div className="text-xl font-bold text-primary">{saved.length + savedScholars.length}</div>
            <div className="text-[10px] text-on-surface-variant">{t('statSaved')}</div>
          </div>
          <Link href="/messages" className="group animate-scale-in delay-200">
            <span className="material-symbols-outlined text-accent transition-transform group-hover:scale-110">forum</span>
            <div className="text-xl font-bold text-primary">{unreadMessages}</div>
            <div className="text-[10px] text-on-surface-variant">{t('statUnread')}</div>
          </Link>
          <div className="animate-scale-in delay-300">
            <span className="material-symbols-outlined text-accent">folder_shared</span>
            <div className="text-xl font-bold text-primary">{state.documents.length}</div>
            <div className="text-[10px] text-on-surface-variant">{t('statDocuments')}</div>
          </div>
        </div>
      </div>

      {/* Tab bar */}
      <nav className="sticky top-[60px] z-30 border-b border-outline-variant/30 bg-surface/85 py-2 backdrop-blur-xl">
        <div className="flex gap-1 overflow-x-auto px-3 hide-scrollbar">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-all active:scale-95 ${
                activeTab === tab.key
                  ? 'bg-primary text-on-primary shadow-md'
                  : 'text-on-surface-variant hover:bg-surface-variant'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">{tab.icon}</span>
              {t(`tab.${tab.key}`)}
              {tab.key === 'messages' && unreadMessages > 0 && (
                <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[9px] font-bold text-primary">
                  {unreadMessages}
                </span>
              )}
              {tab.key === 'notifications' && unreadNotifs > 0 && (
                <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[9px] font-bold text-primary">
                  {unreadNotifs}
                </span>
              )}
            </button>
          ))}
        </div>
      </nav>

      <div className="flex flex-col gap-6 px-4 py-5 pb-8">
        {/* ============ OVERVIEW ============ */}
        {activeTab === 'overview' && (
          <>
            {/* Profile card */}
            <SectionTitle icon="person" title={t('profileTitle')} href="/apply" hrefLabel={t('edit')} />
            {state.profile ? (
              <div className="rounded-2xl border border-outline-variant/20 bg-surface/70 p-5">
                <div className="flex flex-wrap items-center gap-4">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-a to-brand-b text-xl font-bold text-white">
                    {state.profile.name.split(' ').filter((w) => w.length > 1).slice(0, 2).map((w) => w[0]).join('') || 'P'}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h4 className="text-base font-bold text-on-surface">{state.profile.name}</h4>
                    <p className="text-xs text-on-surface-variant">{state.profile.email}{state.profile.phone ? ` · ${state.profile.phone}` : ''}</p>
                    <p className="text-xs text-on-surface-variant">
                      {state.profile.country || t('countryNotSet')} · {state.profile.field}{state.profile.examYear ? ` · ${state.profile.examYear}` : ''}
                    </p>
                  </div>
                  <span className="rounded-full bg-secondary-container px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-on-secondary-fixed">
                    {t('active')}
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 rounded-2xl bg-surface-container-low px-6 py-10 text-center">
                <span className="material-symbols-outlined text-4xl text-on-surface-variant/30">person_add</span>
                <p className="text-sm font-medium text-on-surface-variant">{t('noProfile')}</p>
                <Link href="/apply" className="rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-on-primary transition-all hover:shadow-lg">
                  {t('createProfile')}
                </Link>
              </div>
            )}

            {/* University admin portal */}
            {((session?.user as { role?: string } | undefined)?.role === 'university_admin' || (session?.user as { role?: string } | undefined)?.role === 'admin') && (
              <Link
                href="/university-admin"
                className="flex items-center gap-3 rounded-2xl border border-primary/30 bg-primary/5 p-4 transition-all hover:bg-primary/10"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-on-primary">
                  <span className="material-symbols-outlined">apartment</span>
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-on-surface">University portal</p>
                  <p className="text-xs text-on-surface-variant">Review applications, update statuses and reply to applicants.</p>
                </div>
                <span className="material-symbols-outlined text-primary">arrow_forward</span>
              </Link>
            )}

            {/* Quick action grid */}
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {[
                { icon: 'add_circle', key: 'newApplication', href: '/apply', tone: 'from-brand-a to-brand-b' },
                { icon: 'badge', key: 'visaStatus', href: '/visa', tone: 'from-brand-c to-brand-b' },
                { icon: 'search', key: 'findScholarships', href: '/scholarships', tone: 'from-accent to-amber-600' },
                { icon: 'home_work', key: 'findHousing', href: '/accommodations', tone: 'from-brand-b to-brand-c' },
                { icon: 'payments', key: 'makePayment', href: '/payments', tone: 'from-[#b8913a] to-[#D4A853]' },
                { icon: 'event', key: 'viewEvents', href: '/events', tone: 'from-[#1a3a5c] to-[#0a1628]' },
              ].map((a, i) => (
                <Link
                  key={a.key}
                  href={a.href}
                  className={`group flex flex-col justify-between rounded-2xl bg-gradient-to-br ${a.tone} p-4 text-white transition-all duration-300 hover:shadow-xl active:scale-[0.97]`}
                  style={{ animationDelay: `${i * 60}ms` }}
                >
                  <span className="material-symbols-outlined text-2xl transition-transform duration-300 group-hover:scale-110">{a.icon}</span>
                  <div>
                    <p className="text-sm font-bold leading-tight">{t(`action.${a.key}`)}</p>
                    <span className="text-[10px] opacity-70">{t('open')}</span>
                  </div>
                </Link>
              ))}
            </div>

            {/* Saved universities */}
            <SectionTitle icon="bookmark" title={t('savedUniversities')} href="/discover" hrefLabel={t('browseAll')} />
            {savedUnis.length === 0 ? (
              <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-outline-variant bg-surface/40 px-6 py-8 text-center">
                <span className="material-symbols-outlined text-3xl text-on-surface-variant/30">bookmark_border</span>
                <p className="text-sm text-on-surface-variant">{t('noSavedUniversities')}</p>
                <Link href="/discover" className="text-xs font-semibold text-primary hover:text-primary-container">{t('exploreUniversities')}</Link>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {savedUnis.map((u) => (
                  <div key={u.id} className="card-hover flex items-center gap-3 rounded-2xl border border-outline-variant/20 bg-surface/70 p-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-a to-brand-b text-sm font-bold text-white">
                      {u.name.split(' ').filter((w) => w.length > 2).slice(0, 2).map((w) => w[0]).join('')}
                    </span>
                    <div className="min-w-0 flex-1">
                      <Link href={`/university/${u.slug}`} className="block truncate text-sm font-semibold text-on-surface transition-colors hover:text-primary">
                        {u.name}
                      </Link>
                      <p className="flex items-center gap-1.5 text-xs text-on-surface-variant">
                        <CountryFlag country={u.location.country} className="h-3 w-[18px]" />
                        {u.location.country}
                      </p>
                    </div>
                    <SaveButton
                      id={u.id}
                      variant="icon"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-outline-variant text-on-surface-variant transition-all hover:border-primary hover:text-primary active:scale-90"
                    />
                  </div>
                ))}
              </div>
            )}

            {/* Saved scholarships */}
            <SectionTitle icon="workspace_premium" title={t('savedScholarships')} href="/scholarships" hrefLabel={t('findMore')} />
            {savedScholars.length === 0 ? (
              <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-outline-variant bg-surface/40 px-6 py-8 text-center">
                <span className="material-symbols-outlined text-3xl text-on-surface-variant/30">workspace_premium</span>
                <p className="text-sm text-on-surface-variant">{t('noSavedScholarships')}</p>
                <Link href="/scholarships" className="text-xs font-semibold text-primary hover:text-primary-container">{t('findScholarshipsCta')}</Link>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {savedScholars.map((s) => (
                  <div key={s.id} className="card-hover flex items-center gap-3 rounded-2xl border border-outline-variant/20 bg-surface/70 p-4">
                    <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                      s.funding === 'Fully-funded' ? 'bg-secondary-container text-on-secondary-fixed' : 'bg-accent/15 text-primary'
                    }`}>
                      <span className="material-symbols-outlined text-[22px]">{s.funding === 'Fully-funded' ? 'workspace_premium' : 'tune'}</span>
                    </span>
                    <div className="min-w-0 flex-1">
                      <Link href={`/scholarships/${s.id}`} className="block truncate text-sm font-semibold text-on-surface transition-colors hover:text-primary">
                        {s.name}
                      </Link>
                      <p className="truncate text-xs text-on-surface-variant">{s.provider} · {s.country} · {s.amount}</p>
                    </div>
                    <span className="hidden shrink-0 rounded-full bg-surface-variant px-2.5 py-1 text-[10px] font-semibold text-on-surface-variant sm:inline-block">
                      {s.funding}
                    </span>
                    <ScholarshipSaveButton
                      id={s.id}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-outline-variant text-on-surface-variant transition-all hover:border-primary hover:text-primary active:scale-90"
                    />
                  </div>
                ))}
              </div>
            )}

            {/* Recent activity */}
            <SectionTitle icon="history" title={t('recentActivity')} />
            <div className="flex flex-col gap-2">
              {state.applications.slice(0, 2).map((app) => (
                <div key={app.id} className="flex items-center gap-3 rounded-2xl border border-outline-variant/20 bg-surface/70 p-4">
                  <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${statusMeta[app.status].chip}`}>
                    <span className="material-symbols-outlined text-[20px]">{statusMeta[app.status].icon}</span>
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-on-surface">{app.universityName}</p>
                    <p className="text-xs text-on-surface-variant">{app.program} · {app.status}</p>
                  </div>
                  <span className="text-[10px] text-on-surface-variant/70">{formatDate(app.submittedAt)}</span>
                </div>
              ))}
              {state.applications.length === 0 && (
                <div className="rounded-2xl border border-outline-variant/20 bg-surface/70 px-5 py-6 text-center">
                  <p className="text-sm text-on-surface-variant">{t('noAppsCtaBefore')} <Link href="/apply" className="font-semibold text-primary">{t('apply')}</Link> {t('noAppsCtaAfter')}</p>
                </div>
              )}
            </div>

            {/* Security & data — real actions */}
            <SectionTitle icon="shield" title={t('securityTitle')} />
            <div className="flex flex-col gap-3">
              <Link
                href="/settings"
                className="card-hover flex items-center gap-3 rounded-2xl border border-outline-variant/20 bg-surface/70 p-4"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <span className="material-symbols-outlined text-[22px]">key</span>
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold leading-tight text-on-surface">{t('changePassword')}</p>
                  <p className="mt-0.5 text-xs text-on-surface-variant">{t('changePasswordDesc')}</p>
                </div>
                <span className="material-symbols-outlined text-on-surface-variant/50">chevron_right</span>
              </Link>
              <button
                onClick={exportData}
                className="card-hover flex items-center gap-3 rounded-2xl border border-outline-variant/20 bg-surface/70 p-4 text-left"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <span className="material-symbols-outlined text-[22px]">download</span>
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold leading-tight text-on-surface">{t('exportData')}</p>
                  <p className="mt-0.5 text-xs text-on-surface-variant">{t('exportDataDesc')}</p>
                </div>
                <span className="material-symbols-outlined text-on-surface-variant/50">chevron_right</span>
              </button>
              <div className="rounded-2xl border border-outline-variant/20 bg-surface/70 p-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <span className="material-symbols-outlined text-[22px]">logout</span>
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold leading-tight text-on-surface">{t('signOutDevice')}</p>
                    <p className="mt-0.5 text-xs text-on-surface-variant">{t('signOutDeviceDesc')}</p>
                  </div>
                </div>
                <div className="mt-2 border-t border-outline-variant/20 pt-1">
                  <LogoutButton />
                </div>
              </div>
            </div>
            <div className="rounded-2xl border border-dashed border-outline-variant bg-surface/40 p-4">
              <p className="flex items-start gap-2 text-xs leading-relaxed text-on-surface-variant">
                <span className="material-symbols-outlined text-[16px] text-primary">lock</span>
                {t('accountProtected')}
              </p>
            </div>
          </>
        )}

        {/* ============ APPLICATIONS ============ */}
        {activeTab === 'applications' && (
          <>
            <SectionTitle icon="edit_note" title={t('myApplications')} href="/apply" hrefLabel={t('new')} />
            {serverApps.length > 0 && (
              <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4">
                <p className="mb-3 flex items-center gap-2 text-sm font-bold text-primary">
                  <span className="material-symbols-outlined text-[18px]">verified</span>
                  Decisions from universities
                </p>
                <div className="flex flex-col gap-2">
                  {serverApps.map((a) => {
                    const lastComment = a.comments && a.comments.length > 0 ? a.comments[a.comments.length - 1] : null
                    return (
                      <div key={a.id} className="rounded-xl bg-surface p-3 ring-1 ring-outline-variant/30">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-on-surface">{a.university} · {a.program}</span>
                          <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary">
                            {a.status.replace(/_/g, ' ')}
                          </span>
                        </div>
                        {lastComment && (
                          <p className="mt-2 text-xs text-on-surface-variant">
                            <span className="font-semibold text-on-surface">{lastComment.authorName}:</span> {lastComment.message}
                          </p>
                        )}
                        <p className="mt-1 text-[10px] text-on-surface-variant/70">Updated {formatDate(a.updatedAt)}</p>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
            {state.applications.length === 0 ? (
              <div className="flex flex-col items-center gap-3 rounded-2xl bg-surface-container-low px-6 py-14 text-center">
                <span className="material-symbols-outlined text-5xl text-on-surface-variant/30">inbox</span>
                <p className="text-base font-semibold text-on-surface">{t('noApplicationsYet')}</p>
                <Link href="/apply" className="rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-on-primary transition-all hover:shadow-lg">
                  {t('startAnApplication')}
                </Link>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {state.applications.map((app) => {
                  const meta = statusMeta[app.status]
                  const uni = universities.find((u) => u.id === app.universityId)
                  return (
                    <div key={app.id} className="rounded-2xl border border-outline-variant/20 bg-surface/70 p-5">
                      <div className="flex items-start gap-3">
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-a to-brand-b text-sm font-bold text-white">
                          {app.universityName.split(' ').filter((w) => w.length > 2).slice(0, 2).map((w) => w[0]).join('')}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <Link href={`/university/${uni?.slug ?? '#'}`} className="text-sm font-bold text-on-surface transition-colors hover:text-primary">
                              {app.universityName}
                            </Link>
                            <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${meta.chip}`}>
                              <span className="material-symbols-outlined text-[13px]">{meta.icon}</span>
                              {app.status}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-on-surface-variant">
                            {app.program} · {t('intake', { intake: app.intake })} · {t('documentsCount', { count: app.documents.length })}
                          </p>
                          <p className="mt-0.5 text-[11px] text-on-surface-variant/70">
                            {t('submittedOn', { date: formatDate(app.submittedAt), id: app.id })}
                          </p>
                        </div>
                      </div>
                      {/* Status bar */}
                      <div className="mt-4 flex items-center gap-1.5">
                        {STATUS_ORDER.map((s) => {
                          const idx = STATUS_ORDER.indexOf(app.status)
                          const done = STATUS_ORDER.indexOf(s) <= idx
                          return (
                            <div key={s} className="flex flex-1 items-center gap-1.5">
                              <span className={`h-2 flex-1 rounded-full ${done ? 'bg-primary' : 'bg-outline-variant/40'}`} />
                            </div>
                          )
                        })}
                      </div>
                      <div className="mt-1.5 flex justify-between text-[10px] font-medium text-on-surface-variant/70">
                        {STATUS_ORDER.map((s) => <span key={s}>{t(STATUS_KEYS[s])}</span>)}
                      </div>
                      <Link
                        href={`/payments?universityId=${encodeURIComponent(app.universityId)}&universityName=${encodeURIComponent(app.universityName)}&applicationId=${encodeURIComponent(app.id)}`}
                        className="mt-3 flex w-fit items-center gap-1.5 rounded-xl bg-secondary-container px-4 py-2 text-xs font-semibold text-on-secondary-fixed transition-all hover:brightness-105 active:scale-95"
                      >
                        <span className="material-symbols-outlined text-[15px]">payments</span>
                        {t('payFee', { name: app.universityName })}
                      </Link>
                      {app.status === 'Accepted' && (
                        <p className="mt-3 flex items-center gap-1.5 rounded-xl bg-secondary-container/40 px-4 py-2.5 text-xs font-semibold text-on-secondary-fixed">
                          <span className="material-symbols-outlined text-[16px]">celebration</span>
                          {t('acceptedNotice')}
                        </p>
                      )}
                      {app.status === 'Rejected' && (
                        <p className="mt-3 flex items-center gap-1.5 rounded-xl bg-error-container/50 px-4 py-2.5 text-xs font-semibold text-on-error-container">
                          <span className="material-symbols-outlined text-[16px]">info</span>
                          {t('rejectedNotice')}
                        </p>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
            <div className="rounded-2xl border border-dashed border-outline-variant bg-surface/40 p-4 text-center">
              <p className="text-xs text-on-surface-variant">
                <Link href="/apply" className="font-semibold text-primary">{t('advanceStatuses')}</Link> {t('applyMoreNote')}
              </p>
            </div>
          </>
        )}

        {/* ============ VISA ============ */}
        {activeTab === 'visa' && (
          <>
            <SectionTitle icon="badge" title={t('visaTitle')} href="/visa" hrefLabel={t('visaGuide')} />
            <div className="rounded-3xl bg-gradient-to-br from-brand-a via-brand-b to-brand-c p-6 text-white shadow-xl">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-white/60">{t('destinationCountry')}</p>
                  <select
                    value={state.visaStatus?.country ?? visaCountry}
                    onChange={(e) => setVisaCountry(e.target.value)}
                    className="mt-1 rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-sm font-semibold text-white outline-none backdrop-blur-sm"
                  >
                    {visaCountries.map((c) => (
                      <option key={c} value={c} className="text-on-surface">{c}</option>
                    ))}
                  </select>
                </div>
                {state.visaStatus && (
                  <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold ${visaStageMeta[state.visaStatus.stage].chip} ${visaStageMeta[state.visaStatus.stage].chip.includes('text-secondary') || visaStageMeta[state.visaStatus.stage].chip.includes('text-error') || visaStageMeta[state.visaStatus.stage].chip.includes('text-primary') ? '' : 'bg-white/15 text-white'}`}>
                    <span className="material-symbols-outlined text-[14px]">{visaStageMeta[state.visaStatus.stage].icon}</span>
                    {state.visaStatus.stage}
                    {state.visaStatus.verified && (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-secondary-fixed px-1.5 py-0.5 text-[9px] font-bold text-on-secondary-fixed">
                        <span className="material-symbols-outlined text-[10px]">verified</span>
                        {t('visaVerified')}
                      </span>
                    )}
                  </span>
                )}
              </div>

              {state.visaStatus ? (
                <>
                  <div className="mb-2 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-white/50">
                    <span>{t('visaFor', { country: state.visaStatus.country })}</span>
                    <span>{t('updatedOn', { date: formatDate(state.visaStatus.updatedAt) })}</span>
                  </div>
                  <div className="mb-4 flex items-center">
                    {visaStages.map((stage, i) => {
                      const idx = visaStages.indexOf(state.visaStatus!.stage)
                      const done = i <= idx
                      const rejected = state.visaStatus!.stage === 'Visa Rejected' && i === idx
                      const approved = state.visaStatus!.stage === 'Visa Approved' && i === idx
                      return (
                        <div key={stage} className="flex flex-1 items-center last:flex-none">
                          <span className={`flex h-7 w-7 items-center justify-center rounded-full text-[13px] ${
                            rejected ? 'bg-error text-on-error' : approved ? 'bg-secondary-fixed text-on-secondary-fixed' : done ? 'bg-accent text-primary' : 'bg-white/15 text-white/50'
                          }`}>
                            <span className="material-symbols-outlined text-[14px]">
                              {rejected ? 'close' : approved ? 'verified' : done ? 'check' : ''}
                            </span>
                          </span>
                          {i < visaStages.length - 1 && <div className={`h-1 flex-1 rounded-full ${done ? 'bg-accent' : 'bg-white/15'}`} />}
                        </div>
                      )
                    })}
                  </div>
                  <div className="flex flex-wrap justify-between gap-1 text-[9px] font-medium text-white/50">
                    {visaStages.map((s) => <span key={s} className="max-w-[60px] text-center leading-tight">{s}</span>)}
                  </div>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <button
                      onClick={() => { const next = nextVisaStage(); if (next) updateVisaStage(next) }}
                      disabled={!nextVisaStage()}
                      className="rounded-xl bg-accent px-5 py-2.5 text-xs font-bold text-primary shadow-lg transition-all hover:shadow-xl active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {nextVisaStage() ? t('advanceTo', { stage: nextVisaStage()! }) : t('visaComplete')}
                    </button>
                    <Link
                      href="/visa/scan"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-5 py-2.5 text-xs font-semibold text-white transition-all hover:bg-white/20 active:scale-95"
                    >
                      <span className="material-symbols-outlined text-[14px]">qr_code_scanner</span>
                      {t('scanVisa')}
                    </Link>
                    <button
                      onClick={() => clearVisaStatus()}
                      className="rounded-xl border border-white/25 bg-white/10 px-5 py-2.5 text-xs font-semibold text-white transition-all hover:bg-white/20 active:scale-95"
                    >
                      {t('reset')}
                    </button>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center gap-3 py-6 text-center">
                  <span className="material-symbols-outlined text-5xl text-white/30">badge</span>
                  <p className="max-w-xs text-sm text-white/70">
                    {t('noVisaTracked')}
                  </p>
                  <button
                    onClick={() => setVisaStatus({ country: visaCountry, stage: 'Not Started', updatedAt: new Date().toISOString() })}
                    className="rounded-xl bg-accent px-6 py-2.5 text-xs font-bold text-primary shadow-lg transition-all hover:shadow-xl active:scale-95"
                  >
                    {t('trackVisa', { country: visaCountry })}
                  </button>
                </div>
              )}
            </div>
            <div className="rounded-2xl border border-outline-variant/20 bg-surface/70 p-4">
              <p className="flex items-start gap-2 text-xs leading-relaxed text-on-surface-variant">
                <span className="material-symbols-outlined text-[16px] text-primary">info</span>
                {t('visaHelpBefore')} <Link href="/visa" className="font-semibold text-primary underline">{t('visaHelpLink')}</Link> {t('visaHelpAfter')}
              </p>
            </div>
          </>
        )}

        {/* ============ DOCUMENTS ============ */}
        {activeTab === 'documents' && (
          <>
            <SectionTitle icon="folder_shared" title={t('documentsTitle')} href="/apply" hrefLabel={t('upload')} />
            {state.documents.length === 0 ? (
              <div className="flex flex-col items-center gap-3 rounded-2xl bg-surface-container-low px-6 py-14 text-center">
                <span className="material-symbols-outlined text-5xl text-on-surface-variant/30">folder_open</span>
                <p className="text-sm font-medium text-on-surface-variant">{t('vaultEmpty')}</p>
                <Link href="/apply" className="rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-on-primary transition-all hover:shadow-lg">
                  {t('uploadDocuments')}
                </Link>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {state.documents.map((doc) => (
                  <div key={doc.id} className="flex items-center gap-3 rounded-2xl border border-outline-variant/20 bg-surface/70 p-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-container/10 text-primary-container">
                      <span className="material-symbols-outlined text-[22px]">description</span>
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-on-surface">{doc.name}</p>
                      <p className="text-xs text-on-surface-variant">{formatSize(doc.size)} · {t('uploadedOn', { date: formatDate(doc.uploadedAt) })}</p>
                    </div>
                    {isShared(doc.id) ? (
                      <span className="flex items-center gap-1 rounded-full bg-secondary-container px-2.5 py-1 text-[10px] font-semibold text-on-secondary-fixed">
                        <span className="material-symbols-outlined text-[12px]">check</span>
                        {t('shared')}
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 rounded-full bg-surface-variant px-2.5 py-1 text-[10px] font-semibold text-on-surface-variant">
                        <span className="material-symbols-outlined text-[12px]">lock</span>
                        {t('stored')}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
            <div className="rounded-2xl border border-dashed border-outline-variant bg-surface/40 p-4 text-center">
              <p className="text-xs text-on-surface-variant">
                {t('sharedNote')}
              </p>
            </div>
          </>
        )}

        {/* ============ MESSAGES ============ */}
        {activeTab === 'messages' && (
          <>
            <SectionTitle icon="forum" title={t('messagesTitle')} href="/messages" hrefLabel={t('allLabel')} />
            <div className="flex flex-col gap-3">
              {conversations.slice(0, 4).map((c) => {
                const from = c.universityName || c.subject
                const unread = c.unreadByStudent > 0
                return (
                  <Link key={c.id} href={`/messages/${c.id}`} className="card-hover flex items-start gap-3 rounded-2xl border border-outline-variant/20 bg-surface/70 p-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-accent/30 to-accent/10 text-sm font-bold text-primary">
                      {conversationInitials(from)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className={`truncate text-sm font-semibold ${unread ? 'text-primary' : 'text-on-surface'}`}>{from}</h4>
                        <span className="shrink-0 text-[10px] text-on-surface-variant/70">{c.lastMessageAt ? new Date(c.lastMessageAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : ''}</span>
                      </div>
                      <span className="inline-block rounded-full bg-accent/10 px-2 py-0.5 text-[9px] font-semibold text-primary">{c.subject}</span>
                      <p className={`mt-1 truncate text-xs ${unread ? 'font-medium text-on-surface' : 'text-on-surface-variant/70'}`}>{c.lastMessagePreview || t('noMessagesYet')}</p>
                    </div>
                    {unread && <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-accent shadow-lg shadow-accent/40" />}
                  </Link>
                )
              })}
              {conversations.length === 0 && (
                <div className="rounded-2xl border border-dashed border-outline-variant bg-surface/40 px-6 py-8 text-center">
                  <p className="text-sm text-on-surface-variant">
                    <Link href="/chat" className="font-semibold text-primary">{t('startConversation')}</Link>
                  </p>
                </div>
              )}
            </div>
          </>
        )}

        {/* ============ NOTIFICATIONS ============ */}
        {activeTab === 'notifications' && (
          <>
            <div className="flex items-center justify-between">
              <SectionTitle icon="notifications" title={t('notificationsTitle')} />
              <button
                onClick={markAllAlertsRead}
                disabled={unreadNotifs === 0}
                className="text-xs font-semibold text-primary transition-colors hover:text-primary-container disabled:opacity-40"
              >
                {t('markAllRead')}
              </button>
            </div>
            <div className="flex flex-col gap-2">
              {allAlerts.length === 0 && (
                <div className="rounded-2xl border border-dashed border-outline-variant bg-surface/40 px-6 py-10 text-center">
                  <span className="material-symbols-outlined text-4xl text-on-surface-variant/30">notifications_off</span>
                  <p className="mt-2 text-sm text-on-surface-variant">{t('noAlerts')}</p>
                </div>
              )}
              {allAlerts.map((n) => {
                const read = n.read
                return (
                  <div key={n.id} className={`flex items-start gap-3 rounded-2xl border p-4 ${read ? 'border-outline-variant/20 bg-surface/70' : 'border-primary/25 bg-surface-container-low'}`}>
                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${read ? 'bg-surface-variant text-on-surface-variant' : 'bg-primary/10 text-primary'}`}>
                      <span className="material-symbols-outlined text-[20px]">{n.icon}</span>
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className={`text-sm font-semibold ${read ? 'text-on-surface' : 'text-primary'}`}>{n.title}</h4>
                        <span className="shrink-0 text-[10px] text-on-surface-variant/70">{n.timestamp}</span>
                      </div>
                      <p className="mt-0.5 text-xs text-on-surface-variant">{n.detail}</p>
                    </div>
                    {!read && <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-accent shadow-lg shadow-accent/40" />}
                  </div>
                )
              })}
            </div>
          </>
        )}

        {/* ============ CALENDAR ============ */}
        {activeTab === 'calendar' && (
          <>
            <SectionTitle icon="calendar_month" title={t('upcomingEvents')} href="/events" hrefLabel={t('allEvents')} />
            <div className="flex flex-col gap-3">
              {events.slice(0, 5).map((e) => {
                const [month, dayYear] = e.date.split(' ')
                const day = dayYear?.replace(',', '')
                return (
                  <Link key={e.id} href={`/events/${e.id}`} className="card-hover flex items-center gap-4 rounded-2xl border border-outline-variant/20 bg-surface/70 p-4">
                    <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-gradient-to-br from-brand-a to-brand-b text-white shadow-md">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-accent">{month}</span>
                      <span className="text-lg font-bold leading-none">{day}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="truncate text-sm font-bold text-on-surface">{e.title}</h4>
                      <p className="text-xs text-on-surface-variant">{e.university}</p>
                      <p className="mt-0.5 flex items-center gap-1 text-[11px] text-on-surface-variant/70">
                        <span className="material-symbols-outlined text-[13px]">schedule</span>
                        {e.time}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-accent/10 px-2.5 py-1 text-[10px] font-semibold text-primary">{e.type}</span>
                  </Link>
                )
              })}
            </div>
            <div className="rounded-2xl border border-outline-variant/20 bg-surface/70 p-4">
              <p className="flex items-start gap-2 text-xs leading-relaxed text-on-surface-variant">
                <span className="material-symbols-outlined text-[16px] text-primary">event</span>
                {t('deadlinesBefore')} <Link href="/admissions" className="font-semibold text-primary underline">{t('deadlinesLink')}</Link> {t('deadlinesAfter')}
              </p>
            </div>
          </>
        )}
      </div>

      {/* FAB */}
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className="fixed bottom-24 right-6 z-40 md:hidden flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#006d37] to-[#00945a] text-white shadow-lg transition-all duration-300 hover:scale-110 hover:shadow-xl active:scale-90"
        aria-label={t('fabLabel')}
      >
        <span className="material-symbols-outlined text-[24px]">keyboard_arrow_up</span>
      </button>
    </Layout>
  )
}

function SectionTitle({
  icon,
  title,
  href,
  hrefLabel,
}: {
  icon: string
  title: string
  href?: string
  hrefLabel?: string
}) {
  const t = useTranslations('Dashboard')
  return (
    <div className="flex items-center justify-between">
      <h2 className="flex items-center gap-2 text-lg font-bold text-primary">
        <span className="material-symbols-outlined text-accent">{icon}</span>
        {title}
      </h2>
      {href && (
        <Link href={href} className="text-xs font-semibold text-primary transition-colors hover:text-primary-container">
          {hrefLabel ?? t('viewAll')}
        </Link>
      )}
    </div>
  )
}