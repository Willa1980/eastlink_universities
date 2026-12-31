'use client'

import { useCallback, useSyncExternalStore } from 'react'

export type ThemeMode = 'light' | 'dark' | 'system'
export type TextSize = 'sm' | 'md' | 'lg'

export interface AppSettings {
  theme: ThemeMode
  textSize: TextSize
  reducedMotion: boolean
  highContrast: boolean
  notificationsEnabled: boolean
  locationEnabled: boolean
}

const STORAGE_KEY = 'eastlink:settings'

export const DEFAULTS: AppSettings = {
  theme: 'system',
  textSize: 'sm',
  reducedMotion: false,
  highContrast: false,
  notificationsEnabled: false,
  locationEnabled: false,
}

let cachedRaw: string | null = null
let cachedValue: AppSettings = DEFAULTS
let storeSubscribed = false

function systemPrefersDark(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches
}

export function isDarkTheme(s: AppSettings): boolean {
  return s.theme === 'dark' || (s.theme === 'system' && systemPrefersDark())
}

export function applySettingsToDom(s: AppSettings) {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  root.classList.toggle('dark', isDarkTheme(s))
  if (s.textSize === 'lg') root.setAttribute('data-text-scale', 'lg')
  else if (s.textSize === 'md') root.setAttribute('data-text-scale', 'md')
  else root.removeAttribute('data-text-scale')
  root.classList.toggle('high-contrast', s.highContrast)
  root.classList.toggle('reduce-motion', s.reducedMotion)
}

function readSettings(): AppSettings {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw !== cachedRaw) {
      cachedRaw = raw
      cachedValue = raw ? { ...DEFAULTS, ...(JSON.parse(raw) as Partial<AppSettings>) } : { ...DEFAULTS }
    }
    return cachedValue
  } catch {
    return DEFAULTS
  }
}

function getSnapshot(): AppSettings {
  if (!storeSubscribed) return DEFAULTS
  return readSettings()
}

function subscribe(callback: () => void) {
  storeSubscribed = true
  window.addEventListener('storage', callback)
  return () => window.removeEventListener('storage', callback)
}

function getServerSnapshot(): AppSettings {
  return DEFAULTS
}

function persist(next: AppSettings) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    window.dispatchEvent(new Event('storage'))
  } catch {
    // storage unavailable — settings still work for the session
  }
}

export function useAppSettings() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  const hydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  )

  const update = useCallback((patch: Partial<AppSettings>) => {
    const next = { ...readSettings(), ...patch }
    persist(next)
    applySettingsToDom(next)
  }, [])

  const reset = useCallback(() => {
    persist({ ...DEFAULTS })
    applySettingsToDom({ ...DEFAULTS })
  }, [])

  return { state, dark: hydrated && isDarkTheme(state), update, reset }
}
