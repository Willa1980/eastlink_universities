'use client'

import { useEffect, useMemo, useState } from 'react'
import { useSession } from 'next-auth/react'
import Layout from '@/components/Layout'
import { universities } from '@/data/universities'

type AppStatus = 'submitted' | 'under_review' | 'shortlisted' | 'interview_required' | 'accepted' | 'rejected' | 'waitlisted' | 'withdrawn'

interface App {
  id: string
  name: string
  email: string
  phone: string
  country: string
  university: string
  universityId?: string
  program: string
  intake: string
  status: AppStatus
  documents?: string[]
  comments?: Array<{ id: string; authorName: string; authorRole: string; message: string; createdAt: string }>
  createdAt: string
  updatedAt: string
}

const STATUSES: AppStatus[] = ['submitted', 'under_review', 'shortlisted', 'interview_required', 'accepted', 'rejected', 'waitlisted', 'withdrawn']
const INTAKES = ['January', 'May', 'September', 'Rolling']
const LEVELS = ['Undergraduate', 'Postgraduate', 'Diploma', 'Certificate']
const DOC_OPTIONS = ['ID/Passport', 'Academic transcripts', 'High school certificate', 'Degree certificate', 'English test (IELTS/TOEFL)', 'Recommendation letter', 'Medical report', 'Application form']

export default function UniversityAdminContent() {
  const { data: session } = useSession()
  const uniId = (session?.user as { universityId?: string } | undefined)?.universityId
  const uni = universities.find((u) => u.id === uniId)
  const [tab, setTab] = useState<'applications' | 'programs'>('applications')
  const [apps, setApps] = useState<App[]>([])
  const [loading, setLoading] = useState(true)
  const [comment, setComment] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState<string | null>(null)
  const [programs, setPrograms] = useState<any[]>([])
  const [progForm, setProgForm] = useState<any>({ name: '', tuition: '', duration: '', level: 'Undergraduate', intake: [], deadline: '', applicationFee: '', requiredDocuments: [], description: '' })
  const [progSaving, setProgSaving] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/university-admin/applications', { cache: 'no-store' })
      const data = await res.json()
      setApps(Array.isArray(data.applications) ? data.applications : [])
    } catch {
      setApps([])
    } finally {
      setLoading(false)
    }
  }

  const loadPrograms = async () => {
    try {
      const res = await fetch('/api/university-admin/programs', { cache: 'no-store' })
      const data = await res.json()
      setPrograms(Array.isArray(data.universities?.[0]?.programs) ? data.universities[0].programs : (Array.isArray(data.programs) ? data.programs : []))
    } catch {
      setPrograms([])
    }
  }

  useEffect(() => {
    load()
    loadPrograms()
  }, [])

  const filtered = useMemo(() => apps.filter((a) => !uniId || a.universityId === uniId), [apps, uniId])

  const saveProgram = async () => {
    if (!uniId || !progForm.name.trim()) return
    setProgSaving(true)
    try {
      await fetch('/api/university-admin/programs', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ universityId: uniId, program: progForm }),
      })
      setProgForm({ name: '', tuition: '', duration: '', level: 'Undergraduate', intake: [], deadline: '', applicationFee: '', requiredDocuments: [], description: '' })
      await loadPrograms()
    } finally {
      setProgSaving(false)
    }
  }

  const deleteProgram = async (name: string) => {
    if (!uniId) return
    await fetch(`/api/university-admin/programs?universityId=${encodeURIComponent(uniId)}&name=${encodeURIComponent(name)}`, { method: 'DELETE' })
    await loadPrograms()
  }

  const toggleIntake = (v: string) => {
    setProgForm((f: any) => ({ ...f, intake: f.intake.includes(v) ? f.intake.filter((x: string) => x !== v) : [...f.intake, v] }))
  }

  const toggleDoc = (v: string) => {
    setProgForm((f: any) => ({ ...f, requiredDocuments: f.requiredDocuments.includes(v) ? f.requiredDocuments.filter((x: string) => x !== v) : [...f.requiredDocuments, v] }))
  }

  const updateStatus = async (id: string, status: AppStatus) => {
    setSaving(id)
    try {
      await fetch(`/api/university-admin/applications/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      await load()
    } finally {
      setSaving(null)
    }
  }

  const addComment = async (id: string) => {
    const message = (comment[id] || '').trim()
    if (!message) return
    setSaving(id)
    try {
      await fetch(`/api/university-admin/applications/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ comment: { message } }),
      })
      setComment((c) => ({ ...c, [id]: '' }))
      await load()
    } finally {
      setSaving(null)
    }
  }

  return (
    <Layout>
      <section className="px-container-margin py-stack-lg">
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-primary sm:text-3xl">University Portal</h1>
            <p className="text-sm text-on-surface-variant">{uni?.name ?? 'Your institution'}</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setTab('applications')} className={`rounded-full px-4 py-2 text-sm font-semibold ${tab==='applications' ? 'bg-primary text-on-primary' : 'border border-outline-variant/60'}`}>Applications</button>
            <button onClick={() => setTab('programs')} className={`rounded-full px-4 py-2 text-sm font-semibold ${tab==='programs' ? 'bg-primary text-on-primary' : 'border border-outline-variant/60'}`}>Programs</button>
            <button onClick={load} className="rounded-full border border-outline-variant/60 px-4 py-2 text-sm font-semibold">Refresh</button>
          </div>
        </div>

        {tab === 'programs' && (
          <div className="flex flex-col gap-4">
            <article className="rounded-2xl border border-outline-variant/40 bg-surface p-5 shadow-sm">
              <h2 className="text-lg font-bold">Add / update program</h2>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input value={progForm.name} onChange={(e) => setProgForm({ ...progForm, name: e.target.value })} placeholder="Program name" className="rounded-xl border border-outline-variant/60 px-3 py-2 text-sm" />
                <input value={progForm.tuition} onChange={(e) => setProgForm({ ...progForm, tuition: e.target.value })} placeholder="Tuition (e.g. KES 150,000/yr)" className="rounded-xl border border-outline-variant/60 px-3 py-2 text-sm" />
                <input value={progForm.duration} onChange={(e) => setProgForm({ ...progForm, duration: e.target.value })} placeholder="Duration (e.g. 4 years)" className="rounded-xl border border-outline-variant/60 px-3 py-2 text-sm" />
                <input value={progForm.applicationFee} onChange={(e) => setProgForm({ ...progForm, applicationFee: e.target.value })} placeholder="Application fee" className="rounded-xl border border-outline-variant/60 px-3 py-2 text-sm" />
                <input value={progForm.deadline} onChange={(e) => setProgForm({ ...progForm, deadline: e.target.value })} placeholder="Deadline (YYYY-MM-DD)" className="rounded-xl border border-outline-variant/60 px-3 py-2 text-sm" />
                <select value={progForm.level} onChange={(e) => setProgForm({ ...progForm, level: e.target.value })} className="rounded-xl border border-outline-variant/60 px-3 py-2 text-sm">
                  {LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
              <div className="mt-3">
                <p className="text-xs font-semibold text-on-surface-variant">Intakes</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {INTAKES.map((i) => (
                    <button key={i} onClick={() => toggleIntake(i)} className={`rounded-full px-3 py-1 text-xs ${progForm.intake.includes(i) ? 'bg-primary text-on-primary' : 'border border-outline-variant/60'}`}>{i}</button>
                  ))}
                </div>
              </div>
              <div className="mt-3">
                <p className="text-xs font-semibold text-on-surface-variant">Required documents</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {DOC_OPTIONS.map((d) => (
                    <button key={d} onClick={() => toggleDoc(d)} className={`rounded-full px-3 py-1 text-xs ${progForm.requiredDocuments.includes(d) ? 'bg-primary text-on-primary' : 'border border-outline-variant/60'}`}>{d}</button>
                  ))}
                </div>
              </div>
              <button onClick={saveProgram} disabled={progSaving || !progForm.name.trim()} className="mt-4 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-on-primary disabled:opacity-50">Save program</button>
            </article>

            <div className="flex flex-col gap-3">
              {programs.map((p) => (
                <article key={p.name} className="rounded-2xl border border-outline-variant/40 bg-surface p-5 shadow-sm">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <h3 className="text-lg font-bold text-on-surface">{p.name}</h3>
                      <p className="text-sm text-on-surface-variant">{p.tuition} {p.duration ? `• ${p.duration}` : ''} {p.level ? `• ${p.level}` : ''}</p>
                      <p className="text-xs text-on-surface-variant">Intakes: {(p.intake||[]).join(', ') || '—'} • Deadline: {p.deadline || '—'} • Fee: {p.applicationFee || '—'}</p>
                      {(p.requiredDocuments||[]).length > 0 && <p className="text-xs text-on-surface-variant">Docs: {(p.requiredDocuments||[]).join(', ')}</p>}
                    </div>
                    <button onClick={() => deleteProgram(p.name)} className="rounded-full border border-outline-variant/60 px-3 py-1 text-xs">Remove</button>
                  </div>
                </article>
              ))}
              {programs.length === 0 && <div className="rounded-2xl border border-outline-variant/40 bg-surface p-6 text-sm text-on-surface-variant">No programs added yet.</div>}
            </div>
          </div>
        )}

        {tab === 'applications' && (
          <>
            <div className="mb-4 text-sm text-on-surface-variant">{filtered.length} applications</div>
            {loading ? (
              <div className="rounded-2xl border border-outline-variant/40 bg-surface p-6 text-sm text-on-surface-variant">Loading...</div>
            ) : filtered.length === 0 ? (
              <div className="rounded-2xl border border-outline-variant/40 bg-surface p-6 text-sm text-on-surface-variant">No applications for this institution yet.</div>
            ) : (
              <div className="flex flex-col gap-4">
                {filtered.map((app) => (
                  <article key={app.id} className="rounded-2xl border border-outline-variant/40 bg-surface p-5 shadow-sm">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <h2 className="text-lg font-bold text-on-surface">{app.name}</h2>
                        <p className="text-sm text-on-surface-variant">{app.email}{app.phone ? ` • ${app.phone}` : ''}{app.country ? ` • ${app.country}` : ''}</p>
                        <p className="mt-1 text-sm text-on-surface-variant">{app.program} • Intake {app.intake || '—'} • Applied {new Date(app.createdAt).toLocaleDateString()}</p>
                      </div>
                      <select
                        value={app.status}
                        disabled={saving === app.id}
                        onChange={(e) => updateStatus(app.id, e.target.value as AppStatus)}
                        className="rounded-full border border-outline-variant/60 bg-transparent px-3 py-1.5 text-sm font-semibold capitalize"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>{s.replace('_', ' ')}</option>
                        ))}
                      </select>
                    </div>

                    {app.documents && app.documents.length > 0 && (
                      <div className="mt-4">
                        <p className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">Documents</p>
                        <ul className="mt-2 flex flex-wrap gap-2">
                          {app.documents.map((d) => (
                            <li key={d}>
                              <a href={`/api/upload/${d}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-full border border-outline-variant/60 px-3 py-1 text-xs text-primary transition hover:bg-primary/10">
                                <span className="material-symbols-outlined text-[14px]">download</span>
                                {d}
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="mt-4">
                      <p className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">Timeline & Comments</p>
                      <div className="mt-2 flex flex-col gap-2">
                        {(app.comments ?? []).map((c) => (
                          <div key={c.id} className="rounded-xl bg-surface-container-low p-3">
                            <div className="flex items-center justify-between text-xs text-on-surface-variant">
                              <span className="font-semibold text-on-surface">{c.authorName} • {c.authorRole.replace('_', ' ')}</span>
                              <span>{new Date(c.createdAt).toLocaleString()}</span>
                            </div>
                            <p className="mt-1 text-sm text-on-surface">{c.message}</p>
                          </div>
                        ))}
                      </div>
                      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                        <input
                          value={comment[app.id] || ''}
                          onChange={(e) => setComment((c) => ({ ...c, [app.id]: e.target.value }))}
                          placeholder="Add a review comment"
                          className="w-full rounded-xl border border-outline-variant/60 bg-transparent px-3 py-2 text-sm"
                        />
                        <button
                          onClick={() => addComment(app.id)}
                          disabled={saving === app.id || !(comment[app.id] || '').trim()}
                          className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-on-primary disabled:opacity-50"
                        >
                          Post comment
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </section>
    </Layout>
  )
}
