'use client'

import { useCallback, useState, useSyncExternalStore } from 'react'

export type NotificationPermissionState = 'default' | 'granted' | 'denied' | 'unsupported'

function getPermission(): NotificationPermissionState {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported'
  return Notification.permission
}

const PERMISSION_EVENT = 'eastlink:permission-change'

function subscribePermission(callback: () => void) {
  window.addEventListener(PERMISSION_EVENT, callback)
  return () => window.removeEventListener(PERMISSION_EVENT, callback)
}

export function usePush() {
  const permission = useSyncExternalStore(
    subscribePermission,
    getPermission,
    () => 'unsupported' as NotificationPermissionState,
  )
  const [subscribed, setSubscribed] = useState(false)

  const requestPermission = useCallback(async (): Promise<NotificationPermissionState> => {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported'
    let next: NotificationPermissionState
    try {
      next = await Notification.requestPermission()
    } catch {
      next = Notification.permission as NotificationPermissionState
    }
    window.dispatchEvent(new Event(PERMISSION_EVENT))

    if (next === 'granted') {
      try {
        const reg = await navigator.serviceWorker?.getRegistration()
        if (reg && 'pushManager' in reg) {
          const sub = await reg.pushManager.subscribe({ userVisibleOnly: true })
          setSubscribed(Boolean(sub))
          return next
        }
      } catch {
        // Subscription requires a VAPID key from a push server — device is still push-ready.
      }
      setSubscribed(false)
    } else {
      setSubscribed(false)
    }
    return next
  }, [])

  const sendTest = useCallback(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return
    if (Notification.permission !== 'granted') return
    try {
      const n = new Notification('EastLink', {
        body: 'Test notification — your notifications are working.',
        icon: '/icon.png',
        badge: '/icon.png',
      })
      n.onclick = () => window.focus()
    } catch {
      // Some browsers require a service worker to show notifications.
    }
  }, [])

  return { permission, subscribed, requestPermission, sendTest }
}
