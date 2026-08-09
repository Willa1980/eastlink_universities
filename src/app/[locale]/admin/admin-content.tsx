'use client'

import { useState } from 'react'
import { useRouter } from '@/i18n/navigation'
import { setSessionUser } from '@/lib/session'
import type { AuthUser } from '@/lib/auth'
import type { ApplicationLead, ContactLead } from '@/lib/leads'

type TabKey = 'applications' | 'messages' | 'users'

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
  messages,
  users,
}: {
  user: AuthUser
  applications: ApplicationLead[]
  messages: ContactLead[]
  users: AuthUser[]
}) {
  const router = useRouter()
  const [tab, setTab] = useState<TabKey>('applications')
  const [loggingOut, setLoggingOut] = useState(false)

  const logout = async () => {
    if (loggingOut) return
    setLoggingOut(true)
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
    } catch {
      // continue regardless
    }
    await setSessionUser(null)
    router.replace('/')
  }

  const tabs: { key: TabKey; label: string; icon: string; count: number }[] = [
    { key: 'applications', label: 'Applications', icon: 'edit_note', count: applications.length },
    { key: 'messages', label: 'Messages', icon: 'mail', count: messages.length },
    { key: 'users', label: 'Users', icon: 'group', count: users.length },
  ]

  return (
    <div className="min-h-screen bg-surface">
      {/* Top bar */}
      <header className="sticky top-0 z-40 border-b border-outline-variant/30 bg-surface/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-2xl text-primary-container">shield</span>
            <span className="text-lg font-bold tracking-tight text-primary">
              East<span className="text-primary-container">Link</span> <span className="text-on-surface-variant">Admin</span>
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-xs font-semibold text-on-surface">{user.name}</p>
              <p className="text-[10px] text-on-surface-variant">{user.email} · admin</p>
            </div>
            <button
              onClick={logout}
              disabled={loggingOut}
              className="flex items-center gap-1.5 rounded-xl border border-outline-variant/40 bg-surface-container-low px-3.5 py-2 text-xs font-semibold text-on-surface-variant transition-all hover:border-error/50 hover:text-error active:scale-95 disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-[16px]">logout</span>
              {loggingOut ? '…' : 'Log out'}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-4xl flex-col gap-5 px-4 py-6 pb-16">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          {tabs.map((t) => (
            <div key={t.key} className="rounded-2xl border border-outline-variant/20 bg-surface-container-lowest p-4 text-center shadow-sm">
              <span className="material-symbols-outlined text-accent">{t.icon}</span>
              <div className="text-2xl font-bold text-primary">{t.count}</div>
              <div className="text-[10px] uppercase tracking-wide text-on-surface-variant">{t.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <nav className="flex gap-2 overflow-x-auto hide-scrollbar">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-all active:scale-95 ${
                tab === t.key ? 'bg-primary text-on-primary shadow-md' : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-variant'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">{t.icon}</span>
              {t.label}
            </button>
          ))}
        </nav>

        {/* ===== Applications ===== */}
        {tab === 'applications' && (
          <div className="flex flex-col gap-3">
            {applications.length === 0 ? (
              <EmptyState icon="inbox" text="No applications submitted yet." />
            ) : (
              applications.map((a) => (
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
                </div>
              ))
            )}
          </div>
        )}

        {/* ===== Messages ===== */}
        {tab === 'messages' && (
          <div className="flex flex-col gap-3">
            {messages.length === 0 ? (
              <EmptyState icon="mail" text="No contact messages yet." />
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
                    u.role === 'admin' ? 'bg-secondary-container text-on-secondary-fixed' : 'bg-surface-variant text-on-surface-variant'
                  }`}
                >
                  {u.role}
                </span>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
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
