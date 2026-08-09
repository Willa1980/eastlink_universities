'use client'

import { useMemo, useState } from 'react'
import { Link } from '@/i18n/navigation'
import Layout from '@/components/Layout'
import SaveButton from '@/components/SaveButton'
import ScholarshipSaveButton from '@/components/ScholarshipSaveButton'
import CountryFlag from '@/components/CountryFlag'
import { universities } from '@/data/universities'
import { scholarships } from '@/data/scholarships'
import { conversations } from '@/data/messages'
import { events } from '@/data/events'
import { notifications } from '@/data/notifications'
import { useSavedUniversities } from '@/lib/useSavedUniversities'
import { useSavedScholarships } from '@/lib/useSavedScholarships'
import { useApplications, statusMeta, visaStageMeta, visaStages } from '@/lib/useApplications'

const tabs = [
  { key: 'overview', label: 'Overview', icon: 'home' },
  { key: 'applications', label: 'Applications', icon: 'edit_note' },
  { key: 'visa', label: 'Visa', icon: 'badge' },
  { key: 'documents', label: 'Documents', icon: 'folder_shared' },
  { key: 'messages', label: 'Messages', icon: 'forum' },
  { key: 'notifications', label: 'Alerts', icon: 'notifications' },
  { key: 'calendar', label: 'Calendar', icon: 'calendar_month' },
] as const

type TabKey = (typeof tabs)[number]['key']

const securityFeatures = [
  { icon: 'password', label: 'Two-Factor Authentication', status: 'On' },
  { icon: 'fingerprint', label: 'Biometric Login', status: 'On device' },
  { icon: 'history', label: 'Login History', status: 'Tracking' },
  { icon: 'devices', label: 'Device Management', status: 'Managed' },
  { icon: 'enhanced_encryption', label: 'Document Encryption', status: 'Encrypted' },
  { icon: 'folder_lock', label: 'Secure File Storage', status: 'Locked' },
  { icon: 'gpp_good', label: 'Fraud Detection', status: 'On' },
  { icon: 'verified_user', label: 'Identity Verification', status: 'Verified' },
  { icon: 'receipt_long', label: 'Activity Logs', status: 'Recording' },
]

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
  const { saved } = useSavedUniversities()
  const { saved: savedScholarships } = useSavedScholarships()
  const { state, setVisaStatus, updateVisaStage, clearVisaStatus } = useApplications()
  const [activeTab, setActiveTab] = useState<TabKey>('overview')
  const [visaCountry, setVisaCountry] = useState('Kenya')
  const [markAllRead, setMarkAllRead] = useState(false)

  const savedUnis = universities.filter((u) => saved.includes(u.id))
  const savedScholars = scholarships.filter((s) => savedScholarships.includes(s.id))
  const unreadMessages = conversations.filter((c) => c.unread).length
  const unreadNotifs = notifications.filter((n) => !n.read).length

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
              {state.profile ? `Welcome back, ${state.profile.name.split(' ')[0]}` : 'Welcome to your'}
            </p>
            <h1 className="text-balance text-xl font-bold text-white drop-shadow-sm">Student Dashboard</h1>
            <p className="flex items-center gap-1 text-xs text-white/60">
              <span className="material-symbols-outlined text-[14px]">school</span>
              {state.profile
                ? `${state.profile.field} · ${state.profile.country || 'Location not set'}`
                : 'Complete your profile to unlock everything'}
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
            <div className="text-[10px] text-on-surface-variant">Applications</div>
          </Link>
          <div className="animate-scale-in delay-150">
            <span className="material-symbols-outlined text-accent">bookmark</span>
            <div className="text-xl font-bold text-primary">{saved.length + savedScholars.length}</div>
            <div className="text-[10px] text-on-surface-variant">Saved</div>
          </div>
          <Link href="/messages" className="group animate-scale-in delay-200">
            <span className="material-symbols-outlined text-accent transition-transform group-hover:scale-110">forum</span>
            <div className="text-xl font-bold text-primary">{unreadMessages}</div>
            <div className="text-[10px] text-on-surface-variant">Unread</div>
          </Link>
          <div className="animate-scale-in delay-300">
            <span className="material-symbols-outlined text-accent">folder_shared</span>
            <div className="text-xl font-bold text-primary">{state.documents.length}</div>
            <div className="text-[10px] text-on-surface-variant">Documents</div>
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
              {tab.label}
              {tab.key === 'messages' && unreadMessages > 0 && (
                <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[9px] font-bold text-primary">
                  {unreadMessages}
                </span>
              )}
              {tab.key === 'notifications' && unreadNotifs > 0 && !markAllRead && (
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
            <SectionTitle icon="person" title="Personal Profile" href="/apply" hrefLabel="Edit" />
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
                      {state.profile.country || 'Country not set'} · {state.profile.field}{state.profile.examYear ? ` · ${state.profile.examYear}` : ''}
                    </p>
                  </div>
                  <span className="rounded-full bg-secondary-container px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-on-secondary-fixed">
                    Active
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 rounded-2xl bg-surface-container-low px-6 py-10 text-center">
                <span className="material-symbols-outlined text-4xl text-on-surface-variant/30">person_add</span>
                <p className="text-sm font-medium text-on-surface-variant">No profile yet. Create one to start applying.</p>
                <Link href="/apply" className="rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-on-primary transition-all hover:shadow-lg">
                  Create profile
                </Link>
              </div>
            )}

            {/* Quick action grid */}
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {[
                { icon: 'add_circle', label: 'New Application', href: '/apply', tone: 'from-brand-a to-brand-b' },
                { icon: 'badge', label: 'Visa Status', href: '/visa', tone: 'from-brand-c to-brand-b' },
                { icon: 'search', label: 'Find Scholarships', href: '/scholarships', tone: 'from-accent to-amber-600' },
                { icon: 'home_work', label: 'Find Housing', href: '/accommodations', tone: 'from-brand-b to-brand-c' },
                { icon: 'payments', label: 'Make Payment', href: '/payments', tone: 'from-[#b8913a] to-[#D4A853]' },
                { icon: 'event', label: 'View Events', href: '/events', tone: 'from-[#1a3a5c] to-[#0a1628]' },
              ].map((a, i) => (
                <Link
                  key={a.label}
                  href={a.href}
                  className={`group flex flex-col justify-between rounded-2xl bg-gradient-to-br ${a.tone} p-4 text-white transition-all duration-300 hover:shadow-xl active:scale-[0.97] ${a.href === '/visa' || a.href === '/events' ? '' : ''}`}
                  style={{ animationDelay: `${i * 60}ms` }}
                >
                  <span className="material-symbols-outlined text-2xl transition-transform duration-300 group-hover:scale-110">{a.icon}</span>
                  <div>
                    <p className="text-sm font-bold leading-tight">{a.label}</p>
                    <span className="text-[10px] opacity-70">Open →</span>
                  </div>
                </Link>
              ))}
            </div>

            {/* Saved universities */}
            <SectionTitle icon="bookmark" title="Saved Universities" href="/discover" hrefLabel="Browse all" />
            {savedUnis.length === 0 ? (
              <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-outline-variant bg-surface/40 px-6 py-8 text-center">
                <span className="material-symbols-outlined text-3xl text-on-surface-variant/30">bookmark_border</span>
                <p className="text-sm text-on-surface-variant">No saved universities yet. Save them from any university page.</p>
                <Link href="/discover" className="text-xs font-semibold text-primary hover:text-primary-container">Explore universities →</Link>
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
            <SectionTitle icon="workspace_premium" title="Saved Scholarships" href="/scholarships" hrefLabel="Find more" />
            {savedScholars.length === 0 ? (
              <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-outline-variant bg-surface/40 px-6 py-8 text-center">
                <span className="material-symbols-outlined text-3xl text-on-surface-variant/30">workspace_premium</span>
                <p className="text-sm text-on-surface-variant">No saved scholarships yet. Save them from the Scholarship Finder.</p>
                <Link href="/scholarships" className="text-xs font-semibold text-primary hover:text-primary-container">Find scholarships →</Link>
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
            <SectionTitle icon="history" title="Recent Activity" />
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
                  <p className="text-sm text-on-surface-variant">No applications yet — submit one from the <Link href="/apply" className="font-semibold text-primary">Apply</Link> page.</p>
                </div>
              )}
            </div>

            {/* Security features */}
            <SectionTitle icon="shield" title="Security Features" />
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
              {securityFeatures.map((f, i) => (
                <div
                  key={f.label}
                  className="card-hover flex items-center gap-3 rounded-2xl border border-outline-variant/20 bg-surface/70 p-4"
                  style={{ animationDelay: `${i * 40}ms` }}
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <span className="material-symbols-outlined text-[22px]">{f.icon}</span>
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold leading-tight text-on-surface">{f.label}</p>
                    <span className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-secondary-container px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-on-secondary-fixed">
                      <span className="material-symbols-outlined text-[11px]">check</span>
                      {f.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <div className="rounded-2xl border border-dashed border-outline-variant bg-surface/40 p-4">
              <p className="flex items-start gap-2 text-xs leading-relaxed text-on-surface-variant">
                <span className="material-symbols-outlined text-[16px] text-primary">lock</span>
                Your account and documents are protected in transit and at rest. Manage two-factor authentication and trusted devices from your profile.
              </p>
            </div>
          </>
        )}

        {/* ============ APPLICATIONS ============ */}
        {activeTab === 'applications' && (
          <>
            <SectionTitle icon="edit_note" title="My Applications" href="/apply" hrefLabel="New" />
            {state.applications.length === 0 ? (
              <div className="flex flex-col items-center gap-3 rounded-2xl bg-surface-container-low px-6 py-14 text-center">
                <span className="material-symbols-outlined text-5xl text-on-surface-variant/30">inbox</span>
                <p className="text-base font-semibold text-on-surface">No applications yet</p>
                <Link href="/apply" className="rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-on-primary transition-all hover:shadow-lg">
                  Start an application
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
                            {app.program} · {app.intake} intake · {app.documents.length} documents
                          </p>
                          <p className="mt-0.5 text-[11px] text-on-surface-variant/70">
                            Submitted {formatDate(app.submittedAt)} · {app.id}
                          </p>
                        </div>
                      </div>
                      {/* Status bar */}
                      <div className="mt-4 flex items-center gap-1.5">
                        {(['Submitted', 'Under Review', 'Interview Required'] as const).map((s) => {
                          const order = ['Submitted', 'Under Review', 'Interview Required']
                          const idx = order.indexOf(app.status)
                          const done = order.indexOf(s) <= idx
                          return (
                            <div key={s} className="flex flex-1 items-center gap-1.5">
                              <span className={`h-2 flex-1 rounded-full ${done ? 'bg-primary' : 'bg-outline-variant/40'}`} />
                            </div>
                          )
                        })}
                      </div>
                      <div className="mt-1.5 flex justify-between text-[10px] font-medium text-on-surface-variant/70">
                        {['Submitted', 'Under Review', 'Interview Required'].map((s) => <span key={s}>{s}</span>)}
                      </div>
                      <Link
                        href={`/payments?universityId=${encodeURIComponent(app.universityId)}&universityName=${encodeURIComponent(app.universityName)}&applicationId=${encodeURIComponent(app.id)}`}
                        className="mt-3 flex w-fit items-center gap-1.5 rounded-xl bg-secondary-container px-4 py-2 text-xs font-semibold text-on-secondary-fixed transition-all hover:brightness-105 active:scale-95"
                      >
                        <span className="material-symbols-outlined text-[15px]">payments</span>
                        Pay {app.universityName} fee
                      </Link>
                      {app.status === 'Accepted' && (
                        <p className="mt-3 flex items-center gap-1.5 rounded-xl bg-secondary-container/40 px-4 py-2.5 text-xs font-semibold text-on-secondary-fixed">
                          <span className="material-symbols-outlined text-[16px]">celebration</span>
                          Congratulations — you have been offered a place!
                        </p>
                      )}
                      {app.status === 'Rejected' && (
                        <p className="mt-3 flex items-center gap-1.5 rounded-xl bg-error-container/50 px-4 py-2.5 text-xs font-semibold text-on-error-container">
                          <span className="material-symbols-outlined text-[16px]">info</span>
                          This application was not successful. Consider other universities.
                        </p>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
            <div className="rounded-2xl border border-dashed border-outline-variant bg-surface/40 p-4 text-center">
              <p className="text-xs text-on-surface-variant">
                <Link href="/apply" className="font-semibold text-primary">Advance statuses</Link> or apply to more universities from the Apply page.
              </p>
            </div>
          </>
        )}

        {/* ============ VISA ============ */}
        {activeTab === 'visa' && (
          <>
            <SectionTitle icon="badge" title="Visa Status" href="/visa" hrefLabel="Visa guide" />
            <div className="rounded-3xl bg-gradient-to-br from-brand-a via-brand-b to-brand-c p-6 text-white shadow-xl">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-white/60">Destination country</p>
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
                  </span>
                )}
              </div>

              {state.visaStatus ? (
                <>
                  <div className="mb-2 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-white/50">
                    <span>{state.visaStatus.country} visa</span>
                    <span>Updated {formatDate(state.visaStatus.updatedAt)}</span>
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
                      {nextVisaStage() ? `Advance to “${nextVisaStage()}”` : 'Visa process complete'}
                    </button>
                    <button
                      onClick={() => clearVisaStatus()}
                      className="rounded-xl border border-white/25 bg-white/10 px-5 py-2.5 text-xs font-semibold text-white transition-all hover:bg-white/20 active:scale-95"
                    >
                      Reset
                    </button>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center gap-3 py-6 text-center">
                  <span className="material-symbols-outlined text-5xl text-white/30">badge</span>
                  <p className="max-w-xs text-sm text-white/70">
                    No visa application tracked yet. Set up your destination to start tracking.
                  </p>
                  <button
                    onClick={() => setVisaStatus({ country: visaCountry, stage: 'Not Started', updatedAt: new Date().toISOString() })}
                    className="rounded-xl bg-accent px-6 py-2.5 text-xs font-bold text-primary shadow-lg transition-all hover:shadow-xl active:scale-95"
                  >
                    Track {visaCountry} visa
                  </button>
                </div>
              )}
            </div>
            <div className="rounded-2xl border border-outline-variant/20 bg-surface/70 p-4">
              <p className="flex items-start gap-2 text-xs leading-relaxed text-on-surface-variant">
                <span className="material-symbols-outlined text-[16px] text-primary">info</span>
                Need help? Read the <Link href="/visa" className="font-semibold text-primary underline">country visa guides</Link> for requirements, documents and embassy contacts.
              </p>
            </div>
          </>
        )}

        {/* ============ DOCUMENTS ============ */}
        {activeTab === 'documents' && (
          <>
            <SectionTitle icon="folder_shared" title="Documents" href="/apply" hrefLabel="Upload" />
            {state.documents.length === 0 ? (
              <div className="flex flex-col items-center gap-3 rounded-2xl bg-surface-container-low px-6 py-14 text-center">
                <span className="material-symbols-outlined text-5xl text-on-surface-variant/30">folder_open</span>
                <p className="text-sm font-medium text-on-surface-variant">Your document vault is empty.</p>
                <Link href="/apply" className="rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-on-primary transition-all hover:shadow-lg">
                  Upload documents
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
                      <p className="text-xs text-on-surface-variant">{formatSize(doc.size)} · uploaded {formatDate(doc.uploadedAt)}</p>
                    </div>
                    <span className="flex items-center gap-1 rounded-full bg-secondary-container px-2.5 py-1 text-[10px] font-semibold text-on-secondary-fixed">
                      <span className="material-symbols-outlined text-[12px]">check</span>
                      Shared
                    </span>
                  </div>
                ))}
              </div>
            )}
            <div className="rounded-2xl border border-dashed border-outline-variant bg-surface/40 p-4 text-center">
              <p className="text-xs text-on-surface-variant">
                Documents are shared automatically with every application you submit.
              </p>
            </div>
          </>
        )}

        {/* ============ MESSAGES ============ */}
        {activeTab === 'messages' && (
          <>
            <SectionTitle icon="forum" title="Messages" href="/messages" hrefLabel="All" />
            <div className="flex flex-col gap-3">
              {conversations.slice(0, 4).map((c) => (
                <Link key={c.id} href={`/messages/${c.id}`} className="card-hover flex items-start gap-3 rounded-2xl border border-outline-variant/20 bg-surface/70 p-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-accent/30 to-accent/10 text-sm font-bold text-primary">
                    {c.fromInitials}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className={`truncate text-sm font-semibold ${c.unread ? 'text-primary' : 'text-on-surface'}`}>{c.from}</h4>
                      <span className="shrink-0 text-[10px] text-on-surface-variant/70">{c.timestamp}</span>
                    </div>
                    <span className="inline-block rounded-full bg-accent/10 px-2 py-0.5 text-[9px] font-semibold text-primary">{c.category}</span>
                    <p className={`mt-1 truncate text-xs ${c.unread ? 'font-medium text-on-surface' : 'text-on-surface-variant/70'}`}>{c.preview}</p>
                  </div>
                  {c.unread && <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-accent shadow-lg shadow-accent/40" />}
                </Link>
              ))}
            </div>
          </>
        )}

        {/* ============ NOTIFICATIONS ============ */}
        {activeTab === 'notifications' && (
          <>
            <div className="flex items-center justify-between">
              <SectionTitle icon="notifications" title="Notifications" />
              <button
                onClick={() => setMarkAllRead(true)}
                className="text-xs font-semibold text-primary transition-colors hover:text-primary-container"
              >
                Mark all read
              </button>
            </div>
            <div className="flex flex-col gap-2">
              {notifications.map((n) => {
                const read = markAllRead || n.read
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
            <SectionTitle icon="calendar_month" title="Upcoming Events" href="/events" hrefLabel="All events" />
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
                Deadlines and key dates: check the <Link href="/admissions" className="font-semibold text-primary underline">Admissions guide</Link> for application windows.
              </p>
            </div>
          </>
        )}
      </div>

      {/* FAB */}
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className="fixed bottom-24 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#006d37] to-[#00945a] text-white shadow-lg transition-all duration-300 hover:scale-110 hover:shadow-xl active:scale-90"
        aria-label="Scroll to top"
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
  return (
    <div className="flex items-center justify-between">
      <h2 className="flex items-center gap-2 text-lg font-bold text-primary">
        <span className="material-symbols-outlined text-accent">{icon}</span>
        {title}
      </h2>
      {href && (
        <Link href={href} className="text-xs font-semibold text-primary transition-colors hover:text-primary-container">
          {hrefLabel ?? 'View all'}
        </Link>
      )}
    </div>
  )
}
