'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'
import { Link } from '@/i18n/navigation'
import Layout from '@/components/Layout'
import StudentQr from '@/components/StudentQr'
import { useStudentId } from '@/lib/useStudentId'
import { useApplications } from '@/lib/useApplications'

const emptySubscribe = () => () => {}

function initialsFor(name: string | undefined) {
  if (!name) return 'ST'
  return name
    .split(' ')
    .filter((w) => w.length > 1)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase() || 'ST'
}

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  } catch {
    return iso
  }
}

export default function StudentIdPage() {
  const { id, ensureId, refreshId } = useStudentId()
  const { state } = useApplications()
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    ensureId()
  }, [ensureId])

  const copyRef = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      // clipboard unavailable
    }
  }

  const profile = state.profile

  return (
    <Layout activeNav="profile">
      <section className="gradient-hero px-container-margin py-stack-lg text-center animate-fade-in">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-label-caps font-label-caps uppercase tracking-wider text-accent backdrop-blur-sm">
          <span className="material-symbols-outlined text-[14px]">badge</span>
          Digital Student ID
        </span>
        <h1 className="mt-3 font-headline-lg text-headline-lg text-white text-balance">Your EastLink student credential</h1>
        <p className="mx-auto mt-2 max-w-xl font-body-md text-body-md text-white/80">
          One scannable identity across universities. Show your QR code at admissions desks, visa appointments and campus offices.
        </p>
      </section>

      <section className="px-container-margin pb-8 pt-4">
        {mounted && id ? (
          <div className="mx-auto max-w-md animate-scale-in delay-100">
            <div className="gradient-hero relative overflow-hidden rounded-3xl p-6 text-white shadow-2xl">
              <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-accent/10 blur-2xl" />
              <div className="pointer-events-none absolute -bottom-20 -left-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-accent backdrop-blur-sm">
                    <span className="material-symbols-outlined text-[18px]">school</span>
                  </span>
                  <div>
                    <p className="font-headline-sm text-[15px] font-bold leading-tight">
                      East<span className="text-accent">Link</span>
                    </p>
                    <p className="font-label-caps text-label-caps uppercase tracking-wider text-white/60">Student ID</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-secondary-container px-2.5 py-1 text-[10px] font-bold text-on-secondary-fixed">
                  <span className="material-symbols-outlined text-[12px]">verified</span>
                  Verified
                </span>
              </div>

              <div className="mt-6 flex items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border-2 border-accent bg-gradient-to-br from-white/20 to-white/5 font-headline-md text-headline-md font-bold text-accent shadow-lg backdrop-blur-sm">
                  {initialsFor(profile?.name)}
                </div>
                <div className="min-w-0">
                  <h2 className="truncate font-headline-sm text-headline-sm font-bold text-white">{profile?.name ?? 'Guest Student'}</h2>
                  <p className="truncate font-body-md text-body-md text-white/80">{profile?.field ?? 'Prospective Student'}</p>
                  <p className="truncate font-mono text-label-caps uppercase tracking-wider text-white/60">
                    {profile?.country ?? 'East Africa'}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex items-end gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 rounded-2xl bg-white/10 p-3 backdrop-blur-sm">
                    <span className="material-symbols-outlined text-[18px] text-accent">qr_code_2</span>
                    <div className="min-w-0">
                      <p className="font-label-caps text-label-caps uppercase tracking-wider text-white/50">Application reference</p>
                      <p className="truncate font-mono text-[15px] font-semibold text-white">{id.reference}</p>
                    </div>
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2 rounded-2xl bg-white/10 px-3 py-2.5 backdrop-blur-sm">
                    <div>
                      <p className="font-label-caps text-label-caps uppercase tracking-wider text-white/50">Member no.</p>
                      <p className="font-mono text-label-caps text-white/85">{id.memberNumber}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-label-caps text-label-caps uppercase tracking-wider text-white/50">Issued</p>
                      <p className="font-mono text-label-caps text-white/85">{formatDate(id.issuedAt)}</p>
                    </div>
                  </div>
                </div>
                <div className="shrink-0 rounded-2xl bg-white p-2 shadow-lg">
                  <StudentQr value={id.qrPayload} size={104} />
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-medium text-white/80">
                  <span className="material-symbols-outlined text-[14px] text-accent">lock</span>
                  Encrypted profile
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-medium text-white/80">
                  <span className="material-symbols-outlined text-[14px] text-accent">public</span>
                  Valid across East Africa
                </span>
                <button
                  onClick={() => copyRef(id.reference)}
                  className="ml-auto inline-flex items-center gap-1 rounded-full bg-accent px-3.5 py-1.5 text-[11px] font-bold text-primary transition-all duration-300 hover:shadow-lg hover:shadow-accent/30 active:scale-95"
                >
                  <span className="material-symbols-outlined text-[14px]">{copied ? 'check' : 'content_copy'}</span>
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>

            <div className="mt-4 flex items-start gap-2 rounded-2xl border border-outline-variant/20 bg-surface/60 p-4 text-xs leading-relaxed text-on-surface-variant">
              <span className="material-symbols-outlined text-[16px] text-primary">qr_code_scanner</span>
              <p>
                Universities scan your QR code to instantly verify your student record and application reference. Keep your profile
                up to date so the details shown match the documents you upload.
              </p>
            </div>

            <button
              onClick={() => refreshId()}
              className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-2xl border border-outline-variant/20 bg-surface/60 py-3 font-label-caps text-label-caps font-semibold uppercase tracking-wider text-on-surface-variant transition-all duration-300 hover:border-primary/40 hover:text-primary active:scale-[0.98]"
            >
              <span className="material-symbols-outlined text-[16px]">refresh</span>
              Regenerate reference
            </button>
          </div>
        ) : (
          <div className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-2xl bg-surface-container-low px-6 py-14 text-center">
            <span className="material-symbols-outlined animate-pulse text-5xl text-on-surface-variant/30">badge</span>
            <p className="text-sm font-medium text-on-surface-variant">Preparing your digital ID...</p>
          </div>
        )}

        <div className="mx-auto mt-8 max-w-md animate-fade-in-up delay-200">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-lg font-bold text-primary">
              <span className="material-symbols-outlined text-accent">person</span>
              Student Profile
            </h3>
            <Link href="/apply" className="text-xs font-semibold text-primary transition-colors hover:text-primary-container">
              {profile ? 'Edit' : 'Create'}
            </Link>
          </div>

          {profile ? (
            <div className="mt-3 flex flex-col gap-2">
              {[
                { label: 'Full name', value: profile.name },
                { label: 'Email', value: profile.email },
                { label: 'Phone', value: profile.phone },
                { label: 'Country', value: profile.country },
                { label: 'High school', value: profile.highSchool },
                { label: 'Exam year', value: profile.examYear },
                { label: 'Field of interest', value: profile.field },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-3 rounded-2xl border border-outline-variant/20 bg-surface/60 px-4 py-3">
                  <span className="text-xs text-on-surface-variant">{row.label}</span>
                  <span className="truncate text-sm font-semibold text-on-surface">{row.value}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-3 flex flex-col items-center gap-3 rounded-2xl bg-surface-container-low px-6 py-10 text-center">
              <span className="material-symbols-outlined text-4xl text-on-surface-variant/30">person_add</span>
              <p className="text-sm font-medium text-on-surface-variant">
                Create a profile so your ID shows your name, field and country.
              </p>
              <Link href="/apply" className="rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-on-primary transition-all hover:shadow-lg">
                Create profile
              </Link>
            </div>
          )}

          <h3 className="mt-8 flex items-center gap-2 text-lg font-bold text-primary">
            <span className="material-symbols-outlined text-accent">assignment_turned_in</span>
            Application Reference
          </h3>
          <div className="mt-3 flex items-center gap-3 rounded-2xl border border-outline-variant/20 bg-surface/60 p-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-container/10 text-primary-container">
              <span className="material-symbols-outlined text-[22px]">qr_code</span>
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-mono text-[15px] font-semibold text-on-surface">{id?.reference ?? '—'}</p>
              <p className="text-xs text-on-surface-variant">Quote this reference in every application and enquiry.</p>
            </div>
            <button
              onClick={() => id && copyRef(id.reference)}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-outline-variant text-on-surface-variant transition-all hover:border-primary hover:text-primary active:scale-90"
              aria-label="Copy reference"
            >
              <span className="material-symbols-outlined text-[18px]">{copied ? 'check' : 'content_copy'}</span>
            </button>
          </div>

          <div className="mt-4 flex items-start gap-2 rounded-2xl border border-outline-variant/20 bg-surface/60 p-4 text-xs leading-relaxed text-on-surface-variant">
            <span className="material-symbols-outlined text-[16px] text-primary">info</span>
            <p>
              Track applications tied to this reference from your <Link href="/dashboard" className="font-semibold text-primary underline">dashboard</Link>.
              Bring the QR code to any EastLink partner office for quick verification.
            </p>
          </div>
        </div>
      </section>
    </Layout>
  )
}
