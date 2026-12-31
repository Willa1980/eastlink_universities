import { NextRequest, NextResponse } from 'next/server'
import { findUserByEmail } from '@/lib/userStore'
import { createPasswordResetToken } from '@/lib/passwordResetStore'
import { sendNotification } from '@/lib/notify'
import { appBaseUrl } from '@/lib/appUrl'
import { enforceRateLimit, RATE_LIMITS } from '@/lib/apiSecurity'
import { logger } from '@/lib/logger'

/**
 * POST /api/auth/forgot
 *
 * Start a password reset. Always responds with ok to avoid leaking which
 * emails are registered.
 * Body: { email }
 */
export async function POST(req: NextRequest) {
  const blocked = enforceRateLimit(req, RATE_LIMITS.auth)
  if (blocked) return blocked

  try {
    const body = await req.json()
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
    if (!email) {
      return NextResponse.json({ error: 'Email is required.' }, { status: 400 })
    }

    const user = await findUserByEmail(email)
    if (user) {
      const reset = await createPasswordResetToken({ userId: user.id, email: user.email })
      const link = `${appBaseUrl()}/reset-password?token=${reset.token}`
      await sendNotification({
        channel: 'email',
        to: user.email,
        subject: 'Reset your East African Universities password',
        body: [
          `Hi ${user.name || 'there'},`,
          '',
          'We received a request to reset your password. This link expires in 1 hour:',
          link,
          '',
          "If you didn't request this, you can safely ignore this email.",
        ].join('\n'),
      })
      logger.info('password_reset_requested', { userId: user.id })
    }

    return NextResponse.json({ ok: true })
  } catch (error) {
    logger.error('password_forgot_failed', { error: String(error) })
    return NextResponse.json({ ok: true })
  }
}
