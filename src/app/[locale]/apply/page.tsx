'use client'

import { useMemo, useRef, useState } from 'react'
import { Link } from '@/i18n/navigation'
import Layout from '@/components/Layout'
import { universities } from '@/data/universities'
import {
  useApplications,
  statusMeta,
  statusOrder,
  type ApplicationStatus,
} from '@/lib/useApplications'

const intakes = ['January', 'May', 'September', 'Rolling']

const fieldOptions = [
  'Medicine',
  'Engineering',
  'Nursing',
  'Law',
  'Business',
  'Computer Science',
  'Education',
  'Agriculture',
  'Economics',
  'Arts & Humanities',
]

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  } catch {
    return iso
  }
}

export default function ApplyPage() {
  const { state, saveProfile, addDocument, removeDocument, addApplication, updateStatus, removeApplication } = useApplications()
  const { profile, documents, applications } = state

  const fileInputRef = useRef<HTMLInputElement>(null)
  const [dragOver, setDragOver] = useState(false)

  const [profileForm, setProfileForm] = useState({ name: '', email: '', phone: '', country: '', highSchool: '', examYear: '', field: 'Computer Science' })
  const [profileError, setProfileError] = useState('')
  const [editingProfile, setEditingProfile] = useState(false)

  const [applyForm, setApplyForm] = useState({ university: '', program: '', intake: 'September' })
  const [applyError, setApplyError] = useState('')
  const [applySuccess, setApplySuccess] = useState('')

  const countryList = useMemo(() => [...new Set(universities.map((u) => u.location.country))].sort(), [])

  const universitiesInCountry = useMemo(
    () =>
      profile?.country
        ? universities
            .filter((u) => u.location.country === profile.country)
            .sort((a, b) => a.name.localeCompare(b.name))
        : [],
    [profile],
  )
  const selectedUni = universities.find((u) => u.slug === applyForm.university)
  const programOptions = selectedUni?.programs?.map((p) => p.name) ?? []

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault()
    setProfileError('')
    if (!profileForm.name.trim() || !profileForm.email.trim()) {
      setProfileError('Please enter your name and a valid email address.')
      return
    }
    saveProfile({
      name: profileForm.name.trim(),
      email: profileForm.email.trim(),
      phone: profileForm.phone.trim(),
      country: profileForm.country,
      highSchool: profileForm.highSchool.trim(),
      examYear: profileForm.examYear.trim(),
      field: profileForm.field,
    })
    setEditingProfile(false)
  }

  const handleFileChange = (files: FileList | null) => {
    if (!files) return
    Array.from(files).forEach((file) => {
      if (file.size > 8 * 1024 * 1024) {
        setApplyError(`"${file.name}" is over 8 MB — please upload a smaller file.`)
        return
      }
      addDocument({
        name: file.name,
        type: file.type || 'application/octet-stream',
        size: file.size,
      })
    })
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleSubmitApplication = async (e: React.FormEvent) => {
    e.preventDefault()
    setApplyError('')
    setApplySuccess('')
    if (!profile) {
      setApplyError('Please complete your profile first so universities know who you are.')
      return
    }
    if (!applyForm.university || !applyForm.program) {
      setApplyError('Choose a university and a program.')
      return
    }
    if (documents.length === 0) {
      setApplyError('Upload at least one document before submitting — transcripts and ID are usually required.')
      return
    }
    const uni = universities.find((u) => u.slug === applyForm.university)
    if (!uni) return
    const id = addApplication({
      universityId: uni.id,
      universityName: uni.name,
      program: applyForm.program,
      intake: applyForm.intake,
      documents: documents.map((d) => d.id),
    })
    setApplyForm({ university: '', program: '', intake: 'September' })
    try {
      const res = await fetch('/api/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: profile.name,
          email: profile.email,
          phone: profile.phone ?? '',
          country: profile.country ?? '',
          university: uni.name,
          program: applyForm.program,
          intake: applyForm.intake,
          universityId: uni.id,
          documents: documents.map((d) => d.name),
        }),
      })
      const data = await res.json()
      if (res.ok) {
        setApplySuccess(`Application ${data.id ?? id} submitted to ${uni.name}. You can track its status below.`)
      } else {
        setApplySuccess(`Application ${id} saved on this device. ${typeof data.error === 'string' ? data.error : ''}`.trim())
      }
    } catch {
      setApplySuccess(`Application ${id} saved on this device — it will sync to EastLink when you're back online.`)
    }
  }

  const nextStatus = (current: ApplicationStatus): ApplicationStatus | null => {
    const idx = statusOrder.indexOf(current)
    if (current === 'Accepted' || current === 'Rejected') return null
    return statusOrder[idx + 1]
  }

  return (
    <Layout activeNav="profile">
      {/* Hero */}
      <section className="gradient-hero relative overflow-hidden px-6 pb-10 pt-10 text-white">
        <div className="absolute -left-20 -top-20 h-60 w-60 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute -bottom-10 -right-10 h-40 w-40 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative z-10 flex flex-col gap-3">
          <div className="inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-medium tracking-wide text-white/80 backdrop-blur-sm animate-fade-in">
            <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
            Online University Applications
          </div>
          <h2 className="text-2xl font-bold tracking-tight md:text-3xl animate-fade-in-up">
            One Profile. Many Applications.
          </h2>
          <p className="max-w-md text-sm text-white/70 animate-fade-in-up delay-100">
            Create a single profile, upload your documents once, apply to multiple universities, and track every application in one place.
          </p>
        </div>
      </section>

      {/* How it works */}
      <section className="px-4 pt-6">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            { icon: 'person_add', title: 'Create Profile', detail: 'Fill in your details once' },
            { icon: 'upload_file', title: 'Upload Documents', detail: 'Shared across all applications' },
            { icon: 'send', title: 'Apply to Universities', detail: 'As many as you like' },
            { icon: 'track_changes', title: 'Track Status', detail: 'Live status updates' },
          ].map((s, i) => (
            <div key={s.title} className="rounded-2xl border border-outline-variant/20 bg-surface/60 p-4 animate-fade-in-up" style={{ animationDelay: `${0.1 + i * 0.07}s` }}>
              <span className="material-symbols-outlined text-[24px] text-primary-container">{s.icon}</span>
              <h4 className="mt-2 text-sm font-bold text-on-surface">{s.title}</h4>
              <p className="mt-0.5 text-xs text-on-surface-variant">{s.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Profile */}
      <section className="px-4 pt-8">
        <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-primary">
          <span className="material-symbols-outlined text-accent">person</span>
          Your Profile
        </h3>

        {profile && !editingProfile ? (
          <div className="rounded-2xl border border-outline-variant/20 bg-surface/60 p-5 animate-fade-in-up">
            <div className="flex flex-wrap items-center gap-4">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-a to-brand-b text-xl font-bold text-white">
                {profile.name.split(' ').filter((w) => w.length > 1).slice(0, 2).map((w) => w[0]).join('') || 'P'}
              </span>
              <div className="min-w-0 flex-1">
                <h4 className="text-base font-bold text-on-surface">{profile.name}</h4>
                <p className="text-xs text-on-surface-variant">{profile.email}{profile.phone ? ` · ${profile.phone}` : ''}</p>
                <p className="text-xs text-on-surface-variant">
                  {profile.country || 'Country not set'} · {profile.field}{profile.examYear ? ` · ${profile.examYear}` : ''}
                </p>
              </div>
              <button
                onClick={() => {
                  setProfileForm({
                    name: profile.name,
                    email: profile.email,
                    phone: profile.phone,
                    country: profile.country,
                    highSchool: profile.highSchool,
                    examYear: profile.examYear,
                    field: profile.field,
                  })
                  setEditingProfile(true)
                }}
                className="rounded-xl border border-outline-variant bg-surface px-4 py-2 text-xs font-semibold text-primary transition-all hover:border-primary hover:bg-primary/10"
              >
                Edit
              </button>
            </div>
          </div>
        ) : profile && editingProfile ? (
          <form onSubmit={handleSaveProfile} className="rounded-2xl border border-outline-variant/20 bg-surface/60 p-5 animate-fade-in-up">
            <p className="mb-4 text-sm text-on-surface-variant">
              Update your profile — your changes apply to all future applications.
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface-variant">Full Name *</span>
                <input
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  placeholder="e.g. Wanjiku Njeri"
                  className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface-variant">Email *</span>
                <input
                  type="email"
                  value={profileForm.email}
                  onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                  placeholder="you@example.com"
                  className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface-variant">Phone</span>
                <input
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  placeholder="+256 7XX XXX XXX"
                  className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface-variant">Home Country</span>
                <select
                  value={profileForm.country}
                  onChange={(e) => setProfileForm({ ...profileForm, country: e.target.value })}
                  className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                >
                  <option value="">Select country…</option>
                  {countryList.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface-variant">Last School / Institution</span>
                <input
                  value={profileForm.highSchool}
                  onChange={(e) => setProfileForm({ ...profileForm, highSchool: e.target.value })}
                  placeholder="e.g. St. Mary's College"
                  className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface-variant">Exam Year</span>
                <input
                  value={profileForm.examYear}
                  onChange={(e) => setProfileForm({ ...profileForm, examYear: e.target.value })}
                  placeholder="e.g. 2025"
                  className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </label>
              <label className="flex flex-col gap-1.5 sm:col-span-2">
                <span className="text-xs font-semibold text-on-surface-variant">Preferred Field of Study</span>
                <select
                  value={profileForm.field}
                  onChange={(e) => setProfileForm({ ...profileForm, field: e.target.value })}
                  className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                >
                  {fieldOptions.map((f) => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
              </label>
            </div>
            {profileError && (
              <p className="mt-3 rounded-xl bg-error-container px-4 py-2.5 text-sm font-medium text-on-error-container">{profileError}</p>
            )}
            <div className="mt-4 flex gap-2">
              <button
                type="submit"
                className="rounded-xl bg-primary px-8 py-3 text-sm font-bold text-on-primary shadow-lg transition-all hover:shadow-xl active:scale-95"
              >
                Save Changes
              </button>
              <button
                type="button"
                onClick={() => setEditingProfile(false)}
                className="rounded-xl border border-outline-variant px-6 py-3 text-sm font-semibold text-on-surface-variant transition-all hover:border-primary hover:text-primary"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleSaveProfile} className="rounded-2xl border border-outline-variant/20 bg-surface/60 p-5 animate-fade-in-up">
            <p className="mb-4 text-sm text-on-surface-variant">
              Create your profile once — it will be attached to every university application you make.
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface-variant">Full Name *</span>
                <input
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  placeholder="e.g. Wanjiku Njeri"
                  className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface-variant">Email *</span>
                <input
                  type="email"
                  value={profileForm.email}
                  onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                  placeholder="you@example.com"
                  className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface-variant">Phone</span>
                <input
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  placeholder="+256 7XX XXX XXX"
                  className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface-variant">Home Country</span>
                <select
                  value={profileForm.country}
                  onChange={(e) => setProfileForm({ ...profileForm, country: e.target.value })}
                  className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                >
                  <option value="">Select country…</option>
                  {countryList.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface-variant">Last School / Institution</span>
                <input
                  value={profileForm.highSchool}
                  onChange={(e) => setProfileForm({ ...profileForm, highSchool: e.target.value })}
                  placeholder="e.g. St. Mary's College"
                  className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface-variant">Exam Year</span>
                <input
                  value={profileForm.examYear}
                  onChange={(e) => setProfileForm({ ...profileForm, examYear: e.target.value })}
                  placeholder="e.g. 2025"
                  className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </label>
              <label className="flex flex-col gap-1.5 sm:col-span-2">
                <span className="text-xs font-semibold text-on-surface-variant">Preferred Field of Study</span>
                <select
                  value={profileForm.field}
                  onChange={(e) => setProfileForm({ ...profileForm, field: e.target.value })}
                  className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                >
                  {fieldOptions.map((f) => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
              </label>
            </div>
            {profileError && (
              <p className="mt-3 rounded-xl bg-error-container px-4 py-2.5 text-sm font-medium text-on-error-container">{profileError}</p>
            )}
            <button
              type="submit"
              className="mt-4 rounded-xl bg-primary px-8 py-3 text-sm font-bold text-on-primary shadow-lg transition-all hover:shadow-xl active:scale-95"
            >
              Save Profile
            </button>
          </form>
        )}
      </section>

      {/* Document vault */}
      <section className="px-4 pt-8">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-lg font-bold text-primary">
            <span className="material-symbols-outlined text-accent">folder_shared</span>
            Document Vault
          </h3>
          <span className="rounded-full bg-surface-variant px-3 py-1 text-xs font-semibold text-on-surface-variant">
            {documents.length} {documents.length === 1 ? 'document' : 'documents'}
          </span>
        </div>

        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFileChange(e.dataTransfer.files) }}
          className={`flex flex-col items-center gap-2 rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-all ${
            dragOver ? 'border-primary bg-primary/5' : 'border-outline-variant bg-surface/40'
          }`}
        >
          <span className={`material-symbols-outlined text-4xl ${dragOver ? 'text-primary' : 'text-on-surface-variant/40'}`}>cloud_upload</span>
          <p className="text-sm font-semibold text-on-surface">Upload documents once</p>
          <p className="max-w-xs text-xs text-on-surface-variant">
            Transcripts, passport, certificates, recommendation letters — shared across every application.
          </p>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="mt-2 rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-on-primary transition-all hover:shadow-lg active:scale-95"
          >
            Choose files
          </button>
          <input ref={fileInputRef} type="file" multiple onChange={(e) => handleFileChange(e.target.files)} className="hidden" />
        </div>

        {applyError && (
          <p className="mt-3 rounded-xl bg-error-container px-4 py-2.5 text-sm font-medium text-on-error-container">{applyError}</p>
        )}

        {documents.length > 0 && (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {documents.map((doc) => (
              <div key={doc.id} className="flex items-center gap-3 rounded-2xl border border-outline-variant/20 bg-surface/60 p-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-container/10 text-primary-container">
                  <span className="material-symbols-outlined text-[22px]">description</span>
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-on-surface">{doc.name}</p>
                  <p className="text-xs text-on-surface-variant">{formatSize(doc.size)} · {formatDate(doc.uploadedAt)}</p>
                </div>
                <button
                  onClick={() => removeDocument(doc.id)}
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-on-surface-variant transition-all hover:bg-error-container hover:text-error"
                  aria-label={`Remove ${doc.name}`}
                >
                  <span className="material-symbols-outlined text-[18px]">delete</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* New application */}
      <section className="px-4 pt-8">
        <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-primary">
          <span className="material-symbols-outlined text-accent">add_circle</span>
          Apply to a University
        </h3>

        <form onSubmit={handleSubmitApplication} className="rounded-2xl border border-outline-variant/20 bg-surface/60 p-5 animate-fade-in-up">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 sm:col-span-2">
              <span className="text-xs font-semibold text-on-surface-variant">University *</span>
              <select
                value={applyForm.university}
                onChange={(e) => setApplyForm({ ...applyForm, university: e.target.value, program: '' })}
                className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
              >
                <option value="">{profile?.country ? 'Select a university…' : 'Complete your profile to see universities'}</option>
                {universitiesInCountry.map((u) => (
                  <option key={u.slug} value={u.slug}>{u.name} — {u.location.city}</option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1.5 sm:col-span-2">
              <span className="text-xs font-semibold text-on-surface-variant">Program *</span>
              <select
                value={applyForm.program}
                onChange={(e) => setApplyForm({ ...applyForm, program: e.target.value })}
                disabled={!applyForm.university}
                className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-50"
              >
                <option value="">{applyForm.university ? 'Select a program…' : 'Choose a university first'}</option>
                {programOptions.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
                {programOptions.length === 0 && fieldOptions.map((f) => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-on-surface-variant">Intake</span>
              <select
                value={applyForm.intake}
                onChange={(e) => setApplyForm({ ...applyForm, intake: e.target.value })}
                className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
              >
                {intakes.map((i) => (
                  <option key={i} value={i}>{i}</option>
                ))}
              </select>
            </label>
            <div className="flex items-end">
              <button
                type="submit"
                disabled={!profile || documents.length === 0}
                className="w-full rounded-xl bg-primary px-8 py-3 text-sm font-bold text-on-primary shadow-lg transition-all hover:shadow-xl active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
              >
                Submit Application
              </button>
            </div>
          </div>
          {(!profile || documents.length === 0) && (
            <p className="mt-3 flex items-center gap-1.5 rounded-xl bg-surface-variant/60 px-4 py-2.5 text-xs font-medium text-on-surface-variant">
              <span className="material-symbols-outlined text-[16px] text-primary">info</span>
              {!profile ? 'Create your profile above to enable applications.' : 'Upload at least one document first.'}
            </p>
          )}
        </form>

        {applySuccess && (
          <div className="mt-4 rounded-2xl bg-secondary-container/30 px-5 py-4 ring-1 ring-secondary/30 animate-fade-in">
            <p className="flex items-start gap-2 text-sm font-medium text-on-secondary-fixed">
              <span className="material-symbols-outlined text-[18px]">check_circle</span>
              {applySuccess}
            </p>
          </div>
        )}
      </section>

      {/* Application tracker */}
      <section className="px-4 py-8">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-lg font-bold text-primary">
            <span className="material-symbols-outlined text-accent">track_changes</span>
            My Applications
          </h3>
          <span className="rounded-full bg-surface-variant px-3 py-1 text-xs font-semibold text-on-surface-variant">
            {applications.length} {applications.length === 1 ? 'application' : 'applications'}
          </span>
        </div>

        {applications.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl bg-surface-container-low px-6 py-14 text-center">
            <span className="material-symbols-outlined text-5xl text-on-surface-variant/30">inbox</span>
            <p className="text-base font-semibold text-on-surface">No applications yet</p>
            <p className="max-w-xs text-sm text-on-surface-variant">
              Use the form above to submit your first application — it will appear here with live status tracking.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {applications.map((app) => {
              const meta = statusMeta[app.status]
              const next = nextStatus(app.status)
              const uni = universities.find((u) => u.id === app.universityId)
              return (
                <div key={app.id} className="overflow-hidden rounded-2xl border border-outline-variant/20 bg-surface/60 animate-fade-in-up">
                  {/* Header */}
                  <div className="flex items-start gap-3 border-b border-outline-variant/10 p-5 pb-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-a to-brand-b text-sm font-bold text-white">
                      {app.universityName.split(' ').filter((w) => w.length > 2).slice(0, 2).map((w) => w[0]).join('')}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/university/${uni?.slug ?? '#'}`}
                          className="text-sm font-bold text-on-surface transition-colors hover:text-primary"
                        >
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
                        Submitted {formatDate(app.submittedAt)} · Last update {formatDate(app.updatedAt)} · {app.id}
                      </p>
                    </div>
                    <button
                      onClick={() => removeApplication(app.id)}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-on-surface-variant transition-all hover:bg-error-container hover:text-error"
                      aria-label="Remove application"
                    >
                      <span className="material-symbols-outlined text-[18px]">delete</span>
                    </button>
                  </div>

                  {/* Status tracker */}
                  <div className="px-5 py-4">
                    <div className="mb-2 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-on-surface-variant">
                      <span>Status</span>
                      {app.status === 'Accepted' && <span className="text-secondary">Offer received 🎉</span>}
                      {app.status === 'Rejected' && <span className="text-error">Not offered a place</span>}
                      {next && <span>Next: {next}</span>}
                    </div>
                    <div className="flex items-center">
                      {statusOrder.map((s, i) => {
                        const idx = statusOrder.indexOf(app.status)
                        const done = i <= idx
                        const rejected = app.status === 'Rejected' && i === idx
                        const accepted = app.status === 'Accepted' && i === idx
                        return (
                          <div key={s} className="flex flex-1 items-center last:flex-none">
                            <div className="flex flex-col items-center">
                              <span
                                className={`flex h-7 w-7 items-center justify-center rounded-full text-[13px] transition-all ${
                                  rejected
                                    ? 'bg-error text-on-error'
                                    : accepted
                                      ? 'bg-secondary text-on-secondary'
                                      : done
                                        ? 'bg-primary text-on-primary'
                                        : 'bg-outline-variant/40 text-on-surface-variant/50'
                                }`}
                              >
                                <span className="material-symbols-outlined text-[14px]">
                                  {rejected ? 'close' : accepted ? 'check' : done ? 'check' : ''}
                                </span>
                              </span>
                            </div>
                            {i < statusOrder.length - 1 && (
                              <div className={`h-1 flex-1 rounded-full ${done && !rejected ? 'bg-primary' : 'bg-outline-variant/40'}`} />
                            )}
                          </div>
                        )
                      })}
                    </div>
                    <div className="mt-2 flex justify-between text-[9px] font-medium text-on-surface-variant/70">
                      {statusOrder.map((s) => (
                        <span key={s} className="max-w-[70px] text-center leading-tight">{s}</span>
                      ))}
                    </div>

                    {/* Actions */}
                    <div className="mt-4 flex flex-wrap gap-2">
                      {next && (
                        <button
                          onClick={() => updateStatus(app.id, next)}
                          className="rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-on-primary transition-all hover:shadow-md active:scale-95"
                        >
                          Advance to “{next}”
                        </button>
                      )}
                      {app.status !== 'Accepted' && app.status !== 'Rejected' && (
                        <>
                          <button
                            onClick={() => updateStatus(app.id, 'Accepted')}
                            className="rounded-xl bg-secondary/10 px-4 py-2 text-xs font-semibold text-secondary transition-all hover:bg-secondary/20 active:scale-95"
                          >
                            Mark Accepted
                          </button>
                          <button
                            onClick={() => updateStatus(app.id, 'Rejected')}
                            className="rounded-xl bg-error/10 px-4 py-2 text-xs font-semibold text-error transition-all hover:bg-error/20 active:scale-95"
                          >
                            Mark Rejected
                          </button>
                        </>
                      )}
                      <Link
                        href={`/university/${uni?.slug ?? '#'}`}
                        className="rounded-xl border border-outline-variant px-4 py-2 text-xs font-semibold text-on-surface-variant transition-all hover:border-primary hover:text-primary"
                      >
                        View university
                      </Link>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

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
