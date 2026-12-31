import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/apiAuth'
import { sendPushToAll, sendPushToUser, isPushEnabled } from '@/lib/push'
import { logger } from '@/lib/logger'

/**
 * POST /api/push/send
 *
 * Admin-only. Sends a push notification to a specific user (by userId) or
 * to every subscribed device when userId is omitted.
 * Body: { title, body, url?, userId? }
 */
export async function POST(req: NextRequest) {
  const admin = await requireAdmin()
  if (!admin) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
  if (!isPushEnabled()) {
    return NextResponse.json({ error: 'Push notifications are not configured.' }, { status: 503 })
  }
  try {
    const payload = await req.json()
    const title = String(payload.title || '').trim()
    const body = String(payload.body || '').trim()
    const url = typeof payload.url === 'string' ? payload.url : undefined
    const userId = typeof payload.userId === 'string' ? payload.userId.trim() : ''

    if (!title || !body) {
      return NextResponse.json({ error: 'title and body are required.' }, { status: 400 })
    }

    const sent = userId
      ? await sendPushToUser(userId, { title, body, url })
      : await sendPushToAll({ title, body, url })

    return NextResponse.json({ ok: true, sent })
  } catch (error) {
    logger.error('push_send_error', { error: String(error) })
    return NextResponse.json({ error: 'Could not send notification.' }, { status: 500 })
  }
}
