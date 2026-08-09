'use client'

import { useCallback, useSyncExternalStore } from 'react'
import { scopedStorageKey, scheduleServerSave } from './session'

const BASE_KEY = 'eastlink:saved-scholarships'

let cachedRaw: string | null = null
let cachedValue: string[] = []

function getSnapshot(): string[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(scopedStorageKey(BASE_KEY))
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

function getServerSnapshot(): string[] {
  return EMPTY
}

export function useSavedScholarships() {
  const saved = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

  const toggle = useCallback(
    (id: string) => {
      const next = saved.includes(id) ? saved.filter((x) => x !== id) : [...saved, id]
      try {
        window.localStorage.setItem(scopedStorageKey(BASE_KEY), JSON.stringify(next))
        window.dispatchEvent(new Event('storage'))
        scheduleServerSave()
      } catch {
        // storage unavailable (private mode etc.) — state still works for the session
      }
    },
    [saved],
  )

  const isSaved = useCallback((id: string) => saved.includes(id), [saved])

  return { saved, isSaved, toggle }
}
