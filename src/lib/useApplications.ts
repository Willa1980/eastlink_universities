'use client'

import { useCallback, useSyncExternalStore } from 'react'
import { scopedStorageKey, scheduleServerSave } from './session'

export type ApplicationStatus = 'Submitted' | 'Under Review' | 'Interview Required' | 'Accepted' | 'Rejected'

export interface StudentProfile {
  name: string
  email: string
  phone: string
  country: string
  highSchool: string
  examYear: string
  field: string
}

export interface DocumentFile {
  id: string
  name: string
  type: string
  size: number
  uploadedAt: string
}

export interface UniversityApplication {
  id: string
  universityId: string
  universityName: string
  program: string
  intake: string
  status: ApplicationStatus
  submittedAt: string
  updatedAt: string
  documents: string[]
}

export type VisaStage = 'Not Started' | 'Documents Ready' | 'Application Submitted' | 'Processing' | 'Visa Approved' | 'Visa Rejected'

export interface VisaStatus {
  country: string
  stage: VisaStage
  updatedAt: string
}

export interface ApplicationsState {
  profile: StudentProfile | null
  documents: DocumentFile[]
  applications: UniversityApplication[]
  visaStatus: VisaStatus | null
}

const BASE_KEY = 'eastlink:applications'

const EMPTY: ApplicationsState = {
  profile: null,
  documents: [],
  applications: [],
  visaStatus: null,
}

let cachedRaw: string | null = null
let cachedValue: ApplicationsState = EMPTY

function getSnapshot(): ApplicationsState {
  if (typeof window === 'undefined') return EMPTY
  try {
    const raw = window.localStorage.getItem(scopedStorageKey(BASE_KEY))
    if (raw !== cachedRaw) {
      cachedRaw = raw
      cachedValue = raw
        ? { ...EMPTY, ...(JSON.parse(raw) as ApplicationsState) }
        : { ...EMPTY, applications: [] }
    }
    return cachedValue
  } catch {
    return EMPTY
  }
}

function subscribe(callback: () => void) {
  window.addEventListener('storage', callback)
  return () => window.removeEventListener('storage', callback)
}

function getServerSnapshot(): ApplicationsState {
  return EMPTY
}

function persist(next: ApplicationsState) {
  try {
    window.localStorage.setItem(scopedStorageKey(BASE_KEY), JSON.stringify(next))
    window.dispatchEvent(new Event('storage'))
    scheduleServerSave()
  } catch {
    // storage unavailable — state still works for the session
  }
}

function makeId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

export function useApplications() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

  const saveProfile = useCallback((profile: StudentProfile) => {
    persist({ ...getSnapshot(), profile })
  }, [])

  const updateProfile = useCallback((patch: Partial<StudentProfile>) => {
    const current = getSnapshot()
    persist({ ...current, profile: current.profile ? { ...current.profile, ...patch } : null })
  }, [])

  const addDocument = useCallback((file: Omit<DocumentFile, 'id' | 'uploadedAt'>) => {
    const current = getSnapshot()
    persist({
      ...current,
      documents: [...current.documents, { ...file, id: makeId('DOC'), uploadedAt: new Date().toISOString() }],
    })
  }, [])

  const removeDocument = useCallback((id: string) => {
    const current = getSnapshot()
    persist({
      ...current,
      documents: current.documents.filter((d) => d.id !== id),
      applications: current.applications.map((a) => ({
        ...a,
        documents: a.documents.filter((docId) => docId !== id),
      })),
    })
  }, [])

  const addApplication = useCallback(
    (input: { universityId: string; universityName: string; program: string; intake: string; documents: string[] }) => {
      const current = getSnapshot()
      const now = new Date().toISOString()
      const app: UniversityApplication = {
        id: makeId('APP'),
        ...input,
        status: 'Submitted',
        submittedAt: now,
        updatedAt: now,
      }
      persist({ ...current, applications: [app, ...current.applications] })
      return app.id
    },
    [],
  )

  const updateStatus = useCallback((id: string, status: ApplicationStatus) => {
    const current = getSnapshot()
    persist({
      ...current,
      applications: current.applications.map((a) =>
        a.id === id ? { ...a, status, updatedAt: new Date().toISOString() } : a,
      ),
    })
  }, [])

  const removeApplication = useCallback((id: string) => {
    const current = getSnapshot()
    persist({ ...current, applications: current.applications.filter((a) => a.id !== id) })
  }, [])

  const setVisaStatus = useCallback((visa: VisaStatus) => {
    const current = getSnapshot()
    persist({ ...current, visaStatus: { ...visa, updatedAt: new Date().toISOString() } })
  }, [])

  const updateVisaStage = useCallback((stage: VisaStage) => {
    const current = getSnapshot()
    if (!current.visaStatus) return
    persist({ ...current, visaStatus: { ...current.visaStatus, stage, updatedAt: new Date().toISOString() } })
  }, [])

  const clearVisaStatus = useCallback(() => {
    const current = getSnapshot()
    persist({ ...current, visaStatus: null })
  }, [])

  return {
    state,
    saveProfile,
    addDocument,
    removeDocument,
    addApplication,
    updateStatus,
    removeApplication,
    setVisaStatus,
    updateVisaStage,
    clearVisaStatus,
  }
}

export const statusMeta: Record<ApplicationStatus, { icon: string; tone: string; chip: string }> = {
  Submitted: {
    icon: 'schedule_send',
    tone: 'text-primary-container',
    chip: 'bg-primary/10 text-primary',
  },
  'Under Review': {
    icon: 'search',
    tone: 'text-primary-container',
    chip: 'bg-accent/15 text-primary',
  },
  'Interview Required': {
    icon: 'record_voice_over',
    tone: 'text-on-secondary-fixed',
    chip: 'bg-secondary-container text-on-secondary-fixed',
  },
  Accepted: {
    icon: 'check_circle',
    tone: 'text-secondary',
    chip: 'bg-secondary/10 text-secondary',
  },
  Rejected: {
    icon: 'cancel',
    tone: 'text-error',
    chip: 'bg-error/10 text-error',
  },
}

export const statusOrder: ApplicationStatus[] = ['Submitted', 'Under Review', 'Interview Required', 'Accepted', 'Rejected']

export const visaStages: VisaStage[] = ['Not Started', 'Documents Ready', 'Application Submitted', 'Processing', 'Visa Approved', 'Visa Rejected']

export const visaStageMeta: Record<VisaStage, { icon: string; tone: string; chip: string }> = {
  'Not Started': {
    icon: 'event_note',
    tone: 'text-on-surface-variant',
    chip: 'bg-outline-variant/40 text-on-surface-variant',
  },
  'Documents Ready': {
    icon: 'folder_checked',
    tone: 'text-primary-container',
    chip: 'bg-primary/10 text-primary',
  },
  'Application Submitted': {
    icon: 'send',
    tone: 'text-primary-container',
    chip: 'bg-accent/15 text-primary',
  },
  Processing: {
    icon: 'hourglass_top',
    tone: 'text-on-secondary-fixed',
    chip: 'bg-secondary-container text-on-secondary-fixed',
  },
  'Visa Approved': {
    icon: 'verified',
    tone: 'text-secondary',
    chip: 'bg-secondary/10 text-secondary',
  },
  'Visa Rejected': {
    icon: 'cancel',
    tone: 'text-error',
    chip: 'bg-error/10 text-error',
  },
}
