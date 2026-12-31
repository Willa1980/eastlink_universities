'use client'

import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { signOut } from 'next-auth/react'
import { useRouter } from '@/i18n/navigation'
import { setSessionUser } from '@/lib/session'
import type { AuthUser } from '@/lib/auth'
import type { ApplicationLead, ContactLead } from '@/lib/leads'
import type { SubmittedReview } from '@/lib/reviewStore'
import type { UniversityContact } from '@/lib/leadsOutbox'

type TabKey = 'applications' | 'messages' | 'users' | 'reviews'

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  } catch {
    return iso
  }
}

export default function AdminContent({
  user,
  applications,
  messages: initialMessages,
  users: initialUsers,
  contacts,
}: {
  user: AuthUser
  applications: ApplicationLead[]
  messages: ContactLead[]
  users: AuthUser[]
  contacts: Record<string, UniversityContact>
}) {
  const router = useRouter()
  const t = useTranslations('Admin')
  const [tab, setTab] = useState<TabKey>('applications')
  const [loggingOut, setLoggingOut] = useState(false)
  const [reviews, setReviews] = useState<SubmittedReview[]>([])
  const [busyId, setBusyId] = useState('')
  const [users, setUsers] = useState<AuthUser[]>(initialUsers)
  const [messages, setMessages] = useState<ContactLead[]>(initialMessages)

  useEffect(() => {
    fetch('/api/reviews')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.reviews)) setReviews(data.reviews)
      })
      .catch(() => {})
  }, [])

  const moderate = async (id: string, action: 'approve' | 'reject') => {
    setBusyId(id)
    try {
      await fetch('/api/reviews', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, action }),
      })
      setReviews((prev) => prev.filter((r) => r.id !== id))
    } catch {
      // ignore
    } finally {
      setBusyId('')
    }
  }

  const removeReview = async (id: string) => {
    setBusyId(id)
    try {
      await fetch(`/api/reviews?id=${encodeURIComponent(id)}`, { method: 'DELETE' })
      setReviews((prev) => prev.filter((r) => r.id !== id))
    } catch {
      // ignore
    } finally {
      setBusyId('')
    }
  }

  const logout = async () => {
    if (loggingOut) return
    setLoggingOut(true)
    try {
      await signOut({ redirect: false })
    } catch {
      // continue regardless
    }
    await setSessionUser(null)
    router.replace('/')
  }

  const ROLE_LABELS: Record<string, string> = { admin: t('roleAdmin'), student: t('roleStudent'), university_admin: 'University Admin' }

  const changeRole = async (id: string, role: 'admin' | 'student' | 'university_admin') => {
    setBusyId(id)
    try {
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, role }),
      })
      if (res.ok) {
        setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, role } as AuthUser : u)))
      }
    } catch {
      // ignore
    } finally {
      setBusyId('')
    }
  }

  const removeUser = async (id: string) => {
    if (!window.confirm(t('deleteUserConfirm'))) return
    setBusyId(id)
    try {
      const res = await fetch(`/api/admin/users?id=${encodeURIComponent(id)}`, { method: 'DELETE' })
      if (res.ok) setUsers((prev) => prev.filter((u) => u.id !== id))
    } catch {
      // ignore
    } finally {
      setBusyId('')
    }
  }

  const removeMessage = async (id: string) => {
    if (!window.confirm(t('deleteMessageConfirm'))) return
    setBusyId(id)
    try {
      const res = await fetch(`/api/admin/contacts/${encodeURIComponent(id)}`, { method: 'DELETE' })
      if (res.ok) setMessages((prev) => prev.filter((m) => m.id !== id))
    } catch {
      // ignore
    } finally {
      setBusyId('')
    }
  }

  const exportCsv = () => {
    const header = ['Name', 'Email', 'Phone', 'Country', 'University', 'Program', 'Intake', 'Documents', 'Submitted']
    const rows = applications.map((a) =>
      [
        a.name,
        a.email,
        a.phone || '',
        a.country || '',
        a.university,
        a.program,
        a.intake || '',
        (a.documents || []).join('; '),
        a.createdAt,
      ]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(','),
    )
    const blob = new Blob([header.join(',') + '\n' + rows.join('\n')], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `applications-${new Date().toISOString().slice(0, 10)}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  const forwardMail = (a: ApplicationLead, contact: UniversityContact) => {
    const subject = encodeURIComponent(`Application: ${a.name} — ${a.university} (${a.program})`)
    const body = encodeURIComponent(
      [
        'New application via East African Universities:',
        '',
        `Name: ${a.name}`,
        `Email: ${a.email}`,
        ...(a.phone ? [`Phone: ${a.phone}`] : []),
        ...(a.country ? [`Country: ${a.country}`] : []),
        `University: ${a.university}`,
        `Programme: ${a.program}`,
        ...(a.intake ? [`Intake: ${a.intake}`] : []),
        ...(a.documents?.length ? [`Documents: ${a.documents.join(', ')}`] : []),
        'Track the application in the East African Universities admin panel.',
      ].join('\n'),
    )
    return `mailto:${contact.email}?subject=${subject}&body=${body}`
  }

  const tabs: { key: TabKey; icon: string; count: number }[] = [
    { key: 'applications', icon: 'edit_note', count: applications.length },
    { key: 'messages', icon: 'mail', count: messages.length },
    { key: 'users', icon: 'group', count: users.length },
    { key: 'reviews', icon: 'reviews', count: reviews.length },
  ]

  return (
    <div className="min-h-screen bg-surface">
      {/* Top bar */}
      <header className="sticky top-0 z-40 border-b border-outline-variant/30 bg-surface/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-2xl text-primary-container">shield</span>
            <span className="text-lg font-bold tracking-tight text-primary">
              East African <span className="text-primary-container">Universities</span> <span className="text-on-surface-variant">{t('headerAdmin')}</span>
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-xs font-semibold text-on-surface">{user.name}</p>
              <p className="text-[10px] text-on-surface-variant">{user.email} · {ROLE_LABELS[user.role]}</p>
            </div>
            <button
              onClick={logout}
              disabled={loggingOut}
              className="flex items-center gap-1.5 rounded-xl border border-outline-variant/40 bg-surface-container-low px-3.5 py-2 text-xs font-semibold text-on-surface-variant transition-all hover:border-error/50 hover:text-error active:scale-95 disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-[16px]">logout</span>
              {loggingOut ? '…' : t('logOut')}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-4xl flex-col gap-5 px-4 py-6 pb-16">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          {tabs.map((tab) => (
            <div key={tab.key} className="rounded-2xl border border-outline-variant/20 bg-surface-container-lowest p-4 text-center shadow-sm">
              <span className="material-symbols-outlined text-accent">{tab.icon}</span>
              <div className="text-2xl font-bold text-primary">{tab.count}</div>
              <div className="text-[10px] uppercase tracking-wide text-on-surface-variant">{t(`tabs.${tab.key}.label`)}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <nav className="flex gap-2 overflow-x-auto hide-scrollbar">
          {tabs.map((tb) => (
            <button
              key={tb.key}
              onClick={() => setTab(tb.key)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-all active:scale-95 ${
                tab === tb.key ? 'bg-primary text-on-primary shadow-md' : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-variant'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">{tb.icon}</span>
              {t(`tabs.${tb.key}.label`)}
            </button>
          ))}
        </nav>

        {/* ===== Applications ===== */}
        {tab === 'applications' && (
          <div className="flex flex-col gap-3">
            {applications.length === 0 ? (
              <EmptyState icon="inbox" text={t('emptyApplications')} />
            ) : (
              <>
                <div className="flex items-center justify-end">
                  <button
                    onClick={exportCsv}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-outline-variant/40 bg-surface-container-low px-3.5 py-2 text-xs font-semibold text-primary transition-all hover:bg-primary/10 active:scale-95"
                  >
                    <span className="material-symbols-outlined text-[16px]">download</span>
                    {t('exportCsv')}
                  </button>
                </div>
                {applications.map((a) => (
                  <div key={a.id} className="rounded-2xl border border-outline-variant/20 bg-surface-container-lowest p-4 shadow-sm">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-on-surface">{a.name}</p>
                        <p className="text-xs text-on-surface-variant">{a.email}{a.phone ? ` · ${a.phone}` : ''}</p>
                      </div>
                      <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-semibold text-primary">{formatDate(a.createdAt)}</span>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                      <span className="inline-flex items-center gap-1 rounded-full bg-accent/10 px-2.5 py-1 font-medium text-primary">
                        <span className="material-symbols-outlined text-[13px]">school</span>
                        {a.university}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-surface-variant px-2.5 py-1 font-medium text-on-surface-variant">
                        {a.program}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-surface-variant px-2.5 py-1 font-medium text-on-surface-variant">
                        {a.intake || '—'}
                      </span>
                      {a.country && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-surface-variant px-2.5 py-1 font-medium text-on-surface-variant">
                          <span className="material-symbols-outlined text-[13px]">public</span>
                          {a.country}
                        </span>
                      )}
                    </div>
                    {a.documents && a.documents.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {a.documents.map((d) => (
                          <span key={d} className="inline-flex max-w-full items-center gap-1 truncate rounded-full bg-surface-container-high px-2.5 py-1 text-[10px] font-medium text-on-surface-variant">
                            <span className="material-symbols-outlined text-[12px] shrink-0">attach_file</span>
                            <span className="truncate">{d}</span>
                          </span>
                        ))}
                      </div>
                    )}
                    {a.universityId && contacts[a.universityId] && (
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-outline-variant/20 pt-3">
                        <span className="inline-flex min-w-0 items-center gap-1 text-[11px] font-medium text-on-surface-variant">
                          <span className="material-symbols-outlined text-[13px] shrink-0">mark_email_unread</span>
                          <span className="truncate">{t('universityContact')}: {contacts[a.universityId].email}</span>
                        </span>
                        <a
                          href={forwardMail(a, contacts[a.universityId])}
                          className="inline-flex items-center gap-1 rounded-xl bg-secondary-container px-3 py-1.5 text-[11px] font-bold text-on-secondary-fixed transition-all hover:brightness-105 active:scale-95"
                        >
                          <span className="material-symbols-outlined text-[14px]">outgoing_mail</span>
                          {t('forwardTo')}
                        </a>
                      </div>
                    )}
                  </div>
                ))}
              </>
            )}
          </div>
        )}

        {/* ===== Messages ===== */}
        {tab === 'messages' && (
          <div className="flex flex-col gap-3">
            {messages.length === 0 ? (
              <EmptyState icon="mail" text={t('emptyMessages')} />
            ) : (
              messages.map((m) => (
                <div key={m.id} className="rounded-2xl border border-outline-variant/20 bg-surface-container-lowest p-4 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-on-surface">{m.subject}</p>
                      <p className="text-xs text-on-surface-variant">{m.name} · {m.email}</p>
                    </div>
                    <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-semibold text-primary">{formatDate(m.createdAt)}</span>
                  </div>
                  <p className="mt-3 rounded-xl bg-surface-variant/50 px-3.5 py-3 text-xs leading-relaxed text-on-surface-variant">{m.message}</p>
                  <div className="mt-3 flex gap-2">
                    <a
                      href={`mailto:${encodeURIComponent(m.email)}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`}
                      className="inline-flex items-center gap-1 rounded-xl bg-secondary-container px-3.5 py-2 text-xs font-bold text-on-secondary-fixed transition-all hover:brightness-105 active:scale-95"
                    >
                      <span className="material-symbols-outlined text-[15px]">reply</span>
                      {t('reply')}
                    </a>
                    <button
                      onClick={() => removeMessage(m.id)}
                      disabled={busyId === m.id}
                      className="ml-auto flex items-center gap-1 rounded-xl px-3.5 py-2 text-xs font-semibold text-error transition-all hover:bg-error/10 active:scale-95 disabled:opacity-50"
                    >
                      <span className="material-symbols-outlined text-[15px]">delete</span>
                      {t('delete')}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ===== Users ===== */}
        {tab === 'users' && (
          <div className="flex flex-col gap-3">
            {users.map((u) => (
              <div key={u.id} className="flex items-center gap-3 rounded-2xl border border-outline-variant/20 bg-surface-container-lowest p-4 shadow-sm">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-a to-brand-b text-sm font-bold text-white">
                  {u.name.split(' ').filter((w) => w.length > 0).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || 'U'}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-on-surface">{u.name}</p>
                  <p className="truncate text-xs text-on-surface-variant">{u.email}</p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${
                    u.role === 'admin' ? 'bg-secondary-container text-on-secondary-fixed' : u.role === 'university_admin' ? 'bg-primary/10 text-primary' : 'bg-surface-variant text-on-surface-variant'
                  }`}
                >
                  {ROLE_LABELS[u.role] || u.role}
                </span>
                <div className="flex shrink-0 gap-1.5">
                  <button
                    onClick={() => changeRole(u.id, u.role === 'admin' ? 'student' : u.role === 'university_admin' ? 'student' : 'university_admin')}
                    disabled={busyId === u.id || u.id === user.id}
                    title={u.role === 'university_admin' ? 'Make student' : u.role === 'admin' ? t('makeStudent') : 'Make university admin'}
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-outline-variant text-on-surface-variant transition-all hover:border-primary hover:text-primary active:scale-95 disabled:opacity-40"
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      {u.role === 'university_admin' ? 'person' : u.role === 'admin' ? 'person' : 'apartment'}
                    </span>
                  </button>
                  <button
                    onClick={() => changeRole(u.id, u.role === 'admin' ? 'university_admin' : 'admin')}
                    disabled={busyId === u.id || u.id === user.id}
                    title={u.role === 'admin' ? 'Make university admin' : t('makeAdmin')}
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-outline-variant text-on-surface-variant transition-all hover:border-primary hover:text-primary active:scale-95 disabled:opacity-40"
                  >
                    <span className="material-symbols-outlined text-[18px]">admin_panel_settings</span>
                  </button>
                  <button
                    onClick={() => removeUser(u.id)}
                    disabled={busyId === u.id || u.id === user.id}
                    title={t('deleteUser')}
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-outline-variant text-on-surface-variant transition-all hover:border-error hover:text-error active:scale-95 disabled:opacity-40"
                  >
                    <span className="material-symbols-outlined text-[18px]">delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ===== Reviews ===== */}
        {tab === 'reviews' && (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-on-surface-variant">
                {t('reviewsAwaiting', { n: reviews.length })}
              </p>
              <LinkAdmin href="/admin/scholarships" label={t('manageScholarships')} />
            </div>
            {reviews.length === 0 ? (
              <EmptyState icon="reviews" text={t('emptyReviews')} />
            ) : (
              reviews.map((r) => (
                <div key={r.id} className="rounded-2xl border border-outline-variant/20 bg-surface-container-lowest p-4 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-bold text-on-surface">{r.author}</p>
                        <span className="flex items-center gap-0.5 rounded-full bg-accent/10 px-2 py-0.5 text-[10px] font-bold text-accent">
                          <span className="material-symbols-outlined text-[12px]">star</span>
                          {r.rating.toFixed(1)}
                        </span>
                      </div>
                      <p className="text-xs text-on-surface-variant">{r.universityId} · {r.role}</p>
                    </div>
                    <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${
                      r.moderated ? 'bg-secondary-container text-on-secondary-fixed' : 'bg-accent/15 text-primary'
                    }`}>
                      {r.moderated ? t('statusPublished') : t('statusPending')}
                    </span>
                  </div>
                  <p className="mt-3 rounded-xl bg-surface-variant/50 px-3.5 py-3 text-xs leading-relaxed text-on-surface-variant">{r.text}</p>
                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={() => moderate(r.id, 'approve')}
                      disabled={busyId === r.id}
                      className="flex items-center gap-1 rounded-xl bg-secondary-container px-3.5 py-2 text-xs font-bold text-on-secondary-fixed transition-all hover:brightness-105 active:scale-95 disabled:opacity-50"
                    >
                      <span className="material-symbols-outlined text-[15px]">check</span>
                      {t('approve')}
                    </button>
                    <button
                      onClick={() => moderate(r.id, 'reject')}
                      disabled={busyId === r.id}
                      className="flex items-center gap-1 rounded-xl bg-surface-variant px-3.5 py-2 text-xs font-semibold text-on-surface-variant transition-all hover:bg-error/10 hover:text-error active:scale-95 disabled:opacity-50"
                    >
                      <span className="material-symbols-outlined text-[15px]">block</span>
                      {t('reject')}
                    </button>
                    <button
                      onClick={() => removeReview(r.id)}
                      disabled={busyId === r.id}
                      className="ml-auto flex items-center gap-1 rounded-xl px-3.5 py-2 text-xs font-semibold text-error transition-all hover:bg-error/10 active:scale-95 disabled:opacity-50"
                    >
                      <span className="material-symbols-outlined text-[15px]">delete</span>
                      {t('delete')}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  )
}

function LinkAdmin({ href, label }: { href: string; label: string }) {
  return (
    <a href={href} className="inline-flex items-center gap-1 text-xs font-semibold text-primary transition-colors hover:text-primary-container">
      {label}
      <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
    </a>
  )
}

function EmptyState({ icon, text }: { icon: string; text: string }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-outline-variant bg-surface-container-lowest px-6 py-14 text-center">
      <span className="material-symbols-outlined text-5xl text-on-surface-variant/30">{icon}</span>
      <p className="text-sm font-medium text-on-surface-variant">{text}</p>
    </div>
  )
}
