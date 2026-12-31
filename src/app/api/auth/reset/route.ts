import { NextRequest, NextResponse } from 'next/server'
import { consumePasswordResetToken } from '@/lib/passwordResetStore'
import { setUserPassword } from '@/lib/userStore'
import { enforceRateLimit, RATE_LIMITS } from '@/lib/apiSecurity'
import { logger } from '@/lib/logger'

const MIN_PASSWORD_LENGTH = 8

/**
 * POST /api/auth/reset
 *
 * Complete a password reset using the token emailed by /api/auth/forgot.
 * Body: { token, password }
 */
export async function POST(req: NextRequest) {
  const blocked = enforceRateLimit(req, RATE_LIMITS.auth)
  if (blocked) return blocked

  try {
    const body = await req.json()
    const token = typeof body.token === 'string' ? body.token.trim() : ''
    const password = typeof body.password === 'string' ? body.password : ''

    if (!token || !password) {
      return NextResponse.json({ error: 'Token and password are required.' }, { status: 400 })
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      return NextResponse.json(
        { error: `Password must be at least ${MIN_PASSWORD_LENGTH} characters.` },
        { status: 400 },
      )
    }

    const reset = await consumePasswordResetToken(token)
    if (!reset) {
      return NextResponse.json({ error: 'This reset link is invalid or has expired.' }, { status: 400 })
    }

    const ok = await setUserPassword(reset.userId, password)
    if (!ok) {
      return NextResponse.json({ error: 'Could not reset password.' }, { status: 500 })
    }

    logger.info('password_reset_completed', { userId: reset.userId })
    return NextResponse.json({ ok: true })
  } catch (error) {
    logger.error('password_reset_failed', { error: String(error) })
    return NextResponse.json({ error: 'Could not reset password.' }, { status: 500 })
  }
}
