import { NextResponse } from 'next/server'

/**
 * GET /api/push/vapid
 *
 * Returns the public VAPID key the client needs to create a push
 * subscription, or null when push is not configured on the server.
 */
export async function GET() {
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || process.env.VAPID_PUBLIC_KEY || null
  return NextResponse.json({ publicKey })
}
