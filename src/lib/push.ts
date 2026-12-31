import 'server-only'

import webpush from 'web-push'
import { listSubscriptions, removeSubscription, type StoredPushSubscription } from './pushStore'
import { logger } from './logger'

export const VAPID_SUBJECT_DEFAULT = 'mailto:admin@eastafricanuniversities.education'

export function isPushEnabled(): boolean {
  return Boolean(process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY)
}

let configured = false

function ensureConfigured(): boolean {
  const publicKey = process.env.VAPID_PUBLIC_KEY
  const privateKey = process.env.VAPID_PRIVATE_KEY
  if (!publicKey || !privateKey) return false
  if (!configured) {
    webpush.setVapidDetails(
      process.env.VAPID_SUBJECT || VAPID_SUBJECT_DEFAULT,
      publicKey,
      privateKey,
    )
    configured = true
  }
  return true
}

export interface PushPayload {
  title: string
  body: string
  url?: string
}

async function deliver(subs: StoredPushSubscription[], payload: PushPayload): Promise<number> {
  const data = JSON.stringify(payload)
  let sent = 0
  await Promise.all(
    subs.map(async (sub) => {
      try {
        await webpush.sendNotification(
          { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
          data,
        )
        sent++
      } catch (error) {
        const status = (error as { statusCode?: number }).statusCode
        // 404/410 mean the subscription is gone — clean it up.
        if (status === 404 || status === 410) {
          await removeSubscription(sub.id).catch(() => {})
        } else {
          logger.warn('push_send_failed', { status: status ?? null })
        }
      }
    }),
  )
  return sent
}

export async function sendPushToUser(userId: string, payload: PushPayload): Promise<number> {
  if (!ensureConfigured()) return 0
  const subs = (await listSubscriptions()).filter((s) => s.userId === userId)
  if (subs.length === 0) return 0
  return deliver(subs, payload)
}

export async function sendPushToAll(payload: PushPayload): Promise<number> {
  if (!ensureConfigured()) return 0
  return deliver(await listSubscriptions(), payload)
}
