'use client'

import { useMemo, useState, useSyncExternalStore } from 'react'
import { Link } from '@/i18n/navigation'
import { preparePhases, prepareResources } from '@/data/prepare'
import { scopedStorageKey } from '@/lib/session'

const STORAGE_KEY = scopedStorageKey('eastlink:prepare-checklist')

let cachedRaw: string | null = null
let cachedValue: string[] = []

function loadChecked(): string[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw !== cachedRaw) {
      cachedRaw = raw
      cachedValue = raw ? (JSON.parse(raw) as string[]) : []
    }
    return cachedValue
  } catch {
    return []
  }
}

function subscribe(callback: () => void) {
  window.addEventListener('storage', callback)
  return () => window.removeEventListener('storage', callback)
}

const EMPTY: string[] = []

function getServerSnapshot() {
  return EMPTY
}

export default function PrepareContent() {
  const checked = useSyncExternalStore(subscribe, loadChecked, getServerSnapshot)
  const [openPhase, setOpenPhase] = useState(preparePhases[0].key)

  const toggle = (id: string) => {
    const next = checked.includes(id) ? checked.filter((x) => x !== id) : [...checked, id]
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      window.dispatchEvent(new Event('storage'))
    } catch {
      /* storage unavailable */
    }
  }

  const clearAll = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify([]))
      window.dispatchEvent(new Event('storage'))
    } catch {
      /* storage unavailable */
    }
  }

  const progress = useMemo(() => {
    const map: Record<string, number> = {}
    for (const phase of preparePhases) {
      const total = phase.items.length
      const done = phase.items.filter((it) => checked.includes(`${phase.key}:${it.title}`)).length
      map[phase.key] = total === 0 ? 0 : Math.round((done / total) * 100)
    }
    return map
  }, [checked])

  const totalItems = preparePhases.reduce((n, p) => n + p.items.length, 0)
  const totalDone = preparePhases.reduce((n, p) => n + p.items.filter((it) => checked.includes(`${p.key}:${it.title}`)).length, 0)

  return (
    <div className="flex flex-col gap-stack-md">
      {/* Hero */}
      <section className="gradient-hero relative overflow-hidden px-6 pb-10 pt-10 text-white">
        <div className="absolute -left-20 -top-20 h-60 w-60 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute -bottom-10 -right-10 h-40 w-40 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative z-10 flex flex-col gap-3">
          <div className="inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-medium tracking-wide text-white/80 backdrop-blur-sm animate-fade-in">
            <span className="material-symbols-outlined text-[14px] text-accent">luggage</span>
            Study Abroad Guide
          </div>
          <h2 className="text-2xl font-bold tracking-tight md:text-3xl animate-fade-in-up">
            Pre-departure &amp; Arrival Guide
          </h2>
          <p className="max-w-md text-sm text-white/70 animate-fade-in-up delay-100">
            Work through this checklist to stay organised — from your offer letter to your first week on campus.
          </p>
        </div>
      </section>

      {/* Progress */}
      <section className="px-4">
        <div className="rounded-2xl border border-outline-variant/20 bg-surface/60 p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-on-surface">Your progress</p>
              <p className="text-xs text-on-surface-variant">{totalDone} of {totalItems} tasks complete</p>
            </div>
            {totalDone > 0 && (
              <button
                onClick={clearAll}
                className="text-xs font-semibold text-primary transition-colors hover:text-primary-container"
              >
                Reset
              </button>
            )}
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-surface-variant">
            <div
              className="h-full rounded-full bg-gradient-to-r from-accent to-primary transition-all duration-500"
              style={{ width: `${Math.round((totalDone / totalItems) * 100)}%` }}
            />
          </div>
          <p className="mt-2 flex items-start gap-1.5 text-[11px] leading-relaxed text-on-surface-variant">
            <span className="material-symbols-outlined text-[14px] text-primary-container">info</span>
            Your checklist is saved automatically on this device.
          </p>
        </div>
      </section>

      {/* Phases */}
      <section className="flex flex-col gap-4 px-4">
        {preparePhases.map((phase) => {
          const open = openPhase === phase.key
          const phaseDone = phase.items.filter((it) => checked.includes(`${phase.key}:${it.title}`)).length
          return (
            <div key={phase.key} className="overflow-hidden rounded-2xl border border-outline-variant/20 bg-surface/60">
              <button
                onClick={() => setOpenPhase(open ? '' : phase.key)}
                className="flex w-full items-center gap-3 p-5 text-left transition-colors hover:bg-surface-variant/30"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-a to-brand-b text-white">
                  <span className="material-symbols-outlined text-[22px]">{phase.icon}</span>
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-primary-container">{phase.timeframe}</p>
                  <h3 className="text-base font-bold text-on-surface">{phase.label}</h3>
                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="h-1.5 w-24 overflow-hidden rounded-full bg-surface-variant">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${progress[phase.key]}%` }} />
                    </div>
                    <span className="text-[10px] font-medium text-on-surface-variant">{phaseDone}/{phase.items.length}</span>
                  </div>
                </div>
                <span className={`material-symbols-outlined text-[20px] text-on-surface-variant transition-transform duration-300 ${open ? 'rotate-180' : ''}`}>
                  expand_more
                </span>
              </button>

              {open && (
                <div className="border-t border-outline-variant/10 p-5 animate-fade-in">
                  <p className="mb-4 text-xs leading-relaxed text-on-surface-variant">{phase.intro}</p>
                  <ul className="flex flex-col gap-2">
                    {phase.items.map((item) => {
                      const id = `${phase.key}:${item.title}`
                      const done = checked.includes(id)
                      return (
                        <li key={id}>
                          <button
                            onClick={() => toggle(id)}
                            className={`flex w-full items-start gap-3 rounded-xl border p-4 text-left transition-all active:scale-[0.99] ${
                              done
                                ? 'border-secondary-container/40 bg-secondary-container/10'
                                : 'border-outline-variant/20 bg-surface hover:border-primary/40'
                            }`}
                          >
                            <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition-all ${
                              done ? 'border-primary bg-primary text-on-primary' : 'border-outline-variant text-transparent'
                            }`}>
                              <span className="material-symbols-outlined text-[14px]">check</span>
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className={`flex items-center gap-1.5 text-sm font-semibold ${done ? 'text-on-surface-variant line-through' : 'text-on-surface'}`}>
                                <span className="material-symbols-outlined text-[16px] text-primary-container">{item.icon}</span>
                                {item.title}
                              </span>
                              <span className="mt-0.5 block text-xs leading-relaxed text-on-surface-variant">{item.detail}</span>
                            </span>
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              )}
            </div>
          )
        })}
      </section>

      {/* Resources */}
      <section className="px-4 pb-4">
        <h3 className="mb-4 text-lg font-bold text-primary">Related tools</h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {prepareResources.map((r) => (
            <Link
              key={r.href}
              href={r.href}
              className="group flex items-start gap-3 rounded-2xl border border-outline-variant/20 bg-surface/60 p-5 transition-all hover:-translate-y-0.5 hover:shadow-lg"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <span className="material-symbols-outlined text-[22px]">{r.icon}</span>
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-on-surface group-hover:text-primary">{r.title}</p>
                <p className="mt-0.5 text-xs text-on-surface-variant">{r.detail}</p>
              </div>
              <span className="material-symbols-outlined mt-1 shrink-0 text-[18px] text-primary-container transition-transform group-hover:translate-x-1">arrow_forward</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
