import 'server-only'

import { createListRepository } from './fileStore'
import { logger } from './logger'

export interface NotificationRecord {
  id: string
  channel: 'email' | 'sms' | 'push'
  to: string
  subject?: string
  body: string
  createdAt: string
  status: 'queued' | 'sent'
}

const notifications = createListRepository<NotificationRecord>('notifications.json')

export type NotifyProvider = 'file' | 'console' | 'smtp'

function resolveProvider(): NotifyProvider {
  const p = (process.env.NOTIFY_PROVIDER || 'file').toLowerCase()
  if (p === 'console') return 'console'
  if (p === 'smtp') return 'smtp'
  return 'file'
}

export async function sendNotification(
  input: { channel: NotificationRecord['channel']; to: string; subject?: string; body: string },
  providerOverride?: NotifyProvider,
): Promise<NotificationRecord> {
  const provider = providerOverride ?? resolveProvider()
  const record: NotificationRecord = {
    id: `ntf-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    channel: input.channel,
    to: input.to,
    subject: input.subject,
    body: input.body,
    createdAt: new Date().toISOString(),
    status: provider === 'file' ? 'queued' : 'sent',
  }

  if (provider === 'console') {
    logger.info('notification_dispatch', {
      id: record.id,
      channel: record.channel,
      to: record.to,
      subject: record.subject,
    })
    return record
  }

  // 'file' (default) and 'smtp' both persist a record so it can be
  // picked up by a future SMTP/SMS worker. Replace with a real
  // provider transport (Resend, Nodemailer, etc.) behind this function.
  await notifications.add(record)
  return record
}

export async function listNotifications(): Promise<NotificationRecord[]> {
  const rows = await notifications.list()
  return rows.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
}
