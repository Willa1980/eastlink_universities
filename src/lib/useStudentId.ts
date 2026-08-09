'use client'

import { useCallback, useSyncExternalStore } from 'react'
import { scopedStorageKey, scheduleServerSave } from './session'

export interface StudentId {
  reference: string
  memberNumber: string
  issuedAt: string
  qrPayload: string
}

const BASE_KEY = 'eastlink:studentId'

const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

function generateReference() {
  const year = new Date().getFullYear()
  const rand = (n: number) =>
    Array.from({ length: n }, () => CHARS[Math.floor(Math.random() * CHARS.length)]).join('')
  const memberNumber = `1024-${rand(4)}-${rand(4)}`
  return {
    reference: `EL-${year}-${rand(5)}`,
    memberNumber,
    issuedAt: new Date().toISOString(),
    qrPayload: `EASTLINK-STUDENT:EL-${year}-${rand(5)}`,
  }
}

let cachedRaw: string | null = null
let cachedValue: StudentId | null = null

function getSnapshot(): StudentId | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(scopedStorageKey(BASE_KEY))
    if (raw !== cachedRaw) {
      cachedRaw = raw
      cachedValue = raw ? (JSON.parse(raw) as StudentId) : null
    }
    return cachedValue
  } catch {
    return null
  }
}

function subscribe(callback: () => void) {
  window.addEventListener('storage', callback)
  return () => window.removeEventListener('storage', callback)
}

function getServerSnapshot(): StudentId | null {
  return null
}

function persist(id: StudentId) {
  try {
    window.localStorage.setItem(scopedStorageKey(BASE_KEY), JSON.stringify(id))
    window.dispatchEvent(new Event('storage'))
    scheduleServerSave()
  } catch {
    // storage unavailable — state still works for the session
  }
}

export function useStudentId() {
  const id = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

  const ensureId = useCallback((): StudentId => {
    const current = getSnapshot()
    if (current) return current
    const next = generateReference()
    persist(next)
    return next
  }, [])

  const refreshId = useCallback((): StudentId => {
    const next = generateReference()
    persist(next)
    return next
  }, [])

  return { id, ensureId, refreshId }
}
