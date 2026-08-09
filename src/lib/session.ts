'use client'

export interface SessionUser {
  id: string
  name: string
  email: string
  role: 'student' | 'admin'
}

export interface SyncData {
  applications?: unknown
  savedUniversities?: string[]
  savedScholarships?: string[]
  studentId?: unknown
}

const DATA_KEYS = {
  applications: 'eastlink:applications',
  savedUniversities: 'eastlink:saved',
  savedScholarships: 'eastlink:saved-scholarships',
  studentId: 'eastlink:studentId',
} as const

let sessionUserId: string | null = null
let initialized = false

function scoped(base: string, uid?: string | null): string {
  const id = uid === undefined ? sessionUserId : uid
  return id ? `${base}:${id}` : base
}

export function scopedStorageKey(base: string): string {
  return scoped(base)
}

export function getSessionUserId(): string | null {
  return sessionUserId
}

function readLocal<T>(base: string, fallback: T, uid?: string | null): T {
  if (typeof window === 'undefined') return fallback
  try {
    const raw = window.localStorage.getItem(scoped(base, uid))
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function writeLocal(base: string, value: unknown, uid?: string | null) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(scoped(base, uid), JSON.stringify(value))
  } catch {
    // storage unavailable (private mode etc.) — session state still works in memory
  }
}

function removeLocal(base: string, uid?: string | null) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.removeItem(scoped(base, uid))
  } catch {
    // ignore
  }
}

function notifyStores() {
  window.dispatchEvent(new Event('storage'))
}

function hasApplicationsData(v: unknown): boolean {
  if (!v || typeof v !== 'object') return false
  const o = v as Record<string, unknown>
  return (
    !!o.profile ||
    (Array.isArray(o.applications) && o.applications.length > 0) ||
    (Array.isArray(o.documents) && o.documents.length > 0) ||
    !!o.visaStatus
  )
}

function hasData(d: SyncData): boolean {
  return (
    hasApplicationsData(d.applications) ||
    (d.savedUniversities?.length ?? 0) > 0 ||
    (d.savedScholarships?.length ?? 0) > 0 ||
    !!d.studentId
  )
}

function collectLocalData(uid: string): SyncData {
  return {
    applications: readLocal(DATA_KEYS.applications, undefined, uid),
    savedUniversities: readLocal(DATA_KEYS.savedUniversities, undefined, uid),
    savedScholarships: readLocal(DATA_KEYS.savedScholarships, undefined, uid),
    studentId: readLocal(DATA_KEYS.studentId, undefined, uid),
  }
}

function collectAnonData(): SyncData {
  return {
    applications: readLocal(DATA_KEYS.applications, undefined, null),
    savedUniversities: readLocal(DATA_KEYS.savedUniversities, undefined, null),
    savedScholarships: readLocal(DATA_KEYS.savedScholarships, undefined, null),
    studentId: readLocal(DATA_KEYS.studentId, undefined, null),
  }
}

function merge(server: SyncData, local: SyncData): SyncData {
  const applications = hasApplicationsData(server.applications)
    ? server.applications
    : hasApplicationsData(local.applications)
      ? local.applications
      : server.applications ?? local.applications

  const pickArr = (a: string[] | undefined, b: string[] | undefined): string[] | undefined => {
    if (a && a.length > 0) return a
    if (b && b.length > 0) return b
    return a ?? b
  }

  return {
    applications,
    savedUniversities: pickArr(server.savedUniversities, local.savedUniversities),
    savedScholarships: pickArr(server.savedScholarships, local.savedScholarships),
    studentId: server.studentId ?? local.studentId,
  }
}

function writeScoped(uid: string, data: SyncData) {
  if (data.applications !== undefined) writeLocal(DATA_KEYS.applications, data.applications, uid)
  else removeLocal(DATA_KEYS.applications, uid)
  if (data.savedUniversities !== undefined) writeLocal(DATA_KEYS.savedUniversities, data.savedUniversities, uid)
  else removeLocal(DATA_KEYS.savedUniversities, uid)
  if (data.savedScholarships !== undefined) writeLocal(DATA_KEYS.savedScholarships, data.savedScholarships, uid)
  else removeLocal(DATA_KEYS.savedScholarships, uid)
  if (data.studentId !== undefined) writeLocal(DATA_KEYS.studentId, data.studentId, uid)
  else removeLocal(DATA_KEYS.studentId, uid)
}

async function fetchMe(): Promise<SessionUser | null> {
  try {
    const res = await fetch('/api/auth/me', { credentials: 'same-origin', cache: 'no-store' })
    if (!res.ok) return null
    const data = (await res.json()) as { user?: SessionUser | null }
    return data.user ?? null
  } catch {
    return null
  }
}

async function pushData(uid: string) {
  const data = collectLocalData(uid)
  try {
    await fetch('/api/sync', {
      method: 'PUT',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
  } catch {
    // offline — will retry on the next change
  }
}

async function applyUser(user: SessionUser | null) {
  sessionUserId = user?.id ?? null
  if (user) {
    let server: SyncData = {}
    try {
      const res = await fetch('/api/sync', { credentials: 'same-origin', cache: 'no-store' })
      if (res.ok) server = (await res.json()) as SyncData
    } catch {
      server = {}
    }
    const merged = merge(server, collectAnonData())
    writeScoped(user.id, merged)
    if (hasData(merged)) await pushData(user.id)
  }
  notifyStores()
}

export async function initSession(): Promise<void> {
  if (initialized) return
  initialized = true
  const user = await fetchMe()
  await applyUser(user)
}

export async function setSessionUser(user: SessionUser | null): Promise<void> {
  await applyUser(user)
}

let saveTimer: ReturnType<typeof setTimeout> | null = null

export function scheduleServerSave() {
  const uid = sessionUserId
  if (!uid || typeof window === 'undefined') return
  if (saveTimer) clearTimeout(saveTimer)
  saveTimer = setTimeout(() => {
    saveTimer = null
    void pushData(uid)
  }, 800)
}
