import { NextRequest, NextResponse } from 'next/server'
import { getApiUser } from '@/lib/apiAuth'
import { getStoredUserById, setUserPassword } from '@/lib/userStore'
import { verifyPassword } from '@/lib/auth'
import { logger } from '@/lib/logger'

const MIN_PASSWORD_LENGTH = 8

/**
 * POST /api/auth/password
 *
 * Set or change the password for the signed-in account. This is how accounts
 * created through a social provider (which start with no password) gain the
 * ability to log in with email + password.
 *
 * Body: { currentPassword?: string, newPassword: string }
 */
export async function POST(req: NextRequest) {
  const user = await getApiUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await req.json()
    const currentPassword = typeof body.currentPassword === 'string' ? body.currentPassword : ''
    const newPassword = typeof body.newPassword === 'string' ? body.newPassword : ''

    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      return NextResponse.json(
        { error: `Password must be at least ${MIN_PASSWORD_LENGTH} characters.` },
        { status: 400 },
      )
    }

    const stored = await getStoredUserById(user.id)
    if (!stored) {
      return NextResponse.json({ error: 'Account not found.' }, { status: 404 })
    }

    if (stored.passwordHash) {
      if (!currentPassword) {
        return NextResponse.json({ error: 'Current password is required.' }, { status: 400 })
      }
      const valid = await verifyPassword(currentPassword, stored.passwordHash)
      if (!valid) {
        return NextResponse.json({ error: 'Current password is incorrect.' }, { status: 400 })
      }
    }

    const ok = await setUserPassword(user.id, newPassword)
    if (!ok) {
      return NextResponse.json({ error: 'Could not update password.' }, { status: 500 })
    }

    logger.info('password_updated', { userId: user.id })
    return NextResponse.json({ ok: true })
  } catch (error) {
    logger.error('password_update_failed', { error: String(error) })
    return NextResponse.json({ error: 'Could not update password.' }, { status: 500 })
  }
}
