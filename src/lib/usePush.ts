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

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const rawData = window.atob(base64)
  const output = new Uint8Array(new ArrayBuffer(rawData.length))
  for (let i = 0; i < rawData.length; i++) {
    output[i] = rawData.charCodeAt(i)
  }
  return output
}

async function getVapidPublicKey(): Promise<string | null> {
  const envKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
  if (envKey) return envKey
  try {
    const res = await fetch('/api/push/vapid', { cache: 'no-store' })
    if (!res.ok) return null
    const data = await res.json()
    return typeof data.publicKey === 'string' ? data.publicKey : null
  } catch {
    return null
  }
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
        const reg = navigator.serviceWorker
          ? await navigator.serviceWorker.getRegistration()
          : undefined
        const publicKey = await getVapidPublicKey()
        if (reg && 'pushManager' in reg && publicKey) {
          const sub = await reg.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: urlBase64ToUint8Array(publicKey),
          })
          setSubscribed(Boolean(sub))
          await fetch('/api/push/subscribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(sub.toJSON()),
          }).catch(() => {})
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
      const n = new Notification('East African Universities', {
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
