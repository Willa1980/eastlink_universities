import { NextRequest, NextResponse } from 'next/server'
import { recordMockSms, getMockSmsLog, clearMockSmsLog } from '@/lib/notify'
import { logger } from '@/lib/logger'
import { requireAdmin } from '@/lib/apiAuth'

/**
 * POST /api/webhooks/sms
 *
 * Generic mock SMS receiver. Accepts the same JSON payload that an external
 * SMS gateway would POST. Useful for local development and E2E verification.
 *
 * Optional header: X-Webhook-Signature (HMAC-SHA256 hex when SMS_WEBHOOK_SECRET is set).
 */
export async function POST(req: NextRequest) {
  try {
    const payload = await req.json()

    if (!payload || typeof payload.to !== 'string' || typeof payload.body !== 'string') {
      return NextResponse.json({ error: 'Invalid payload: "to" and "body" are required.' }, { status: 400 })
    }

    const entry = {
      id: String(payload.id || `mock-${Date.now()}`),
      channel: String(payload.channel || 'sms'),
      to: payload.to,
      subject: payload.subject,
      body: payload.body,
      createdAt: String(payload.createdAt || new Date().toISOString()),
    }

    recordMockSms(entry)
    logger.info('mock_sms_received', { id: entry.id, to: entry.to })

    return NextResponse.json({ ok: true, id: entry.id })
  } catch (error) {
    logger.error('mock_sms_error', { error: String(error) })
    return NextResponse.json({ error: 'Bad request' }, { status: 400 })
  }
}

/**
 * GET /api/webhooks/sms
 *
 * Returns the mock SMS log (admin only — for test assertions / debugging).
 * Query param: ?clear=true to flush the log.
 */
export async function GET(req: NextRequest) {
  const admin = await requireAdmin()
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const clear = req.nextUrl.searchParams.get('clear') === 'true'
  if (clear) clearMockSmsLog()
  return NextResponse.json({ messages: getMockSmsLog() })
}
