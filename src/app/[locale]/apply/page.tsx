'use client'

import { useMemo, useRef, useState } from 'react'
import { useTranslations } from 'next-intl'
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
  const t = useTranslations('Apply')
  const tUi = useTranslations('Ui.common')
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

  const allUniversities = useMemo(
    () => [...universities].sort((a, b) => a.name.localeCompare(b.name)),
    [],
  )
  const selectedUni = universities.find((u) => u.slug === applyForm.university)
  const programOptions = selectedUni?.programs?.map((p) => p.name) ?? []
  const programDef = selectedUni?.programs?.find((p) => p.name === applyForm.program)
  const requiredDocs = programDef?.requiredDocuments ?? []

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault()
    setProfileError('')
    if (!profileForm.name.trim() || !profileForm.email.trim()) {
      setProfileError(t('profileNameEmailError'))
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

  const handleFileChange = async (files: FileList | null) => {
    if (!files) return
    setApplyError('')
    for (const file of Array.from(files)) {
      if (file.size > 8 * 1024 * 1024) {
        setApplyError(t('fileTooLarge', { name: file.name }))
        continue
      }
      try {
        const formData = new FormData()
        formData.append('file', file)
        const res = await fetch('/api/upload', { method: 'POST', body: formData })
        const data = await res.json()
        if (!res.ok) {
          setApplyError(data.error || t('fileTooLarge', { name: file.name }))
          continue
        }
        if (data.file?.id) {
          addDocument({
            id: data.file.id,
            name: data.file.originalName || file.name,
            type: data.file.mimeType || file.type || 'application/octet-stream',
            size: data.file.size || file.size,
            uploadedAt: data.file.uploadedAt || new Date().toISOString(),
          } as any)
        }
      } catch {
        setApplyError(t('fileTooLarge', { name: file.name }))
      }
    }
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleSubmitApplication = async (e: React.FormEvent) => {
    e.preventDefault()
    setApplyError('')
    setApplySuccess('')
    if (!profile) {
      setApplyError(t('profileRequiredError'))
      return
    }
    if (!applyForm.university || !applyForm.program) {
      setApplyError(t('chooseUniProgramError'))
      return
    }
    if (documents.length === 0) {
      setApplyError(t('documentsRequiredError'))
      return
    }
    const uni = universities.find((u) => u.slug === applyForm.university)
    if (!uni) return
    const programDef2 = uni.programs?.find((p: any) => p.name === applyForm.program) as any
    if (programDef2?.deadline) {
      const d = new Date(programDef2.deadline)
      if (!isNaN(d.getTime()) && d < new Date(new Date().toDateString())) {
        setApplyError('Applications closed for this program (deadline passed).')
        return
      }
    }
    const required = Array.isArray(programDef2?.requiredDocuments) ? programDef2.requiredDocuments : []
    if (required.length > 0) {
      const uploadedNames = documents.map((d: any) => d.name.toLowerCase())
      const missing = required.filter((r: string) => !uploadedNames.some((n: string) => n.includes(r.split(' ')[0].toLowerCase())))
      if (missing.length > 0) {
        setApplyError(`Missing required documents: ${missing.join(', ')}`)
        return
      }
    }
    const documentsPayload = documents.map((d: any) => d.id || d.name)
    const id = addApplication({
      universityId: uni.id,
      universityName: uni.name,
      program: applyForm.program,
      intake: applyForm.intake,
      documents: documentsPayload,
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
          documents: documentsPayload,
          requiredDocuments: programDef2?.requiredDocuments,
        }),
      })
      const data = await res.json()
      if (res.ok) {
        setApplySuccess(t('applicationSuccess', { id: data.id ?? id, name: uni.name }))
      } else {
        setApplySuccess(t('applicationSavedError', { id, error: typeof data.error === 'string' ? data.error : '' }))
      }
    } catch {
      setApplySuccess(t('applicationSavedOffline', { id }))
    }
  }

  const nextStatus = (current: ApplicationStatus): ApplicationStatus | null => {
    const idx = statusOrder.indexOf(current)
    if (current === 'Accepted' || current === 'Rejected') return null
    return statusOrder[idx + 1]
  }

  return (
    <Layout>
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
            {t('heroTitle')}
          </h2>
          <p className="max-w-md text-sm text-white/70 animate-fade-in-up delay-100">
            {t('heroSubtitle')}
          </p>
        </div>
      </section>

      {/* How it works */}
      <section className="px-4 pt-6">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            { icon: 'person_add', title: t('stepCreateProfile'), detail: t('stepCreateProfileDetail') },
            { icon: 'upload_file', title: t('stepUploadDocuments'), detail: t('stepUploadDocumentsDetail') },
            { icon: 'send', title: t('stepApplyUniversities'), detail: t('stepApplyUniversitiesDetail') },
            { icon: 'track_changes', title: t('stepTrackStatus'), detail: t('stepTrackStatusDetail') },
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
          {t('profileTitle')}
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
                  {profile.country || t('countryNotSet')} · {profile.field}{profile.examYear ? ` · ${profile.examYear}` : ''}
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
                {t('edit')}
              </button>
            </div>
          </div>
        ) : profile && editingProfile ? (
          <form onSubmit={handleSaveProfile} className="rounded-2xl border border-outline-variant/20 bg-surface/60 p-5 animate-fade-in-up">
            <p className="mb-4 text-sm text-on-surface-variant">
              {t('profileUpdateHint')}
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface-variant">{t('fullName')}</span>
                <input
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  placeholder={t('namePlaceholder')}
                  className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface-variant">{t('email')}</span>
                <input
                  type="email"
                  value={profileForm.email}
                  onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                  placeholder={t('emailPlaceholder')}
                  className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface-variant">{t('phone')}</span>
                <input
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  placeholder={t('phonePlaceholder')}
                  className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface-variant">{t('homeCountry')}</span>
                <select
                  value={profileForm.country}
                  onChange={(e) => setProfileForm({ ...profileForm, country: e.target.value })}
                  className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                >
                  <option value="">{t('selectCountry')}</option>
                  {countryList.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface-variant">{t('lastSchool')}</span>
                <input
                  value={profileForm.highSchool}
                  onChange={(e) => setProfileForm({ ...profileForm, highSchool: e.target.value })}
                  placeholder={t('schoolPlaceholder')}
                  className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface-variant">{t('examYear')}</span>
                <input
                  value={profileForm.examYear}
                  onChange={(e) => setProfileForm({ ...profileForm, examYear: e.target.value })}
                  placeholder={t('yearPlaceholder')}
                  className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </label>
              <label className="flex flex-col gap-1.5 sm:col-span-2">
                <span className="text-xs font-semibold text-on-surface-variant">{t('fieldOfStudy')}</span>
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
                {t('saveChanges')}
              </button>
              <button
                type="button"
                onClick={() => setEditingProfile(false)}
                className="rounded-xl border border-outline-variant px-6 py-3 text-sm font-semibold text-on-surface-variant transition-all hover:border-primary hover:text-primary"
              >
                {t('cancel')}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleSaveProfile} className="rounded-2xl border border-outline-variant/20 bg-surface/60 p-5 animate-fade-in-up">
            <p className="mb-4 text-sm text-on-surface-variant">
              {t('profileCreateHint')}
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface-variant">{t('fullName')}</span>
                <input
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  placeholder={t('namePlaceholder')}
                  className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface-variant">{t('email')}</span>
                <input
                  type="email"
                  value={profileForm.email}
                  onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                  placeholder={t('emailPlaceholder')}
                  className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface-variant">{t('phone')}</span>
                <input
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  placeholder={t('phonePlaceholder')}
                  className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface-variant">{t('homeCountry')}</span>
                <select
                  value={profileForm.country}
                  onChange={(e) => setProfileForm({ ...profileForm, country: e.target.value })}
                  className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                >
                  <option value="">{t('selectCountry')}</option>
                  {countryList.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface-variant">{t('lastSchool')}</span>
                <input
                  value={profileForm.highSchool}
                  onChange={(e) => setProfileForm({ ...profileForm, highSchool: e.target.value })}
                  placeholder={t('schoolPlaceholder')}
                  className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface-variant">{t('examYear')}</span>
                <input
                  value={profileForm.examYear}
                  onChange={(e) => setProfileForm({ ...profileForm, examYear: e.target.value })}
                  placeholder={t('yearPlaceholder')}
                  className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </label>
              <label className="flex flex-col gap-1.5 sm:col-span-2">
                <span className="text-xs font-semibold text-on-surface-variant">{t('fieldOfStudy')}</span>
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
              {t('saveProfile')}
            </button>
          </form>
        )}
      </section>

      {/* Document vault */}
      <section className="px-4 pt-8">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-lg font-bold text-primary">
            <span className="material-symbols-outlined text-accent">folder_shared</span>
            {t('documentsTitle')}
          </h3>
          <span className="rounded-full bg-surface-variant px-3 py-1 text-xs font-semibold text-on-surface-variant">
            {t('documentCount', { count: documents.length })}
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
          <p className="text-sm font-semibold text-on-surface">{t('uploadOnce')}</p>
          <p className="max-w-xs text-xs text-on-surface-variant">
            {t('uploadTypes')}
          </p>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="mt-2 rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-on-primary transition-all hover:shadow-lg active:scale-95"
          >
            {t('chooseFiles')}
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
                  aria-label={t('removeDoc', { name: doc.name })}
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
          {t('applyTitle')}
        </h3>

        <form onSubmit={handleSubmitApplication} className="rounded-2xl border border-outline-variant/20 bg-surface/60 p-5 animate-fade-in-up">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 sm:col-span-2">
              <span className="text-xs font-semibold text-on-surface-variant">{t('universityRequired')}</span>
              <select
                value={applyForm.university}
                onChange={(e) => setApplyForm({ ...applyForm, university: e.target.value, program: '' })}
                className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
              >
                <option value="">{t('selectUniversity')}</option>
                {allUniversities.map((u) => (
                  <option key={u.slug} value={u.slug}>{u.name} — {u.location.city}, {u.location.country}</option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1.5 sm:col-span-2">
              <span className="text-xs font-semibold text-on-surface-variant">{t('programRequired')}</span>
              <select
                value={applyForm.program}
                onChange={(e) => setApplyForm({ ...applyForm, program: e.target.value })}
                disabled={!applyForm.university}
                className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-50"
              >
                <option value="">{applyForm.university ? t('selectProgram') : t('chooseUniversityFirst')}</option>
                {programOptions.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
                {programOptions.length === 0 && fieldOptions.map((f) => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-on-surface-variant">{tUi('intake')}</span>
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
                {t('submitApplication')}
              </button>
            </div>
          </div>
          {(!profile || documents.length === 0) && (
            <p className="mt-3 flex items-center gap-1.5 rounded-xl bg-surface-variant/60 px-4 py-2.5 text-xs font-medium text-on-surface-variant">
              <span className="material-symbols-outlined text-[16px] text-primary">info</span>
              {!profile ? t('profileRequiredHint') : t('documentRequiredHint')}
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
            {t('applicationsTitle')}
          </h3>
          <span className="rounded-full bg-surface-variant px-3 py-1 text-xs font-semibold text-on-surface-variant">
            {t('applicationCount', { count: applications.length })}
          </span>
        </div>

        {applications.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl bg-surface-container-low px-6 py-14 text-center">
            <span className="material-symbols-outlined text-5xl text-on-surface-variant/30">inbox</span>
            <p className="text-base font-semibold text-on-surface">{t('noApplications')}</p>
            <p className="max-w-xs text-sm text-on-surface-variant">
              {t('noApplicationsHint')}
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
                        {t('appDetails', { program: app.program, intake: app.intake, count: app.documents.length })}
                      </p>
                      <p className="mt-0.5 text-[11px] text-on-surface-variant/70">
                        {t('submittedInfo', { submitted: formatDate(app.submittedAt), updated: formatDate(app.updatedAt), id: app.id })}
                      </p>
                    </div>
                    <button
                      onClick={() => removeApplication(app.id)}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-on-surface-variant transition-all hover:bg-error-container hover:text-error"
                      aria-label={t('removeApplication')}
                    >
                      <span className="material-symbols-outlined text-[18px]">delete</span>
                    </button>
                  </div>

                  {/* Status tracker */}
                  <div className="px-5 py-4">
                    <div className="mb-2 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-on-surface-variant">
                      <span>{t('status')}</span>
                      {app.status === 'Accepted' && <span className="text-secondary">{t('offerReceived')}</span>}
                      {app.status === 'Rejected' && <span className="text-error">{t('notOffered')}</span>}
                      {next && <span>{t('nextStep', { step: next })}</span>}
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
                          {t('advanceTo', { step: next })}
                        </button>
                      )}
                      {app.status !== 'Accepted' && app.status !== 'Rejected' && (
                        <>
                          <button
                            onClick={() => updateStatus(app.id, 'Accepted')}
                            className="rounded-xl bg-secondary/10 px-4 py-2 text-xs font-semibold text-secondary transition-all hover:bg-secondary/20 active:scale-95"
                          >
                            {t('markAccepted')}
                          </button>
                          <button
                            onClick={() => updateStatus(app.id, 'Rejected')}
                            className="rounded-xl bg-error/10 px-4 py-2 text-xs font-semibold text-error transition-all hover:bg-error/20 active:scale-95"
                          >
                            {t('markRejected')}
                          </button>
                        </>
                      )}
                      <Link
                        href={`/university/${uni?.slug ?? '#'}`}
                        className="rounded-xl border border-outline-variant px-4 py-2 text-xs font-semibold text-on-surface-variant transition-all hover:border-primary hover:text-primary"
                      >
                        {t('viewUniversity')}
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
        className="fixed bottom-24 right-6 z-40 md:hidden flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#006d37] to-[#00945a] text-white shadow-lg transition-all duration-300 hover:scale-110 hover:shadow-xl active:scale-90"
        aria-label={t('scrollToTop')}
      >
        <span className="material-symbols-outlined text-[24px]">keyboard_arrow_up</span>
      </button>
    </Layout>
  )
}
