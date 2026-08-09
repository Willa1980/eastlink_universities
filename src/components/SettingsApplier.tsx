'use client'

import { useEffect, useRef } from 'react'
import { applySettingsToDom, useAppSettings } from '@/lib/useAppSettings'
import { useOffline } from '@/lib/useOffline'

export default function SettingsApplier() {
  const { state } = useAppSettings()
  const offline = useOffline()
  const firstApply = useRef(true)

  useEffect(() => {
    if (firstApply.current) {
      firstApply.current = false
      return
    }
    applySettingsToDom(state)
  }, [state])

  useEffect(() => {
    if (process.env.NODE_ENV === 'production' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // Service worker registration failed — app still works online.
      })
    }
  }, [])

  useEffect(() => {
    document.documentElement.dataset.online = String(!offline)
  }, [offline])

  return null
}
