import { NextRequest, NextResponse } from 'next/server'
import { getApiUser } from '@/lib/apiAuth'
import { saveSubscription } from '@/lib/pushStore'
import { logger } from '@/lib/logger'

/**
 * POST /api/push/subscribe
 *
 * Persists a browser push subscription for the signed-in user.
 * Body: { endpoint, keys: { p256dh, auth } }
 */
export async function POST(req: NextRequest) {
  const user = await getApiUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  try {
    const body = await req.json()
    const endpoint = String(body.endpoint || '').trim()
    const p256dh = String(body.keys?.p256dh || '').trim()
    const auth = String(body.keys?.auth || '').trim()

    if (!endpoint || !p256dh || !auth) {
      return NextResponse.json(
        { error: 'endpoint and keys.p256dh/keys.auth are required.' },
        { status: 400 },
      )
    }

    await saveSubscription({ endpoint, p256dh, auth, userId: user.id })
    return NextResponse.json({ ok: true })
  } catch (error) {
    logger.error('push_subscribe_error', { error: String(error) })
    return NextResponse.json({ error: 'Could not save subscription.' }, { status: 500 })
  }
}
