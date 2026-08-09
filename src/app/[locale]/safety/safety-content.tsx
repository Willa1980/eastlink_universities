'use client'

import { useState } from 'react'
import { Link } from '@/i18n/navigation'
import CountryFlag from '@/components/CountryFlag'
import { emergencyContacts, generalSafetyTips } from '@/data/emergencyContacts'

export default function SafetyContent() {
  const [selected, setSelected] = useState<string | null>(null)

  const info = selected ? emergencyContacts.find((c) => c.slug === selected) : undefined

  return (
    <div className="flex flex-col gap-stack-md">
      {/* Hero */}
      <section className="gradient-hero relative overflow-hidden px-6 pb-10 pt-10 text-white">
        <div className="absolute -left-20 -top-20 h-60 w-60 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute -bottom-10 -right-10 h-40 w-40 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative z-10 flex flex-col gap-3">
          <div className="inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-medium tracking-wide text-white/80 backdrop-blur-sm animate-fade-in">
            <span className="material-symbols-outlined text-[14px] text-accent">health_and_safety</span>
            Safety Hub
          </div>
          <h2 className="text-2xl font-bold tracking-tight md:text-3xl animate-fade-in-up">
            Emergency Contacts &amp; Student Safety
          </h2>
          <p className="max-w-md text-sm text-white/70 animate-fade-in-up delay-100">
            Local police, ambulance and fire numbers for your study destination, plus helplines and practical tips for staying safe.
          </p>
        </div>
      </section>

      {/* Step 1 — destination */}
      <section className="px-4">
        <div className="mb-4 flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-sm font-bold text-on-primary">1</span>
          <h3 className="text-lg font-bold text-primary">Choose your destination country</h3>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {emergencyContacts.map((c) => (
            <button
              key={c.slug}
              onClick={() => setSelected(c.slug)}
              className={`group flex flex-col items-start gap-2 rounded-2xl border p-4 text-left transition-all active:scale-95 ${
                selected === c.slug
                  ? 'border-primary bg-primary/10 shadow-lg'
                  : 'border-outline-variant/30 bg-surface/60 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg'
              }`}
            >
              <div className="flex w-full items-center justify-between">
                <CountryFlag country={c.country} className="h-5 w-8 rounded-sm" />
                {selected === c.slug && (
                  <span className="material-symbols-outlined text-[18px] text-primary">check_circle</span>
                )}
              </div>
              <span className="text-sm font-bold text-on-surface">{c.country}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Results */}
      {info && (
        <section className="px-4 animate-fade-in-up">
          <div className="mb-4 flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-sm font-bold text-on-primary">2</span>
            <h3 className="text-lg font-bold text-primary">Emergency numbers in {info.country}</h3>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-error/30 bg-error/5 p-4">
              <span className="material-symbols-outlined text-[26px] text-error">local_police</span>
              <p className="mt-2 text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">Police</p>
              <p className="text-xl font-bold text-on-surface">{info.police}</p>
            </div>
            <div className="rounded-2xl border border-primary/30 bg-primary/5 p-4">
              <span className="material-symbols-outlined text-[26px] text-primary">local_hospital</span>
              <p className="mt-2 text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">Ambulance</p>
              <p className="text-xl font-bold text-on-surface">{info.ambulance}</p>
            </div>
            <div className="rounded-2xl border border-accent/30 bg-accent/5 p-4">
              <span className="material-symbols-outlined text-[26px] text-accent">local_fire_department</span>
              <p className="mt-2 text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">Fire</p>
              <p className="text-xl font-bold text-on-surface">{info.fire}</p>
            </div>
            <div className="rounded-2xl border border-secondary-container/40 bg-secondary-container/10 p-4">
              <span className="material-symbols-outlined text-[26px] text-on-secondary-fixed">emergency</span>
              <p className="mt-2 text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">General emergency</p>
              <p className="text-xl font-bold text-on-surface">{info.general}</p>
            </div>
          </div>

          <div className="mt-4 rounded-2xl border border-outline-variant/20 bg-surface/60 p-5">
            <h4 className="mb-3 flex items-center gap-2 text-sm font-bold text-on-surface">
              <span className="material-symbols-outlined text-[18px] text-accent">support_agent</span>
              Helplines &amp; support in {info.country}
            </h4>
            <ul className="flex flex-col gap-2.5">
              {info.helplines.map((h) => (
                <li key={h.service} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-surface-container-low px-4 py-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-on-surface">{h.service}</p>
                    {h.note && <p className="text-[11px] text-on-surface-variant">{h.note}</p>}
                  </div>
                  <a href={`tel:${h.number.replace(/[^+\d]/g, '')}`} className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-on-primary transition-all hover:shadow-md active:scale-95">
                    <span className="material-symbols-outlined text-[14px]">call</span>
                    {h.number}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-4 rounded-2xl border border-outline-variant/20 bg-surface/60 p-5">
            <p className="flex items-start gap-2 text-xs leading-relaxed text-on-surface-variant">
              <span className="material-symbols-outlined text-[16px] text-primary-container">info</span>
              Numbers are indicative guidance gathered from public sources and may change. Always confirm with your university security office and save the campus emergency line on your phone.
            </p>
          </div>
        </section>
      )}

      {/* Safety tips */}
      <section className="px-4">
        <h3 className="mb-4 text-lg font-bold text-primary">Stay safe as an international student</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          {generalSafetyTips.map((t, i) => (
            <div
              key={t.title}
              className="card-hover rounded-2xl border border-outline-variant/20 bg-surface/60 p-5 animate-fade-in-up"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <span className="material-symbols-outlined text-[22px]">{t.icon}</span>
              </span>
              <h4 className="mt-3 text-sm font-bold text-on-surface">{t.title}</h4>
              <p className="mt-1 text-xs leading-relaxed text-on-surface-variant">{t.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Related */}
      <section className="px-4 pb-4">
        <h3 className="mb-4 text-lg font-bold text-primary">Related tools</h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Link href="/prepare" className="group rounded-2xl border border-outline-variant/20 bg-surface/60 p-5 transition-all hover:-translate-y-0.5 hover:shadow-lg">
            <span className="material-symbols-outlined text-[24px] text-accent">luggage</span>
            <p className="mt-2 text-sm font-bold text-on-surface">Pre-departure &amp; Arrival Guide</p>
            <p className="mt-0.5 text-xs text-on-surface-variant">Everything to organise before you fly and during your first week.</p>
          </Link>
          <Link href="/contact" className="group rounded-2xl border border-outline-variant/20 bg-surface/60 p-5 transition-all hover:-translate-y-0.5 hover:shadow-lg">
            <span className="material-symbols-outlined text-[24px] text-accent">headset_mic</span>
            <p className="mt-2 text-sm font-bold text-on-surface">Contact EastLink Support</p>
            <p className="mt-0.5 text-xs text-on-surface-variant">Our student support team is one message away.</p>
          </Link>
        </div>
      </section>
    </div>
  )
}
