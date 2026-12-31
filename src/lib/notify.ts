import 'server-only'

import { createHmac } from 'node:crypto'
import nodemailer from 'nodemailer'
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

export interface EmailAttachment {
  filename: string
  content: Buffer
  contentType?: string
}

export type NotifyProvider = 'file' | 'console' | 'smtp' | 'webhook'

function resolveProvider(): NotifyProvider {
  const p = (process.env.NOTIFY_PROVIDER || 'file').toLowerCase()
  if (p === 'console') return 'console'
  if (p === 'smtp') return 'smtp'
  if (p === 'webhook') return 'webhook'
  return 'file'
}

export { resolveProvider }

// ---------------------------------------------------------------------------
// SMTP transport
// ---------------------------------------------------------------------------

async function sendViaSmtp(
  record: NotificationRecord,
  replyTo?: string,
  attachments: EmailAttachment[] = [],
): Promise<boolean> {
  const host = process.env.SMTP_HOST
  if (!host) {
    logger.warn('smtp_skipped', { reason: 'SMTP_HOST not set' })
    return false
  }
  const port = Number(process.env.SMTP_PORT || 587)
  const user = process.env.SMTP_USER
  const pass = process.env.SMTP_PASS
  const from = process.env.SMTP_FROM || 'EAU <no-reply@eastafricanuniversities.education>'
  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: user ? { user, pass } : undefined,
    })
    await transporter.sendMail({
      from,
      to: record.to,
      replyTo,
      subject: record.subject,
      text: record.body,
      attachments: attachments.length > 0 ? attachments : undefined,
    })
    return true
  } catch (error) {
    logger.error('smtp_send_failed', { to: record.to, subject: record.subject, error: String(error) })
    return false
  }
}

// ---------------------------------------------------------------------------
// Webhook transport (generic POST + optional HMAC signing)
// ---------------------------------------------------------------------------

export interface WebhookPayload {
  id: string
  channel: string
  to: string
  subject?: string
  body: string
  createdAt: string
}

function signPayload(payload: WebhookPayload, secret: string): string {
  const body = JSON.stringify(payload)
  return createHmac('sha256', secret).update(body).digest('hex')
}

async function sendViaWebhook(record: NotificationRecord): Promise<boolean> {
  const url = process.env.SMS_WEBHOOK_URL
  if (!url) {
    logger.warn('webhook_skipped', { reason: 'SMS_WEBHOOK_URL not set' })
    return false
  }

  const payload: WebhookPayload = {
    id: record.id,
    channel: record.channel,
    to: record.to,
    subject: record.subject,
    body: record.body,
    createdAt: record.createdAt,
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }

  const secret = process.env.SMS_WEBHOOK_SECRET
  if (secret) {
    headers['X-Webhook-Signature'] = signPayload(payload, secret)
  }

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10_000),
    })
    if (!res.ok) {
      logger.error('webhook_send_failed', {
        id: record.id,
        to: record.to,
        status: res.status,
        statusText: res.statusText,
      })
      return false
    }
    return true
  } catch (error) {
    logger.error('webhook_send_error', { id: record.id, to: record.to, error: String(error) })
    return false
  }
}

// ---------------------------------------------------------------------------
// sendNotification — main entry point
// ---------------------------------------------------------------------------

export async function sendNotification(
  input: {
    channel: NotificationRecord['channel']
    to: string
    subject?: string
    body: string
    replyTo?: string
    attachments?: EmailAttachment[]
  },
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

  if (provider === 'smtp') {
    const sent = await sendViaSmtp(record, input.replyTo, input.attachments)
    if (sent) {
      logger.info('smtp_sent', {
        id: record.id,
        to: record.to,
        subject: record.subject,
        attachments: input.attachments?.length ?? 0,
      })
      await notifications.add(record)
      return record
    }
    record.status = 'queued'
  }

  if (provider === 'webhook') {
    const sent = await sendViaWebhook(record)
    if (sent) {
      logger.info('webhook_sent', { id: record.id, to: record.to, subject: record.subject })
      await notifications.add(record)
      return record
    }
    record.status = 'queued'
  }

  // 'file' (default) and failed deliveries both persist a record.
  await notifications.add(record)
  return record
}

// ---------------------------------------------------------------------------
// Local mock receiver (for development / E2E verification)
// ---------------------------------------------------------------------------

/**
 * In-memory buffer for the mock SMS receiver.
 * In production this would be an external gateway; here we keep the last N
 * messages in memory so the mock route and E2E tests can inspect them.
 */
const MOCK_BUFFER_SIZE = 50
const mockSmsLog: WebhookPayload[] = []

export function recordMockSms(payload: WebhookPayload): void {
  mockSmsLog.unshift(payload)
  if (mockSmsLog.length > MOCK_BUFFER_SIZE) mockSmsLog.length = MOCK_BUFFER_SIZE
}

export function getMockSmsLog(): WebhookPayload[] {
  return [...mockSmsLog]
}

export function clearMockSmsLog(): void {
  mockSmsLog.length = 0
}

// ---------------------------------------------------------------------------
// Queries
// ---------------------------------------------------------------------------

export async function listNotifications(): Promise<NotificationRecord[]> {
  const rows = await notifications.list()
  return rows.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
}
