'use client'

import { useCallback, useSyncExternalStore } from 'react'
import { scopedStorageKey } from './session'

const BASE_KEY = 'eastlink:deadline-reminders'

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

function getServerSnapshot() {
  return EMPTY
}

export function useDeadlineReminders() {
  const reminders = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

  const toggle = useCallback(
    (id: string) => {
      const next = reminders.includes(id) ? reminders.filter((x) => x !== id) : [...reminders, id]
      try {
        window.localStorage.setItem(scopedStorageKey(BASE_KEY), JSON.stringify(next))
        window.dispatchEvent(new Event('storage'))
      } catch {
        // storage unavailable
      }
    },
    [reminders],
  )

  const isReminded = useCallback((id: string) => reminders.includes(id), [reminders])

  return { reminders, isReminded, toggle }
}
